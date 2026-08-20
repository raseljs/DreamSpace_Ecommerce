'use client';
import Link from 'next/link';
import { Headphones, PackageCheck, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import { api } from '@/lib/api';
import { useStore } from '@/components/StoreProvider';
const categories=['Charger','Airpods','Power Bank','Smart Watch','Cables','Network Accessories','Sound Equipment','Computer Accessories','Phone Cooler','Storage'];
export default function Home(){
 const {settings}=useStore(); const [products,setProducts]=useState([]),[banners,setBanners]=useState([]);
 useEffect(()=>{api('/products?featured=true&limit=12').then(d=>setProducts(d.products||[])).catch(()=>{});api('/banners').then(d=>setBanners(d.banners||[])).catch(()=>{});},[]);
 return <>
 <section className="hero"><div className="shell hero-grid"><div><span className="eyebrow">Dream Space IT • Gadget Store</span><h1>{settings.heroTitle}</h1><p>{settings.heroSubtitle}</p><div className="hero-actions"><Link className="primary" href="/shop">Shop Now</Link><Link className="secondary" href="/track-order">Track Order</Link></div></div><div className="hero-card"><div className="hero-mini"><img src="/images/products/headphone.svg"/><div><strong>Premium Audio</strong><span>Headphones, neckbands & speakers</span></div></div><div className="hero-mini"><img src="/images/products/charger.svg"/><strong>Fast Charging</strong></div><div className="hero-mini"><img src="/images/products/watch.svg"/><strong>Smart Wearables</strong></div></div></div></section>

 {banners.length>0&&<section className="section" style={{paddingBottom:0}}><div className="shell"><div style={{display:'grid',gridTemplateColumns:`repeat(${Math.min(banners.length,3)},1fr)`,gap:14}}>{banners.slice(0,3).map(b=><Link key={b._id} href={b.link||'/shop'} className="box" style={{minHeight:150,background:b.image?`linear-gradient(90deg,rgba(7,17,31,.86),rgba(7,17,31,.35)),url(${b.image}) center/cover`:'linear-gradient(135deg,#07111f,#1457d9)',color:'#fff'}}><small style={{color:'#9cc7ff'}}>PROMOTION</small><h3 style={{fontSize:24,margin:'10px 0 6px'}}>{b.title}</h3><p style={{color:'#c7d6e8',margin:0}}>{b.subtitle}</p></Link>)}</div></div></section>}
 <section className="info-strip"><div className="shell info-grid"><div className="info-item"><div className="info-icon"><ShieldCheck/></div><div><b>Quality Checked</b><span>Carefully selected gadgets</span></div></div><div className="info-item"><div className="info-icon"><Truck/></div><div><b>Nationwide Delivery</b><span>Dhaka & outside Dhaka</span></div></div><div className="info-item"><div className="info-icon"><RotateCcw/></div><div><b>Support First</b><span>Clear return assistance</span></div></div><div className="info-item"><div className="info-icon"><Headphones/></div><div><b>Direct Support</b><span>{settings.phone}</span></div></div></div></section>
 <section className="section"><div className="shell"><div className="section-head"><div><h2>Shop by Category</h2><p>Find the gadget you need faster.</p></div><Link href="/shop" className="view-link">View all →</Link></div><div className="category-grid">{categories.map((c,i)=><Link key={c} href={`/shop?category=${encodeURIComponent(c)}`} className="category-card"><div className="category-icon">{String(i+1).padStart(2,'0')}</div><div><b>{c}</b><small>Explore products</small></div></Link>)}</div></div></section>
 <section className="section" style={{paddingTop:0}}><div className="shell"><div className="section-head"><div><h2>Featured Products</h2><p>Popular gadgets selected for the home page.</p></div><Link href="/shop" className="view-link">View all products →</Link></div>{products.length?<div className="products-grid">{products.map(p=><ProductCard product={p} key={p._id}/>)}</div>:<div className="empty"><PackageCheck size={42}/><h2>Connect the backend to load products</h2><p>Run the backend seed command, then refresh this page.</p></div>}</div></section>
 </>
}
