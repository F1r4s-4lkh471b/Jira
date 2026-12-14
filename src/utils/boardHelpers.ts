import {
  IssuePriority,
  IssueStatus,
  IssueType,
  JiraIssue,
  JiraSprint,
  JiraUser,
} from '../types/jira';
import { toDateInputValue } from './sprintHelpers';

export interface BoardColumnDef {
  id: IssueStatus;
  title: string;
  headerLabel: string;
}

export const BOARD_COLUMNS: BoardColumnDef[] = [
  { id: 'To Do', title: 'To Do', headerLabel: 'TO DO' },
  { id: 'In Progress', title: 'In Progress', headerLabel: 'IN PROGRESS' },
  { id: 'In Review', title: 'In Review', headerLabel: 'IN REVIEW' },
  { id: 'Done', title: 'Done', headerLabel: 'DONE' },
];

export const BOARD_INLINE_CREATE_TYPES: Array<'Story' | 'Task' | 'Bug'> = [
  'Story',
  'Task',
  'Bug',
];

export const BOARD_FILTER_TYPES: Array<'Story' | 'Task' | 'Bug'> = [
  'Story',
  'Task',
  'Bug',
];

export const BOARD_FILTER_PRIORITIES: IssuePriority[] = [
  'Highest',
  'High',
  'Medium',
  'Low',
  'Lowest',
];

export const UNASSIGNED_FILTER_ID = 'UNASSIGNED';

export interface BoardFilterCriteria {
  searchQuery: string;
  selectedAssignees: string[];
  selectedType: 'ALL' | IssueType;
  selectedPriority: 'ALL' | IssuePriority;
}

export const DEFAULT_BOARD_FILTERS: BoardFilterCriteria = {
  searchQuery: '',
  selectedAssignees: [],
  selectedType: 'ALL',
  selectedPriority: 'ALL',
};

export interface BoardAssigneeSwimlane {
  id: string;
  assigneeId: string | null;
  name: string;
  role: string | null;
  avatarInitials: string | null;
  issues: JiraIssue[];
}

export interface SprintRemainingDaysInfo {
  days: number;
  label: string;
  isOverdue: boolean;
}

/**
 * Returns the valid target statuses for a card's "Move to" quick action menu,
 * excluding the card's current status.
 */
export function getMoveTargetStatuses(currentStatus: IssueStatus): IssueStatus[] {
  return BOARD_COLUMNS.map((c) => c.id).filter((status) => status !== currentStatus);
}

/**
 * Computes live item counts per board column status for the provided list of issues.
 */
export function countIssuesByColumn(
  issues: JiraIssue[]
): Record<IssueStatus, number> {
  const counts: Record<IssueStatus, number> = {
    'To Do': 0,
    'In Progress': 0,
    'In Review': 0,
    Done: 0,
  };
  for (const issue of issues) {
    if (issue.status in counts) {
      counts[issue.status] += 1;
    }
  }
  return counts;
}

/**
 * Returns true if any board search or filter control is actively filtering cards.
 */
export function hasActiveBoardFilters(filters: BoardFilterCriteria): boolean {
  return (
    filters.searchQuery.trim().length > 0 ||
    filters.selectedAssignees.length > 0 ||
    filters.selectedType !== 'ALL' ||
    filters.selectedPriority !== 'ALL'
  );
}

/**
 * Resolves whether an issue matches one of the selected assignee filter IDs
 * (supports user IDs, legacy name matching, and UNASSIGNED_FILTER_ID).
 */
export function matchesAssigneeFilter(
  issue: JiraIssue,
  selectedAssignees: string[],
  users: JiraUser[]
): boolean {
  if (selectedAssignees.length === 0) return true;
  if (!issue.assignee) {
    return selectedAssignees.includes(UNASSIGNED_FILTER_ID);
  }
  for (const selectedId of selectedAssignees) {
    if (selectedId === UNASSIGNED_FILTER_ID) continue;
    if (issue.assignee === selectedId) return true;
    const matchedUser: JiraUser | undefined = users.find(
      (u: JiraUser) => u.id === selectedId
    );
    if (matchedUser && issue.assignee === matchedUser.name) return true;
  }
  return false;
}

/**
 * Filters board work items by search query (summary or key), multi-select assignees,
 * work type, and priority.
 */
export function filterBoardIssues(
  issues: JiraIssue[],
  filters: BoardFilterCriteria,
  users: JiraUser[]
): JiraIssue[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return issues.filter((issue) => {
    if (
      query &&
      !issue.summary.toLowerCase().includes(query) &&
      !issue.key.toLowerCase().includes(query)
    ) {
      return false;
    }

    if (!matchesAssigneeFilter(issue, filters.selectedAssignees, users)) {
      return false;
    }

    if (filters.selectedType !== 'ALL' && issue.type !== filters.selectedType) {
      return false;
    }

    if (
      filters.selectedPriority !== 'ALL' &&
      issue.priority !== filters.selectedPriority
    ) {
      return false;
    }

    return true;
  });
}

