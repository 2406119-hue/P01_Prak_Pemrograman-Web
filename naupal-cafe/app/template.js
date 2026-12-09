'use client';
import {motion} from 'framer-motion';
export default function T({children}){return <motion.main initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.45}}>{children}</motion.main>}
