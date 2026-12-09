'use client';
import {createContext,useContext,useEffect,useState} from 'react';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {motion,AnimatePresence} from 'framer-motion';
import {ShoppingBag,Menu,X,Plus,Minus,Trash2,Star} from 'lucide-react';
import {rp,img,DRINKS} from '@/lib/supabase';

const Ctx=createContext();
export const useShop=()=>useContext(Ctx);
export const price=i=>i.price+(i.size==='Large'?8000:0);

export function Photo({id,alt,className=''}){
 const [bad,setBad]=useState(false);
 return <div className={'overflow-hidden bg-gradient-to-br from-midnight to-sky '+className}>{!bad&&<img src={img(id)} alt={alt} loading="lazy" onError={()=>setBad(true)} className="h-full w-full object-cover transition duration-700 group-hover:scale-110"/>}</div>;
}
export function Card({p}){
 const {open}=useShop();
 return <article className="group">
  <button onClick={()=>open(p)} className="block w-full text-left"><Photo id={p.image} alt={p.name} className="aspect-[4/5] rounded-t-full rounded-b-2xl shadow-xl shadow-navy/10"/>
  <div className="mt-4 flex justify-between gap-3"><h3 className="text-xl">{p.name}</h3><span className="flex items-center gap-1 text-sm"><Star size={14} className="fill-royal text-royal"/>{p.rating}</span></div>
  <p className="mt-1 text-sm text-midnight/70">{p.description}</p></button>
  <div className="mt-3 flex items-center justify-between gap-2"><b className="font-medium">{rp(p.price)}</b><button className="btn !px-4 !py-2" onClick={()=>open(p)}>Add to Cart</button></div>
 </article>;
}
function Detail({p,close,add}){
 const [size,setSize]=useState('Regular'),[qty,setQty]=useState(1),[note,setNote]=useState('');
 const sizes=DRINKS.includes(p.category)?['Regular','Large']:['Regular'];
 return <div className="fixed inset-0 z-50 grid place-items-center bg-navy/60 p-4 backdrop-blur-sm" onClick={close}>
  <motion.div initial={{y:30,opacity:0}} animate={{y:0,opacity:1}} onClick={e=>e.stopPropagation()} className="relative grid max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white md:grid-cols-2">
   <button aria-label="Tutup" onClick={close} className="absolute right-3 top-3 z-10 rounded-full bg-white p-2"><X size={18}/></button>
   <Photo id={p.image} alt={p.name} className="h-64 md:h-full"/>
   <div className="space-y-4 p-7"><h2 className="text-3xl">{p.name}</h2><p>{p.description}</p>
    <div className="flex gap-2">{sizes.map(s=><button key={s} onClick={()=>setSize(s)} className={'rounded-full border px-4 py-2 text-sm '+(size===s?'bg-navy text-white':'border-sky')}>{s}{s==='Large'&&' +8rb'}</button>)}</div>
    <div className="flex items-center gap-4"><button aria-label="Kurangi" onClick={()=>setQty(Math.max(1,qty-1))}><Minus/></button>{qty}<button aria-label="Tambah" onClick={()=>setQty(Math.min(50,qty+1))}><Plus/></button></div>
    <textarea className="field" maxLength={200} placeholder="Catatan khusus, misalnya: less sugar" value={note} onChange={e=>setNote(e.target.value)}/>
    <button className="btn w-full" onClick={()=>add({...p,size,qty,note})}>Add to Cart {rp(price({...p,size})*qty)}</button>
   </div></motion.div></div>;
}
export default function Shop({children}){
 const [cart,setCart]=useState([]),[ready,setReady]=useState(false),[drawer,setDrawer]=useState(false),[prod,setProd]=useState(null),[nav,setNav]=useState(false),[scrolled,setScrolled]=useState(false);
 const path=usePathname();
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem('naupal-cart'))||[])}catch{}setReady(true);
  const f=()=>setScrolled(window.scrollY>40);f();addEventListener('scroll',f);return()=>removeEventListener('scroll',f)},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('naupal-cart',JSON.stringify(cart))}catch{}},[cart,ready]);
 const key=i=>[i.id,i.size,i.note].join('|');
 const add=i=>{setCart(c=>c.some(x=>key(x)===key(i))?c.map(x=>key(x)===key(i)?{...x,qty:Math.min(50,x.qty+i.qty)}:x):[...c,i]);setProd(null);setDrawer(true)};
 const change=(i,d)=>setCart(c=>c.map(x=>key(x)===key(i)?{...x,qty:Math.min(50,x.qty+d)}:x).filter(x=>x.qty>0));
 const total=cart.reduce((s,i)=>s+price(i)*i.qty,0),count=cart.reduce((s,i)=>s+i.qty,0);
 const links=[['Home','/'],['Our Menu','/#menu'],['About Us','/#about'],['Reservation','/reservation'],['Contact','/#contact']];
 if(path.startsWith('/admin'))return children;
 return <Ctx.Provider value={{open:setProd,cart,total,ready,clear:()=>setCart([])}}>
  <header className={'fixed inset-x-0 top-0 z-40 text-white transition '+(scrolled||nav||path!=='/'?'bg-navy/90 shadow-lg backdrop-blur-xl':'')}>
   <div className="wrap flex h-20 items-center justify-between"><Link href="/" className="font-display text-xl">NAUPAL CAFE</Link>
    <nav className={(nav?'flex':'hidden')+' absolute inset-x-0 top-20 flex-col gap-5 bg-navy p-6 text-sm lg:static lg:flex lg:flex-row lg:bg-transparent lg:p-0'}>{links.map(([n,h])=><Link key={n} href={h} onClick={()=>setNav(false)} className="hover:text-sky">{n}</Link>)}</nav>
    <div className="flex items-center gap-3"><button aria-label="Keranjang" className="relative p-2" onClick={()=>setDrawer(true)}><ShoppingBag/>{count>0&&<span className="absolute -right-1 -top-1 rounded-full bg-royal px-1.5 text-xs">{count}</span>}</button>
     <Link href="/#menu" className="btn hidden sm:inline-flex">Order Now</Link><button aria-label="Menu" className="lg:hidden" onClick={()=>setNav(!nav)}><Menu/></button></div></div></header>
  {children}
  <footer id="contact" className="bg-navy py-16 text-ice"><div className="wrap grid gap-8 md:grid-cols-3"><h2 className="text-4xl">NAUPAL CAFE</h2><p>Buka setiap hari<br/>08.00 sampai 22.00 WIB</p><p>Bandung, Jawa Barat<br/><Link href="/reservation" className="underline">Reservasi meja</Link></p></div></footer>
  <AnimatePresence>{drawer&&<motion.aside initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{ease:'easeOut'}} className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-white p-6 shadow-2xl">
   <div className="flex justify-between"><h2 className="text-2xl">Keranjang</h2><button aria-label="Tutup" onClick={()=>setDrawer(false)}><X/></button></div>
   <div className="flex-1 overflow-y-auto">{!cart.length&&<p className="mt-8">Keranjang masih kosong. Pilih menu favoritmu.</p>}
    {cart.map(i=><div key={key(i)} className="mt-5 flex gap-3"><Photo id={i.image} alt={i.name} className="h-20 w-16 shrink-0 rounded-xl"/><div className="flex-1"><b>{i.name}</b><p className="text-xs">{i.size} {i.note}</p><p className="text-sm">{rp(price(i)*i.qty)}</p>
     <div className="flex items-center gap-3"><button aria-label="Kurangi" onClick={()=>change(i,-1)}><Minus size={16}/></button>{i.qty}<button aria-label="Tambah" onClick={()=>change(i,1)}><Plus size={16}/></button><button aria-label="Hapus" className="ml-auto" onClick={()=>change(i,-i.qty)}><Trash2 size={16}/></button></div></div></div>)}</div>
   <p className="my-4 flex justify-between"><span>Subtotal / Total</span><b>{rp(total)}</b></p>
   <Link href={cart.length?'/checkout':'/#menu'} onClick={()=>setDrawer(false)} className="btn">{cart.length?'Checkout':'Lihat menu'}</Link></motion.aside>}</AnimatePresence>
  {prod&&<Detail p={prod} add={add} close={()=>setProd(null)}/>}
 </Ctx.Provider>;
}
