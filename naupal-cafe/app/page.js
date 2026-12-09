'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {motion} from 'framer-motion';
import {Card,Photo} from '@/components/Shop';
import {db,CATS,img} from '@/lib/supabase';
const H=({children})=><h2 className="mb-10 text-4xl md:text-5xl">{children}</h2>;
export default function Home(){
 const [items,setItems]=useState(null),[cat,setCat]=useState(CATS[0]),[err,setErr]=useState('');
 useEffect(()=>{db.from('products').select('*').eq('active',true).order('id').then(({data,error})=>{setItems(data||[]);if(error)setErr('Menu belum bisa dimuat. Periksa koneksi lalu muat ulang.')})},[]);
 const grid=list=><div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">{list.map(p=><Card key={p.id} p={p}/>)}</div>;
 return <>
  <section className="relative flex min-h-screen items-end bg-navy bg-cover bg-center pb-20 pt-28 text-white" style={{backgroundImage:`linear-gradient(0deg,rgba(8,27,51,.96),rgba(16,43,78,.5)),url(${img('1554118811-1e0d58224f24',1800)})`}}>
   <motion.div initial={{y:40,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:.9}} className="wrap w-full">
    <h1 className="max-w-4xl text-5xl leading-[1.05] md:text-8xl">A Perfect Blend of Taste &amp; Elegance.</h1>
    <div className="mt-10 flex flex-col gap-6 border-t border-sky/40 pt-6 md:flex-row md:justify-between"><p className="max-w-md font-light text-ice">Discover the art of coffee, crafted with passion and served with perfection.</p>
    <div className="flex flex-wrap gap-3"><a href="#menu" className="btn">Explore Menu</a><Link href="/reservation" className="btn !bg-white/10 backdrop-blur">Book a Table</Link></div></div></motion.div></section>
  <section id="about" className="wrap grid items-center gap-12 py-28 md:grid-cols-2"><Photo id="1495474472287-4d71bcdd2085" alt="Secangkir kopi" className="aspect-[3/4] rounded-t-full"/><div><H>About Our Cafe</H><p className="leading-8">Naupal Cafe adalah ruang tenang untuk menikmati kopi yang diseduh teliti, hidangan hangat, dan percakapan yang tidak terburu-buru.</p></div></section>
  {err&&<p className="wrap text-royal">{err}</p>}
  <section className="bg-ice py-24"><div className="wrap"><H>Best Seller</H>{items?grid(items.filter(p=>p.bestseller).slice(0,4)):<p className="animate-pulse">Memuat menu…</p>}</div></section>
  <section id="menu" className="wrap scroll-mt-24 py-24"><H>Our Signature Menu</H>
   <div className="mb-10 flex flex-wrap gap-2">{CATS.map(c=><button key={c} onClick={()=>setCat(c)} className={'rounded-full border px-5 py-2 text-sm transition '+(c===cat?'border-navy bg-navy text-white':'border-sky hover:bg-ice')}>{c}</button>)}</div>{grid((items||[]).filter(p=>p.category===cat))}</section>
  <section className="bg-gradient-to-br from-navy to-midnight py-24 text-white"><div className="wrap"><H>Why Choose Us</H><div className="grid gap-8 md:grid-cols-3">{[['Diseduh saat dipesan','Setiap cangkir dibuat setelah pesananmu masuk.'],['Pesan tanpa antre','Pilih dari meja atau ambil untuk dibawa.'],['Ruang yang nyaman','Cocok untuk bekerja, berkumpul, atau jeda sejenak.']].map(([a,b])=><div key={a} className="rounded-3xl border border-white/15 bg-white/5 p-8 backdrop-blur"><h3 className="text-2xl">{a}</h3><p className="mt-3 text-sky">{b}</p></div>)}</div></div></section>
  <section className="wrap py-24"><H>Customer Reviews</H><div className="grid gap-10 md:grid-cols-3">{[['Kopinya seimbang dan tempatnya tenang.','Rina'],['Pesan online-nya cepat dan jelas.','Dimas'],['Dessert-nya jadi alasan saya kembali.','Salsa']].map(([q,n])=><blockquote key={n}><p className="font-display text-2xl">“{q}”</p><footer className="mt-3 text-sm text-royal">{n} (contoh ulasan)</footer></blockquote>)}</div></section>
  <section className="bg-ice py-24 text-center"><div className="wrap"><H>Reservation</H><Link href="/reservation" className="btn">Reserve Now</Link></div></section>
  <section className="wrap py-24"><H>Instagram Gallery</H><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{['1509042239860-f550ce710b93','1501339847302-ac426a4a7cbb','1447933601403-0c6688de566e','1442512595331-e89e73853f31'].map(i=><div key={i} className="group overflow-hidden rounded-2xl"><Photo id={i} alt="Suasana kafe" className="aspect-square"/></div>)}</div></section>
 </>;
}
