import {createClient} from '@supabase/supabase-js';
export const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL||'http://localhost:54321',process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'missing');
export const rp=n=>'Rp'+Number(n).toLocaleString('id-ID');
export const CATS=['Signature Coffee','Non Coffee','Tea Collection','Main Course','Snacks','Dessert'];
export const DRINKS=CATS.slice(0,3);
export const img=(id,w=800)=>id?.startsWith('http')?id:`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;
export const validPhone=v=>/^(\+62|62|0)8\d{7,12}$/.test(v.replace(/[\s-]/g,''));
