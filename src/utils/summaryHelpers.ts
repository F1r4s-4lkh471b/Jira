import {
  IssuePriority,
  IssueStatus,
  IssueType,
  JiraIssue,
  JiraUser,
} from '../types/jira';

export interface SummaryKpiMetrics {
  total: number;
  done: number;
  inProgress: number;
  inReview: number;
  todo: number;
  completionPct: number;
}

export interface StatusDonutSegment {
  status: IssueStatus;
  label: string;
  count: number;
  pct: number;
  color: string;
  darkColor: string;
  strokeDasharray: string;
  strokeDashoffset: number;
}

export interface PriorityBreakdownRow {
  priority: IssuePriority;
  count: number;
  pct: number;
}

export interface WorkTypeBreakdownRow {
  type: IssueType;
  count: number;
  pct: number;
}

export interface TeamWorkloadRow {
  id: string;
  assigneeId: string | null;
  name: string;
  role: string | null;
  avatarInitials: string | null;
  count: number;
  pct: number;
}

export const SUMMARY_PRIORITIES: IssuePriority[] = [
  'Highest',
  'High',
  'Medium',
  'Low',
  'Lowest',
];

export const SUMMARY_PRIMARY_WORK_TYPES: IssueType[] = [
  'Epic',
  'Story',
  'Task',
  'Bug',
];

/**
 * Computes top-level KPI metrics strictly for the active project's work items.
 */
export function computeSummaryKpis(issues: JiraIssue[]): SummaryKpiMetrics {
  const total = issues.length;
  let done = 0;
  let inProgress = 0;
  let inReview = 0;
  let todo = 0;

  for (const issue of issues) {
    if (issue.status === 'Done') done += 1;
    else if (issue.status === 'In Progress') inProgress += 1;
    else if (issue.status === 'In Review') inReview += 1;
    else if (issue.status === 'To Do') todo += 1;
  }

  const completionPct = total > 0 ? Math.round((done / total) * 100) : 0;

  return {
    total,
    done,
    inProgress,
    inReview,
    todo,
    completionPct,
  };
}

/**
 * Computes interactive SVG donut segments for Status Overview.
 * Always includes To Do, In Progress, and Done; includes In Review whenever > 0 items exist in that status.
 */
export function computeStatusDonutSegments(
  issues: JiraIssue[],
  circumference: number
): StatusDonutSegment[] {
  const kpis = computeSummaryKpis(issues);
  const total = kpis.total;

  const baseDefs: Array<{
    status: IssueStatus;
    label: string;
    count: number;
    color: string;
    darkColor: string;
  }> = [
    {
      status: 'To Do',
      label: 'To Do',
      count: kpis.todo,
      color: '#8590A2',
      darkColor: '#8C9BAB',
    },
    {
      status: 'In Progress',
      label: 'In Progress',
      count: kpis.inProgress,
      color: '#0C66E4',
      darkColor: '#579DFF',
    },
  ];

  if (kpis.inReview > 0) {
    baseDefs.push({
      status: 'In Review',
      label: 'In Review',
      count: kpis.inReview,
      color: '#6E5DC6',
      darkColor: '#9F8FEF',
    });
  }

  baseDefs.push({
    status: 'Done',
    label: 'Done',
    count: kpis.done,
    color: '#1F845A',
    darkColor: '#4BCE97',
  });

  let cumulativeFraction = 0;

  return baseDefs.map((def) => {
    const fraction = total > 0 ? def.count / total : 0;
    const pct = total > 0 ? Math.round(fraction * 100) : 0;
    const segmentLength = fraction * circumference;
    const strokeDashoffset =
      cumulativeFraction === 0 ? 0 : -cumulativeFraction * circumference;
    cumulativeFraction += fraction;

    return {
      status: def.status,
      label: def.label,
      count: def.count,
      pct,
      color: def.color,
      darkColor: def.darkColor,
      strokeDasharray: `${segmentLength} ${circumference}`,
      strokeDashoffset,
    };
  });
}

/**
 * Computes live Priority Breakdown counts and percentages across Highest..Lowest.
 */
export function computePriorityBreakdown(
  issues: JiraIssue[]
): PriorityBreakdownRow[] {
  const total = issues.length;
  return SUMMARY_PRIORITIES.map((priority) => {
    const count = issues.filter((i) => i.priority === priority).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { priority, count, pct };
  });
}

/**
 * Computes live Work Type Breakdown across Epic, Story, Task, Bug (plus Sub-task if present).
 */
export function computeWorkTypeBreakdown(
  issues: JiraIssue[]
): WorkTypeBreakdownRow[] {
  const total = issues.length;
  const types: IssueType[] = [...SUMMARY_PRIMARY_WORK_TYPES];
  const hasSubtasks = issues.some((i) => i.type === 'Sub-task');
  if (hasSubtasks) {
    types.push('Sub-task');
  }

  return types.map((type) => {
    const count = issues.filter((i) => i.type === type).length;
    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
    return { type, count, pct };
  });
}

/**
 * Groups active project items by assignee (including Unassigned) with workload percentages.
 * Sorted by count descending with Unassigned placed at the end.
 */
export function computeTeamWorkload(
  issues: JiraIssue[],
  users: JiraUser[]
): TeamWorkloadRow[] {
  const total = issues.length;
  const rows: TeamWorkloadRow[] = [];
  const countedIds = new Set<string>();

  for (const user of users) {
    const matched = issues.filter(
      (i) => i.assignee === user.id || i.assignee === user.name
    );
    if (matched.length > 0) {
      matched.forEach((i) => countedIds.add(i.id));
      rows.push({
        id: user.id,
        assigneeId: user.id,
        name: user.name,
        role: user.role,
        avatarInitials: user.avatarInitials,
        count: matched.length,
        pct: total > 0 ? Math.round((matched.length / total) * 100) : 0,
      });
    }
  }

  // Account for any custom assignee value not present in users list
  const customMap = new Map<string, JiraIssue[]>();
  for (const issue of issues) {
    if (issue.assignee && !countedIds.has(issue.id)) {
      const list = customMap.get(issue.assignee) || [];
      list.push(issue);
      customMap.set(issue.assignee, list);
      countedIds.add(issue.id);
    }
  }
  customMap.forEach((list, assigneeKey) => {
    rows.push({
      id: assigneeKey,
      assigneeId: assigneeKey,
      name: assigneeKey,
      role: null,
      avatarInitials: assigneeKey.slice(0, 2).toUpperCase(),
      count: list.length,
      pct: total > 0 ? Math.round((list.length / total) * 100) : 0,
    });
  });

  rows.sort((a, b) => b.count - a.count);

  const unassignedCount = issues.filter((i) => !i.assignee).length;
  if (unassignedCount > 0) {
    rows.push({
      id: 'UNASSIGNED',
      assigneeId: null,
      name: 'Unassigned',
      role: null,
      avatarInitials: null,
      count: unassignedCount,
      pct: total > 0 ? Math.round((unassignedCount / total) * 100) : 0,
    });
  }

  return rows;
}

/**
 * Returns the most recently updated/created work items sorted by updatedAt (falling back to createdAt) descending.
 */
export function getRecentlyUpdatedWorkItems(
  issues: JiraIssue[],
  limit: number = 8
): JiraIssue[] {
  return [...issues]
    .sort((a, b) => {
      const aMs = Date.parse(a.updatedAt || a.createdAt || '') || 0;
      const bMs = Date.parse(b.updatedAt || b.createdAt || '') || 0;
      return bMs - aMs;
    })
    .slice(0, limit);
}
