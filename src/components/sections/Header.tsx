'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { Container } from '@/components/ui'
import { useLanguage } from '@/lib/i18n'

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { language, t, isRTL } = useLanguage()
  const prefix = isRTL ? '/ar' : ''

  const navLinks = [
    { label: t.nav.about, href: `${prefix}/#about` },
    { label: t.nav.expertise, href: `${prefix}/#expertise` },
    { label: t.nav.experience, href: `${prefix}/experience` },
    { label: t.nav.insights, href: `${prefix}/insights` },
    { label: isRTL ? 'الأبحاث والتقارير' : 'Research', href: '/research' },
    { label: t.nav.initiatives, href: `${prefix}/#initiatives` },
    { label: t.nav.contributions, href: `${prefix}/#contributions` },
    { label: t.nav.contact, href: `${prefix}/#contact` },
  ]

  const toggleLanguage = () => {
    const pathname = window.location.pathname
    const isArabicPath = pathname === '/ar' || pathname.startsWith('/ar/')
    const nextPath = isArabicPath
      ? pathname.replace(/^\/ar(?=\/|$)/, '') || '/'
      : `/ar${pathname === '/' ? '' : pathname}`
    window.location.assign(`${nextPath}${window.location.search}${window.location.hash}`)
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-neutral-950/80 backdrop-blur-md border-b border-neutral-800/50">
      <Container>
        <nav className={`flex items-center justify-between h-16 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <Link href={isRTL ? '/ar' : '/'} className="text-lg font-semibold text-white">
            MA
          </Link>

          <div className={`hidden lg:flex items-center gap-6 ${isRTL ? 'flex-row-reverse' : ''}`}>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-neutral-400 hover:text-white transition-colors duration-200"
              >
                {link.label}
              </Link>
            ))}
            <button
              onClick={toggleLanguage}
              className="px-3 py-1.5 text-sm border border-neutral-700 text-neutral-400 hover:text-white hover:border-neutral-500 rounded transition-colors duration-200"
            >
              {language === 'en' ? 'AR' : 'EN'}
            </button>
          </div>

          <div className={`lg:hidden flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : ''}`}>
            <button
              onClick={toggleLanguage}
              className="px-2 py-1 text-sm border border-neutral-700 text-neutral-400 rounded"
            >
              {language === 'en' ? 'AR' : 'EN'}
            </button>
            <button
              className="p-2 text-neutral-400 hover:text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </nav>

        {mobileMenuOpen && (
          <div id="mobile-menu" className={`lg:hidden py-4 border-t border-neutral-800/50 ${isRTL ? 'text-right' : ''}`}>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-3 text-sm text-neutral-400 hover:text-white transition-colors duration-200"
                onClick={() => setMobileMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </Container>
    </header>
  )
}
