import { JiraIssue } from '../types/jira';

export const SPRINT_DURATION_OPTIONS = [
  '1 week',
  '2 weeks',
  '3 weeks',
  '4 weeks',
  'Custom',
] as const;

export type SprintDurationOption = (typeof SPRINT_DURATION_OPTIONS)[number];

/**
 * Formats an ISO string or Date object into YYYY-MM-DD for <input type="date" />.
 */
export function toDateInputValue(input?: string | Date): string {
  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      return trimmed;
    }
    const parsed = new Date(trimmed);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 10);
    }
  } else if (input instanceof Date && !Number.isNaN(input.getTime())) {
    return input.toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

/**
 * Calculates a YYYY-MM-DD end date given a YYYY-MM-DD start date and a preset duration string.
 * For 'Custom', preserves existingEndDate if valid.
 */
export function calculateEndDateForDuration(
  startDateYmd: string,
  duration: string,
  existingEndDateYmd?: string
): string {
  if (duration === 'Custom' && existingEndDateYmd && /^\d{4}-\d{2}-\d{2}$/.test(existingEndDateYmd)) {
    return existingEndDateYmd;
  }

  const normalizedStart = toDateInputValue(startDateYmd);
  const [year, month, day] = normalizedStart.split('-').map((n) => Number.parseInt(n, 10));
  const baseUtc = new Date(Date.UTC(year, month - 1, day));

  let daysToAdd = 14;
  if (duration === '1 week') daysToAdd = 7;
  else if (duration === '2 weeks') daysToAdd = 14;
  else if (duration === '3 weeks') daysToAdd = 21;
  else if (duration === '4 weeks') daysToAdd = 28;
  else {
    const match = duration.match(/(\d+)\s*week/i);
    if (match) {
      const weeks = Number.parseInt(match[1], 10);
      if (!Number.isNaN(weeks) && weeks > 0) {
        daysToAdd = weeks * 7;
      }
    }
  }

  baseUtc.setUTCDate(baseUtc.getUTCDate() + daysToAdd);
  return baseUtc.toISOString().slice(0, 10);
}

/**
 * Formats start and end dates into a concise Jira Cloud sprint date range label (e.g. "Dec 13 – Dec 27").
 */
export function formatSprintDateRange(
  startDate?: string,
  endDate?: string
): string | null {
  if (!startDate && !endDate) return null;
  const formatPart = (val?: string) => {
    if (!val) return null;
    const ymd = toDateInputValue(val);
    const [y, m, d] = ymd.split('-').map((n) => Number.parseInt(n, 10));
    const date = new Date(Date.UTC(y, m - 1, d));
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      timeZone: 'UTC',
    });
  };
  const startLabel = formatPart(startDate);
  const endLabel = formatPart(endDate);
  if (startLabel && endLabel) return `${startLabel} – ${endLabel}`;
  return startLabel || endLabel;
}

export interface SprintCompletionSummary {
  completedCount: number;
  openCount: number;
  totalCount: number;
}

/**
 * Computes Done vs Open work item counts for a sprint (excluding Epics, Sub-tasks, and archived items).
 */
export function summarizeSprintCompletion(
  issues: JiraIssue[],
  sprintId: string
): SprintCompletionSummary {
  const sprintWorkItems = issues.filter(
    (i) =>
      i.sprintId === sprintId &&
      i.type !== 'Epic' &&
      i.type !== 'Sub-task' &&
      !i.archivedInCompletedSprint
  );

  const completedCount = sprintWorkItems.filter((i) => i.status === 'Done').length;
  const openCount = sprintWorkItems.length - completedCount;

  return {
    completedCount,
    openCount,
    totalCount: sprintWorkItems.length,
  };
}
