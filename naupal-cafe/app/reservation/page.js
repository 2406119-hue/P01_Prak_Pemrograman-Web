'use client';
import {useState} from 'react';
import Field from '@/components/Form';
import {db,validPhone} from '@/lib/supabase';
const empty={name:'',phone:'',date:'',time:'',guests:2,note:''};
export default function Reservation(){
 const [f,setF]=useState(empty),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const bind=k=>({value:f[k],onChange:e=>setF({...f,[k]:e.target.value})});
 async function send(e){e.preventDefault();
  if(!validPhone(f.phone))return setMsg('Nomor WhatsApp tidak valid.');
  if(new Date(`${f.date}T${f.time}+07:00`)<new Date())return setMsg('Pilih waktu yang belum lewat.');
  setBusy(true);const {error}=await db.from('reservations').insert(f);setBusy(false);
  setMsg(error?'Reservasi gagal disimpan. Coba lagi.':'Reservasi tersimpan, menunggu konfirmasi admin.');if(!error)setF(empty);}
 return <div className="wrap !max-w-xl pb-24 pt-32"><h1 className="mb-6 text-4xl">Reservasi meja</h1><form onSubmit={send} className="space-y-4">
  <Field label="Nama pelanggan" required minLength={2} {...bind('name')}/><Field label="Nomor WhatsApp" type="tel" required {...bind('phone')}/>
  <Field label="Tanggal" type="date" required {...bind('date')}/><Field label="Jam (08.00–21.00 WIB)" type="time" min="08:00" max="21:00" required {...bind('time')}/>
  <Field label="Jumlah pengunjung" type="number" min="1" max="20" required {...bind('guests')}/><Field label="Catatan tambahan" as="textarea" {...bind('note')}/>
  <p role="status" className="text-royal">{msg}</p><button disabled={busy} className="btn w-full">Reserve Now</button></form></div>;
}
