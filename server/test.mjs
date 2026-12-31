// Integration checks against an ephemeral database. No HTTP traffic leaves this process.
import assert from 'node:assert/strict';
import {createHash,createHmac} from 'node:crypto';
import {database} from './local.mjs';
import worker from './dist/server/index.js';
const env={DB:database(),OWNER_DIGEST:createHash('sha256').update('local-test').digest('hex')};
const origin='https://example.test';
async function api(route,uid,data,status=200){
 const headers={origin,'Content-Type':'application/json'};
 if(uid)headers['oai-authenticated-user-id']=uid;
 const response=await worker.fetch(new Request(origin+'/api/'+route,{headers,method:data?'POST':'GET',body:data?JSON.stringify(data):undefined}),env);
 const json=await response.json();
 assert.equal(response.status,status,route+': '+json.error);
 return json;
}
const catalog=(await api('catalog')).products;
assert.equal(catalog.length,350);
await api('admin',null,null,401);
await api('admin','customer',null,403);
await api('claim','owner',{code:'local-test'});
await api('claim','customer',{code:'local-test'},403);
await api('profile','customer',{name:'Runner',address:'',interest:'Running'});
assert.equal((await api('me','customer')).user.name,'Runner');
const p=catalog[0], line={id:p.id,price:p.price,size:'9',qty:2};
const order={currency:'inr',key:'once',name:'Runner',express:true,items:[line],mode:'demo'};
const receipt=await api('order','customer',order);
assert.equal((await api('order','customer',order)).id,receipt.id);
const history=(await api('me','customer')).orders;
assert.equal(history.length,1);
assert.equal(history[0].total,2*p.price+14900);
assert.equal((await api('me','other')).orders.length,0);
await api('order','customer',{...order,key:'wrong',items:[{...line,price:1}]},409);
await api('order','customer',{...order,key:'too-many',items:[{...line,qty:25},line]},409);
await api('ship','owner',{id:receipt.id,status:'Packing',tracking:''});
await api('ship','owner',{id:receipt.id,status:'Shipped',tracking:'Carrier 100'});
assert.equal((await api('me','customer')).orders[0].tracking,'Carrier 100');
await api('product','owner',{...p,stock:22});
await api('product','owner',{...p,stock:21},409);
assert.equal((await api('catalog')).products[0].stock,22);
// Simulate the Stripe REST service and a signed webhook, using fixtures only.
env.STRIPE_SECRET_KEY='sk_test_mock';env.STRIPE_WEBHOOK_SECRET='mock';
let session;
globalThis.fetch=async (url,init)=>{
 assert(url.startsWith('https://api.stripe.com/v1/checkout/sessions'));
 if(url.endsWith('/expire'))session.status='expired';
 else if(init.method==='POST'){
  const data=init.body;
  session={client_reference_id:data.get('client_reference_id'),id:'cs_test_mock',currency:'inr',payment_status:'unpaid',status:'open',livemode:false,
    amount_total:Number(data.get('line_items[0][price_data][unit_amount]')),url:'https://checkout.stripe.com/test'};
 }
 return Response.json(session);
};
const checkout={...order,address:'Test address',mode:'test',key:'reserve'};
const charge=await api('order','customer',checkout);
assert.equal((await api('catalog')).products[0].stock,20);
await api('cancel','customer',{id:charge.id});
assert.equal((await api('catalog')).products[0].stock,22);
const purchase=await api('order','customer',{...checkout,key:'pay'});
session.payment_status='paid';session.status='complete';
const raw=JSON.stringify({type:'checkout.session.completed',data:{object:session}});
const time=Math.floor(Date.now()/1000);
const sig=createHmac('sha256','mock').update(time+'.'+raw).digest('hex');
for(let i=0;i<2;i++){
 const res=await worker.fetch(new Request(origin+'/api/stripe',{method:'POST',body:raw,headers:{'stripe-signature':'t='+time+',v1='+sig}}),env);
 assert.equal(res.status,200);
}
assert.equal((await api('me','customer')).orders.find(o=>o.id===purchase.id).payment,'Test');
assert.equal((await api('catalog')).products[0].stock,20);
console.log('Passed: profiles, accounts, roles, catalog, totals, idempotency, history, fulfillment, stock, Stripe fixtures and webhook replay.');

await api('return','customer',{id:receipt.id,action:'request',reason:'Size'},409);
await api('ship','owner',{id:receipt.id,status:'Delivered',tracking:''});
const ret=(user,action,status)=>api('return',user,{id:receipt.id,action,reason:'Too small',note:'Return to store'},status);
await ret('other','request',404);
await ret('customer','request');
await ret('customer','request',409);
await ret('customer','approve',403);
await ret('owner','approve');
await ret('owner','refund');
await ret('owner','refund',409);
assert.equal((await api('me','customer')).orders.find(o=>o.id===receipt.id).state,'Refunded');
console.log('Passed: return eligibility, access controls, approval, simulated refund and duplicate prevention.');

