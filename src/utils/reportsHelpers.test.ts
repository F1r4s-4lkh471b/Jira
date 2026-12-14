import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildProjectIssuesCsv,
  computeCompletedVsRemainingByPriority,
  computeCompletedVsRemainingByType,
  computeSprintBurndownSummary,
} from './reportsHelpers';
import { JiraIssue, JiraSprint, JiraUser } from '../types/jira';

function makeIssue(overrides: Partial<JiraIssue> & Pick<JiraIssue, 'id' | 'key'>): JiraIssue {
  return {
    projectId: 'proj-1',
    type: 'Story',
    summary: 'Sample summary',
    description: '',
    status: 'To Do',
    priority: 'Medium',
    assignee: null,
    reporter: 'user-1',
    labels: [],
    components: [],
    storyPoints: 3,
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
    updatedAt: '2026-12-05T10:00:00.000Z',
    ...overrides,
  };
}

const sprints: JiraSprint[] = [
  {
    id: 'sprint-done',
    projectId: 'proj-1',
    name: 'Sprint 1',
    goal: 'Initial launch',
    durationWeeks: 2,
    status: 'completed',
    completedAt: '2026-12-01T12:00:00.000Z',
  },
  {
    id: 'sprint-active',
    projectId: 'proj-1',
    name: 'Sprint 2',
    goal: 'Checkout & QA',
    durationWeeks: 2,
    status: 'active',
  },
];

const issues: JiraIssue[] = [
  makeIssue({
    id: 'i1',
    key: 'APP-1',
    type: 'Story',
    status: 'Done',
    priority: 'High',
    storyPoints: 5,
    sprintId: 'sprint-done',
    archivedInCompletedSprint: true,
  }),
  makeIssue({
    id: 'i2',
    key: 'APP-2',
    type: 'Story',
    status: 'Done',
    priority: 'High',
    storyPoints: 5,
    sprintId: 'sprint-active',
  }),
  makeIssue({
    id: 'i3',
    key: 'APP-3',
    type: 'Bug',
    summary: 'Fix "double" VAT, rounding error',
    status: 'In Progress',
    priority: 'Highest',
    storyPoints: 3,
    sprintId: 'sprint-active',
    assignee: 'user-1',
  }),
  makeIssue({
    id: 'i4',
    key: 'APP-4',
    type: 'Task',
    status: 'To Do',
    priority: 'Low',
    storyPoints: 2,
    sprintId: 'sprint-active',
  }),
];

test('computeSprintBurndownSummary computes active sprint points, items, burndown, and completed sprint history', () => {
  const summary = computeSprintBurndownSummary(sprints, issues, 'App');
  assert.equal(summary.scopeLabel, 'Sprint 2');
  assert.equal(summary.isActiveSprint, true);
  assert.equal(summary.totalPoints, 10);
  assert.equal(summary.completedPoints, 5);
  assert.equal(summary.remainingPoints, 5);
  assert.equal(summary.pointsCompletionPct, 50);
  assert.equal(summary.totalItems, 3);
  assert.equal(summary.completedItems, 1);
  assert.equal(summary.remainingItems, 2);
  assert.equal(summary.burndownPoints.length, 4);
  assert.equal(summary.burndownPoints[0].remaining, 10);
  assert.equal(summary.burndownPoints[3].remaining, 5);

  assert.equal(summary.completedSprintsHistory.length, 1);
  assert.equal(summary.completedSprintsHistory[0].sprintName, 'Sprint 1');
  assert.equal(summary.completedSprintsHistory[0].completedPoints, 5);
  assert.equal(summary.completedSprintsHistory[0].completionPct, 100);
});

test('computeCompletedVsRemainingByType and ByPriority aggregate exact counts', () => {
  const byType = computeCompletedVsRemainingByType(issues);
  const storyBucket = byType.find((b) => b.key === 'Story');
  const bugBucket = byType.find((b) => b.key === 'Bug');
  assert.deepEqual(storyBucket, {
    key: 'Story',
    completed: 2,
    remaining: 0,
    total: 2,
    completionPct: 100,
  });
  assert.deepEqual(bugBucket, {
    key: 'Bug',
    completed: 0,
    remaining: 1,
    total: 1,
    completionPct: 0,
  });

  const byPriority = computeCompletedVsRemainingByPriority(issues);
  const highBucket = byPriority.find((b) => b.key === 'High');
  assert.deepEqual(highBucket, {
    key: 'High',
    completed: 2,
    remaining: 0,
    total: 2,
    completionPct: 100,
  });
});

test('buildProjectIssuesCsv escapes commas and quotes per RFC-4180', () => {
  const users: JiraUser[] = [
    { id: 'user-1', name: 'Firas Omar', role: 'PO', avatarInitials: 'FO' },
  ];
  const csv = buildProjectIssuesCsv({ key: 'APP', name: 'App' }, [issues[2]], users, sprints);
  const lines = csv.split('\n');
  assert.equal(lines.length, 2);
  assert.ok(lines[0].startsWith('Project,Key,Type,Summary,Status,Priority,Assignee'));
  assert.ok(lines[1].includes('"Fix ""double"" VAT, rounding error"'));
  assert.ok(lines[1].includes('Firas Omar'));
  assert.ok(lines[1].includes('Sprint 2'));
});
