export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export const FALLBACK_SETTINGS = {
  siteName: 'Dream Space IT',
  phone: '01863840408',
  whatsapp: '01863840408',
  email: 'dreamspaceit.official@gmail.com',
  address: 'Rupganj, Narayanganj',
  facebook: 'https://facebook.com/dreamspaceit',
  currency: 'BDT',
  insideDhakaCharge: 100,
  outsideDhakaCharge: 150,
  bkashEnabled: true,
  nagadEnabled: true,
  bkashNumber: '',
  nagadNumber: '',
  heroTitle: 'Smart gadgets. Better everyday.',
  heroSubtitle: 'Original gadgets, transparent pricing and reliable support from Dream Space IT.'
};
export const money = (value = 0) => `৳${Number(value || 0).toLocaleString('en-BD')}`;

export const whatsappNumber = (value = '01863840408') => { const d=String(value).replace(/\D/g,''); return d.startsWith('0') ? `88${d}` : d; };
