// The identity comes from Sites dispatch, never from a browser form.
const steps=['Placed','Packing','Shipped','Delivered'];
class ShopError extends Error {
  constructor(message,code=400){super(message);this.code=code}
}
function check(ok,message,code){if(!ok) throw new ShopError(message,code)}
function clean(value,limit=90,optional=false){
  check(typeof value==='string' && value.trim().length<=limit && (optional || value.trim()),'Check the required fields.');
  return value.trim();
}
const hex = bytes => Array.from(new Uint8Array(bytes),x=>x.toString(16).padStart(2,'0')).join('');
const utf = text => new TextEncoder().encode(text);
const digest = async text=>hex(await crypto.subtle.digest('SHA-256',utf(text)));
let initialized;
async function setup(db) {
  // This standalone Worker owns its schema. Use atomic create-if-absent on first use.
  const schema=[
   'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)',
   'CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, details TEXT NOT NULL, price INTEGER NOT NULL, stock INTEGER NOT NULL CHECK(stock>=0), active INTEGER NOT NULL DEFAULT 1, rev INTEGER DEFAULT 0)',
   'CREATE TABLE IF NOT EXISTS profiles (uid TEXT PRIMARY KEY, name TEXT, address TEXT, interest TEXT)',
   'CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, uid TEXT NOT NULL, created INTEGER NOT NULL, email TEXT, customer TEXT, address TEXT, items TEXT NOT NULL, delivery INTEGER, total INTEGER, payment TEXT, status TEXT, tracking TEXT DEFAULT "", session TEXT, updated INTEGER)',
   'CREATE TABLE IF NOT EXISTS returns (order_id TEXT PRIMARY KEY,state TEXT NOT NULL,reason TEXT NOT NULL,requested INTEGER,changed INTEGER,note TEXT,refund_id TEXT)',
   'CREATE INDEX IF NOT EXISTS purchases ON orders(uid,created)'
  ];
  await db.batch(schema.map(q=>db.prepare(q)));
  if(!await db.prepare("SELECT key FROM settings WHERE key='inr-v1'").first()){
    // Atomic migration also preserves existing inventory and administrator edits.
    const batch=[db.prepare("UPDATE products SET price=price*85,rev=rev+1 WHERE NOT EXISTS (SELECT 1 FROM settings WHERE key='inr-v1')")];
    for(let i=0;i<seed.length;i+=18){
      const group=seed.slice(i,i+18);
      batch.push(db.prepare('INSERT OR IGNORE INTO products(id,details,price,stock) VALUES '+group.map(()=>'(?,?,?,25)').join(','))
        .bind(...group.flatMap(p=>[p.id,JSON.stringify({...p,image:p.id}),p.price])));
    }
    batch.push(db.prepare("INSERT OR IGNORE INTO settings VALUES('inr-v1','1')"));
    await db.batch(batch);
  }
  if(!await db.prepare("SELECT key FROM settings WHERE key='drift-v1'").first()){
    const inserts=seed.filter(p=>p.id.startsWith('drift-')).map(p=>db.prepare('INSERT OR IGNORE INTO products(id,details,price,stock) VALUES(?,?,?,25)').bind(p.id,JSON.stringify({...p,image:p.id}),p.price));
    await db.batch([...inserts,db.prepare("INSERT OR IGNORE INTO settings VALUES('drift-v1','1')")]);
  }
}
async function stripe(key,path,data,requestKey){
  const headers={Authorization:'Bearer '+key};
  if(requestKey) headers['Idempotency-Key']=requestKey;
  const res=await fetch('https://api.stripe.com/v1/checkout/sessions'+path,{
    method:data?'POST':'GET',headers,body:data?new URLSearchParams(data):undefined
  });
  check(res.ok,'Stripe is unavailable. Check your order history before trying again.',502);
  return res.json();
}
async function checkSignature(raw,signature,secret){
  const parts=signature.split(',');
  const t=parts.find(s=>s.startsWith('t='))?.slice(2);
  check(secret && Math.abs(Date.now()/1000-Number(t))<300,'Invalid event',400);
  const key=await crypto.subtle.importKey('raw',utf(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  for(const part of parts.filter(s=>/^v1=[a-f0-9]{64}$/.test(s))){
    const bytes=Uint8Array.from(part.slice(3).match(/../g),x=>parseInt(x,16));
    if(await crypto.subtle.verify('HMAC',key,bytes,utf(t+'.'+raw))) return;
  }
  throw new ShopError('Invalid event',400);
}
const catalogRow = r => {
 const details=JSON.parse(r.details);
 return {...details,brand:details.brand==='ASICS'?'ASICS':'STRYDE',price:r.price,active:!!r.active,stock:r.stock,rev:r.rev};
};
function historyRow({uid,session, ...row}){return {...row,currency:currencyOf(row),items:JSON.parse(row.items)}}
async function api(req,env,url){
  const db=env.DB;
  const key=env.STRIPE_SECRET_KEY;
  const checkout=key && env.STRIPE_WEBHOOK_SECRET ? (key.startsWith('sk_live_')?'live':'test') : 'demo';
  const uid=req.headers.get('oai-authenticated-user-id');
  const email=req.headers.get('oai-authenticated-user-email')||'';
  const route=url.pathname.slice(5);
  const post=req.method==='POST';
  const stmt=(sql,...values)=>values.length?db.prepare(sql).bind(...values):db.prepare(sql);
  const one=(...args)=>stmt(...args).first();
  const rows=async(...args)=>(await stmt(...args).all()).results;
  const change=(...args)=>stmt(...args).run();
  if(!initialized) initialized=setup(db).catch(error=>{initialized=null;throw error});
  await initialized;
  if(route==='catalog'&&!post){
    return {products:(await rows('SELECT * FROM products WHERE active=1 ORDER BY rowid')).map(catalogRow),checkout};
  }
  async function settle(session){
    const id=session.client_reference_id;
    const order=await one('SELECT * FROM orders WHERE id=?',id);
    if(!order || order.payment!=='Pending')return;
    check(session.id===order.session && session.currency===currencyOf(order) && session.amount_total===order.total,'Payment could not be verified.',409);
    if(session.payment_status==='paid'){
      await change("UPDATE orders SET payment=?, status='Placed',updated=? WHERE id=? AND payment='Pending'",session.livemode?'Paid':'Test',Date.now(),id);
    }else if(session.status==='expired'){
      const restore=JSON.parse(order.items).map(line=>stmt("UPDATE products SET stock=stock+?,rev=rev+1 WHERE id=? AND EXISTS (SELECT 1 FROM orders WHERE id=? AND payment='Pending')",line.qty,line.id,id));
      await db.batch([...restore,stmt("UPDATE orders SET payment='Expired',status='Cancelled',updated=? WHERE id=? AND payment='Pending'",Date.now(),id)]);
    }
  }
  if(route==='stripe' && post){
    check(key && env.STRIPE_WEBHOOK_SECRET,'Inactive',404);
    const body=await req.text();
    await checkSignature(body,req.headers.get('stripe-signature')||'',env.STRIPE_WEBHOOK_SECRET);
    const event=JSON.parse(body);
    if(['checkout.session.completed','checkout.session.expired','checkout.session.async_payment_succeeded'].includes(event.type)) await settle(event.data.object);
    return {received:true};
  }
  if(route==='me'&&!uid&&!post) return {user:null,checkout};
  check(uid,'Sign in to continue.',401);
  const owner=(await one("SELECT value FROM settings WHERE key='owner'"))?.value;
  const admin=owner===uid;
  let body={};
  if(post){
    check(req.headers.get('origin')===url.origin && req.headers.get('content-type')?.startsWith('application/json'),'Invalid request origin.',403);
    const raw=await req.text();
    check(raw.length<24000,'Request is too large.');
    try{body=JSON.parse(raw)}catch{throw new ShopError('Invalid data.')}
    check(body && typeof body==='object','Invalid form.');
  }
  if(route==='return'&&post)return processReturn({db,uid,admin,body,key});
  const profile=await one('SELECT name,address,interest FROM profiles WHERE uid=?',uid);
  if(route==='me'&&!post){
    const orders=(await rows(orderQuery+' WHERE uid=? ORDER BY created DESC',uid)).map(historyRow);
    return {user:{email,name:profile?.name||email.split('@')[0]||'Runner',address:profile?.address||'',interest:profile?.interest||'',admin,claim:!owner&&!!env.OWNER_DIGEST},orders,checkout};
  }
  if(route==='claim'&&post){
    check(!owner && env.OWNER_DIGEST && await digest(clean(body.code,100))===env.OWNER_DIGEST,'Owner code unavailable or incorrect.',403);
    await change("INSERT INTO settings VALUES ('owner',?)",uid);
    return {ok:true};
  }
  if(route==='profile'&&post){
    const name=clean(body.name,70), address=clean(body.address,350,true), interest=clean(body.interest,32,true);
    check(!interest || seed.some(p=>p.department===interest),'Choose a valid category.');
    await change('INSERT OR REPLACE INTO profiles VALUES(?,?,?,?)',uid,name,address,interest);
    return {ok:true};
  }
  if(['verify','cancel'].includes(route) && post){
    const order=await one('SELECT * FROM orders WHERE id=? AND uid=?',clean(body.id),uid);
    check(order?.session && key,'Payment not found.',404);
    const session=route==='cancel' && order.payment==='Pending'?
      await stripe(key,'/'+order.session+'/expire',{},'expire-'+order.id):
      await stripe(key,'/'+order.session);
    await settle(session);
    if(session.status==='open')return {url:session.url};
    return {ok:session.payment_status==='paid'};
  }
  if(route==='order'&&post){
    check(body.mode===checkout && body.currency==='inr','Checkout has changed. Refresh before placing your order.',409);
    const list=body.items;
    check(Array.isArray(list) && list.length && list.length<=40,'Choose 1–40 bag items.');
    const demo=checkout==='demo';
    const address=demo?'':clean(body.address,350);
    const customer=clean(body.name,70);
    const id=await digest(uid+':'+clean(body.key,80));
    const prior=await one('SELECT payment,session FROM orders WHERE id=?',id);
    if(prior) return {id,url:prior.payment==='Pending'?(await stripe(key,'/'+prior.session)).url:null};
    const delivery=body.express===true?14900:0;
    const stock=new Map();
    const available=(await rows('SELECT * FROM products WHERE active=1')).map(catalogRow);
    const items=list.map(line=>{
      const p=available.find(p=>p.id===line.id);
      check(p && p.sizes.includes(line.size) && Number.isInteger(line.qty) && line.qty>0 && line.qty<=25,'Check the items and sizes in your bag.');
      check(line.price===p.price,'A price has changed. Refresh the store and review your bag.',409);
      stock.set(p.id,(stock.get(p.id)||0)+line.qty);
      check(stock.get(p.id)<=p.stock,'Insufficient stock for '+p.name+'. Reduce the quantity or choose another color.',409);
      return {currency:"inr",id:p.id,name:p.name,color:p.color,department:p.department,size:line.size,qty:line.qty,price:p.price};
    });
    const total=delivery+items.reduce((n,i)=>n+i.qty*i.price,0);
    let session=null;
    if(!demo){
      const data={mode:'payment',client_reference_id:id,success_url:url.origin+'/?verified='+id,cancel_url:url.origin+'/?cancelled='+id,
        'payment_method_types[0]':'card','line_items[0][price_data][currency]':'inr','line_items[0][price_data][unit_amount]':String(total),
        'line_items[0][price_data][product_data][name]':'STRYDE order '+id.slice(0,10),'line_items[0][quantity]':'1'};
      if(email)data.customer_email=email;
      session=await stripe(key,'',data,id);
    }
    // D1 batch is transactional. A conflicting stock revision aborts the whole order.
    const updates=demo?[]:[...stock].map(([sku,qty])=>stmt('UPDATE products SET stock=CASE WHEN active=1 AND rev=? THEN stock-? ELSE -1 END,rev=rev+1 WHERE id=?',available.find(p=>p.id===sku).rev,qty,sku));
    try{
      await db.batch([...updates,stmt('INSERT INTO orders(id,uid,created,email,customer,address,items,delivery,total,payment,status,session,updated) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)',
        id,uid,Date.now(),email,customer,address,JSON.stringify(items),delivery,total,demo?'Demo':'Pending',demo?'Placed':'Awaiting payment',session?.id||null,Date.now())]);
    }catch(error){
      if(!await one('SELECT id FROM orders WHERE id=?',id)) throw new ShopError('Stock changed. Refresh the store and try again.',409);
    }
    return {id,url:session?.url};
  }
  check(admin,'Store administrator access required.',403);
  if(route==='admin'&&!post){
    return {products:(await rows('SELECT * FROM products ORDER BY rowid DESC')).map(catalogRow),
      orders:(await rows(orderQuery+' ORDER BY created DESC')).map(historyRow)};
  }
  if(route==='ship'&&post){
    const id=clean(body.id), tracking=clean(body.tracking,90,true);
    const order=await one('SELECT status,payment FROM orders WHERE id=?',id);
    check(order && steps.includes(order.status) && steps.indexOf(body.status)===steps.indexOf(order.status)+1 && steps.includes(body.status),'Invalid order transition.',409);
    check(body.status!=='Shipped' || tracking,'Enter the carrier and tracking number.');
    const result=await change("UPDATE orders SET status=?,tracking=CASE WHEN ?='' THEN tracking ELSE ? END,updated=? WHERE id=? AND status=?",body.status,tracking,tracking,Date.now(),id,order.status);
    check(result.meta.changes,'Order already updated.',409);
    return {ok:true};
  }
  if(route==='product'&&post){
    const template=seed.find(p=>p.id===body.image);
    check(template,'Select an image.');
    const id=body.id?clean(body.id):'sku-'+crypto.randomUUID();
    const current=await one('SELECT * FROM products WHERE id=?',id);
    check(!body.id||current,'Unknown product.');
    const price=body.price,stock=body.stock;
    check(Number.isInteger(price)&&price>=50&&price<=5000000&&Number.isInteger(stock)&&stock>=0&&stock<=100000,'Check price and stock.');
    const name=clean(body.name,75),color=clean(body.color,55),description=clean(body.description,500);
    const department=body.department;
    check(seed.some(p=>p.department===department) && template.apparel===(department==='Apparel'),'Choose an image that matches the department.');
    const details={...template,id,name,color,description,image:template.id,department,badge:body.badge==='New'?'New':body.badge==='Bestseller'?'Bestseller':''};
    const params=[JSON.stringify(details),price,stock,body.active?1:0,id];
    const result=current?await change('UPDATE products SET details=?,price=?,stock=?,active=?,rev=rev+1 WHERE id=? AND rev=?',...params,body.rev):
      await change('INSERT INTO products(details,price,stock,active,id) VALUES(?,?,?,?,?)',...params);
    check(result.meta.changes,'Stock changed. Reopen this product and try again.',409);
    return {ok:true};
  }
  throw new ShopError('Route not found.',404);
}
