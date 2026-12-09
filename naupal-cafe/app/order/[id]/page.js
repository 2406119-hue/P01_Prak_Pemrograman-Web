'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {db,rp} from '@/lib/supabase';
export default function Order({params}){
 const [o,setO]=useState(null),[msg,setMsg]=useState('Memuat pesanan…');
 useEffect(()=>{const load=async()=>{const {data,error}=await db.rpc('get_order',{oid:params.id});if(data)setO(data);else setMsg(error?'Status belum bisa dimuat.':'Pesanan tidak ditemukan.')};load();const t=setInterval(load,8000);return()=>clearInterval(t)},[params.id]);
 return <div className="wrap min-h-[70vh] pb-24 pt-36 text-center">{o?<><h1 className="text-4xl">Pesanan diterima</h1><p className="mt-6 font-display text-3xl text-royal">{o.code}</p><p className="mt-4">Status: <b>{o.status}</b></p><p>Total: {rp(o.total)}</p></>:<p>{msg}</p>}<Link href="/#menu" className="btn mt-8">Kembali ke menu</Link></div>;
}
