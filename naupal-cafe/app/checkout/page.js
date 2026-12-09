'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import Field from '@/components/Form';
import {useShop,price} from '@/components/Shop';
import {db,rp,validPhone} from '@/lib/supabase';
export default function Checkout(){
 const {cart,total,clear,ready}=useShop(),router=useRouter();
 const [f,setF]=useState({name:'',phone:'',type:'Dine In',table:'',note:'',payment:'Bayar di kasir'}),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
 const bind=k=>({value:f[k],onChange:e=>setF({...f,[k]:e.target.value})});
 async function send(e){e.preventDefault();
  if(f.name.trim().length<2)return setErr('Isi nama minimal 2 huruf.');
  if(!validPhone(f.phone))return setErr('Nomor WhatsApp tidak valid, contoh 081234567890.');
  setBusy(true);setErr('');
  const {data,error}=await db.rpc('place_order',{p:{...f,items:cart.map(({id,size,qty,note})=>({id,size,qty,note}))}});
  if(error){setBusy(false);return setErr('Pesanan gagal dikirim: '+error.message)}
  router.push('/order/'+data);clear();}
 return <div className="wrap grid gap-10 pb-24 pt-32 md:grid-cols-5"><form onSubmit={send} className="space-y-4 md:col-span-3"><h1 className="text-4xl">Checkout</h1>
  <Field label="Nama pelanggan" required {...bind('name')}/><Field label="Nomor WhatsApp" type="tel" required {...bind('phone')}/>
  <Field label="Tipe pesanan" as="select" {...bind('type')}><option>Dine In</option><option>Take Away</option></Field>
  {f.type==='Dine In'&&<Field label="Nomor meja" type="number" min="1" max="50" required {...bind('table')}/>}
  <Field label="Catatan pesanan" as="textarea" {...bind('note')}/>
  <Field label="Metode pembayaran" as="select" {...bind('payment')}><option>Bayar di kasir</option><option>QRIS di kasir</option></Field>
  {err&&<p role="alert" className="text-royal">{err}</p>}<button className="btn w-full" disabled={busy||!ready||!cart.length}>{busy?'Mengirim…':'Buat pesanan'}</button></form>
  <aside className="h-fit rounded-3xl bg-ice p-7 md:col-span-2"><h2 className="text-2xl">Ringkasan pesanan</h2>{cart.map((i,n)=><p key={n} className="mt-3 flex justify-between gap-3 text-sm"><span>{i.qty}× {i.name} ({i.size})</span>{rp(price(i)*i.qty)}</p>)}<p className="mt-6 flex justify-between border-t border-sky pt-4 font-semibold">Total pembayaran<span>{rp(total)}</span></p></aside></div>;
}
