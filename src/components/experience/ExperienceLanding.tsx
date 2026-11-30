import Link from 'next/link'
import { Container } from '@/components/ui'
import { translations } from '@/lib/i18n'
import { jsonLdString, personStructuredData, profilePageStructuredData } from '@/lib/seo'

type Locale = 'en' | 'ar'

const copy = {
  en: {
    title: 'Enterprise Applications & Digital Transformation',
    intro:
      'Mesfer Ali AlOtaibi is an IT executive focused on enterprise applications and digital transformation. AI is a supporting specialty, applied where it serves organizational needs.',
    strengths: 'Experience areas',
    caseStudies: 'Case studies',
    caseNote:
      'Case study details and verified impact measures will be added after review. No unapproved metrics or client-identifying details are published.',
    home: 'Back to home',
    insights: 'Read insights',
  },
  ar: {
    title: 'التطبيقات المؤسسية والتحول الرقمي',
    intro:
      'مسفر علي العتيبي تنفيذي تقنية المعلومات وخبير وقيادي يركز على التطبيقات المؤسسية والتحول الرقمي. ويأتي الذكاء الاصطناعي تخصصاً داعماً يوظف عند ملاءمته لاحتياجات الجهات.',
    strengths: 'مجالات الخبرة',
    caseStudies: 'دراسات الحالة',
    caseNote:
      'ستضاف تفاصيل دراسات الحالة ومؤشرات الأثر المعتمدة بعد مراجعتها. لا تُنشر هنا أرقام غير معتمدة أو تفاصيل تكشف هوية الجهات.',
    home: 'العودة إلى الرئيسية',
    insights: 'قراءة الرؤى',
  },
}

export function ExperienceLanding({ locale }: { locale: Locale }) {
  const isArabic = locale === 'ar'
  const text = copy[locale]
  const experience = translations[locale].experience
  const path = isArabic ? '/ar/experience' : '/experience'

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString({
            '@context': 'https://schema.org',
            '@graph': [
              personStructuredData(locale),
              profilePageStructuredData(locale, path),
            ],
          }),
        }}
      />
      <main className="min-h-screen pt-28 pb-20">
        <Container>
          <article className={`max-w-4xl ${isArabic ? 'text-right' : ''}`}>
            <header className="mb-12">
              <p className="text-sm uppercase tracking-widest text-neutral-500 mb-4">
                {isArabic ? 'مسفر علي العتيبي' : 'Mesfer Ali AlOtaibi'}
              </p>
              <h1 className="text-3xl lg:text-5xl font-semibold text-white mb-6">
                {text.title}
              </h1>
              <p className="text-lg leading-relaxed text-neutral-400 max-w-3xl">
                {text.intro}
              </p>
            </header>

            <section aria-labelledby="experience-areas" className="mb-14">
              <h2 id="experience-areas" className="text-2xl font-semibold text-white mb-6">
                {text.strengths}
              </h2>
              <ul className="space-y-4">
                {experience.items.map((item) => (
                  <li
                    key={item}
                    className="border-s border-neutral-700 ps-5 py-1 text-neutral-300 leading-relaxed"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-sm text-neutral-500">
                {experience.confidential}
              </p>
            </section>

            <section
              aria-labelledby="case-studies"
              className="rounded-xl border border-neutral-800 bg-neutral-900/30 p-6 lg:p-8 mb-12"
            >
              <h2 id="case-studies" className="text-2xl font-semibold text-white mb-3">
                {text.caseStudies}
              </h2>
              <p className="text-neutral-400 leading-relaxed">{text.caseNote}</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2" aria-hidden="true">
                <div className="h-20 rounded-lg border border-dashed border-neutral-800" />
                <div className="h-20 rounded-lg border border-dashed border-neutral-800" />
              </div>
            </section>

            <nav aria-label={isArabic ? 'روابط ذات صلة' : 'Related pages'} className="flex flex-wrap gap-6">
              <Link
                href={isArabic ? '/ar' : '/'}
                className="text-neutral-300 hover:text-white underline underline-offset-4"
              >
                {text.home}
              </Link>
              <Link
                href={isArabic ? '/ar/insights' : '/insights'}
                className="text-neutral-300 hover:text-white underline underline-offset-4"
              >
                {text.insights}
              </Link>
            </nav>
          </article>
        </Container>
      </main>
    </>
  )
}
