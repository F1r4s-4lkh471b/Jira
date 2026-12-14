import test from 'node:test';
import assert from 'node:assert/strict';
import {
  recordRecentId,
  removeRecentIds,
  toggleStarredId,
  searchGlobalEntities,
  resolveRecentWorkItems,
  resolveOrderedProjects,
  resolveStarredProjects,
  countWorkItemsByProject,
  filterSpacesForModal,
} from './globalNavHelpers';
import { JiraIssue, JiraProject } from '../types/jira';

const sampleProjects: JiraProject[] = [
  {
    id: 'proj-demo',
    name: 'E-Commerce Platform Demo',
    key: 'DEMO',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'user-1',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'proj-mob',
    name: 'Mobile Banking App',
    key: 'MOB',
    template: 'kanban',
    managementType: 'company-managed',
    lead: 'user-1',
    createdAt: '2026-12-02T10:00:00.000Z',
  },
];

function makeIssue(overrides: Partial<JiraIssue> & Pick<JiraIssue, 'id' | 'key' | 'projectId' | 'summary'>): JiraIssue {
  return {
    type: 'Task',
    description: '',
    status: 'To Do',
    priority: 'Medium',
    assignee: null,
    reporter: 'user-1',
    labels: [],
    components: [],
    storyPoints: null,
    epicId: null,
    parentId: null,
    sprintId: null,
    fixVersion: null,
    order: 10,
    watchers: [],
    comments: [],
    gitBranches: [],
    customFieldValues: {},
    createdAt: '2026-12-01T10:00:00.000Z',
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  };
}

const sampleIssues: JiraIssue[] = [
  makeIssue({
    id: 'i1',
    key: 'DEMO-1',
    projectId: 'proj-demo',
    type: 'Story',
    summary: 'Implement payment checkout flow',
    status: 'In Progress',
    updatedAt: '2026-12-10T10:00:00.000Z',
  }),
  makeIssue({
    id: 'i2',
    key: 'DEMO-2',
    projectId: 'proj-demo',
    type: 'Bug',
    summary: 'Fix Safari payment timeout',
    status: 'Done',
    updatedAt: '2026-12-11T10:00:00.000Z',
  }),
  makeIssue({
    id: 'i3',
    key: 'MOB-1',
    projectId: 'proj-mob',
    type: 'Task',
    summary: 'Biometric login screen for iOS',
    status: 'To Do',
    updatedAt: '2026-12-12T10:00:00.000Z',
  }),
];

test('recordRecentId deduplicates, prepends newest first, and caps at 6', () => {
  let list: string[] = [];
  for (let i = 1; i <= 8; i++) {
    list = recordRecentId(list, `item-${i}`);
  }
  assert.deepEqual(list, ['item-8', 'item-7', 'item-6', 'item-5', 'item-4', 'item-3']);

  list = recordRecentId(list, 'item-5');
  assert.deepEqual(list, ['item-5', 'item-8', 'item-7', 'item-6', 'item-4', 'item-3']);

  const afterRemove = removeRecentIds(list, new Set(['item-7', 'item-4']));
  assert.deepEqual(afterRemove, ['item-5', 'item-8', 'item-6', 'item-3']);
});

test('toggleStarredId adds and removes project IDs cleanly', () => {
  const starred = toggleStarredId([], 'proj-demo');
  assert.deepEqual(starred, ['proj-demo']);

  const starredTwo = toggleStarredId(starred, 'proj-mob');
  assert.deepEqual(starredTwo, ['proj-mob', 'proj-demo']);

  const unstarred = toggleStarredId(starredTwo, 'proj-demo');
  assert.deepEqual(unstarred, ['proj-mob']);

  const resolved = resolveStarredProjects(sampleProjects, unstarred);
  assert.deepEqual(
    resolved.map((p) => p.key),
    ['MOB']
  );
});

test('searchGlobalEntities matches work items and projects across all projects', () => {
  const mobResults = searchGlobalEntities(sampleIssues, sampleProjects, 'mob');
  assert.deepEqual(
    mobResults.workItems.map((i) => i.key),
    ['MOB-1']
  );
  assert.deepEqual(
    mobResults.projects.map((p) => p.key),
    ['MOB']
  );
  assert.equal(mobResults.totalCount, 2);

  const paymentResults = searchGlobalEntities(sampleIssues, sampleProjects, 'payment');
  assert.deepEqual(
    paymentResults.workItems.map((i) => i.key),
    ['DEMO-2', 'DEMO-1']
  );
  assert.equal(paymentResults.projects.length, 0);

  const exactKeyResults = searchGlobalEntities(sampleIssues, sampleProjects, 'DEMO-1');
  assert.equal(exactKeyResults.workItems[0]?.key, 'DEMO-1');

  const emptyResults = searchGlobalEntities(sampleIssues, sampleProjects, 'nonexistent-xyz');
  assert.equal(emptyResults.totalCount, 0);
});

test('resolveRecentWorkItems and resolveOrderedProjects respect tracked order and filter query', () => {
  const recent = resolveRecentWorkItems(sampleIssues, ['i3', 'i1', 'deleted-id']);
  assert.deepEqual(
    recent.map((i) => i.key),
    ['MOB-1', 'DEMO-1']
  );

  const filteredRecent = resolveRecentWorkItems(sampleIssues, ['i3', 'i1'], 'checkout');
  assert.deepEqual(
    filteredRecent.map((i) => i.key),
    ['DEMO-1']
  );

  const orderedProjects = resolveOrderedProjects(sampleProjects, ['proj-mob'], 'proj-demo');
  assert.deepEqual(
    orderedProjects.map((p) => p.key),
    ['DEMO', 'MOB']
  );
});

test('countWorkItemsByProject and filterSpacesForModal compute live counts and filter by name, key, and Starred', () => {
  const counts = countWorkItemsByProject(sampleIssues);
  assert.equal(counts['proj-demo'], 2);
  assert.equal(counts['proj-mob'], 1);

  const allUnfiltered = filterSpacesForModal(sampleProjects, ['proj-mob'], '', 'all');
  assert.equal(allUnfiltered.allMatchingCount, 2);
  assert.equal(allUnfiltered.starredMatchingCount, 1);
  assert.deepEqual(
    allUnfiltered.spaces.map((p) => p.key),
    ['DEMO', 'MOB']
  );

  const starredOnly = filterSpacesForModal(sampleProjects, ['proj-mob'], '', 'starred');
  assert.equal(starredOnly.allMatchingCount, 2);
  assert.equal(starredOnly.starredMatchingCount, 1);
  assert.deepEqual(
    starredOnly.spaces.map((p) => p.key),
    ['MOB']
  );

  const byKey = filterSpacesForModal(sampleProjects, ['proj-mob'], 'demo', 'all');
  assert.equal(byKey.allMatchingCount, 1);
  assert.equal(byKey.starredMatchingCount, 0);
  assert.deepEqual(
    byKey.spaces.map((p) => p.key),
    ['DEMO']
  );

  const byNameCaseInsensitive = filterSpacesForModal(sampleProjects, ['proj-mob'], 'BANKING', 'starred');
  assert.equal(byNameCaseInsensitive.spaces.length, 1);
  assert.equal(byNameCaseInsensitive.spaces[0]?.key, 'MOB');

  const noMatches = filterSpacesForModal(sampleProjects, ['proj-mob'], 'nonexistent', 'all');
  assert.equal(noMatches.spaces.length, 0);
  assert.equal(noMatches.allMatchingCount, 0);
  assert.equal(noMatches.starredMatchingCount, 0);
});

