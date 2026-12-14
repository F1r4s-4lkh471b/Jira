import { IssueType, JiraIssue } from '../types/jira';

export interface StoryPointBreakdown {
  toDo: number;
  inProgress: number;
  done: number;
  total: number;
}

export interface BacklogFilterCriteria {
  searchQuery: string;
  assigneeIds: string[]; // supports user IDs and 'unassigned'
  workType: 'all' | IssueType;
  epicId: string | null; // null = all, 'no-epic' = items without epic, otherwise specific epic ID
}

/**
 * Aggregates Story Points by Jira status category:
 * - To Do -> gray pill
 * - In Progress / In Review -> blue pill
 * - Done -> green pill
 */
export function computeStoryPointBreakdown(
  issues: JiraIssue[]
): StoryPointBreakdown {
  let toDo = 0;
  let inProgress = 0;
  let done = 0;

  for (const issue of issues) {
    const pts = typeof issue.storyPoints === 'number' && issue.storyPoints > 0
      ? issue.storyPoints
      : 0;
    if (issue.status === 'Done') {
      done += pts;
    } else if (issue.status === 'In Progress' || issue.status === 'In Review') {
      inProgress += pts;
    } else {
      toDo += pts;
    }
  }

  return {
    toDo,
    inProgress,
    done,
    total: toDo + inProgress + done,
  };
}

/**
 * Filters Backlog & Sprint work items in real time across search text,
 * selected assignee avatars, work type, and epic filter.
 */
export function filterBacklogWorkItems(
  issues: JiraIssue[],
  criteria: BacklogFilterCriteria
): JiraIssue[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  return issues.filter((issue) => {
    // Epics live in the Epics panel, and archived items belong to completed sprints
    if (issue.type === 'Epic' || issue.archivedInCompletedSprint) {
      return false;
    }
    // Keep Sub-tasks nested under their parents unless explicitly filtering for Sub-task
    if (issue.type === 'Sub-task' && criteria.workType !== 'Sub-task') {
      return false;
    }

    if (criteria.workType !== 'all' && issue.type !== criteria.workType) {
      return false;
    }

    if (criteria.epicId === 'no-epic') {
      if (issue.epicId !== null) return false;
    } else if (criteria.epicId) {
      if (issue.epicId !== criteria.epicId) return false;
    }

    if (criteria.assigneeIds.length > 0) {
      const matchesAssignee = criteria.assigneeIds.some((selectedId) => {
        if (selectedId === 'unassigned') {
          return !issue.assignee;
        }
        return issue.assignee === selectedId;
      });
      if (!matchesAssignee) return false;
    }

    if (query) {
      const searchable = [
        issue.key,
        issue.summary,
        issue.description,
        ...issue.labels,
        ...issue.components,
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) return false;
    }

    return true;
  });
}

export function hasActiveBacklogFilters(criteria: BacklogFilterCriteria): boolean {
  return (
    criteria.searchQuery.trim().length > 0 ||
    criteria.assigneeIds.length > 0 ||
    criteria.workType !== 'all' ||
    criteria.epicId !== null
  );
}
