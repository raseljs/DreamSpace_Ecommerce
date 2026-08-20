import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { StoreProvider } from '@/components/StoreProvider';
export const metadata={title:'Dream Space IT | Smart Gadget Store',description:'Original gadgets and accessories from Dream Space IT, Rupganj, Narayanganj.'};
export default function RootLayout({children}){return <html lang="en" suppressHydrationWarning><body suppressHydrationWarning><StoreProvider><Header/><main>{children}</main><Footer/></StoreProvider></body></html>}
