import type { Metadata } from 'next'
import { Footer, Header } from '@/components/sections'
import { ExperienceLanding } from '@/components/experience/ExperienceLanding'
import { LanguageProvider } from '@/lib/i18n'
import { localizedMetadata } from '@/lib/seo'

export const metadata: Metadata = localizedMetadata({
  locale: 'en',
  title: 'Enterprise Applications & Digital Transformation Experience',
  description:
    'Experience areas of Mesfer Ali AlOtaibi in enterprise applications, systems integration, cloud transformation, application modernization, and technology governance.',
  englishPath: '/experience',
  arabicPath: '/ar/experience',
})

export default function ExperiencePage() {
  return (
    <LanguageProvider initialLanguage="en">
      <Header />
      <ExperienceLanding locale="en" />
      <Footer />
    </LanguageProvider>
  )
}
