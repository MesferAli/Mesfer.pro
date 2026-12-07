'use client'

import React from 'react'
import Link from 'next/link'
import { Container } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'
import { getInsightBySlug } from '@/data/insights'
import { Header, Footer } from '@/components/sections'

function PostContent({ content, isRTL }: { content: string; isRTL: boolean }) {
  const paragraphs = content.split('\n\n')

  return (
    <div className="prose prose-invert prose-neutral max-w-none">
      {paragraphs.map((paragraph, index) => {
        if (paragraph.startsWith('## ')) {
          return (
            <h2 key={index} className="text-2xl font-semibold text-white mt-10 mb-4">
              {paragraph.replace('## ', '')}
            </h2>
          )
        }
        if (paragraph.startsWith('### ')) {
          return (
            <h3 key={index} className="text-xl font-medium text-white mt-8 mb-3">
              {paragraph.replace('### ', '')}
            </h3>
          )
        }
        if (paragraph.startsWith('- ')) {
          const items = paragraph.split('\n').filter((line) => line.startsWith('- '))
          return (
            <ul key={index} className={`list-disc ${isRTL ? 'pr-6' : 'pl-6'} my-4 space-y-2`}>
              {items.map((item, itemIndex) => (
                <li key={itemIndex} className="text-neutral-300">
                  {item.replace('- ', '')}
                </li>
              ))}
            </ul>
          )
        }
        if (paragraph.match(/^\d+\./)) {
          const items = paragraph.split('\n').filter((line) => line.match(/^\d+\./))
          return (
            <ol key={index} className={`list-decimal ${isRTL ? 'pr-6' : 'pl-6'} my-4 space-y-2`}>
              {items.map((item, itemIndex) => (
                <li key={itemIndex} className="text-neutral-300">
                  {item.replace(/^\d+\.\s*/, '')}
                </li>
              ))}
            </ol>
          )
        }
        return (
          <p key={index} className="text-neutral-300 leading-relaxed my-4">
            {paragraph}
          </p>
        )
      })}
    </div>
  )
}

export default function InsightPostClient({ slug }: { slug: string }) {
  const { language, t, isRTL } = useLanguage()
  const post = getInsightBySlug(slug)

  if (!post) {
    return (
      <>
        <Header />
        <main className="pt-24 pb-20 min-h-screen">
          <Container>
            <h1 className="text-2xl text-white mb-4">{t.insights.notFound}</h1>
            <Link href={language === 'ar' ? '/ar/insights' : '/insights'} className="text-neutral-400 hover:text-white">
              {t.insights.backToInsights}
            </Link>
          </Container>
        </main>
        <Footer />
      </>
    )
  }

  const title = post.title[language]
  const content = post.content[language]
  const dateStr = new Date(post.date).toLocaleDateString(
    language === 'ar' ? 'ar-SA' : 'en-US',
    { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' },
  )
  const insightsPath = language === 'ar' ? '/ar/insights' : '/insights'

  return (
    <>
      <Header />
      <main className="pt-24 pb-20 min-h-screen">
        <Container>
          <article className={`max-w-3xl ${isRTL ? 'text-right' : ''}`}>
            <div className="mb-8">
              <Link
                href={insightsPath}
                className="text-neutral-400 hover:text-white transition-colors duration-200 text-sm"
              >
                {t.insights.backToInsights}
              </Link>
            </div>
            <header className="mb-12">
              <h1 className="text-3xl lg:text-4xl font-semibold text-white mb-4">{title}</h1>
              <div className={`flex items-center gap-4 flex-wrap ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                <time dateTime={post.date} className="text-neutral-500">{dateStr}</time>
                <span className="px-3 py-1 text-sm bg-neutral-800 text-neutral-400 rounded-full">
                  {post.category}
                </span>
              </div>
            </header>
            <PostContent content={content} isRTL={isRTL} />
            <div className={`mt-12 pt-8 border-t border-neutral-800/50 ${isRTL ? 'text-right' : ''}`}>
              <Link href={insightsPath} className="text-neutral-400 hover:text-white transition-colors duration-200">
                {t.insights.backToInsights}
              </Link>
            </div>
          </article>
        </Container>
      </main>
      <Footer />
    </>
  )
}
