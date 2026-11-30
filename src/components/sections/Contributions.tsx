'use client'

import React from 'react'
import { Section, SectionTitle } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Contributions() {
  const { t, isRTL } = useLanguage()

  return (
    <Section id="contributions" className="border-t border-neutral-800/50">
      <div className={isRTL ? 'text-right' : ''}>
        <SectionTitle>{t.contributions.title}</SectionTitle>
        <div className="max-w-3xl">
          {t.contributions.items.map((item, index) => (
            <a 
              key={index}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-6 rounded-lg border border-neutral-800 bg-neutral-900/30 hover:border-neutral-700 transition-colors duration-200 group"
            >
              <h3 className="text-lg font-medium text-white mb-2 group-hover:text-neutral-200">
                {item.title}
              </h3>
              <p className="text-neutral-400 text-sm leading-relaxed mb-3">
                {item.description}
              </p>
              <span className={`inline-flex items-center gap-1 text-sm text-neutral-500 group-hover:text-neutral-400 ${isRTL ? 'flex-row-reverse' : ''}`}>
                {isRTL ? '↗ عرض' : 'View ↗'}
              </span>
            </a>
          ))}
        </div>
      </div>
    </Section>
  )
}
