import test from 'node:test';
import assert from 'node:assert/strict';
import { JiraIssue, JiraProject, JiraSprint } from '../types/jira';
import {
  DEFAULT_BASIC_ISSUE_FILTERS,
  evaluateIssuesJql,
  filterIssuesBasic,
  hasActiveBasicFilters,
  parseAndValidateIssuesJql,
  sortIssuesTable,
} from './issuesHelpers';

const sampleProjects: JiraProject[] = [
  {
    id: 'proj-web',
    name: 'Website Redesign',
    key: 'WEB',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'Sara',
    createdAt: '2026-01-01T00:00:00Z',
  },
  {
    id: 'proj-shop',
    name: 'E-Commerce Shop',
    key: 'SHOP',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'Ahmed',
    createdAt: '2026-01-02T00:00:00Z',
  },
];

const sampleSprints: JiraSprint[] = [
  {
    id: 'sprint-1',
    projectId: 'proj-web',
    name: 'WEB Sprint 1',
    goal: 'Launch hero',
    durationWeeks: 2,
    status: 'active',
  },
  {
    id: 'sprint-2',
    projectId: 'proj-web',
    name: 'WEB Sprint 2',
    goal: 'Polish checkout',
    durationWeeks: 2,
    status: 'planned',
  },
];

function makeIssue(overrides: Partial<JiraIssue>): JiraIssue {
  return {
    id: 'issue-1',
    key: 'WEB-1',
    projectId: 'proj-web',
    type: 'Story',
    summary: 'Build responsive navbar',
    description: '',
    status: 'To Do',
    priority: 'Medium',
    assignee: 'Sara',
    reporter: 'Sara',
    labels: [],
    components: [],
    storyPoints: 3,
    epicId: null,
    parentId: null,
    sprintId: 'sprint-1',
    fixVersion: null,
    order: 0,
    watchers: [],
    comments: [],
    gitBranches: [],
    customFieldValues: {},
    createdAt: '2026-02-01T10:00:00Z',
    updatedAt: '2026-02-05T10:00:00Z',
    ...overrides,
  };
}

const sampleIssues: JiraIssue[] = [
  makeIssue({
    id: 'i1',
    key: 'WEB-2',
    type: 'Bug',
    summary: 'Fix login crash on Safari',
    status: 'In Progress',
    priority: 'High',
    assignee: 'Ahmed',
    sprintId: 'sprint-1',
    updatedAt: '2026-02-10T12:00:00Z',
  }),
  makeIssue({
    id: 'i2',
    key: 'WEB-10',
    type: 'Story',
    summary: 'Design dark mode header',
    status: 'Done',
    priority: 'Low',
    assignee: 'Sara',
    sprintId: 'sprint-1',
    updatedAt: '2026-02-12T08:00:00Z',
  }),
  makeIssue({
    id: 'i3',
    key: 'WEB-1',
    type: 'Task',
    summary: 'Audit accessibility contrast',
    status: 'To Do',
    priority: 'Highest',
    assignee: null,
    sprintId: null,
    updatedAt: '2026-02-08T09:00:00Z',
  }),
  makeIssue({
    id: 'i4',
    key: 'SHOP-1',
    projectId: 'proj-shop',
    type: 'Bug',
    summary: 'Checkout discount mismatch',
    status: 'Done',
    priority: 'High',
    assignee: 'Omar',
    sprintId: null,
    fixVersion: 'v2.0',
    updatedAt: '2026-02-11T15:00:00Z',
  }),
];

const webIssues = sampleIssues.filter((i) => i.projectId === 'proj-web');

