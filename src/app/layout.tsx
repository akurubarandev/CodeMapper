import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/hooks/useTheme';
import { I18nProvider } from '@/hooks/useI18n';

const inter = Inter({ 
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'CodeMapper - Privacy-First Data Visualization',
  description: 'A privacy-first, client-side web application for data visualization and format conversion',
  keywords: ['data visualization', 'format conversion', 'privacy-first', 'client-side'],
  authors: [{ name: 'CodeMapper Team' }],
  creator: 'CodeMapper',
  publisher: 'CodeMapper',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://github.com/akurubarandev/CodeMapper'),
  openGraph: {
    title: 'CodeMapper - Privacy-First Data Visualization',
    description: 'A privacy-first, client-side web application for data visualization and format conversion',
    url: 'https://github.com/akurubarandev/CodeMapper',
    siteName: 'CodeMapper',
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CodeMapper - Privacy-First Data Visualization',
    description: 'A privacy-first, client-side web application for data visualization and format conversion',
    creator: '@akurubarandev',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className={`${inter.className} antialiased`}>
        <I18nProvider>
          <ThemeProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: '#363636',
                  color: '#fff',
                },
                success: {
                  duration: 3000,
                  iconTheme: {
                    primary: '#10B981',
                    secondary: '#fff',
                  },
                },
                error: {
                  duration: 5000,
                  iconTheme: {
                    primary: '#EF4444',
                    secondary: '#fff',
                  },
                },
              }}
            />
          </ThemeProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
