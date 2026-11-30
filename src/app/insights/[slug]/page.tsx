import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import InsightPostClient from '@/components/insights/InsightPostClient'
import { getAllInsights, getInsightBySlug } from '@/data/insights'
import { articleStructuredData, jsonLdString, localizedMetadata } from '@/lib/seo'

type PageProps = { params: { slug: string } }

export function generateStaticParams() {
  return getAllInsights().map((post) => ({ slug: post.slug }))
}

export function generateMetadata({ params }: PageProps): Metadata {
  const post = getInsightBySlug(params.slug)
  if (!post) return { title: 'Article not found', robots: { index: false, follow: true } }

  const path = `/insights/${post.slug}`
  const base = localizedMetadata({
    locale: 'en',
    title: post.title.en,
    description: post.description.en,
    englishPath: path,
    arabicPath: `/ar${path}`,
  })

  return {
    ...base,
    openGraph: {
      type: 'article',
      url: path,
      siteName: 'Mesfer Ali AlOtaibi',
      title: post.title.en,
      description: post.description.en,
      locale: 'en_US',
      alternateLocale: ['ar_SA'],
      publishedTime: post.date,
      authors: ['Mesfer Ali AlOtaibi'],
    },
  }
}

export default function InsightArticlePage({ params }: PageProps) {
  const post = getInsightBySlug(params.slug)
  if (!post) notFound()

  const path = `/insights/${post.slug}`
  const structuredData = articleStructuredData({
    locale: 'en',
    path,
    title: post.title.en,
    description: post.description.en,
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
