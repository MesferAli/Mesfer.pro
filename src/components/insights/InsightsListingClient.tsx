'use client'

import React from 'react'
import Link from 'next/link'
import { Container } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'
import { getAllInsights } from '@/data/insights'
import { Header, Footer } from '@/components/sections'

export default function InsightsListingClient() {
  const { language, t, isRTL } = useLanguage()
  const insights = getAllInsights()

  return (
    <>
      <Header />
      <main className="pt-24 pb-20 min-h-screen">
        <Container>
          <header className={`mb-12 ${isRTL ? 'text-right' : ''}`}>
            <h1 className="text-3xl lg:text-4xl font-semibold text-white mb-4">
              {t.insights.title}
            </h1>
            <p className="text-neutral-400 max-w-2xl">{t.insights.description}</p>
          </header>
          <div className="grid gap-6">
            {insights.map((post) => {
              const [year, month, day] = post.date.split('-').map(Number)
              const date = new Date(Date.UTC(year, month - 1, day))
              return (
                <Link
                  key={post.slug}
                  href={language === 'ar' ? `/ar/insights/${post.slug}` : `/insights/${post.slug}`}
                  className={`block p-6 rounded-lg border border-neutral-800 bg-neutral-900/30 hover:border-neutral-700 transition-colors duration-200 ${isRTL ? 'text-right' : ''}`}
                >
                  <article>
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex-1">
                        <h2 className="text-xl font-medium text-white mb-2">
                          {post.title[language]}
                        </h2>
                        <p className="text-neutral-400 mb-4">
                          {post.description[language]}
                        </p>
                        <div className={`flex items-center gap-4 flex-wrap ${isRTL ? 'flex-row-reverse justify-end' : ''}`}>
                          <time dateTime={post.date} className="text-sm text-neutral-500">
                            {date.toLocaleDateString(language === 'ar' ? 'ar-SA' : 'en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              timeZone: 'UTC',
                            })}
                          </time>
                          <span className="px-3 py-1 text-xs bg-neutral-800 text-neutral-400 rounded-full">
                            {post.category}
                          </span>
                          {post.language !== 'both' && (
                            <span className="px-2 py-1 text-xs border border-neutral-700 text-neutral-500 rounded">
                              {post.language.toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              )
            })}
          </div>
          <div className={`mt-12 pt-8 border-t border-neutral-800/50 ${isRTL ? 'text-right' : ''}`}>
            <Link
              href={language === 'ar' ? '/ar' : '/'}
              className="text-neutral-400 hover:text-white transition-colors duration-200"
            >
              {t.insights.backToHome}
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  )
}
