'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Heart, Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import { useState } from 'react';
import { useStore } from './StoreProvider';

export default function Header() {
  const { settings, cart, wishlist, user } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const router = useRouter(); const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;
  const submit = e => { e.preventDefault(); if (q.trim()) router.push(`/shop?q=${encodeURIComponent(q.trim())}`); };
  return <>
    <div className="topbar"><div className="shell topbar-inner"><span>Original gadgets • Fast support</span><span>{settings.phone} · {settings.email}</span></div></div>
    <header className="header">
      <div className="shell header-main">
        <Link href="/" className="brand"><img src="/images/dreamspace-logo.jpg" alt="Dream Space IT"/><div><strong>Dream Space IT</strong><small>Smart Gadget Store</small></div></Link>
        <form className="search" onSubmit={submit}><Search size={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search gadgets, brands, categories..."/><button>Search</button></form>
        <div className="head-actions">
          <Link href="/wishlist" className="icon-btn" aria-label="Wishlist"><Heart size={21}/>{wishlist.length>0&&<b>{wishlist.length}</b>}</Link>
          <Link href={user?'/account':'/login'} className="icon-btn" aria-label="Account"><User size={21}/></Link>
          <Link href="/cart" className="icon-btn" aria-label="Cart"><ShoppingCart size={21}/>{cart.length>0&&<b>{cart.reduce((s,i)=>s+(i.qty||1),0)}</b>}</Link>
          <button className="mobile-menu" onClick={()=>setOpen(v=>!v)}>{open?<X/>:<Menu/>}</button>
        </div>
      </div>
      <nav className={`nav ${open?'open':''}`}><div className="shell nav-inner">
        <Link href="/" onClick={()=>setOpen(false)}>Home</Link><Link href="/shop" onClick={()=>setOpen(false)}>Shop</Link><Link href="/shop?category=Charger" onClick={()=>setOpen(false)}>Charger</Link><Link href="/shop?category=Airpods" onClick={()=>setOpen(false)}>Airpods</Link><Link href="/shop?category=Smart%20Watch" onClick={()=>setOpen(false)}>Smart Watch</Link><Link href="/shop?category=Power%20Bank" onClick={()=>setOpen(false)}>Power Bank</Link><Link href="/track-order" onClick={()=>setOpen(false)}>Track Order</Link><Link href="/contact" onClick={()=>setOpen(false)}>Contact</Link>
      </div></nav>
    </header>
  </>;
}
