import type { Metadata } from 'next'
import { LanguageProvider } from '@/lib/i18n'
import { localizedMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedMetadata({
  locale: 'en',
  title: 'Insights on Enterprise Applications & Digital Transformation',
  description:
    'Articles and perspectives by Mesfer Ali AlOtaibi on enterprise systems, digital transformation, governance, and supporting technology specialties.',
  englishPath: '/insights',
  arabicPath: '/ar/insights',
})

export default function InsightsLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider initialLanguage="en" persistLanguage={false}>
      {children}
    </LanguageProvider>
  )
}
