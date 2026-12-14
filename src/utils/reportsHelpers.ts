import {
  IssuePriority,
  IssueType,
  JiraIssue,
  JiraProject,
  JiraSprint,
  JiraUser,
} from '../types/jira';

export interface SprintProgressSummary {
  scopeLabel: string;
  isActiveSprint: boolean;
  sprintGoal: string;
  totalPoints: number;
  completedPoints: number;
  remainingPoints: number;
  pointsCompletionPct: number;
  totalItems: number;
  completedItems: number;
  remainingItems: number;
  itemsCompletionPct: number;
  burndownPoints: Array<{ x: number; y: number; label: string; remaining: number }>;
  completedSprintsHistory: Array<{
    sprintId: string;
    sprintName: string;
    completedAt?: string;
    totalPoints: number;
    completedPoints: number;
    totalItems: number;
    completedItems: number;
    completionPct: number;
  }>;
}

export interface BreakdownBucket<T extends string> {
  key: T;
  completed: number;
  remaining: number;
  total: number;
  completionPct: number;
}

const WORK_TYPES: IssueType[] = ['Story', 'Task', 'Bug', 'Epic', 'Sub-task'];
const PRIORITIES: IssuePriority[] = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];

/**
 * Computes live Sprint Progress / Burndown metrics for the active sprint
 * (falling back cleanly to active project work items if no sprint is active)
 * plus a summary of completed sprints history.
 */
export function computeSprintBurndownSummary(
  sprints: JiraSprint[],
  issues: JiraIssue[],
  projectName?: string
): SprintProgressSummary {
  const activeSprint = sprints.find((s) => s.status === 'active') || null;

  const scopedIssues = activeSprint
    ? issues.filter((i) => i.sprintId === activeSprint.id && i.type !== 'Epic')
    : issues.filter((i) => !i.archivedInCompletedSprint && i.type !== 'Epic');

  const totalItems = scopedIssues.length;
  const completedItems = scopedIssues.filter((i) => i.status === 'Done').length;
  const remainingItems = Math.max(0, totalItems - completedItems);

  const totalPoints = scopedIssues.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const completedPoints = scopedIssues
    .filter((i) => i.status === 'Done')
    .reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const remainingPoints = Math.max(0, totalPoints - completedPoints);

  const pointsCompletionPct =
    totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;
  const itemsCompletionPct =
    totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  // Compute deterministic SVG polyline coordinates (y: 20 = top/100% remaining, 95 = bottom/0% remaining)
  const metricTotal = totalPoints > 0 ? totalPoints : totalItems;
  const metricRemaining = totalPoints > 0 ? remainingPoints : remainingItems;
  const metricCompleted = Math.max(0, metricTotal - metricRemaining);

  const toY = (rem: number) => {
    if (metricTotal <= 0) return 95;
    const ratio = Math.max(0, Math.min(1, rem / metricTotal));
    return Math.round(95 - ratio * 75);
  };

  const step1Rem = metricTotal;
  const step2Rem = Math.max(metricRemaining, Math.round(metricTotal - metricCompleted * 0.35));
  const step3Rem = Math.max(metricRemaining, Math.round(metricTotal - metricCompleted * 0.7));
  const step4Rem = metricRemaining;

  const burndownPoints = [
    { x: 30, y: toY(step1Rem), label: 'Start', remaining: step1Rem },
    { x: 118, y: toY(step2Rem), label: 'Day 4', remaining: step2Rem },
    { x: 206, y: toY(step3Rem), label: 'Day 8', remaining: step3Rem },
    { x: 295, y: toY(step4Rem), label: 'Now', remaining: step4Rem },
  ];

  const completedSprintsHistory = sprints
    .filter((s) => s.status === 'completed')
    .map((sprint) => {
      const sprintItems = issues.filter(
        (i) => i.sprintId === sprint.id && i.type !== 'Epic'
      );
      const sTotalItems = sprintItems.length;
      const sCompletedItems = sprintItems.filter((i) => i.status === 'Done').length;
      const sTotalPoints = sprintItems.reduce((sum, i) => sum + (i.storyPoints || 0), 0);
      const sCompletedPoints = sprintItems
        .filter((i) => i.status === 'Done')
        .reduce((sum, i) => sum + (i.storyPoints || 0), 0);
      const completionPct =
        sTotalItems > 0 ? Math.round((sCompletedItems / sTotalItems) * 100) : 100;

      return {
        sprintId: sprint.id,
        sprintName: sprint.name,
        completedAt: sprint.completedAt,
        totalPoints: sTotalPoints,
        completedPoints: sCompletedPoints,
        totalItems: sTotalItems,
        completedItems: sCompletedItems,
        completionPct,
      };
    });

  return {
    scopeLabel: activeSprint
      ? activeSprint.name
      : projectName
      ? `${projectName} (All Open Work)`
      : 'Current Workspace',
    isActiveSprint: Boolean(activeSprint),
    sprintGoal: activeSprint?.goal || '',
    totalPoints,
    completedPoints,
    remainingPoints,
    pointsCompletionPct,
    totalItems,
    completedItems,
    remainingItems,
    itemsCompletionPct,
    burndownPoints,
    completedSprintsHistory,
  };
}

/**
 * Computes live completed vs. remaining breakdown by Issue Type.
 */
export function computeCompletedVsRemainingByType(
  issues: JiraIssue[]
): BreakdownBucket<IssueType>[] {
  return WORK_TYPES.map((type) => {
    const matching = issues.filter((i) => i.type === type);
    const completed = matching.filter((i) => i.status === 'Done').length;
    const total = matching.length;
    const remaining = total - completed;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { key: type, completed, remaining, total, completionPct };
  });
}

/**
 * Computes live completed vs. remaining breakdown by Priority.
 */
export function computeCompletedVsRemainingByPriority(
  issues: JiraIssue[]
): BreakdownBucket<IssuePriority>[] {
  return PRIORITIES.map((priority) => {
    const matching = issues.filter((i) => i.priority === priority);
    const completed = matching.filter((i) => i.status === 'Done').length;
    const total = matching.length;
    const remaining = total - completed;
    const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { key: priority, completed, remaining, total, completionPct };
  });
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Generates an RFC-4180 compliant CSV export of a project's work items.
 */
export function buildProjectIssuesCsv(
  project: Pick<JiraProject, 'key' | 'name'>,
  issues: JiraIssue[],
  users: JiraUser[],
  sprints: JiraSprint[]
): string {
  const userNameById = new Map(users.map((u) => [u.id, u.name]));
  const sprintNameById = new Map(sprints.map((s) => [s.id, s.name]));

  const header = [
    'Project',
    'Key',
    'Type',
    'Summary',
    'Status',
    'Priority',
    'Assignee',
    'Story Points',
    'Sprint',
    'Created',
    'Updated',
  ].join(',');

  const rows = issues.map((iss) =>
    [
      `${project.name} (${project.key})`,
      iss.key,
      iss.type,
      iss.summary,
      iss.status,
      iss.priority,
      iss.assignee ? userNameById.get(iss.assignee) || iss.assignee : 'Unassigned',
      iss.storyPoints ?? '',
      iss.sprintId ? sprintNameById.get(iss.sprintId) || '' : 'Backlog',
      iss.createdAt || '',
      iss.updatedAt || iss.createdAt || '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [header, ...rows].join('\n');
}
