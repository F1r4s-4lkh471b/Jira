import {
  GLOSSARY_CATEGORIES,
  GlossaryCategoryId,
  GlossaryTerm,
} from '../data/glossaryAndJqlData';

export type GlossaryCategoryFilter = 'all' | GlossaryCategoryId;

export function normalizeGlossaryQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function matchesGlossaryQuery(
  entry: GlossaryTerm,
  normalizedQuery: string
): boolean {
  if (!normalizedQuery) return true;

  const haystack = [
    entry.term,
    entry.arabicTitle,
    entry.categoryLabel,
    entry.definition,
    entry.example,
    entry.exampleCode || '',
    ...(entry.keywords || []),
  ]
    .join(' ')
    .toLowerCase();

  return haystack.includes(normalizedQuery);
}

export function filterGlossaryTerms(
  terms: GlossaryTerm[],
  query: string,
  category: GlossaryCategoryFilter
): GlossaryTerm[] {
  const normalized = normalizeGlossaryQuery(query);
  return terms.filter((entry) => {
    if (category !== 'all' && entry.categoryId !== category) {
      return false;
    }
    return matchesGlossaryQuery(entry, normalized);
  });
}

export function countGlossaryTermsByCategory(
  terms: GlossaryTerm[],
  query: string
): Record<GlossaryCategoryFilter, number> {
  const normalized = normalizeGlossaryQuery(query);
  const counts: Record<GlossaryCategoryFilter, number> = {
    all: 0,
    core: 0,
    agile: 0,
    'search-planning': 0,
    'collaboration-automation': 0,
  };

  for (const entry of terms) {
    if (!matchesGlossaryQuery(entry, normalized)) continue;
    counts.all += 1;
    counts[entry.categoryId] += 1;
  }

  return counts;
}

export function getGlossaryCategoryMeta(categoryId: GlossaryCategoryId) {
  return (
    GLOSSARY_CATEGORIES.find((cat) => cat.id === categoryId) ||
    GLOSSARY_CATEGORIES[0]
  );
}
