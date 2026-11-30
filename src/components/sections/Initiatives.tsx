'use client'

import React from 'react'
import { Section, SectionTitle } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Initiatives() {
  const { t, isRTL } = useLanguage()

  return (
    <Section id="initiatives" className="border-t border-neutral-800/50">
      <div className={isRTL ? 'text-right' : ''}>
        <SectionTitle>{t.initiatives.title}</SectionTitle>
        {t.initiatives.subtitle && (
          <p className="text-neutral-400 mb-8 max-w-2xl leading-relaxed">
            {t.initiatives.subtitle}
          </p>
        )}
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl">
          {t.initiatives.items.map((item, index) => (
            <a 
              key={index}
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-6 rounded-lg border border-neutral-800 bg-neutral-900/30 hover:border-neutral-700 transition-colors duration-200 group"
            >
              <div className={`flex items-start gap-3 mb-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
                <h3 className="text-lg font-medium text-white group-hover:text-neutral-200">
                  {item.title}
                </h3>
                {item.badge && (
                  <span className="inline-flex px-2 py-0.5 text-xs font-medium bg-neutral-800 text-neutral-300 rounded-full whitespace-nowrap">
                    {item.badge}
                  </span>
                )}
              </div>
              <p className="text-neutral-400 text-sm leading-relaxed mb-3">
                {item.description}
              </p>
              <span className={`inline-flex items-center gap-1.5 text-sm text-neutral-500 group-hover:text-neutral-400 ${isRTL ? 'flex-row-reverse' : ''}`}>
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
