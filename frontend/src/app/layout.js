import localFont from 'next/font/local';
import './globals.css';
import './shop.css';
import { store } from '@/lib/store';
import ClientProviders from '@/components/layout/ClientProviders';

const heading = localFont({
  src: '../../public/fonts/bricolage-grotesque.woff2',
  variable: '--shop-heading',
  weight: '400 800',
  display: 'swap',
});

const body = localFont({
  src: '../../public/fonts/dm-sans.woff2',
  variable: '--shop-body',
  weight: '400 800',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL(store.url),
  title: "Neerza Amul Ice Cream Parlour | Fresh Dairy & Ice Cream in Jaipur",
  description:
    "Order fresh Amul ice cream, milk, butter, cheese, paneer, ghee and more from Neerza Amul Ice Cream Parlour, Mansarovar, Jaipur. Browse products and order via WhatsApp.",
  keywords:
    "Amul, ice cream, dairy, milk, butter, cheese, paneer, ghee, Jaipur, Mansarovar, Neerza",
  openGraph: {
    title: "Neerza Amul Ice Cream Parlour",
    description: "Fresh Amul dairy products & ice cream in Mansarovar, Jaipur",
    type: "website",
    locale: "en_IN",
    siteName: store.name,
    images: ['/images/catalog/amul-belgian-chocolate-tricone.png'],
  },
  robots: "index, follow",
  // The code Google Search Console gives you, set on Vercel.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ED1C24",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${heading.variable} ${body.variable}`}>
      <body className="min-h-screen flex flex-col antialiased">
        <ClientProviders>{children}</ClientProviders>
      </body>
    </html>
  );
}
