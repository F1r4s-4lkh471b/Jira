import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEndDateForDuration,
  formatSprintDateRange,
  summarizeSprintCompletion,
  toDateInputValue,
} from './sprintHelpers';
import { JiraIssue } from '../types/jira';

function makeIssue(overrides: Partial<JiraIssue>): JiraIssue {
  return {
    id: 'iss-1',
    key: 'DEMO-1',
    projectId: 'proj-1',
    type: 'Story',
    summary: 'Default',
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
    createdAt: '2026-12-13T00:00:00.000Z',
    ...overrides,
  };
}

test('calculateEndDateForDuration computes accurate end dates for 1-4 weeks and preserves Custom', () => {
  assert.equal(calculateEndDateForDuration('2026-12-13', '1 week'), '2026-12-20');
  assert.equal(calculateEndDateForDuration('2026-12-13', '2 weeks'), '2026-12-27');
  assert.equal(calculateEndDateForDuration('2026-12-13', '3 weeks'), '2027-01-03');
  assert.equal(calculateEndDateForDuration('2026-12-13', '4 weeks'), '2027-01-10');
  assert.equal(
    calculateEndDateForDuration('2026-12-13', 'Custom', '2026-12-25'),
    '2026-12-25'
  );
});

test('formatSprintDateRange and toDateInputValue format ISO and YMD dates cleanly', () => {
  assert.equal(toDateInputValue('2026-12-13T10:30:00.000Z'), '2026-12-13');
  assert.equal(formatSprintDateRange('2026-12-13', '2026-12-27'), 'Dec 13 – Dec 27');
  assert.equal(formatSprintDateRange(undefined, undefined), null);
});

test('summarizeSprintCompletion counts Done vs open sprint work items accurately', () => {
  const issues: JiraIssue[] = [
    makeIssue({ id: '1', status: 'Done', sprintId: 'sprint-1' }),
    makeIssue({ id: '2', status: 'In Progress', sprintId: 'sprint-1' }),
    makeIssue({ id: '3', status: 'To Do', sprintId: 'sprint-1' }),
    makeIssue({ id: '4', type: 'Sub-task', status: 'Done', sprintId: 'sprint-1' }),
    makeIssue({ id: '5', status: 'Done', sprintId: 'sprint-2' }),
  ];

  assert.deepEqual(summarizeSprintCompletion(issues, 'sprint-1'), {
    completedCount: 1,
    openCount: 2,
    totalCount: 3,
  });
});
