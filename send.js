import {products,sizes} from '../src/data.js'
const TO='nouriabdelaziz429@gmail.com'
const clean=(v,n=200)=>String(v??'').trim().slice(0,n)
export default async function handler(req,res){
 if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'})
 const b=req.body||{}
 if(b.website)return res.json({ok:true}) // spam trap
 const f={name:clean(b.name,80),email:clean(b.email,120),phone:clean(b.phone,30)}
 if(f.name.length<2||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)||!/^\+?[\d\s()-]{7,20}$/.test(f.phone))
  return res.status(400).json({error:'Check your name, email and phone number.'})
 let subject,text,order
 if(b.type==='order'){
  const address=clean(b.address,500), items=Array.isArray(b.items)?b.items.slice(0,30):[]
  let total=0; const lines=[]
  for(const i of items){ // prices come from the server, never the browser
   const p=products.find(x=>x.id===i.id), q=Number(i.qty)
   if(!p||!sizes.includes(i.size)||!p.colors.includes(i.color)||!Number.isInteger(q)||q<1||q>20)return res.status(400).json({error:'Your cart has an invalid item.'})
   total+=p.price*q; lines.push(`${q} x ${p.name} (${i.color}, ${i.size}) $${p.price*q}`)
  }
  if(!lines.length||address.length<8)return res.status(400).json({error:'Add items and a full delivery address.'})
  const id='VN-'+Date.now().toString(36).toUpperCase()
  order={id,...f,address,items:lines,total}
  subject=`New order ${id} ($${total})`
  text=`${f.name}\n${f.email}\n${f.phone}\n${address}\n\n${lines.join('\n')}\n\nSubtotal: $${total}\nPayment and delivery fee: to be confirmed`
 }else{
  const s=clean(b.subject,120), m=clean(b.message,3000)
  if(!s||m.length<5)return res.status(400).json({error:'Add a subject and message.'})
  subject='Contact: '+s.replace(/[\r\n]/g,' '); text=`${f.name}\n${f.email}\n${f.phone}\n\n${m}`
 }
 try{
  let stored=false
  const {SUPABASE_URL:u,SUPABASE_SERVICE_KEY:k,RESEND_API_KEY:r,FROM_EMAIL}=process.env
  if(order&&u&&k){const s=await fetch(u+'/rest/v1/orders',{method:'POST',headers:{apikey:k,Authorization:'Bearer '+k,'Content-Type':'application/json'},body:JSON.stringify(order)});stored=s.ok}
  const e=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+r,'Content-Type':'application/json'},body:JSON.stringify({from:FROM_EMAIL||'VANTA <onboarding@resend.dev>',to:TO,reply_to:f.email,subject,text})})
  if(!e.ok&&!stored)throw new Error(await e.text())
  res.json({ok:true,id:order?.id})
 }catch(err){console.error(err);res.status(502).json({error:'We could not send that. Please try again or message us on WhatsApp.'})}
}
