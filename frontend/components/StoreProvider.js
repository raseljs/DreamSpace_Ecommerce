'use client';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import { FALLBACK_SETTINGS } from '@/lib/config';

const StoreContext = createContext(null);
export function StoreProvider({ children }) {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [user, setUser] = useState(null);
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem('dsi_cart') || '[]'));
      setWishlist(JSON.parse(localStorage.getItem('dsi_wishlist') || '[]'));
      setUser(JSON.parse(localStorage.getItem('dsi_user') || 'null'));
    } catch {}
    api('/settings').then(d => setSettings({ ...FALLBACK_SETTINGS, ...(d.settings || {}) })).catch(() => {});
  }, []);
  useEffect(() => { if (typeof window !== 'undefined') localStorage.setItem('dsi_cart', JSON.stringify(cart)); }, [cart]);
  useEffect(() => { if (typeof window !== 'undefined') localStorage.setItem('dsi_wishlist', JSON.stringify(wishlist)); }, [wishlist]);
  const addToCart = (product, qty = 1) => setCart(prev => {
    const found = prev.find(i => i._id === product._id);
    if (found) return prev.map(i => i._id === product._id ? { ...i, qty: Math.min((i.qty || 1) + qty, product.stock || 99) } : i);
    return [...prev, { ...product, qty }];
  });
  const updateQty = (id, qty) => setCart(prev => prev.map(i => i._id === id ? { ...i, qty: Math.max(1, Number(qty)) } : i));
  const removeFromCart = id => setCart(prev => prev.filter(i => i._id !== id));
  const clearCart = () => setCart([]);
  const toggleWishlist = product => setWishlist(prev => prev.some(i => i._id === product._id) ? prev.filter(i => i._id !== product._id) : [...prev, product]);
  const login = (token, nextUser) => { localStorage.setItem('dsi_token', token); localStorage.setItem('dsi_user', JSON.stringify(nextUser)); setUser(nextUser); };
  const logout = () => { localStorage.removeItem('dsi_token'); localStorage.removeItem('dsi_user'); setUser(null); };
  const value = useMemo(() => ({ settings, setSettings, cart, addToCart, updateQty, removeFromCart, clearCart, wishlist, toggleWishlist, user, login, logout }), [settings, cart, wishlist, user]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
export const useStore = () => useContext(StoreContext);
