import type { Metadata } from 'next';
import { Montserrat, Prata } from 'next/font/google';

// Гарчиг — өндөр контрасттай serif. Prata нь Ү, Ө зэрэг монгол үсэгтэй
// (cyrillic-ext), Playfair-д эдгээр үсэг байхгүй.
const prata = Prata({
  weight: '400',
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  display: 'swap',
  variable: '--font-serif',
});

// Үндсэн текст — цэвэр sans
const montserrat = Montserrat({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  display: 'swap',
  variable: '--font-mont',
});

/* Линк хуваалцахад (Messenger, Facebook, …) гарах гарчиг ба тайлбар.
   Зураг нь энэ хавтсан дахь opengraph-image.tsx — үндсэн сайтынхыг дарна. */
const TITLE = 'Шинэ жилийн үдэшлэг — Гэр бүлийн урилга';
const DESCRIPTION =
  '2027.01.01, Баасан гараг, орой 16:00 · Clubhouse Ulaanbaatar Karaoke, Penthouse өрөө (SANSAR Center, 6 давхар). Шинэ оны анхны өдрийг гэр бүлээрээ хамтдаа тэмдэглэцгээе!';

export const metadata: Metadata = {
  // absolute: үндсэн layout-ын "%s — Manalaa" загварыг хэрэглэхгүй
  title: { absolute: TITLE },
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: '/invite',
    siteName: 'Шинэ жилийн урилга',
    locale: 'mn_MN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: { index: false, follow: false },
};

export default function InviteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${prata.variable} ${montserrat.variable}`}>
      {/* This page stands alone — hide the portfolio chrome coming from the root layout */}
      <style>{`
        body > header,
        body > main > footer,
        .synthwave-bg { display: none !important; }
        html, body { background: #6e0f19 !important; }
      `}</style>
      {children}
    </div>
  );
}
