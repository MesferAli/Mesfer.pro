import type { Metadata } from 'next'
import { headers } from 'next/headers'
import './globals.css'
import { SITE_URL } from '@/lib/seo'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Mesfer Ali AlOtaibi | Enterprise Applications & Digital Transformation',
    template: '%s | Mesfer Ali AlOtaibi',
  },
  description:
    'Mesfer Ali AlOtaibi is an IT executive focused on enterprise applications and digital transformation, with AI as a supporting specialty.',
  alternates: {
    canonical: '/',
    languages: {
      en: '/',
      ar: '/ar',
      'x-default': '/',
    },
  },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Mesfer Ali AlOtaibi',
    title: 'Mesfer Ali AlOtaibi | Enterprise Applications & Digital Transformation',
    description:
      'IT executive focused on enterprise applications and digital transformation, with AI as a supporting specialty.',
    locale: 'en_US',
    alternateLocale: ['ar_SA'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const locale = headers().get('x-site-locale') === 'ar' ? 'ar' : 'en'

  return (
    <html
      lang={locale}
      dir={locale === 'ar' ? 'rtl' : 'ltr'}
      className="scroll-smooth"
      suppressHydrationWarning
    >
      <body className="bg-neutral-950 text-neutral-100 antialiased">
        {children}
      </body>
    </html>
  )
}
