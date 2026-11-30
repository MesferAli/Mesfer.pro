'use client'

import React from 'react'
import { Button, Container } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Hero() {
  const { t, isRTL } = useLanguage()

  return (
    <section id="hero" className="min-h-screen flex items-center pt-16">
      <Container>
        <div className={`max-w-3xl ${isRTL ? 'text-right' : ''}`}>
          <h1 className="text-4xl lg:text-5xl xl:text-6xl font-semibold text-white leading-tight mb-2">
            {t.hero.name}
          </h1>
          <p className="text-lg text-neutral-400 font-medium mb-4">
            {t.hero.credentials}
          </p>
          <p className="text-xl lg:text-2xl text-neutral-300 font-medium mb-3">
            {t.hero.title}
          </p>
          <p className="text-lg text-neutral-500 mb-10 max-w-2xl leading-relaxed">
            {t.hero.subtitle}
          </p>
          <div className={`flex flex-wrap gap-4 ${isRTL ? 'justify-end' : ''}`}>
            <Button href={isRTL ? '/ar/experience' : '/experience'} variant="primary">
              {t.hero.viewExpertise}
            </Button>
            <a
              href="https://github.com/MesferAli/strategic-portfolio"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="secondary">
                <span className={`inline-flex items-center gap-2 ${isRTL ? 'flex-row-reverse' : ''}`}>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  {t.hero.technicalInsights}
                </span>
              </Button>
            </a>
          </div>
        </div>
      </Container>
    </section>
  )
}
