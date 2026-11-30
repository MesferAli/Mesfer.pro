import type { Metadata } from 'next'
import { Footer, Header } from '@/components/sections'
import { ExperienceLanding } from '@/components/experience/ExperienceLanding'
import { LanguageProvider } from '@/lib/i18n'
import { localizedMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedMetadata({
  locale: 'ar',
  title: 'خبرة مسفر علي العتيبي في التطبيقات المؤسسية والتحول الرقمي',
  description:
    'مجالات خبرة مسفر علي العتيبي في التطبيقات المؤسسية وتكامل الأنظمة والتحول السحابي وتحديث التطبيقات وحوكمة التقنية.',
  englishPath: '/experience',
  arabicPath: '/ar/experience',
})

export default function ArabicExperiencePage() {
  return (
    <LanguageProvider initialLanguage="ar" persistLanguage={false}>
      <Header />
      <ExperienceLanding locale="ar" />
      <Footer />
    </LanguageProvider>
  )
}
