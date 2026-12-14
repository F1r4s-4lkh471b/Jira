import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeStoryPointBreakdown,
  filterBacklogWorkItems,
  hasActiveBacklogFilters,
} from './backlogHelpers';
import { JiraIssue } from '../types/jira';

function makeIssue(overrides: Partial<JiraIssue>): JiraIssue {
  return {
    id: 'iss-1',
    key: 'DEMO-1',
    projectId: 'proj-1',
    type: 'Story',
    summary: 'Default summary',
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
    createdAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

test('computeStoryPointBreakdown sums Story Points into To Do, In Progress (+ In Review), and Done buckets', () => {
  const issues: JiraIssue[] = [
    makeIssue({ id: '1', status: 'To Do', storyPoints: 3 }),
    makeIssue({ id: '2', status: 'To Do', storyPoints: 2 }),
    makeIssue({ id: '3', status: 'In Progress', storyPoints: 5 }),
    makeIssue({ id: '4', status: 'In Review', storyPoints: 3 }),
    makeIssue({ id: '5', status: 'Done', storyPoints: 8 }),
    makeIssue({ id: '6', status: 'To Do', storyPoints: null }),
  ];

  const breakdown = computeStoryPointBreakdown(issues);
  assert.deepEqual(breakdown, {
    toDo: 5,
    inProgress: 8,
    done: 8,
    total: 21,
  });
});

test('filterBacklogWorkItems filters accurately by search, assignees, work type, and epic', () => {
  const issues: JiraIssue[] = [
    makeIssue({
      id: 'epic-1',
      key: 'DEMO-1',
      type: 'Epic',
      summary: 'Checkout Epic',
    }),
    makeIssue({
      id: 'story-1',
      key: 'DEMO-2',
      type: 'Story',
      summary: 'Apple Pay button',
      assignee: 'fe_dev',
      epicId: 'epic-1',
      labels: ['mobile'],
    }),
    makeIssue({
      id: 'bug-1',
      key: 'DEMO-3',
      type: 'Bug',
      summary: 'Safari checkout crash',
      assignee: null,
      epicId: null,
      labels: ['ios'],
    }),
    makeIssue({
      id: 'sub-1',
      key: 'DEMO-4',
      type: 'Sub-task',
      summary: 'Write unit tests',
      parentId: 'story-1',
    }),
  ];

  // Default excludes Epics and Sub-tasks
  const allVisible = filterBacklogWorkItems(issues, {
    searchQuery: '',
    assigneeIds: [],
    workType: 'all',
    epicId: null,
  });
  assert.deepEqual(
    allVisible.map((i) => i.id),
    ['story-1', 'bug-1']
  );

  // Search + Assignee + Epic filter
  const filteredByEpicAndSearch = filterBacklogWorkItems(issues, {
    searchQuery: 'apple',
    assigneeIds: ['fe_dev'],
    workType: 'Story',
    epicId: 'epic-1',
  });
  assert.deepEqual(
    filteredByEpicAndSearch.map((i) => i.id),
    ['story-1']
  );

  // Unassigned + No Epic filter
  const unassignedNoEpic = filterBacklogWorkItems(issues, {
    searchQuery: '',
    assigneeIds: ['unassigned'],
    workType: 'all',
    epicId: 'no-epic',
  });
  assert.deepEqual(
    unassignedNoEpic.map((i) => i.id),
    ['bug-1']
  );

  assert.equal(
    hasActiveBacklogFilters({
      searchQuery: '',
      assigneeIds: [],
      workType: 'all',
      epicId: null,
    }),
    false
  );
  assert.equal(
    hasActiveBacklogFilters({
      searchQuery: 'pay',
      assigneeIds: [],
      workType: 'all',
      epicId: null,
    }),
    true
  );
});
