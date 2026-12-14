import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  GLOSSARY_CATEGORIES,
  JIRA_GLOSSARY_TERMS,
} from '../data/glossaryAndJqlData';
import {
  filterGlossaryTerms,
  countGlossaryTermsByCategory,
} from './glossaryFilter';

test('Glossary contains modern Jira Cloud terms across all 4 categories with zero legacy brand text', () => {
  assert.equal(GLOSSARY_CATEGORIES.length, 4);
  assert.equal(JIRA_GLOSSARY_TERMS.length, 30);

  const categoryIds = new Set(GLOSSARY_CATEGORIES.map((c) => c.id));
  const seenIds = new Set<string>();

  for (const item of JIRA_GLOSSARY_TERMS) {
    assert.ok(!seenIds.has(item.id), `Duplicate glossary id: ${item.id}`);
    seenIds.add(item.id);
    assert.ok(item.term.trim().length > 0);
    assert.ok(item.arabicTitle.trim().length > 0);
    assert.ok(categoryIds.has(item.categoryId), `Invalid categoryId: ${item.categoryId}`);
    assert.ok(item.definition.trim().length > 20);
    assert.ok(item.example.trim().length > 10);

    const combined = `${item.term} ${item.arabicTitle} ${item.definition} ${item.example}`;
    assert.ok(
      !combined.includes('أكاديمية'),
      `Legacy brand word found in glossary item ${item.id}`
    );
  }

  // Category distribution: 9 Core + 9 Agile + 6 Search/Planning + 6 Collaboration/Automation
  const counts = countGlossaryTermsByCategory(JIRA_GLOSSARY_TERMS, '');
  assert.equal(counts.all, 30);
  assert.equal(counts.core, 9);
  assert.equal(counts.agile, 9);
  assert.equal(counts['search-planning'], 6);
  assert.equal(counts['collaboration-automation'], 6);
});

test('Every glossary relatedLesson maps to an existing verified moduleId and lessonId in curriculum.json', () => {
  const curriculum = JSON.parse(
    fs.readFileSync('src/data/curriculum.json', 'utf8')
  ) as {
    modules: Array<{ id: string; lessons: Array<{ id: string }> }>;
  };

  const moduleMap = new Map(
    curriculum.modules.map((m) => [m.id, new Set(m.lessons.map((l) => l.id))])
  );

  for (const item of JIRA_GLOSSARY_TERMS) {
    if (!item.relatedLesson) continue;
    const lessonSet = moduleMap.get(item.relatedLesson.moduleId);
    assert.ok(
      lessonSet,
      `Glossary item ${item.id} references unknown moduleId ${item.relatedLesson.moduleId}`
    );
    assert.ok(
      lessonSet.has(item.relatedLesson.lessonId),
      `Glossary item ${item.id} references unknown lessonId ${item.relatedLesson.lessonId} in ${item.relatedLesson.moduleId}`
    );
  }
});

test('filterGlossaryTerms searches English terms, Arabic titles, definitions, and category filters accurately', () => {
  const jqlMatches = filterGlossaryTerms(JIRA_GLOSSARY_TERMS, 'JQL', 'all');
  assert.ok(jqlMatches.some((t) => t.id === 'jql'));

  const arabicMatches = filterGlossaryTerms(
    JIRA_GLOSSARY_TERMS,
    'خلل برمجي',
    'all'
  );
  assert.ok(arabicMatches.some((t) => t.id === 'bug'));

  const categoryOnly = filterGlossaryTerms(
    JIRA_GLOSSARY_TERMS,
    '',
    'collaboration-automation'
  );
  assert.equal(categoryOnly.length, 6);
  assert.ok(
    categoryOnly.every((t) => t.categoryId === 'collaboration-automation')
  );

  const combined = filterGlossaryTerms(JIRA_GLOSSARY_TERMS, 'Sprint', 'core');
  assert.ok(combined.every((t) => t.categoryId === 'core'));

  const noMatch = filterGlossaryTerms(
    JIRA_GLOSSARY_TERMS,
    'nonexistent-xyz-term',
    'all'
  );
  assert.equal(noMatch.length, 0);
});
