'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Facebook, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from './StoreProvider';
export default function Footer(){
 const {settings}=useStore(); const pathname=usePathname(); if(pathname?.startsWith('/admin')) return null;
 return <footer className="footer"><div className="shell footer-grid">
   <div><div className="footer-brand"><img src="/images/dreamspace-logo.jpg"/><div><strong>Dream Space IT</strong><span>Smart Gadget Store</span></div></div><p>Reliable gadgets, transparent pricing and customer-first support.</p></div>
   <div><h4>Quick links</h4><Link href="/shop">Shop</Link><Link href="/track-order">Track Order</Link><Link href="/account">My Account</Link><Link href="/wishlist">Wishlist</Link></div>
   <div><h4>Policies</h4><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms & Conditions</Link><Link href="/refund">Return & Refund</Link></div>
   <div><h4>Contact</h4><span><Phone size={16}/>{settings.phone}</span><span><Mail size={16}/>{settings.email}</span><span><MapPin size={16}/>{settings.address}</span><a href={settings.facebook} target="_blank"><Facebook size={16}/>Facebook</a></div>
 </div><div className="shell footer-bottom">© {new Date().getFullYear()} Dream Space IT. All rights reserved.</div></footer>
}
