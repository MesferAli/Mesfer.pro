import type { MetadataRoute } from 'next'
import { getAllInsights } from '@/data/insights'
import { SITE_URL } from '@/lib/seo'

function localizedEntries(
  englishPath: string,
  arabicPath: string,
): MetadataRoute.Sitemap {
  const languages = {
    en: `${SITE_URL}${englishPath}`,
    ar: `${SITE_URL}${arabicPath}`,
    'x-default': `${SITE_URL}${englishPath}`,
  }

  return [
    {
      url: languages.en,
      alternates: { languages },
    },
    {
      url: languages.ar,
      alternates: { languages },
    },
  ]
}

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    ...localizedEntries('/', '/ar'),
    ...localizedEntries('/experience', '/ar/experience'),
    ...localizedEntries('/insights', '/ar/insights'),
    { url: `${SITE_URL}/research` },
    { url: `${SITE_URL}/research/eiam-001`, lastModified: '2026-12-06' },
    { url: `${SITE_URL}/research/methodology` },
  ]

  for (const post of getAllInsights()) {
    if (post.language === 'en') {
      pages.push({
        url: `${SITE_URL}/insights/${post.slug}`,
        alternates: {
          languages: {
            en: `${SITE_URL}/insights/${post.slug}`,
            'x-default': `${SITE_URL}/insights/${post.slug}`,
          },
        },
      })
      continue
    }

    pages.push(...localizedEntries(`/insights/${post.slug}`, `/ar/insights/${post.slug}`))
  }

  return pages
}
