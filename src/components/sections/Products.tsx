'use client'

import React from 'react'
import { Section, SectionTitle } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Products() {
  const { t, isRTL } = useLanguage()

  return (
    <Section id="products" className="border-t border-neutral-800/50">
      <div className={isRTL ? 'text-right' : ''}>
        <SectionTitle>{t.products.title}</SectionTitle>
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl">
          {t.products.items.map((item, index) => (
            <a
              key={index}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-6 rounded-lg border border-neutral-800 bg-neutral-900/30 hover:border-neutral-600 hover:bg-neutral-900/50 transition-all duration-200 group"
            >
              <h3 className="text-xl font-semibold text-white mb-1 group-hover:text-neutral-100">
                {item.name}
              </h3>
              <p className="text-sm text-neutral-400 font-medium mb-3">
                {item.tagline}
              </p>
              <p className="text-neutral-500 text-sm leading-relaxed mb-4">
                {item.description}
              </p>
              <span className={`inline-flex items-center gap-1.5 text-sm text-neutral-400 group-hover:text-white transition-colors ${isRTL ? 'flex-row-reverse' : ''}`}>
                {isRTL ? 'زيارة' : 'Visit'}
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </span>
            </a>
          ))}
        </div>
      </div>
    </Section>
  )
}