/**
 * Formats column header counts: shows "2 of 5" when filters are active, or "5" otherwise.
 */
export function formatColumnCountLabel(
  filteredCount: number,
  totalCount: number,
  isFiltered: boolean
): string {
  if (isFiltered) {
    return `${filteredCount} of ${totalCount}`;
  }
  return String(totalCount);
}

/**
 * Calculates the remaining days label for an active sprint from its endDate
 * (gracefully falling back to startDate + durationWeeks if endDate is missing).
 */
export function getSprintRemainingDays(
  sprint: Pick<JiraSprint, 'startDate' | 'endDate' | 'durationWeeks'> | null | undefined,
  nowDate: Date = new Date()
): SprintRemainingDaysInfo | null {
  if (!sprint) return null;

  let resolvedEndYmd: string | null = null;
  if (sprint.endDate) {
    resolvedEndYmd = toDateInputValue(sprint.endDate);
  } else if (sprint.startDate) {
    const startYmd = toDateInputValue(sprint.startDate);
    const [sy, sm, sd] = startYmd.split('-').map((n) => Number.parseInt(n, 10));
    const endUtc = new Date(Date.UTC(sy, sm - 1, sd));
    const weeks = sprint.durationWeeks && sprint.durationWeeks > 0 ? sprint.durationWeeks : 2;
    endUtc.setUTCDate(endUtc.getUTCDate() + weeks * 7);
    resolvedEndYmd = endUtc.toISOString().slice(0, 10);
  }

  if (!resolvedEndYmd) return null;

  const [ey, em, ed] = resolvedEndYmd.split('-').map((n) => Number.parseInt(n, 10));
  const endUtcMs = Date.UTC(ey, em - 1, ed);
  const todayUtcMs = Date.UTC(
    nowDate.getUTCFullYear(),
    nowDate.getUTCMonth(),
    nowDate.getUTCDate()
  );

  const days = Math.round((endUtcMs - todayUtcMs) / (24 * 60 * 60 * 1000));

  if (days > 1) {
    return { days, label: `${days} days remaining`, isOverdue: false };
  }
  if (days === 1) {
    return { days: 1, label: '1 day remaining', isOverdue: false };
  }
  if (days === 0) {
    return { days: 0, label: 'Ends today', isOverdue: false };
  }
  const overdueDays = Math.abs(days);
  return {
    days,
    label: overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`,
    isOverdue: true,
  };
}

/**
 * Groups filtered board issues into Assignee horizontal swimlanes plus an Unassigned lane.
 * Preserves team member order and includes an Unassigned lane whenever unassigned issues exist
 * (or when Unassigned is explicitly selected in the assignee filter).
 */
export function buildAssigneeSwimlanes(
  issues: JiraIssue[],
  users: JiraUser[],
  selectedAssignees: string[] = []
): BoardAssigneeSwimlane[] {
  const lanes: BoardAssigneeSwimlane[] = [];
  const matchedIssueIds = new Set<string>();

  for (const user of users) {
    const userIssues = issues.filter(
      (i) => i.assignee === user.id || i.assignee === user.name
    );
    if (userIssues.length > 0) {
      userIssues.forEach((i) => matchedIssueIds.add(i.id));
      lanes.push({
        id: user.id,
        assigneeId: user.id,
        name: user.name,
        role: user.role,
        avatarInitials: user.avatarInitials,
        issues: userIssues,
      });
    }
  }

  // Handle any custom assignee strings not present in state.users
  const customAssigneeMap = new Map<string, JiraIssue[]>();
  for (const issue of issues) {
    if (issue.assignee && !matchedIssueIds.has(issue.id)) {
      const list = customAssigneeMap.get(issue.assignee) || [];
      list.push(issue);
      customAssigneeMap.set(issue.assignee, list);
      matchedIssueIds.add(issue.id);
    }
  }
  customAssigneeMap.forEach((customIssues, assigneeKey) => {
    lanes.push({
      id: assigneeKey,
      assigneeId: assigneeKey,
      name: assigneeKey,
      role: null,
      avatarInitials: assigneeKey.slice(0, 2).toUpperCase(),
      issues: customIssues,
    });
  });

  const unassignedIssues = issues.filter((i) => !i.assignee);
  if (
    unassignedIssues.length > 0 ||
    (selectedAssignees.includes(UNASSIGNED_FILTER_ID) && lanes.length === 0)
  ) {
    lanes.push({
      id: UNASSIGNED_FILTER_ID,
      assigneeId: null,
      name: 'Unassigned',
      role: null,
      avatarInitials: null,
      issues: unassignedIssues,
    });
  }

  return lanes;
}
