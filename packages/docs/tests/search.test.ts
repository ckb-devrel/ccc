import { expect, it, vi } from 'vitest';
import { GET } from '../app/api/search/route';

const reads = vi.hoisted(() => vi.fn());

vi.mock('@/lib/source', () => {
  const pages = ['en', 'zh'].map((locale) => ({
    locale,
    url: `/${locale}/docs`,
    data: {
      title: 'CCC',
      structuredData() {
        reads(locale);
        return { headings: [], contents: [] };
      },
    },
  }));

  return {
    source: {
      _i18n: { languages: ['en', 'zh'], defaultLanguage: 'en' },
      getPages: (lang?: string) => pages.filter((page) => !lang || page.locale === lang),
      getPageTree: () => ({ children: [] }),
    },
  };
});

async function search(locale?: string) {
  const url = new URL('https://example.org/api/search?query=CCC');
  if (locale !== undefined) url.searchParams.set('locale', locale);
  const response = await GET(new Request(url));
  expect(response.status).toBe(200);
  return response.json();
}

it.each(['', 'fr'])('returns no results for explicit locale "%s"', async (locale) => {
  expect(await search(locale)).toEqual([]);
});

it('defaults to English and indexes each page once across both tokenizers', async () => {
  const english = await search();
  expect(english).toMatchObject([{ url: '/en/docs' }]);
  expect(reads.mock.calls).toEqual([['en']]);
  expect(await search('zh')).toMatchObject([{ url: '/zh/docs' }]);
  expect(await search('en')).toEqual(english);
  expect(reads.mock.calls).toEqual([['en'], ['zh']]);
});