test('Basic Search filters by keyword, type, status, assignee (incl. Unassigned), priority, and sprint (incl. Backlog)', () => {
  assert.equal(hasActiveBasicFilters(DEFAULT_BASIC_ISSUE_FILTERS), false);

  const byKeyword = filterIssuesBasic(webIssues, {
    ...DEFAULT_BASIC_ISSUE_FILTERS,
    keyword: 'safari',
  });
  assert.deepEqual(
    byKeyword.map((i) => i.key),
    ['WEB-2']
  );

  const byKeyKeyword = filterIssuesBasic(webIssues, {
    ...DEFAULT_BASIC_ISSUE_FILTERS,
    keyword: 'web-10',
  });
  assert.deepEqual(
    byKeyKeyword.map((i) => i.key),
    ['WEB-10']
  );

  const unassignedBacklog = filterIssuesBasic(webIssues, {
    ...DEFAULT_BASIC_ISSUE_FILTERS,
    assignee: 'UNASSIGNED',
    sprintId: 'BACKLOG',
  });
  assert.deepEqual(
    unassignedBacklog.map((i) => i.key),
    ['WEB-1']
  );

  const bugHighActive = filterIssuesBasic(webIssues, {
    ...DEFAULT_BASIC_ISSUE_FILTERS,
    type: 'Bug',
    priority: 'High',
    status: 'In Progress',
    sprintId: 'sprint-1',
  });
  assert.deepEqual(
    bugHighActive.map((i) => i.key),
    ['WEB-2']
  );
  assert.equal(
    hasActiveBasicFilters({ ...DEFAULT_BASIC_ISSUE_FILTERS, type: 'Bug' }),
    true
  );
});

test('JQL parser validates syntax strictly and catches invalid queries with helpful hints', () => {
  const empty = parseAndValidateIssuesJql('   ');
  assert.equal(empty.valid, true);
  assert.equal(empty.clauses.length, 0);

  const validMulti = parseAndValidateIssuesJql(
    'type = Bug AND status = "In Progress" AND summary ~ "login"'
  );
  assert.equal(validMulti.valid, true);
  assert.equal(validMulti.clauses.length, 3);

  const badOp = parseAndValidateIssuesJql('status == Done');
  assert.equal(badOp.valid, false);
  assert.match(badOp.error || '', /Unsupported operator/i);

  const unclosedQuote = parseAndValidateIssuesJql('status = "In Progress');
  assert.equal(unclosedQuote.valid, false);
  assert.match(unclosedQuote.error || '', /Unclosed quote/i);

  const unknownField = parseAndValidateIssuesJql('severity = High');
  assert.equal(unknownField.valid, false);
  assert.match(unknownField.error || '', /Unknown field/i);

  const missingAnd = parseAndValidateIssuesJql('type = Bug priority = High');
  assert.equal(missingAnd.valid, false);
  assert.match(missingAnd.error || '', /Missing AND/i);

  const trailingAnd = parseAndValidateIssuesJql('status != Done AND');
  assert.equal(trailingAnd.valid, false);
});

test('JQL evaluator supports =, !=, ~, AND, quotes, case-insensitivity, and project scoping', () => {
  const inProgress = evaluateIssuesJql(
    'status = "in progress"',
    webIssues,
    sampleIssues,
    sampleProjects,
    sampleSprints
  );
  assert.equal(inProgress.parsed.valid, true);
  assert.deepEqual(
    inProgress.results.map((i) => i.key),
    ['WEB-2']
  );

  const notDone = evaluateIssuesJql(
    'status != Done',
    webIssues,
    sampleIssues,
    sampleProjects,
    sampleSprints
  );
  assert.deepEqual(
    notDone.results.map((i) => i.key),
    ['WEB-2', 'WEB-1']
  );

  const containsSummary = evaluateIssuesJql(
    "summary ~ 'dark mode' AND assignee = Sara",
    webIssues,
    sampleIssues,
    sampleProjects,
    sampleSprints
  );
  assert.deepEqual(
    containsSummary.results.map((i) => i.key),
    ['WEB-10']
  );

  const unassignedCheck = evaluateIssuesJql(
    'assignee = Unassigned AND key ~ "WEB-1"',
    webIssues,
    sampleIssues,
    sampleProjects,
    sampleSprints
  );
  assert.deepEqual(
    unassignedCheck.results.map((i) => i.key),
    ['WEB-1']
  );

  // Explicit project clause searches across allIssues (Module 5 / Capstone compatibility)
  const crossProject = evaluateIssuesJql(
    'project = SHOP AND type = Bug AND status = Done',
    webIssues,
    sampleIssues,
    sampleProjects,
    sampleSprints
  );
  assert.equal(crossProject.parsed.valid, true);
  assert.deepEqual(
    crossProject.results.map((i) => i.key),
    ['SHOP-1']
  );
});

