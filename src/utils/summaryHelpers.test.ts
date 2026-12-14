import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePriorityBreakdown,
  computeStatusDonutSegments,
  computeSummaryKpis,
  computeTeamWorkload,
  computeWorkTypeBreakdown,
  getRecentlyUpdatedWorkItems,
} from './summaryHelpers';
import { JiraIssue, JiraUser } from '../types/jira';

const USERS: JiraUser[] = [
  { id: 'user-1', name: 'Ahmed', role: 'PO', avatarInitials: 'AM' },
  { id: 'fe_dev', name: 'Khaled', role: 'Frontend', avatarInitials: 'KO' },
  { id: 'be_dev', name: 'Reem', role: 'Backend', avatarInitials: 'RD' },
];

function makeIssue(
  id: string,
  overrides: Partial<JiraIssue> = {}
): JiraIssue {
  return {
    id,
    key: `DEMO-${id}`,
    projectId: 'proj-1',
    type: 'Story',
    summary: `Item ${id}`,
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
    updatedAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  };
}

test('computeSummaryKpis calculates live Done, In Progress, To Do, Total, and completion percentage', () => {
  const empty = computeSummaryKpis([]);
  assert.deepEqual(empty, {
    total: 0,
    done: 0,
    inProgress: 0,
    inReview: 0,
    todo: 0,
    completionPct: 0,
  });

  const issues: JiraIssue[] = [
    makeIssue('1', { status: 'Done' }),
    makeIssue('2', { status: 'Done' }),
    makeIssue('3', { status: 'In Progress' }),
    makeIssue('4', { status: 'In Review' }),
    makeIssue('5', { status: 'To Do' }),
  ];

  assert.deepEqual(computeSummaryKpis(issues), {
    total: 5,
    done: 2,
    inProgress: 1,
    inReview: 1,
    todo: 1,
    completionPct: 40,
  });
});

test('computeStatusDonutSegments calculates proportional dash lengths and includes In Review only when non-zero', () => {
  const noReviewIssues: JiraIssue[] = [
    makeIssue('1', { status: 'To Do' }),
    makeIssue('2', { status: 'In Progress' }),
    makeIssue('3', { status: 'Done' }),
    makeIssue('4', { status: 'Done' }),
  ];

  const segments = computeStatusDonutSegments(noReviewIssues, 100);
  assert.deepEqual(
    segments.map((s) => ({ status: s.status, count: s.count, pct: s.pct })),
    [
      { status: 'To Do', count: 1, pct: 25 },
      { status: 'In Progress', count: 1, pct: 25 },
      { status: 'Done', count: 2, pct: 50 },
    ]
  );
  assert.equal(segments[0].strokeDashoffset, 0);
  assert.equal(segments[1].strokeDashoffset, -25);
  assert.equal(segments[2].strokeDashoffset, -50);

  const withReview = computeStatusDonutSegments(
    [...noReviewIssues, makeIssue('5', { status: 'In Review' })],
    100
  );
  assert.equal(withReview.some((s) => s.status === 'In Review'), true);
});

test('computePriorityBreakdown and computeWorkTypeBreakdown compute exact counts and percentages', () => {
  const issues: JiraIssue[] = [
    makeIssue('1', { type: 'Epic', priority: 'Highest' }),
    makeIssue('2', { type: 'Story', priority: 'High' }),
    makeIssue('3', { type: 'Task', priority: 'Medium' }),
    makeIssue('4', { type: 'Bug', priority: 'Low' }),
  ];

  const priorities = computePriorityBreakdown(issues);
  assert.deepEqual(
    priorities.map((p) => ({ priority: p.priority, count: p.count, pct: p.pct })),
    [
      { priority: 'Highest', count: 1, pct: 25 },
      { priority: 'High', count: 1, pct: 25 },
      { priority: 'Medium', count: 1, pct: 25 },
      { priority: 'Low', count: 1, pct: 25 },
      { priority: 'Lowest', count: 0, pct: 0 },
    ]
  );

  const types = computeWorkTypeBreakdown(issues);
  assert.deepEqual(
    types.map((t) => ({ type: t.type, count: t.count, pct: t.pct })),
    [
      { type: 'Epic', count: 1, pct: 25 },
      { type: 'Story', count: 1, pct: 25 },
      { type: 'Task', count: 1, pct: 25 },
      { type: 'Bug', count: 1, pct: 25 },
    ]
  );
});

test('computeTeamWorkload groups by assignee sorted by count descending with Unassigned last', () => {
  const issues: JiraIssue[] = [
    makeIssue('1', { assignee: 'be_dev' }),
    makeIssue('2', { assignee: 'fe_dev' }),
    makeIssue('3', { assignee: 'fe_dev' }),
    makeIssue('4', { assignee: null }),
  ];

  const workload = computeTeamWorkload(issues, USERS);
  assert.deepEqual(
    workload.map((w) => ({ id: w.id, count: w.count, pct: w.pct })),
    [
      { id: 'fe_dev', count: 2, pct: 50 },
      { id: 'be_dev', count: 1, pct: 25 },
      { id: 'UNASSIGNED', count: 1, pct: 25 },
    ]
  );
});

test('getRecentlyUpdatedWorkItems sorts strictly by updatedAt descending', () => {
  const issues: JiraIssue[] = [
    makeIssue('1', {
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-02T10:00:00.000Z',
    }),
    makeIssue('2', {
      createdAt: '2026-12-01T10:00:00.000Z',
      updatedAt: '2026-12-05T15:30:00.000Z',
    }),
    makeIssue('3', {
      createdAt: '2026-12-03T08:00:00.000Z',
      updatedAt: undefined,
    }),
  ];

  const sorted = getRecentlyUpdatedWorkItems(issues, 3);
  assert.deepEqual(
    sorted.map((i) => i.id),
    ['2', '3', '1']
  );
});
