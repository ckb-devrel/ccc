import { source } from '@/lib/source';
import { createFromSource } from 'fumadocs-core/search/server';
import { createTokenizer } from '@orama/tokenizers/mandarin';

// Scope each tokenizer's index before Fumadocs reads the page content.
function localizedSource(locale: 'en' | 'zh') {
  return { ...source, getPages: () => source.getPages(locale) };
}

const english = createFromSource(localizedSource('en'), { language: 'english' });
const chinese = createFromSource(localizedSource('zh'), { tokenizer: createTokenizer() });

export function GET(request: Request) {
  const locale = new URL(request.url).searchParams.get('locale') ?? 'en';
  if (locale === 'en') return english.GET(request);
  if (locale === 'zh') return chinese.GET(request);
  return Response.json([]);
}