test('Table sorter sorts Key naturally, Summary alphabetically, Status by workflow, Priority by rank, and Updated by timestamp', () => {
  assert.deepEqual(
    sortIssuesTable(webIssues, 'key', 'asc').map((i) => i.key),
    ['WEB-1', 'WEB-2', 'WEB-10']
  );
  assert.deepEqual(
    sortIssuesTable(webIssues, 'key', 'desc').map((i) => i.key),
    ['WEB-10', 'WEB-2', 'WEB-1']
  );

  assert.deepEqual(
    sortIssuesTable(webIssues, 'summary', 'asc').map((i) => i.key),
    ['WEB-1', 'WEB-10', 'WEB-2']
  );

  assert.deepEqual(
    sortIssuesTable(webIssues, 'status', 'asc').map((i) => i.key),
    ['WEB-1', 'WEB-2', 'WEB-10']
  );
  assert.deepEqual(
    sortIssuesTable(webIssues, 'status', 'desc').map((i) => i.key),
    ['WEB-10', 'WEB-2', 'WEB-1']
  );

  assert.deepEqual(
    sortIssuesTable(webIssues, 'priority', 'asc').map((i) => i.key),
    ['WEB-1', 'WEB-2', 'WEB-10']
  );
  assert.deepEqual(
    sortIssuesTable(webIssues, 'priority', 'desc').map((i) => i.key),
    ['WEB-10', 'WEB-2', 'WEB-1']
  );

  assert.deepEqual(
    sortIssuesTable(webIssues, 'updated', 'desc').map((i) => i.key),
    ['WEB-10', 'WEB-2', 'WEB-1']
  );
  assert.deepEqual(
    sortIssuesTable(webIssues, 'updated', 'asc').map((i) => i.key),
    ['WEB-1', 'WEB-2', 'WEB-10']
  );
});

test('Assignee resolution matches user IDs and display names in both Basic Search and JQL', () => {
  const users = [
    { id: 'fe_dev', name: 'Khaled Al-Otaibi', role: 'Frontend', avatarInitials: 'KO' },
    { id: 'be_dev', name: 'Reem Al-Dosari', role: 'Backend', avatarInitials: 'RD' },
  ];
  const idAssignedIssues: JiraIssue[] = [
    makeIssue({ id: 'a1', key: 'WEB-11', assignee: 'fe_dev' }),
    makeIssue({ id: 'a2', key: 'WEB-12', assignee: 'be_dev' }),
  ];

  const basicById = filterIssuesBasic(
    idAssignedIssues,
    { ...DEFAULT_BASIC_ISSUE_FILTERS, assignee: 'fe_dev' },
    users
  );
  assert.deepEqual(
    basicById.map((i) => i.key),
    ['WEB-11']
  );

  const jqlByName = evaluateIssuesJql(
    'assignee = "Khaled Al-Otaibi"',
    idAssignedIssues,
    idAssignedIssues,
    sampleProjects,
    sampleSprints,
    users
  );
  assert.deepEqual(
    jqlByName.results.map((i) => i.key),
    ['WEB-11']
  );

  const jqlContainsName = evaluateIssuesJql(
    'assignee ~ "Reem"',
    idAssignedIssues,
    idAssignedIssues,
    sampleProjects,
    sampleSprints,
    users
  );
  assert.deepEqual(
    jqlContainsName.results.map((i) => i.key),
    ['WEB-12']
  );
});

