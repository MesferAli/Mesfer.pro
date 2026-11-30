'use client'

import React from 'react'
import { Section, SectionTitle } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Expertise() {
  const { t, isRTL } = useLanguage()

  return (
    <Section id="expertise" className="border-t border-neutral-800/50">
      <div className={isRTL ? 'text-right' : ''}>
        <SectionTitle>{t.expertise.title}</SectionTitle>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.expertise.areas.map((area, index) => (
            <div 
              key={index}
              className="p-6 rounded-lg border border-neutral-800 bg-neutral-900/30 hover:border-neutral-700 transition-colors duration-200"
            >
              <h3 className="text-lg font-medium text-white mb-3">
                {area.title}
              </h3>
              <p className="text-neutral-400 text-sm leading-relaxed">
                {area.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
