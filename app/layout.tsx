import type { Metadata } from 'next';
import './globals.css';
import Providers from '@/components/Providers';
import SkyBackground from '@/components/SkyBackground';
import TopBar from '@/components/TopBar';

const description = 'Bé học tiếng Anh qua bản đồ phiêu lưu: hình ảnh dễ thương, nghe phát âm, nói theo và trò chơi vui nhộn.';

// Absolute URL for share images: set NEXT_PUBLIC_SITE_URL for a custom domain; on Vercel the project URL is used.
const site =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: 'Happy English – Bé vui học tiếng Anh',
  description,
  manifest: '/manifest.webmanifest',
  themeColor: '#7dd3fc',
  appleWebApp: { capable: true, title: 'Happy English', statusBarStyle: 'default' },
  openGraph: { title: 'Happy English – Bé vui học tiếng Anh', description, type: 'website', locale: 'vi_VN', siteName: 'Happy English' },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers>
          <SkyBackground />
          <TopBar />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
