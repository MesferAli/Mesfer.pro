'use client'

import React from 'react'
import Link from 'next/link'
import { Section, SectionTitle, Button } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Insights() {
  const { t, isRTL } = useLanguage()

  return (
    <Section id="insights" className="border-t border-neutral-800/50">
      <div className={`max-w-3xl ${isRTL ? 'text-right' : ''}`}>
        <SectionTitle>{t.insights.title}</SectionTitle>
        <p className="text-neutral-300 leading-relaxed mb-8">
          {t.insights.description}
        </p>
        <div className="mb-10">
          <h3 className="text-sm font-medium text-neutral-500 uppercase tracking-wide mb-4">
            {t.insights.topics}
          </h3>
          <div className={`flex flex-wrap gap-3 ${isRTL ? 'justify-end' : ''}`}>
            {t.insights.categories.map((category, index) => (
              <span
                key={index}
                className="px-4 py-2 text-sm text-neutral-400 border border-neutral-800 rounded-full"
              >
                {category}
              </span>
            ))}
          </div>
        </div>
        <Link href={isRTL ? '/ar/insights' : '/insights'}>
          <Button variant="secondary">
            {t.insights.readInsights}
          </Button>
        </Link>
      </div>
    </Section>
  )
}
