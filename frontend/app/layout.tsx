import './globals.css';
import type { Metadata } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import { Navbar } from '@/components/site/Navbar';
import Footer from '@/components/site/Footer';
import { ThemeProvider } from '@/lib/theme-context';
import { LanguageProvider } from '@/lib/language-context';
import AuthProvider from '@/components/site/AuthProvider';
import FeedbackWidget from '@/components/site/FeedbackWidget';
import { JsonLd } from '@/components/site/JsonLd';
import PageLoader from '@/components/site/PageLoader';
import { DEFAULT_OG_IMAGE, GOOGLE_SITE_VERIFICATION, SITE_NAME, SITE_URL } from '@/lib/site';
import { organizationSchema, websiteSchema } from '@/lib/seo';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const jetMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,
  title: {
    default: 'TASALLOT — Educational Center | English, German, Computer Skills',
    template: '%s | TASALLOT',
  },
  description:
    'Tasallot Educational Center offers quality, practical courses in English, German, computer science, programming, website design and development, and accounting.',
  keywords: [
    'Tasallot',
    'educational center',
    'English courses',
    'German language courses',
    'computer science',
    'programming courses',
    'web design',
    'accounting',
    'ICDL',
    'Herat',
    'مرکز آموزشی تسلط',
  ],
  authors: [{ name: 'Tasallot' }],
  creator: 'Tasallot',
  publisher: 'Tasallot',
  openGraph: {
    title: 'TASALLOT — Educational Center',
    description:
      'Quality, practical courses in English, German, computer science, programming, website design and accounting.',
    siteName: SITE_NAME,
    locale: 'en_US',
    alternateLocale: ['fa_IR'],
    type: 'website',
    url: '/',
    images: [{ url: DEFAULT_OG_IMAGE, alt: SITE_NAME }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TASALLOT — Educational Center',
    description: 'Quality, practical courses in English, German, computer science, programming, website design and accounting.',
    images: [DEFAULT_OG_IMAGE],
  },
  formatDetection: { telephone: false },
  ...(GOOGLE_SITE_VERIFICATION ? { verification: { google: GOOGLE_SITE_VERIFICATION } } : {}),
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  category: 'education',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FF5500',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('tasallot-theme');if(t!=='light')document.documentElement.classList.add('dark')}catch(e){document.documentElement.classList.add('dark')}",
          }}
        />
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${jetMono.variable} font-body antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-toxic-500 focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-widest focus:text-white"
        >
          Skip to main content
        </a>
        <PageLoader />
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: '.page-loader{display:none!important}' }} />
        </noscript>
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              <FeedbackWidget />
              <Navbar />
              <main id="main-content" className="overflow-x-clip pt-[var(--nav-h)]">{children}</main>
              <Footer />
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
