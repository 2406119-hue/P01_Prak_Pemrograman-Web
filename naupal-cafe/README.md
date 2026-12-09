# NAUPAL CAFE
1. Buat project di supabase.com, jalankan `supabase/schema.sql` di SQL Editor.
2. Authentication > Users > Add user, lalu jalankan:
   insert into admins select id from auth.users where email='EMAIL_ADMIN';
3. Salin `.env.example` menjadi `.env.local`, isi URL dan anon key.
4. `npm install` lalu `npm run dev`. Pelanggan: http://localhost:3000, admin: /admin

Sebelum publik: ganti ulasan contoh, jam buka, foto, dan tambahkan anti-spam (captcha/rate limit).
