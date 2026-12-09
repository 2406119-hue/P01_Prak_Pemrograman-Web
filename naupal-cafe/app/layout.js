import './globals.css';
import Shop from '@/components/Shop';
export const metadata={title:'NAUPAL CAFE',description:'Kopi dan hidangan pilihan. Pesan online atau reservasi meja.'};
export default function Layout({children}){return <html lang="id"><body><Shop>{children}</Shop></body></html>}
