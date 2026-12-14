import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOARD_COLUMNS,
  DEFAULT_BOARD_FILTERS,
  UNASSIGNED_FILTER_ID,
  buildAssigneeSwimlanes,
  countIssuesByColumn,
  filterBoardIssues,
  formatColumnCountLabel,
  getMoveTargetStatuses,
  getSprintRemainingDays,
  hasActiveBoardFilters,
} from './boardHelpers';
import { JiraIssue, JiraUser } from '../types/jira';

const TEST_USERS: JiraUser[] = [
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
    summary: `Work item ${id}`,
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
    sprintId: 'sprint-1',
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

test('getMoveTargetStatuses excludes the current status and preserves board column order', () => {
  assert.deepEqual(getMoveTargetStatuses('To Do'), [
    'In Progress',
    'In Review',
    'Done',
  ]);
  assert.deepEqual(getMoveTargetStatuses('In Progress'), [
    'To Do',
    'In Review',
    'Done',
  ]);
  assert.deepEqual(getMoveTargetStatuses('Done'), [
    'To Do',
    'In Progress',
    'In Review',
  ]);
  assert.equal(BOARD_COLUMNS.length, 4);
});

test('countIssuesByColumn computes live item counts across every column status', () => {
  const items: JiraIssue[] = [
    makeIssue('1', { status: 'To Do' }),
    makeIssue('2', { status: 'To Do' }),
    makeIssue('3', { status: 'In Progress' }),
    makeIssue('4', { status: 'Done' }),
    makeIssue('5', { status: 'Done' }),
    makeIssue('6', { status: 'Done' }),
  ];

  assert.deepEqual(countIssuesByColumn(items), {
    'To Do': 2,
    'In Progress': 1,
    'In Review': 0,
    Done: 3,
  });
});

test('filterBoardIssues filters by search (summary/key), multi-select assignees, type, and priority', () => {
  const items: JiraIssue[] = [
    makeIssue('1', {
      summary: 'Checkout credit card form',
      type: 'Story',
      priority: 'High',
      assignee: 'fe_dev',
    }),
    makeIssue('2', {
      summary: 'Fix VAT double tax bug',
      type: 'Bug',
      priority: 'Highest',
      assignee: 'be_dev',
    }),
    makeIssue('3', {
      summary: 'Setup webhook keys',
      type: 'Task',
      priority: 'Low',
      assignee: null,
    }),
  ];

  assert.equal(hasActiveBoardFilters(DEFAULT_BOARD_FILTERS), false);

  // Search by key
  const byKey = filterBoardIssues(
    items,
    { ...DEFAULT_BOARD_FILTERS, searchQuery: 'demo-2' },
    TEST_USERS
  );
  assert.deepEqual(byKey.map((i) => i.id), ['2']);

  // Search by summary
  const bySummary = filterBoardIssues(
    items,
    { ...DEFAULT_BOARD_FILTERS, searchQuery: 'checkout' },
    TEST_USERS
  );
  assert.deepEqual(bySummary.map((i) => i.id), ['1']);

  // Multi-select assignees including Unassigned
  const byAssignees = filterBoardIssues(
    items,
    {
      ...DEFAULT_BOARD_FILTERS,
      selectedAssignees: ['fe_dev', UNASSIGNED_FILTER_ID],
    },
    TEST_USERS
  );
  assert.deepEqual(byAssignees.map((i) => i.id), ['1', '3']);
  assert.equal(
    hasActiveBoardFilters({
      ...DEFAULT_BOARD_FILTERS,
      selectedAssignees: ['fe_dev'],
    }),
    true
  );

  // Type + Priority combined
  const byTypeAndPriority = filterBoardIssues(
    items,
    {
      ...DEFAULT_BOARD_FILTERS,
      selectedType: 'Bug',
      selectedPriority: 'Highest',
    },
    TEST_USERS
  );
  assert.deepEqual(byTypeAndPriority.map((i) => i.id), ['2']);
});

test('formatColumnCountLabel shows filtered vs total count only when filters are active', () => {
  assert.equal(formatColumnCountLabel(5, 5, false), '5');
  assert.equal(formatColumnCountLabel(2, 5, true), '2 of 5');
  assert.equal(formatColumnCountLabel(0, 3, true), '0 of 3');
});

test('getSprintRemainingDays calculates remaining days from endDate and falls back to startDate + durationWeeks', () => {
  const fixedNow = new Date('2026-12-13T12:00:00.000Z');

  const twelveDays = getSprintRemainingDays(
    { endDate: '2026-12-25', durationWeeks: 2 },
    fixedNow
  );
  assert.deepEqual(twelveDays, {
    days: 12,
    label: '12 days remaining',
    isOverdue: false,
  });

  const oneDay = getSprintRemainingDays(
    { endDate: '2026-12-14', durationWeeks: 2 },
    fixedNow
  );
  assert.deepEqual(oneDay, {
    days: 1,
    label: '1 day remaining',
    isOverdue: false,
  });

  const endsToday = getSprintRemainingDays(
    { endDate: '2026-12-13', durationWeeks: 2 },
    fixedNow
  );
  assert.deepEqual(endsToday, {
    days: 0,
    label: 'Ends today',
    isOverdue: false,
  });

  const overdue = getSprintRemainingDays(
    { endDate: '2026-12-11', durationWeeks: 2 },
    fixedNow
  );
  assert.deepEqual(overdue, {
    days: -2,
    label: '2 days overdue',
    isOverdue: true,
  });

  const fallbackFromStart = getSprintRemainingDays(
    { startDate: '2026-12-13T00:00:00.000Z', durationWeeks: 2 },
    fixedNow
  );
  assert.deepEqual(fallbackFromStart, {
    days: 14,
    label: '14 days remaining',
    isOverdue: false,
  });
});

test('buildAssigneeSwimlanes groups issues per assignee and places Unassigned lane last', () => {
  const items: JiraIssue[] = [
    makeIssue('1', { assignee: 'be_dev' }),
    makeIssue('2', { assignee: null }),
    makeIssue('3', { assignee: 'fe_dev' }),
    makeIssue('4', { assignee: 'fe_dev' }),
  ];

  const lanes = buildAssigneeSwimlanes(items, TEST_USERS);
  assert.deepEqual(
    lanes.map((l) => ({ id: l.id, name: l.name, count: l.issues.length })),
    [
      { id: 'fe_dev', name: 'Khaled', count: 2 },
      { id: 'be_dev', name: 'Reem', count: 1 },
      { id: UNASSIGNED_FILTER_ID, name: 'Unassigned', count: 1 },
    ]
  );
});
