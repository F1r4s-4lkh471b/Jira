import { JiraActivityItem, JiraIssue, JiraSprint, JiraState } from '../types/jira';

/**
 * Computes the next unique sequential Jira key for a project (e.g., SHOP-14),
 * safely handling deleted items or numeric gaps so duplicate keys never occur.
 */
export function getNextIssueKey(projectKey: string, projectIssues: Pick<JiraIssue, 'key'>[]): string {
  const normalizedPrefix = `${projectKey.trim().toUpperCase()}-`;
  let maxNumber = 0;

  for (const issue of projectIssues) {
    if (!issue.key || !issue.key.toUpperCase().startsWith(normalizedPrefix)) continue;
    const suffix = issue.key.slice(normalizedPrefix.length);
    const parsed = Number.parseInt(suffix, 10);
    if (Number.isFinite(parsed) && parsed > maxNumber) {
      maxNumber = parsed;
    }
  }

  return `${normalizedPrefix}${maxNumber + 1}`;
}

/**
 * Safely hydrates a persisted JiraState from localStorage, guaranteeing that
 * newly added fields (such as `recentActivity` and `issue.updatedAt`) never
 * crash older saved snapshots.
 */
export function hydrateJiraState(
  raw: unknown,
  fallback: JiraState
): JiraState {
  if (!raw || typeof raw !== 'object') {
    return fallback;
  }

  const parsed = raw as Partial<JiraState>;
  if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.issues)) {
    return fallback;
  }

  const hydratedIssues: JiraIssue[] = parsed.issues.map((issue) => ({
    ...issue,
    labels: Array.isArray(issue.labels) ? issue.labels : [],
    components: Array.isArray(issue.components) ? issue.components : [],
    watchers: Array.isArray(issue.watchers) ? issue.watchers : [],
    comments: Array.isArray(issue.comments) ? issue.comments : [],
    gitBranches: Array.isArray(issue.gitBranches) ? issue.gitBranches : [],
    customFieldValues:
      issue.customFieldValues && typeof issue.customFieldValues === 'object'
        ? issue.customFieldValues
        : {},
    createdAt: issue.createdAt || new Date().toISOString(),
    updatedAt: issue.updatedAt || issue.createdAt || new Date().toISOString(),
  }));

  const recentActivity: JiraActivityItem[] = Array.isArray(parsed.recentActivity)
    ? parsed.recentActivity
    : fallback.recentActivity || [];

  const validIssueIds = new Set(hydratedIssues.map((i) => i.id));
  const validProjectIds = new Set(parsed.projects.map((p) => p.id));

  const recentItemIds: string[] = Array.isArray(parsed.recentItemIds)
    ? parsed.recentItemIds
        .filter((id): id is string => typeof id === 'string' && validIssueIds.has(id))
        .slice(0, 6)
    : fallback.recentItemIds || [];

  const recentProjectIds: string[] = Array.isArray(parsed.recentProjectIds)
    ? parsed.recentProjectIds
        .filter((id): id is string => typeof id === 'string' && validProjectIds.has(id))
        .slice(0, 6)
    : fallback.recentProjectIds || [];

  const starredProjectIds: string[] = Array.isArray(parsed.starredProjectIds)
    ? parsed.starredProjectIds.filter(
        (id): id is string => typeof id === 'string' && validProjectIds.has(id)
      )
    : fallback.starredProjectIds || [];

  const hydratedProjects = parsed.projects.map((proj) => ({
    ...proj,
    description: typeof proj.description === 'string' ? proj.description : undefined,
    background: proj.background || 'default',
    members: Array.isArray(proj.members) ? proj.members : [],
  }));

  const savedTemplates = Array.isArray(parsed.savedTemplates)
    ? parsed.savedTemplates
    : fallback.savedTemplates || [];

  return {
    ...fallback,
    ...parsed,
    projects: hydratedProjects,
    issues: hydratedIssues,
    sprints: Array.isArray(parsed.sprints) ? parsed.sprints : fallback.sprints,
    links: Array.isArray(parsed.links) ? parsed.links : fallback.links,
    filters: Array.isArray(parsed.filters) ? parsed.filters : fallback.filters,
    releases: Array.isArray(parsed.releases) ? parsed.releases : fallback.releases,
    dashboards: Array.isArray(parsed.dashboards) ? parsed.dashboards : fallback.dashboards,
    automationRules: Array.isArray(parsed.automationRules)
      ? parsed.automationRules
      : fallback.automationRules,
    customFields: Array.isArray(parsed.customFields)
      ? parsed.customFields
      : fallback.customFields,
    users: Array.isArray(parsed.users) && parsed.users.length > 0 ? parsed.users : fallback.users,
    recentActivity,
    recentItemIds,
    recentProjectIds,
    starredProjectIds,
    savedTemplates,
  };
}

/**
 * Formats an ISO timestamp into a concise English relative label for Jira UI
 * (e.g., "Just now", "5m ago", "2h ago", "3d ago").
 */
export function formatRelativeTime(isoDate?: string | null, nowMs: number = Date.now()): string {
  if (!isoDate) return 'Just now';
  const parsedMs = Date.parse(isoDate);
  if (Number.isNaN(parsedMs)) return 'Just now';

  const diffSeconds = Math.max(0, Math.floor((nowMs - parsedMs) / 1000));
  if (diffSeconds < 45) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(parsedMs).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Formats an ISO timestamp into a clean Jira Cloud metadata timestamp
 * (e.g., "Dec 13, 2026, 6:45 AM").
 */
export function formatJiraTimestamp(isoDate?: string | null): string {
  if (!isoDate) return '—';
  const parsedMs = Date.parse(isoDate);
  if (Number.isNaN(parsedMs)) return '—';
  return new Date(parsedMs).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export interface SprintVelocityDatum {
  sprintId: string;
  sprintName: string;
  status: JiraSprint['status'];
  committedPoints: number;
  completedPoints: number;
  issueCount: number;
}

/**
 * Computes real committed vs. completed Story Points for each sprint in a project
 * directly from live JiraState sprints and issues (replacing hardcoded charts).
 */
export function computeSprintVelocity(
  sprints: JiraSprint[],
  issues: JiraIssue[]
): SprintVelocityDatum[] {
  return sprints.map((sprint) => {
    const sprintIssues = issues.filter(
      (issue) => issue.sprintId === sprint.id && issue.type !== 'Epic'
    );
    const committedPoints = sprintIssues.reduce((sum, issue) => sum + (issue.storyPoints || 0), 0);
    const completedPoints = sprintIssues
      .filter((issue) => issue.status === 'Done')
      .reduce((sum, issue) => sum + (issue.storyPoints || 0), 0);

    return {
      sprintId: sprint.id,
      sprintName: sprint.name,
      status: sprint.status,
      committedPoints,
      completedPoints,
      issueCount: sprintIssues.length,
    };
  });
}
