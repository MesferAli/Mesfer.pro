import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import InsightPostClient from '@/components/insights/InsightPostClient'
import { getAllInsights, getInsightBySlug } from '@/data/insights'
import { articleStructuredData, jsonLdString, localizedMetadata } from '@/lib/seo'

type PageProps = { params: { slug: string } }

export function generateStaticParams() {
  return getAllInsights()
    .filter((post) => post.language !== 'en')
    .map((post) => ({ slug: post.slug }))
}

export function generateMetadata({ params }: PageProps): Metadata {
  const post = getInsightBySlug(params.slug)
  if (!post || post.language === 'en') {
    return { title: 'المقال غير موجود', robots: { index: false, follow: true } }
  }

  const path = `/ar/insights/${post.slug}`
  const base = localizedMetadata({
    locale: 'ar',
    title: post.title.ar,
    description: post.description.ar,
    englishPath: `/insights/${post.slug}`,
    arabicPath: path,
  })

  return {
    ...base,
    openGraph: {
      type: 'article',
      url: path,
      siteName: 'Mesfer Ali AlOtaibi',
      title: post.title.ar,
      description: post.description.ar,
      locale: 'ar_SA',
      alternateLocale: ['en_US'],
      publishedTime: post.date,
      authors: ['مسفر علي العتيبي'],
    },
  }
}

export default function ArabicInsightArticlePage({ params }: PageProps) {
  const post = getInsightBySlug(params.slug)
  if (!post || post.language === 'en') notFound()

  const path = `/ar/insights/${post.slug}`
  const structuredData = articleStructuredData({
    locale: 'ar',
    path,
    title: post.title.ar,
    description: post.description.ar,
    datePublished: post.date,
    category: post.category,
  })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(structuredData) }}
      />
      <InsightPostClient slug={post.slug} />
    </>
  )
}
