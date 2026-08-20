'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Boxes, Gauge, LogOut, PackagePlus, Settings, ShoppingBag, Tags, Users, Megaphone, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
export default function AdminShell({children,title='Admin Panel'}){
 const path=usePathname(); const router=useRouter(); const [ready,setReady]=useState(false);
 useEffect(()=>{ const user=JSON.parse(localStorage.getItem('dsi_user')||'null'); const token=localStorage.getItem('dsi_token'); if(!token||user?.role!=='admin') router.replace('/admin/login'); else setReady(true);},[router]);
 if(!ready) return <div className="admin-loading">Checking admin session…</div>;
 const links=[['/admin',Gauge,'Dashboard'],['/admin/products',Boxes,'Products'],['/admin/products/new',PackagePlus,'Add Product'],['/admin/orders',ShoppingBag,'Orders'],['/admin/catalog',Tags,'Categories & Brands'],['/admin/customers',Users,'Customers'],['/admin/marketing',Megaphone,'Marketing & Reviews'],['/admin/admin-users',ShieldCheck,'Admin Users'],['/admin/settings',Settings,'Website Settings']];
 const logout=()=>{localStorage.removeItem('dsi_token');localStorage.removeItem('dsi_user');router.push('/admin/login')};
 return <div className="admin-wrap"><aside className="admin-side"><Link href="/admin" className="admin-logo"><img src="/images/dreamspace-logo.jpg"/><span>Dream Space IT<small>Commerce Admin</small></span></Link><nav>{links.map(([href,Icon,label])=><Link key={href} href={href} className={path===href?'active':''}><Icon size={18}/>{label}</Link>)}</nav><button onClick={logout}><LogOut size={18}/>Logout</button></aside><main className="admin-main"><div className="admin-top"><div><small>Dream Space IT</small><h1>{title}</h1></div><Link href="/" target="_blank" className="ghost-btn">View Store ↗</Link></div>{children}</main></div>
}
