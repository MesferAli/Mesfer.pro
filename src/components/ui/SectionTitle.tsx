import React from 'react'

interface SectionTitleProps {
  children: React.ReactNode
  className?: string
}

export function SectionTitle({ children, className = '' }: SectionTitleProps) {
  return (
    <h2 className={`text-2xl lg:text-3xl font-semibold text-white mb-8 ${className}`}>
      {children}
    </h2>
  )
}
