import type { Metadata } from 'next'

export const SITE_URL = 'https://mesfer.pro'
export const PERSON_ID = `${SITE_URL}/#person`

type Locale = 'en' | 'ar'

export function localizedMetadata({
  locale,
  title,
  description,
  englishPath,
  arabicPath,
}: {
  locale: Locale
  title: string
  description: string
  englishPath: string
  arabicPath: string
}): Metadata {
  const canonicalPath = locale === 'ar' ? arabicPath : englishPath

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: canonicalPath,
      languages: {
        en: englishPath,
        ar: arabicPath,
        'x-default': englishPath,
      },
    },
    openGraph: {
      type: 'website',
      url: canonicalPath,
      siteName: 'Mesfer Ali AlOtaibi',
      title,
      description,
      locale: locale === 'ar' ? 'ar_SA' : 'en_US',
      alternateLocale: locale === 'ar' ? ['en_US'] : ['ar_SA'],
    },
    robots: {
      index: true,
      follow: true,
    },
  }
}

export function articleStructuredData({
  locale,
  path,
  title,
  description,
  datePublished,
  category,
}: {
  locale: Locale
  path: string
  title: string
  description: string
  datePublished: string
  category: string
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: title,
    description,
    datePublished,
    inLanguage: locale === 'ar' ? 'ar' : 'en',
    articleSection: category,
    mainEntityOfPage: `${SITE_URL}${path}`,
    author: { '@id': PERSON_ID },
  }
}

export function personStructuredData(locale: Locale) {
  const isArabic = locale === 'ar'
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: isArabic ? 'مسفر علي العتيبي' : 'Mesfer Ali AlOtaibi',
    alternateName: isArabic ? 'Mesfer Ali AlOtaibi' : 'مسفر علي العتيبي',
    url: SITE_URL,
    jobTitle: isArabic
      ? 'خبير وقيادي في التطبيقات المؤسسية والتحول الرقمي'
      : 'Enterprise Applications & Digital Transformation Leader',
    description: isArabic
      ? 'تنفيذي تقنية المعلومات يركز على التطبيقات المؤسسية والتحول الرقمي، مع الذكاء الاصطناعي كتخصص داعم.'
      : 'IT executive focused on enterprise applications and digital transformation, with AI as a supporting specialty.',
    knowsAbout: [
      'Enterprise applications',
      'Digital transformation',
      'Systems integration',
      'Cloud adoption',
      'Application modernization',
      'Artificial intelligence',
    ],
  }
}

export function profilePageStructuredData(locale: Locale, path: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${SITE_URL}${path}#profile`,
    url: `${SITE_URL}${path}`,
    name:
      locale === 'ar'
        ? 'مسفر علي العتيبي — التطبيقات المؤسسية والتحول الرقمي'
        : 'Mesfer Ali AlOtaibi — Enterprise Applications & Digital Transformation',
    inLanguage: locale === 'ar' ? 'ar' : 'en',
    mainEntity: { '@id': PERSON_ID },
  }
}

export function jsonLdString(data: object) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
