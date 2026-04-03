import type { Metadata } from 'next';
import { DM_Sans } from 'next/font/google';
import './globals.css';
import GlobalLoader from '../components/GlobalLoader';  // <‑‑ NEW

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-dm-sans',
});

export const metadata: Metadata = {
  title: 'Zolvo',
  description: 'Zolvo – Service Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={dmSans.variable}>
      <body suppressHydrationWarning>
        {/* Global loading overlay – appears on every hard refresh */}
        <GlobalLoader />

        {/* ---- Your actual page content ---- */}
        {children}
      </body>
    </html>
  );
}