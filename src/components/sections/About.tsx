'use client'

import React from 'react'
import { Section, SectionTitle } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function About() {
  const { t, isRTL } = useLanguage()

  return (
    <Section id="about">
      <div className={isRTL ? 'text-right' : ''}>
        <SectionTitle>{t.about.title}</SectionTitle>
        <div className="max-w-3xl space-y-6">
          <p className="text-neutral-300 leading-relaxed text-lg">
            {t.about.p1}
          </p>
          <p className="text-neutral-400 leading-relaxed">
            {t.about.p2}
          </p>
        </div>
      </div>
    </Section>
  )
}
