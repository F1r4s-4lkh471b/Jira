import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSprintVelocity,
  formatRelativeTime,
  getNextIssueKey,
  hydrateJiraState,
} from './workItemHelpers';
import { JiraIssue, JiraSprint, JiraState } from '../types/jira';

test('getNextIssueKey generates sequential keys even after deletions leave gaps', () => {
  assert.equal(getNextIssueKey('SHOP', []), 'SHOP-1');
  assert.equal(
    getNextIssueKey('SHOP', [{ key: 'SHOP-1' }, { key: 'SHOP-2' }, { key: 'SHOP-7' }]),
    'SHOP-8'
  );
  // Ignores keys from other projects
  assert.equal(
    getNextIssueKey('kan', [{ key: 'KAN-4' }, { key: 'SHOP-99' }]),
    'KAN-5'
  );
});

test('hydrateJiraState safely backfills updatedAt and recentActivity from legacy localStorage data', () => {
  const fallback: JiraState = {
    currentUser: { id: 'u1', name: 'Ahmed', role: 'Lead', avatarInitials: 'AH' },
    users: [{ id: 'u1', name: 'Ahmed', role: 'Lead', avatarInitials: 'AH' }],
    projects: [],
    activeProjectId: null,
    issues: [],
    sprints: [],
    links: [],
    filters: [],
    activeJqlQuery: '',
    releases: [],
    dashboards: [],
    automationRules: [],
    customFields: [],
    recentActivity: [],
    activeModuleId: 'mod-1',
    activeView: 'board',
    swimlaneMode: 'none',
  };

  const legacyParsed = {
    projects: [{ id: 'p1', name: 'Demo', key: 'DEMO', template: 'scrum', managementType: 'team-managed', lead: 'u1', createdAt: '2026-01-01T00:00:00Z' }],
    issues: [
      {
        id: 'i1',
        key: 'DEMO-1',
        projectId: 'p1',
        type: 'Task',
        summary: 'Legacy item',
        description: '',
        status: 'To Do',
        priority: 'Medium',
        assignee: null,
        reporter: 'u1',
        storyPoints: 3,
        epicId: null,
        parentId: null,
        sprintId: null,
        fixVersion: null,
        order: 0,
        createdAt: '2026-01-01T10:00:00Z',
      },
    ],
  };

  const hydrated = hydrateJiraState(legacyParsed, fallback);
  assert.equal(hydrated.issues.length, 1);
  assert.equal(hydrated.issues[0].updatedAt, '2026-01-01T10:00:00Z');
  assert.deepEqual(hydrated.issues[0].comments, []);
  assert.deepEqual(hydrated.recentActivity, []);
  assert.equal(hydrated.users.length, 1);
});

test('formatRelativeTime returns accurate English relative labels', () => {
  const now = Date.parse('2026-12-13T12:00:00Z');
  assert.equal(formatRelativeTime('2026-12-13T11:59:40Z', now), 'Just now');
  assert.equal(formatRelativeTime('2026-12-13T11:52:00Z', now), '8m ago');
  assert.equal(formatRelativeTime('2026-12-13T09:00:00Z', now), '3h ago');
  assert.equal(formatRelativeTime('2026-12-11T12:00:00Z', now), '2d ago');
});

test('computeSprintVelocity aggregates real committed and completed points per sprint', () => {
  const sprints: JiraSprint[] = [
    { id: 'sp-1', projectId: 'p1', name: 'Sprint 1', goal: '', durationWeeks: 2, status: 'completed' },
    { id: 'sp-2', projectId: 'p1', name: 'Sprint 2', goal: '', durationWeeks: 2, status: 'active' },
  ];
  const baseIssue = {
    projectId: 'p1',
    description: '',
    priority: 'Medium' as const,
    assignee: null,
    reporter: 'u1',
    labels: [],
    components: [],
    epicId: null,
    parentId: null,
    fixVersion: null,
    order: 0,
    watchers: [],
    comments: [],
    gitBranches: [],
    customFieldValues: {},
    createdAt: '2026-12-01T00:00:00Z',
  };
  const issues: JiraIssue[] = [
    { ...baseIssue, id: '1', key: 'P-1', type: 'Story', summary: 'A', status: 'Done', storyPoints: 5, sprintId: 'sp-1' },
    { ...baseIssue, id: '2', key: 'P-2', type: 'Task', summary: 'B', status: 'In Progress', storyPoints: 3, sprintId: 'sp-1' },
    { ...baseIssue, id: '3', key: 'P-3', type: 'Bug', summary: 'C', status: 'Done', storyPoints: 8, sprintId: 'sp-2' },
    { ...baseIssue, id: '4', key: 'P-4', type: 'Epic', summary: 'E', status: 'To Do', storyPoints: 20, sprintId: 'sp-2' },
  ];

  const velocity = computeSprintVelocity(sprints, issues);
  assert.equal(velocity.length, 2);
  assert.equal(velocity[0].committedPoints, 8);
  assert.equal(velocity[0].completedPoints, 5);
  assert.equal(velocity[1].committedPoints, 8); // Epic excluded
  assert.equal(velocity[1].completedPoints, 8);
});
