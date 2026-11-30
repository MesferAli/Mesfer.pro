'use client'

import React from 'react'
import { Section, SectionTitle } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Experience() {
  const { t, isRTL } = useLanguage()

  return (
    <Section id="experience" className="border-t border-neutral-800/50">
      <div className={isRTL ? 'text-right' : ''}>
        <SectionTitle>{t.experience.title}</SectionTitle>
        <ul className="space-y-4 mb-8 max-w-3xl">
          {t.experience.items.map((experience, index) => (
            <li key={index} className={`flex gap-4 ${isRTL ? 'flex-row-reverse' : ''}`}>
              <span className="text-neutral-600 mt-1.5 flex-shrink-0">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </span>
              <span className="text-neutral-300 leading-relaxed">{experience}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm text-neutral-500 italic">
          {t.experience.confidential}
        </p>
      </div>
    </Section>
  )
}
