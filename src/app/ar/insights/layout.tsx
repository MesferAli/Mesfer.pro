import type { Metadata } from 'next'
import { LanguageProvider } from '@/lib/i18n'
import { localizedMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedMetadata({
  locale: 'ar',
  title: 'رؤى مسفر علي العتيبي في التطبيقات المؤسسية والتحول الرقمي',
  description:
    'مقالات ورؤى مسفر علي العتيبي حول الأنظمة المؤسسية والتحول الرقمي والحوكمة والتقنيات الداعمة.',
  englishPath: '/insights',
  arabicPath: '/ar/insights',
})

export default function ArabicInsightsLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider initialLanguage="ar" persistLanguage={false}>
      {children}
    </LanguageProvider>
  )
}
