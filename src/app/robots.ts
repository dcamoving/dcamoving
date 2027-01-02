import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
      {
        userAgent: [
          'GPTBot',
          'ChatGPT-User',
          'CCBot',
          'ClaudeBot',
          'anthropic-ai',
          'Bytespider',
          'Google-Extended',
          'PerplexityBot',
          'Amazonbot',
          'Applebot-Extended',
          'Meta-ExternalAgent',
          'FacebookBot',
          'Diffbot',
          'Omgilibot',
        ],
        disallow: '/',
      },
    ],
    sitemap: 'https://dcamoving.ca/sitemap.xml',
    host: 'https://dcamoving.ca',
  };
}
