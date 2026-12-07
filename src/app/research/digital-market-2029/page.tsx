import type { Metadata } from 'next'
import MarketSurvey from '@/components/research/MarketSurvey'

export const metadata: Metadata = {
  title: { absolute: 'مستقبل السوق الرقمي السعودي 2029 | مسفر العتيبي' },
  description: 'نسخة تجريبية مغلقة لدراسة مستقلة حول توقعات السوق الرقمي السعودي.',
  alternates: {
    canonical: '/research/digital-market-2029',
    languages: { ar: '/research/digital-market-2029' },
  },
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
}

export default function ResearchPage() {
  return <MarketSurvey />
}
