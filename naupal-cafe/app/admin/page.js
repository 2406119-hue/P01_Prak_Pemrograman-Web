'use client';
import {useEffect,useState} from 'react';
import Field from '@/components/Form';
import {db,rp,CATS} from '@/lib/supabase';
const STATUS=['Diterima','Diproses','Siap','Selesai','Dibatalkan'];
const blank={name:'',description:'',price:'',category:CATS[0],image:''};
export default function Admin(){
 const [ok,setOk]=useState(false),[d,setD]=useState({orders:[],res:[],products:[]}),[tab,setTab]=useState('Pesanan'),[err,setErr]=useState(''),[cred,setCred]=useState({email:'',password:''}),[np,setNp]=useState(blank);
 async function load(){const {data:admin}=await db.rpc('is_admin');setOk(!!admin);if(!admin)return;
  const [o,r,p]=await Promise.all(['orders','reservations','products'].map(t=>db.from(t).select('*').order('id',{ascending:false}).limit(1000)));
  setD({orders:(o.data||[]).sort((a,b)=>b.created_at.localeCompare(a.created_at)),res:r.data||[],products:p.data||[]});}
 useEffect(()=>{load();const t=setInterval(load,15000);return()=>clearInterval(t)},[]);
 async function run(q){const {error}=await q;setErr(error?error.message:'');load();return !error}
 async function login(e){e.preventDefault();const {error}=await db.auth.signInWithPassword(cred);if(error)return setErr('Email atau kata sandi salah.');const {data}=await db.rpc('is_admin');setErr(data?'':'Akun ini bukan admin.');load()}
 if(!ok)return <form onSubmit={login} className="mx-auto mt-32 max-w-sm space-y-4 px-5"><h1 className="text-3xl">Login admin</h1>{['email','password'].map(k=><Field key={k} label={k==='email'?'Email':'Kata sandi'} type={k} required value={cred[k]} onChange={e=>setCred({...cred,[k]:e.target.value})}/>)}<p className="text-royal">{err}</p><button className="btn w-full">Masuk</button></form>;
 const paid=d.orders.filter(o=>o.status==='Selesai');
 const daily=paid.reduce((a,o)=>{const k=new Date(o.created_at).toLocaleDateString('id-ID',{timeZone:'Asia/Jakarta'});a[k]=(a[k]||0)+o.total;return a},{});
 const max=Math.max(1,...Object.values(daily));
 const row='flex flex-wrap items-center justify-between gap-3 border-b border-ice py-4';
 const pick=(table,x,list)=><select aria-label="Status" className="field !w-40" value={x.status} onChange={e=>run(db.from(table).update({status:e.target.value}).eq('id',x.id))}>{list.map(s=><option key={s}>{s}</option>)}</select>;
 return <div className="wrap py-8"><div className="flex justify-between"><h1 className="text-3xl">Dashboard admin</h1><button onClick={async()=>{await db.auth.signOut();setOk(false)}}>Keluar</button></div>
  <div className="my-6 grid gap-4 sm:grid-cols-3">{[['Total pesanan',d.orders.length],['Total pendapatan',rp(paid.reduce((s,o)=>s+o.total,0))],['Pesanan selesai',paid.length]].map(([a,b])=><div key={a} className="rounded-2xl bg-navy p-6 text-white"><p className="text-sky">{a}</p><p className="text-3xl">{b}</p></div>)}</div>
  <div className="flex flex-wrap gap-2">{['Pesanan','Reservasi','Produk','Laporan'].map(t=><button key={t} className={'rounded-full px-5 py-2 '+(t===tab?'bg-royal text-white':'bg-ice')} onClick={()=>setTab(t)}>{t}</button>)}</div><p className="text-royal">{err}</p>
  {tab==='Pesanan'&&d.orders.map(o=><div key={o.id} className={row}><div><b>{o.code}</b> {o.name} ({o.phone})<p className="text-sm">{o.type} {o.table_no&&'meja '+o.table_no} | {o.payment} | {rp(o.total)}</p><p className="text-sm">{o.items.map(i=>`${i.qty}× ${i.name} ${i.size} ${i.note||''}`).join(', ')} {o.note}</p></div>{pick('orders',o,STATUS)}</div>)}
  {tab==='Reservasi'&&d.res.map(r=><div key={r.id} className={row}><div><b>{r.name}</b> ({r.phone})<p className="text-sm">{r.date} {r.time}, {r.guests} orang. {r.note}</p></div>{pick('reservations',r,['Menunggu','Dikonfirmasi','Dibatalkan'])}</div>)}
  {tab==='Produk'&&<><form className="my-5 grid gap-3 md:grid-cols-3" onSubmit={async e=>{e.preventDefault();if(await run(db.from('products').insert(np)))setNp(blank)}}>{[['name','Nama'],['description','Deskripsi'],['price','Harga'],['image','URL foto']].map(([k,l])=><Field key={k} label={l} required type={k==='price'?'number':k==='image'?'url':'text'} min="0" value={np[k]} onChange={e=>setNp({...np,[k]:e.target.value})}/>)}<Field label="Kategori" as="select" value={np.category} onChange={e=>setNp({...np,category:e.target.value})}>{CATS.map(c=><option key={c}>{c}</option>)}</Field><button className="btn">Tambah produk</button></form>
   {d.products.map(p=><div key={p.id} className={row}><span>{p.name} ({p.category})</span><div className="flex gap-3"><button onClick={()=>{const v=prompt('Harga baru',p.price);if(v)run(db.from('products').update({price:Number(v)}).eq('id',p.id))}}>{rp(p.price)} ubah</button><button onClick={()=>run(db.from('products').update({active:!p.active}).eq('id',p.id))}>{p.active?'Sembunyikan':'Tampilkan'}</button></div></div>)}</>}
  {tab==='Laporan'&&(paid.length?Object.entries(daily).map(([k,v])=><div key={k} className="mt-4"><p>{k}: {rp(v)}</p><div className="h-3 rounded-full bg-royal" style={{width:v/max*100+'%'}}/></div>):<p className="mt-5">Laporan terisi setelah ada pesanan berstatus Selesai.</p>)}
 </div>;
}
