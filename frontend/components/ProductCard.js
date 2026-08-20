'use client';
import Link from 'next/link';
import { Heart, ShoppingCart } from 'lucide-react';
import { money } from '@/lib/config';
import { useStore } from './StoreProvider';
export default function ProductCard({product}){
 const {addToCart,toggleWishlist,wishlist}=useStore(); const sale=product.salePrice>0&&product.salePrice<product.regularPrice; const wished=wishlist.some(i=>i._id===product._id);
 return <article className="product-card">
   <div className="product-media"><Link href={`/product/${product.slug}`}><img src={product.images?.[0]||'/images/products/charger.svg'} alt={product.name}/></Link>{sale&&<span className="sale-badge">SALE</span>}<button className={`wish ${wished?'active':''}`} onClick={()=>toggleWishlist(product)}><Heart size={18} fill={wished?'currentColor':'none'}/></button></div>
   <div className="product-body"><div className="product-meta">{product.brand?.name||product.brandName||'Dream Space IT'}</div><Link href={`/product/${product.slug}`} className="product-title">{product.name}</Link><div className="price"><strong>{money(sale?product.salePrice:product.regularPrice)}</strong>{sale&&<del>{money(product.regularPrice)}</del>}</div><div className="stock">{product.stock>0?`${product.stock} in stock`:'Out of stock'}</div><div className="product-actions"><button disabled={product.stock<1} onClick={()=>addToCart(product,1)}><ShoppingCart size={17}/>Add to Cart</button><Link href={`/product/${product.slug}`} className="ghost-btn">Details</Link></div></div>
 </article>
}
