// One full-order return per purchase. Money always stays in the original currency.
const orderQuery='SELECT orders.*,r.state,r.reason,r.note,r.changed,r.requested,r.refund_id FROM orders LEFT JOIN returns r ON orders.id=r.order_id';
const currencyOf=row=>JSON.parse(row.items)[0]?.currency || 'usd';

async function processReturn({db,uid,admin,body,key}){
 const id=clean(body.id);
 const find=()=>db.prepare(orderQuery+' WHERE orders.id=?').bind(id).first();
 const order=await find();
 check(order && (order.uid===uid || admin),'Order not found.',404);
 const now=Date.now();
 if(body.action==='request'){
  check(order.uid===uid && order.status==='Delivered' && ['Demo','Paid','Test'].includes(order.payment),'Only delivered purchases can be returned.',409);
  check(!order.state,'A return already exists.',409);
  await db.prepare("INSERT INTO returns(order_id,state,reason,requested,changed) VALUES(?,'Requested',?,?,?)")
    .bind(id,clean(body.reason,400),now,now).run();
  return {ok:true};
 }
 check(admin,'Administrator access required.',403);
 const transition=async(from,to,note='',refundId=null)=>{
   const result=await db.prepare('UPDATE returns SET state=?,changed=?,note=?,refund_id=COALESCE(?,refund_id) WHERE order_id=? AND state=?')
    .bind(to,Date.now(),note,refundId,id,from).run();
   check(result.meta.changes,'Return changed. Refresh and try again.',409);
 };
 if(body.action==='approve'||body.action==='decline'){
   await transition('Requested',body.action==='approve'?'Approved':'Declined',clean(body.note,500));
   return {ok:true};
 }
 check(body.action==='refund' && ['Approved','Processing'].includes(order.state),'Approve the return first.',409);
 if(order.payment==='Demo'){
   await transition('Approved','Refunded','Demo refund completed. No money moved.');
   return {ok:true};
 }
 check(key && order.session,'Payment provider unavailable.',503);
 const session=await stripe(key,'/'+order.session);
 check(session.payment_intent && session.payment_status==='paid' && session.amount_total===order.total && session.currency===currencyOf(order) && session.client_reference_id===id,'Unverified payment.',409);
 if(order.state==='Approved')await transition('Approved','Processing','Item received. Refund in progress.');
 const headers={Authorization:'Bearer '+key};
 const method=order.refund_id?'GET':'POST';
 if(method==='POST')headers['Idempotency-Key']='return-'+id;
 const resp=await fetch('https://api.stripe.com/v1/refunds'+(order.refund_id?'/'+order.refund_id:''),{
  method,headers,body:order.refund_id?undefined:new URLSearchParams({payment_intent:session.payment_intent,amount:String(order.total),'metadata[order]':id})});
 check(resp.ok,'Check the refund in Stripe before retrying.',502);
 const data=await resp.json();
 check(data.id && data.amount===order.total && data.currency===session.currency && data.payment_intent===session.payment_intent,'Refund reconciliation required.',409);
 const state=data.status==='succeeded'?'Refunded':['failed','canceled'].includes(data.status)?'Needs review':'Processing';
 await transition('Processing',state,state==='Refunded'?'Returned to the original payment method.':'Refund status: '+data.status,data.id);
 return {ok:true};
}
