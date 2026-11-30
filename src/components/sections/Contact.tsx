'use client'

import React from 'react'
import { Section, SectionTitle, Button } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Contact() {
  const { t, isRTL } = useLanguage()

  return (
    <Section id="contact" className="border-t border-neutral-800/50">
      <div className={`max-w-2xl ${isRTL ? 'text-right' : ''}`}>
        <SectionTitle>{t.contact.title}</SectionTitle>
        <p className="text-neutral-300 leading-relaxed mb-8">
          {t.contact.description}
        </p>
        <div className={`flex flex-wrap items-center gap-6 mb-8 ${isRTL ? 'justify-end' : ''}`}>
          <a 
            href="mailto:Contact@mesfer.pro"
            className={`flex items-center gap-2 text-neutral-400 hover:text-white transition-colors duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <span>Contact@mesfer.pro</span>
          </a>
          <a 
            href="https://sa.linkedin.com/in/mesferotaibi/ar"
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-2 text-neutral-400 hover:text-white transition-colors duration-200 ${isRTL ? 'flex-row-reverse' : ''}`}
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            <span>LinkedIn</span>
          </a>
        </div>
        <Button href="mailto:Contact@mesfer.pro" variant="primary">
          {t.contact.getInTouch}
        </Button>
      </div>
    </Section>
  )
}
