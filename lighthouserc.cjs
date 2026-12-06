module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      // The 404 page is intentionally noindex, so Lighthouse's is-crawlable
      // SEO audit would always fail it; budget the indexable pages only.
      url: ['/', '/projects/', '/projects/song/'],
      numberOfRuns: 1,
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 1800 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.05 }],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './lighthouse',
    },
  },
};
