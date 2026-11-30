import type { Metadata } from 'next'
import {
  About,
  Contact,
  Contributions,
  Experience,
  Expertise,
  Footer,
  Header,
  Hero,
  Initiatives,
  Insights,
  Products,
} from '@/components/sections'
import { LanguageProvider } from '@/lib/i18n'
import {
  jsonLdString,
  localizedMetadata,
  personStructuredData,
  profilePageStructuredData,
} from '@/lib/seo'

export const metadata: Metadata = localizedMetadata({
  locale: 'ar',
  title: 'مسفر علي العتيبي | خبير وقيادي في التطبيقات المؤسسية والتحول الرقمي',
  description:
    'مسفر علي العتيبي، تنفيذي تقنية المعلومات وقيادي في التطبيقات المؤسسية والتحول الرقمي، والذكاء الاصطناعي تخصص داعم.',
  englishPath: '/',
  arabicPath: '/ar',
})

export default function ArabicHome() {
  return (
  <LanguageProvider initialLanguage="ar" persistLanguage={false}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString({
            '@context': 'https://schema.org',
            '@graph': [
              personStructuredData('ar'),
              profilePageStructuredData('ar', '/ar'),
            ],
          }),
        }}
      />
      <Header />
      <main>
        <Hero />
        <About />
        <Products />
        <Expertise />
        <Experience />
        <Insights />
        <Initiatives />
        <Contributions />
        <Contact />
      </main>
      <Footer />
    </LanguageProvider>
  )
}
