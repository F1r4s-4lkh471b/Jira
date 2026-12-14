import test from 'node:test';
import assert from 'node:assert/strict';
import { JiraIssue } from '../types/jira';
import {
  buildTimelineWindow,
  computeEpicProgress,
  computeGanttBarLayout,
  filterTimelineEpics,
  getCurrentMonthRange,
  shiftTimelineAnchor,
} from './timelineHelpers';

function makeIssue(overrides: Partial<JiraIssue>): JiraIssue {
  return {
    id: 'iss-1',
    key: 'WEB-1',
    projectId: 'proj-1',
    type: 'Epic',
    summary: 'Checkout Experience',
    description: '',
    status: 'In Progress',
    priority: 'High',
    assignee: null,
    reporter: 'user-1',
    labels: [],
    components: [],
    storyPoints: null,
    epicId: null,
    parentId: null,
    sprintId: null,
    fixVersion: null,
    order: 0,
    watchers: [],
    comments: [],
    gitBranches: [],
    customFieldValues: {},
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

test('buildTimelineWindow generates Weeks, Months, and Quarters columns with accurate Today marker', () => {
  const refDate = new Date(2026, 11, 13); // Dec 13, 2026

  const weeks = buildTimelineWindow('weeks', refDate, refDate);
  assert.equal(weeks.columns.length, 8);
  assert.ok(weeks.todayPercent !== null && weeks.todayPercent > 20 && weeks.todayPercent < 50);

  const months = buildTimelineWindow('months', refDate, refDate);
  assert.equal(months.columns.length, 6);
  assert.equal(months.columns[0].label, 'Nov');
  assert.equal(months.columns[1].label, 'Dec');
  assert.equal(months.columns[1].isCurrent, true);
  assert.ok(months.todayPercent !== null && months.todayPercent > 15 && months.todayPercent < 35);

  const quarters = buildTimelineWindow('quarters', refDate, refDate);
  assert.equal(quarters.columns.length, 4);
  assert.equal(quarters.columns[1].label, 'Q4 2026');
  assert.equal(quarters.columns[1].isCurrent, true);
  assert.ok(quarters.todayPercent !== null);
});

test('getCurrentMonthRange returns first and last day of the reference month', () => {
  const range = getCurrentMonthRange(new Date(2026, 11, 13));
  assert.equal(range.startDate, '2026-12-01');
  assert.equal(range.dueDate, '2026-12-31');
});

test('computeGanttBarLayout positions dated Epics accurately, falls back for undated Epics, and detects off-range bars', () => {
  const refDate = new Date(2026, 11, 13);
  const window = buildTimelineWindow('months', refDate, refDate);

  // Dated Epic inside Dec 2026
  const inRangeEpic = makeIssue({
    type: 'Epic',
    startDate: '2026-12-01',
    dueDate: '2026-12-31',
  });
  const bar = computeGanttBarLayout(inRangeEpic, window, 0, refDate);
  assert.ok(bar !== null);
  assert.equal(bar.visibility, 'visible');
  assert.equal(bar.isDefaultFallback, false);
  assert.ok(bar.leftPercent > 14 && bar.leftPercent < 19);
  assert.ok(bar.widthPercent > 14 && bar.widthPercent < 20);

  // Undated Epic gets graceful default dates
  const undatedEpic = makeIssue({ type: 'Epic', startDate: null, dueDate: null });
  const fallbackBar = computeGanttBarLayout(undatedEpic, window, 0, refDate);
  assert.ok(fallbackBar !== null);
  assert.equal(fallbackBar.isDefaultFallback, true);
  assert.equal(fallbackBar.visibility, 'visible');

  // Undated child Story returns null (only dated children plot bars)
  const undatedStory = makeIssue({ type: 'Story', startDate: null, dueDate: null });
  assert.equal(computeGanttBarLayout(undatedStory, window, 0, refDate), null);

  // Dated child Story plots bar
  const datedStory = makeIssue({
    type: 'Story',
    startDate: '2026-12-05',
    dueDate: '2026-12-20',
  });
  const childBar = computeGanttBarLayout(datedStory, window, 0, refDate);
  assert.ok(childBar !== null && childBar.visibility === 'visible');

  // Off-range Epic before window
  const oldEpic = makeIssue({
    type: 'Epic',
    startDate: '2025-03-01',
    dueDate: '2025-04-15',
  });
  const beforeBar = computeGanttBarLayout(oldEpic, window, 0, refDate);
  assert.ok(beforeBar !== null && beforeBar.visibility === 'before');

  // Shifting anchor backward reaches earlier range
  const shifted = shiftTimelineAnchor(refDate, 'months', -1);
  assert.equal(shifted.getMonth(), 8); // September 2026
});

test('filterTimelineEpics and computeEpicProgress filter dynamically and compute Done counts', () => {
  const epic1 = makeIssue({
    id: 'e1',
    key: 'WEB-1',
    summary: 'Payments Overhaul',
    status: 'In Progress',
  });
  const epic2 = makeIssue({
    id: 'e2',
    key: 'WEB-2',
    summary: 'Search Engine',
    status: 'Done',
  });
  const child1 = makeIssue({
    id: 'c1',
    key: 'WEB-3',
    type: 'Story',
    summary: 'Stripe webhook handler',
    status: 'Done',
    epicId: 'e1',
  });
  const child2 = makeIssue({
    id: 'c2',
    key: 'WEB-4',
    type: 'Task',
    summary: 'Apple Pay button',
    status: 'To Do',
    epicId: 'e1',
  });

  const allIssues = [epic1, epic2, child1, child2];
  const progress = computeEpicProgress('e1', allIssues);
  assert.equal(progress.totalCount, 2);
  assert.equal(progress.doneCount, 1);
  assert.equal(progress.percent, 50);

  // Filter by status
  const doneOnly = filterTimelineEpics([epic1, epic2], allIssues, '', 'Done');
  assert.deepEqual(
    doneOnly.map((e) => e.key),
    ['WEB-2']
  );

  // Filter by keyword matching child summary
  const byChildKeyword = filterTimelineEpics([epic1, epic2], allIssues, 'apple pay', 'ALL');
  assert.deepEqual(
    byChildKeyword.map((e) => e.key),
    ['WEB-1']
  );
});
