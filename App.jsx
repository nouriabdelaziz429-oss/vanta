import {useEffect,useState} from 'react'
import {products,sizes} from './data.js'
const Art=({hex})=><svg viewBox="0 0 200 220" aria-hidden="true"><g fill={hex} stroke="#aaa" strokeWidth="1"><path d="M70 45Q100 0 130 45L165 62L190 180L160 188L148 110V205H52V110L40 188L10 180L35 62Z"/><path d="M70 45Q100 95 130 45Q100 25 70 45M70 150H130L142 190H58Z"/></g><path d="M90 70v35M110 70v35" stroke="#bbb"/></svg>
function Photo({src,hex,alt}){const [bad,set]=useState(false);return <div className="photo">{bad?<Art hex={hex}/>:<img src={src} alt={alt} loading="lazy" onError={()=>set(true)}/>}</div>}
const Card=({p})=><a className="card" href={'#/product/'+p.id}><Photo src={`/products/${p.id}.jpg`} hex={p.hex} alt={p.name}/><h3>{p.name}</h3><p>${p.price}</p><span className="btn">Choose size</span></a>
const Grid=({list})=><div className="grid">{list.map(p=><Card key={p.id} p={p}/>)}</div>
async function post(body){const r=await fetch('/api/send',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'Could not send. Please try again.');return d}
function Form({fields,extra,label,done}){
 const [s,set]=useState({})
 const submit=async e=>{e.preventDefault();const form=e.target;set({busy:true});try{const d=await post({...Object.fromEntries(new FormData(form)),...extra});form.reset();set({ok:done(d)})}catch(x){set({err:x.message})}}
 return <form onSubmit={submit}>{fields.map(([n,l,t])=><label key={n}>{l}{t==='area'?<textarea name={n} required rows="4"/>:<input name={n} type={t||'text'} required/>}</label>)}
 <input name="website" className="trap" tabIndex="-1" autoComplete="off"/>
 <button className="btn" disabled={s.busy}>{s.busy?'Sending…':label}</button>
 <p role="status">{s.ok||s.err}</p></form>
}
const person=[['name','Customer name'],['email','Email address','email'],['phone','Phone number','tel']]
function Product({p,add}){
 const [size,setS]=useState('M'),[color,setC]=useState(p.colors[0]),[added,setA]=useState(false)
 const pick=(label,list,v,set)=><fieldset><legend>{label}</legend>{list.map(x=><button key={x} aria-pressed={v===x} onClick={()=>{set(x);setA(false)}}>{x}</button>)}</fieldset>
 return <section className="split"><Photo src={`/products/${p.id}.jpg`} hex={p.hex} alt={p.name}/><div><h1>{p.name}</h1><h2>${p.price}</h2><p>{p.desc}</p>{pick('Color',p.colors,color,setC)}{pick('Size',sizes,size,setS)}<button className="btn" onClick={()=>{add(p.id,size,color);setA(true)}}>Add to Cart</button>{added&&<p>Added. <a href="#/cart">View cart</a></p>}</div></section>
}
const load=()=>{try{return JSON.parse(localStorage.getItem('vanta-cart')).filter(i=>products.some(p=>p.id===i.id))}catch{return[]}}
export default function App(){
 const [route,setR]=useState(location.hash.slice(2)),[cart,setCart]=useState(load),[open,setOpen]=useState(false),[placed,setPlaced]=useState('')
 useEffect(()=>{const f=()=>{setR(location.hash.slice(2));setOpen(false);setPlaced('');scrollTo(0,0)};addEventListener('hashchange',f);return()=>removeEventListener('hashchange',f)},[])
 useEffect(()=>{try{localStorage.setItem('vanta-cart',JSON.stringify(cart))}catch{}},[cart])
 const [page,id]=route.split('/')
 const same=(a,b)=>a.id===b.id&&a.size===b.size&&a.color===b.color
 const add=(id,size,color)=>setCart(c=>{const n={id,size,color,qty:1};return c.some(i=>same(i,n))?c.map(i=>same(i,n)?{...i,qty:Math.min(20,i.qty+1)}:i):[...c,n]})
 const qty=(item,q)=>setCart(c=>q<1?c.filter(i=>i!==item):c.map(i=>i===item?{...i,qty:Math.min(20,q)}:i))
 const info=i=>products.find(p=>p.id===i.id), total=cart.reduce((t,i)=>t+info(i).price*i.qty,0)
 const lines=cart.map(i=><li key={i.id+i.size+i.color}><span>{info(i).name}<br/><small>{i.color}, {i.size}</small></span><span>{page==='cart'?<><button aria-label="Less" onClick={()=>qty(i,i.qty-1)}>−</button> {i.qty} <button aria-label="More" onClick={()=>qty(i,i.qty+1)}>+</button> <button onClick={()=>qty(i,0)}>Remove</button></>:'× '+i.qty}</span><b>${info(i).price*i.qty}</b></li>)
 const empty=<p>Your cart is empty. <a href="#/shop">Shop hoodies</a></p>
 let view
 if(!page)view=<><section className="hero"><div><h1>WEAR YOUR IDENTITY.</h1><p>Premium streetwear. Made to stand out.</p><a className="btn" href="#/shop">Shop Now</a></div><Photo src="/hero.jpg" hex="#1b1c1f" alt="VANTA hoodie"/></section>
  <section><h2>Featured collection</h2><Grid list={[products[5],products[4],products[3]]}/></section><section><h2>Best sellers</h2><Grid list={products.filter(p=>p.best)}/></section>
  <section><h2>About VANTA</h2><p>Minimal design, urban attitude. <a href="#/about">Read our story</a></p></section>
  <section><h2>Customer testimonials</h2><div className="grid">{[1,2,3].map(n=><blockquote key={n}>Sample review {n}. Replace with a real customer’s words.</blockquote>)}</div></section>
  <section><h2>Join the list</h2><p>Get news about new drops.</p><Form fields={person} label="Subscribe" extra={{subject:'Newsletter signup',message:'Please add me to the newsletter.'}} done={()=>'You are on the list.'}/></section></>
 else if(page==='shop')view=<section><h1>Shop</h1><Grid list={products}/></section>
 else if(page==='product'&&info({id}))view=<Product key={id} p={info({id})} add={add}/>
 else if(page==='about')view=<section><h1>About VANTA</h1><p>VANTA makes hoodies for people who let their style speak. We keep the palette tight, the shapes strong and the branding quiet. Black, white, grey and a touch of silver: pieces you can wear every day and still stand out in.</p></section>
 else if(page==='contact')view=<section><h1>Contact Us</h1><p><a href="mailto:nouriabdelaziz429@gmail.com">nouriabdelaziz429@gmail.com</a><br/><a href="tel:+96181730225">+961 81 730 225</a> (Lebanon)</p><Form fields={[...person,['subject','Subject'],['message','Message','area']]} label="Send Message" done={()=>'Message sent. We will reply soon.'}/></section>
 else if(page==='cart')view=<section><h1>Shopping Cart</h1>{cart.length?<><ul>{lines}</ul><h2>Total ${total}</h2><a className="btn" href="#/checkout">Checkout</a></>:empty}</section>
 else if(page==='checkout')view=<section><h1>Checkout</h1>{placed?<><h2>Order {placed} received</h2><p>We will contact you to confirm payment and delivery.</p></>:cart.length?<><ul>{lines}</ul><h2>Subtotal ${total}</h2><p>No payment is taken online. Delivery fee is confirmed with you.</p><Form fields={[...person,['address','Delivery address','area']]} label="Place order" extra={{type:'order',items:cart}} done={d=>{setPlaced(d.id||'');setCart([]);return''}}/></>:empty}</section>
 else if(page==='privacy')view=<section><h1>Privacy Policy</h1><p>We collect your name, email, phone, address and order details to answer you and deliver orders. They are processed by our hosting, email and database providers and are not sold. Your cart is saved in your browser. To see or delete your data, email nouriabdelaziz429@gmail.com.</p></section>
 else if(page==='shipping')view=<section><h1>Shipping and Returns</h1><p>After you order, we contact you to confirm the delivery area, fee and timing.</p><p>For a return or exchange, email or WhatsApp us with your order number. We will confirm whether the item is eligible and how to send it back.</p></section>
 else view=<section><h1>Page not found</h1><a href="#/">Go home</a></section>
 return <><header><a className="logo" href="#/">VANTA</a><button className="menu" aria-expanded={open} onClick={()=>setOpen(!open)}>Menu</button><nav className={open?'open':''}>{[['','Home'],['shop','Shop'],['about','About'],['contact','Contact'],['cart',`Cart (${cart.reduce((t,i)=>t+i.qty,0)})`]].map(([h,l])=><a key={h} href={'#/'+h}>{l}</a>)}</nav></header>
 <main key={route}>{view}</main>
 <footer><b className="logo">VANTA</b><a href="#/privacy">Privacy Policy</a><a href="#/shipping">Shipping and Returns</a><a href="#/contact">Contact</a><span>© {new Date().getFullYear()} VANTA</span></footer>
 <a className="wa" href="https://wa.me/96181730225" target="_blank" rel="noreferrer">WhatsApp</a><div className="loader">VANTA</div></>
}