for(const [category,count] of Object.entries({Sportstyle:84,Running:100,Performance:85,Apparel:81})){
 const group=catalog.filter(p=>p.department===category);
 assert.equal(group.length,count);
 assert.equal(new Set(group.map(p=>p.name+'|'+p.color)).size,count);
}
for(const status of ['Packing','Shipped','Delivered']){
 await api('ship','owner',{id:purchase.id,status,tracking:'Test tracking'});
}
await api('return','customer',{id:purchase.id,action:'request',reason:'Fit'});
await api('return','owner',{id:purchase.id,action:'approve',note:'Send it back.'});
session.payment_intent='pi_mock';
let issued=0;
globalThis.fetch=async(url,options)=>{
 if(url.endsWith('/cs_test_mock'))return Response.json(session);
 assert(url.startsWith('https://api.stripe.com/v1/refunds'));
 if(options.method==='POST'){
   issued++;
   assert.equal(options.headers['Idempotency-Key'],'return-'+purchase.id);
   assert.equal(Number(options.body.get('amount')),session.amount_total);
 }
 return Response.json({id:'re_test',currency:'inr',amount:session.amount_total,payment_intent:'pi_mock',status:options.method==='POST'?'pending':'succeeded'});
};
for(const state of ['Processing','Refunded']){
 await api('return','owner',{id:purchase.id,action:'refund'});
 assert.equal((await api('me','customer')).orders.find(o=>o.id===purchase.id).state,state);
}
assert.equal(issued,1);
console.log('Passed: all category counts, distinct colourways, Stripe refund creation and pending-to-completed reconciliation.');

// Check the same pure storefront modules in both the Pages and standalone layouts.
import {existsSync} from 'node:fs';
const assetsRoot = new URL(existsSync(new URL('./public/', import.meta.url)) ? './public/' : '../', import.meta.url);
const {photo, groupStyles, money, searchCatalogue, totals} = await import(new URL('merchandise.js', assetsRoot));
const house = catalog.filter(item => item.art?.startsWith('line'));
assert.equal(new Set(house.map(item => photo(item))).size, 288);
assert.ok(catalog.every(item => existsSync(new URL(photo(item), assetsRoot))));
assert.equal(groupStyles(catalog).size, 93);
assert.equal(money(1099900), '₹10,999');
assert.equal(searchCatalogue(catalog, 'Aero Drift', []).matches.length, 1);
assert.deepEqual(totals([line], () => p), {count: 2, subtotal: p.price * 2});
const {arcMesh} = await import(new URL('geometry.js', assetsRoot));
const {vertices, indices} = arcMesh();
assert.ok(vertices.length && vertices.length % 7 === 0 && vertices.every(Number.isFinite));
assert.ok(indices.length && indices.length % 3 === 0 && indices.every(i => i < vertices.length / 7));
console.log('Product imagery, search, pricing and 3D geometry passed.');

const {galleryImages, productModel} = await import(new URL('merchandise.js', assetsRoot));
const galleries = catalog.map(galleryImages).filter(group => group.length > 1);
assert.equal(galleries.length,41);
assert.equal(galleries.filter(group => group.length === 7).length,40);
assert.equal(new Set(galleries.flat().map(view => view.src)).size,282);
for(const {src} of galleries.flat()) assert.ok(existsSync(new URL(src,assetsRoot)),src);
const models = catalog.map(productModel).filter(Boolean);
assert.equal(models.length,228);
assert.equal(new Set(models.map(m=>m.name)).size,48);
assert.equal(new Set(models.map(m=>m.kind)).size,10);
const tested = new Set();
for (const {kind,edition,paint} of models) {
  assert.ok(Object.values(paint).every(value=>/^#[0-9a-f]{6}$/i.test(value)));
  const key=kind+edition;
  if(tested.has(key))continue;
  tested.add(key);
  const m=arcMesh(kind,edition);
  const count=m.vertices.length/7;
  assert.ok(Number.isInteger(count)&&count>0&&count<65536&&m.vertices.every(Number.isFinite),key);
  assert.ok(m.indices.length%3===0 && m.indices.every(i=>i<count),key);
}
console.log('282 product photos and 228 previews across 10 model families passed.');
assert.ok(searchCatalogue(catalog,'nimbsu',[]).matches.some(p=>p.name==='GEL-Nimbus 25'));
assert.ok(searchCatalogue(catalog,'kayno',[]).matches.some(p=>p.name==='GEL-Kayano 14'));
assert.ok(catalog.filter(p=>!p.art&&!p.apparel).every(p=>[true,false].every(side=>existsSync(new URL(photo(p,side).replace('assets/','assets/cards/'),assetsRoot)))));
