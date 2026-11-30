import { LanguageProvider } from '@/lib/i18n'
import { jsonLdString, personStructuredData, profilePageStructuredData } from '@/lib/seo'
import {
  Header,
  Hero,
  About,
  Products,
  Expertise,
  Experience,
  Insights,
  Initiatives,
  Contributions,
  Contact,
  Footer,
} from '@/components/sections'

export default function Home() {
  return (
    <LanguageProvider initialLanguage="en" persistLanguage={false}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString({
            '@context': 'https://schema.org',
            '@graph': [
              personStructuredData('en'),
              profilePageStructuredData('en', '/'),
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
