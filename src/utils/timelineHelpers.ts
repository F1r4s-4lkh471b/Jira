import { IssueStatus, JiraIssue } from '../types/jira';

export type TimelineScale = 'weeks' | 'months' | 'quarters';

export interface TimelineColumn {
  key: string;
  label: string;
  subLabel?: string;
  startMs: number;
  endMs: number;
  isCurrent: boolean;
}

export interface TimelineWindow {
  scale: TimelineScale;
  startMs: number;
  endMs: number;
  columns: TimelineColumn[];
  todayPercent: number | null; // 0..100 if today falls inside window
}

export interface GanttBarLayout {
  startDate: string;
  dueDate: string;
  isDefaultFallback: boolean;
  visibility: 'visible' | 'before' | 'after';
  leftPercent: number;
  widthPercent: number;
  clippedLeft: boolean;
  clippedRight: boolean;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Formats a Date into local YYYY-MM-DD for <input type="date" /> and Jira issue dates.
 */
export function formatYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Parses a YYYY-MM-DD or ISO date string into local midnight timestamp, returning null if invalid.
 */
export function parseYmdToMs(value?: string | null): number | null {
  if (!value || !value.trim()) return null;
  const trimmed = value.trim();
  const ymdMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymdMatch) {
    const year = Number.parseInt(ymdMatch[1], 10);
    const month = Number.parseInt(ymdMatch[2], 10) - 1;
    const day = Number.parseInt(ymdMatch[3], 10);
    const dt = new Date(year, month, day, 0, 0, 0, 0);
    if (!Number.isNaN(dt.getTime())) return dt.getTime();
  }
  const fallback = Date.parse(trimmed);
  if (Number.isNaN(fallback)) return null;
  const dt = new Date(fallback);
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 0, 0, 0).getTime();
}

/**
 * Returns default start & due dates spanning the current calendar month (YYYY-MM-DD).
 */
export function getCurrentMonthRange(referenceDate: Date = new Date()): {
  startDate: string;
  dueDate: string;
} {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  return {
    startDate: formatYmd(firstDay),
    dueDate: formatYmd(lastDay),
  };
}

/**
 * Formats a short human-readable date range label (e.g., "Dec 1 – Dec 31" or "Mar 1 – Apr 15, 2025").
 */
export function formatShortDateRange(
  startDate?: string | null,
  dueDate?: string | null,
  referenceYear: number = new Date().getFullYear()
): string {
  const startMs = parseYmdToMs(startDate);
  const endMs = parseYmdToMs(dueDate);
  if (startMs === null && endMs === null) return 'No dates';
  const s = new Date(startMs ?? endMs!);
  const e = new Date(endMs ?? startMs!);
  const includeYear = s.getFullYear() !== referenceYear || e.getFullYear() !== referenceYear;
  const sStr = `${MONTH_SHORT[s.getMonth()]} ${s.getDate()}`;
  const eStr = `${MONTH_SHORT[e.getMonth()]} ${e.getDate()}${includeYear ? `, ${e.getFullYear()}` : ''}`;
  return `${sStr} – ${eStr}`;
}

function getMondayStart(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0=Sun..6=Sat
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

/**
 * Builds horizontal calendar columns and `Today` line position for Weeks, Months, or Quarters.
 * `anchorDate` defaults to today and can be shifted when navigating backward/forward.
 */
export function buildTimelineWindow(
  scale: TimelineScale,
  anchorDate: Date = new Date(),
  todayDate: Date = new Date()
): TimelineWindow {
  const todayMidnight = new Date(
    todayDate.getFullYear(),
    todayDate.getMonth(),
    todayDate.getDate()
  ).getTime();
  const columns: TimelineColumn[] = [];

  if (scale === 'weeks') {
    const baseMonday = getMondayStart(anchorDate);
    // 8 weekly columns: 2 weeks before anchor through 5 weeks after anchor
    for (let offset = -2; offset <= 5; offset += 1) {
      const colStart = new Date(baseMonday.getTime() + offset * 7 * DAY_MS);
      const colEnd = new Date(colStart.getTime() + 7 * DAY_MS);
      const startMs = colStart.getTime();
      const endMs = colEnd.getTime();
      const label = `${MONTH_SHORT[colStart.getMonth()]} ${colStart.getDate()}`;
      const isCurrent = todayMidnight >= startMs && todayMidnight < endMs;
      columns.push({
        key: `w-${formatYmd(colStart)}`,
        label,
        subLabel: String(colStart.getFullYear()),
        startMs,
        endMs,
        isCurrent,
      });
    }
  } else if (scale === 'months') {
    const baseYear = anchorDate.getFullYear();
    const baseMonth = anchorDate.getMonth();
    // 6 monthly columns: 1 month before anchor through 4 months after anchor
    for (let offset = -1; offset <= 4; offset += 1) {
      const colStart = new Date(baseYear, baseMonth + offset, 1);
      const colEnd = new Date(baseYear, baseMonth + offset + 1, 1);
      const startMs = colStart.getTime();
      const endMs = colEnd.getTime();
      const isCurrent = todayMidnight >= startMs && todayMidnight < endMs;
      columns.push({
        key: `m-${colStart.getFullYear()}-${colStart.getMonth()}`,
        label: MONTH_SHORT[colStart.getMonth()],
        subLabel: String(colStart.getFullYear()),
        startMs,
        endMs,
        isCurrent,
      });
    }
  } else {
    // quarters: 4 quarterly columns (1 quarter before anchor through 2 quarters after)
    const anchorQuarter = Math.floor(anchorDate.getMonth() / 3);
    const anchorYear = anchorDate.getFullYear();
    for (let offset = -1; offset <= 2; offset += 1) {
      const totalQ = anchorYear * 4 + anchorQuarter + offset;
      const qYear = Math.floor(totalQ / 4);
      const qIndex = ((totalQ % 4) + 4) % 4; // 0..3
      const colStart = new Date(qYear, qIndex * 3, 1);
      const colEnd = new Date(qYear, (qIndex + 1) * 3, 1);
      const startMs = colStart.getTime();
      const endMs = colEnd.getTime();
      const isCurrent = todayMidnight >= startMs && todayMidnight < endMs;
      columns.push({
        key: `q-${qYear}-Q${qIndex + 1}`,
        label: `Q${qIndex + 1} ${qYear}`,
        subLabel: `${MONTH_SHORT[qIndex * 3]}–${MONTH_SHORT[qIndex * 3 + 2]}`,
        startMs,
        endMs,
        isCurrent,
      });
    }
  }

  const startMs = columns[0].startMs;
  const endMs = columns[columns.length - 1].endMs;
  const totalSpan = Math.max(1, endMs - startMs);

  let todayPercent: number | null = null;
  if (todayMidnight >= startMs && todayMidnight <= endMs) {
    todayPercent = ((todayMidnight + DAY_MS * 0.5 - startMs) / totalSpan) * 100;
    todayPercent = Math.max(0, Math.min(100, todayPercent));
  }

  return {
    scale,
    startMs,
    endMs,
    columns,
    todayPercent,
  };
}

/**
 * Shifts the anchor date backward or forward by one logical step for the current scale.
 */
export function shiftTimelineAnchor(
  anchorDate: Date,
  scale: TimelineScale,
  direction: -1 | 1
): Date {
  if (scale === 'weeks') {
    return new Date(anchorDate.getTime() + direction * 28 * DAY_MS);
  }
  if (scale === 'months') {
    return new Date(
      anchorDate.getFullYear(),
      anchorDate.getMonth() + direction * 3,
      15
    );
  }
  return new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth() + direction * 6,
    15
  );
}

/**
 * Computes accurate Gantt bar coordinates for an Epic or child issue inside a TimelineWindow.
 * Falls back gracefully to sensible current-month dates for Epics missing start/due dates.
 */
export function computeGanttBarLayout(
  issue: Pick<JiraIssue, 'startDate' | 'dueDate' | 'type'>,
  window: TimelineWindow,
  fallbackIndex: number = 0,
  referenceDate: Date = new Date()
): GanttBarLayout | null {
  let rawStartMs = parseYmdToMs(issue.startDate);
  let rawEndMs = parseYmdToMs(issue.dueDate);
  let isDefaultFallback = false;

  if (rawStartMs === null && rawEndMs === null) {
    // Only synthesize sensible fallback bars for Epics; undated child items return null unless dated
    if (issue.type !== 'Epic') return null;
    isDefaultFallback = true;
    const baseStart = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth(),
      1 + ((fallbackIndex * 5) % 12)
    );
    const baseEnd = new Date(baseStart.getTime() + 20 * DAY_MS);
    rawStartMs = baseStart.getTime();
    rawEndMs = baseEnd.getTime();
  } else if (rawStartMs !== null && rawEndMs === null) {
    rawEndMs = rawStartMs + 13 * DAY_MS;
  } else if (rawStartMs === null && rawEndMs !== null) {
    rawStartMs = rawEndMs - 13 * DAY_MS;
  }

  // Ensure start <= end even if user typed inverted dates
  const startMs = Math.min(rawStartMs!, rawEndMs!);
  const endInclusiveMs = Math.max(rawStartMs!, rawEndMs!) + DAY_MS;

  const startDate = formatYmd(new Date(startMs));
  const dueDate = formatYmd(new Date(Math.max(rawStartMs!, rawEndMs!)));

  if (endInclusiveMs <= window.startMs) {
    return {
      startDate,
      dueDate,
      isDefaultFallback,
      visibility: 'before',
      leftPercent: 0,
      widthPercent: 0,
      clippedLeft: true,
      clippedRight: false,
    };
  }

  if (startMs >= window.endMs) {
    return {
      startDate,
      dueDate,
      isDefaultFallback,
      visibility: 'after',
      leftPercent: 100,
      widthPercent: 0,
      clippedLeft: false,
      clippedRight: true,
    };
  }

  const totalSpan = Math.max(1, window.endMs - window.startMs);
  const clampedStart = Math.max(startMs, window.startMs);
  const clampedEnd = Math.min(endInclusiveMs, window.endMs);

  const leftPercent = ((clampedStart - window.startMs) / totalSpan) * 100;
  const rawWidthPercent = ((clampedEnd - clampedStart) / totalSpan) * 100;
  const widthPercent = Math.max(3, Math.min(100 - leftPercent, rawWidthPercent));

  return {
    startDate,
    dueDate,
    isDefaultFallback,
    visibility: 'visible',
    leftPercent,
    widthPercent,
    clippedLeft: startMs < window.startMs,
    clippedRight: endInclusiveMs > window.endMs,
  };
}

/**
 * Filters Epics in real time by search keyword (key or summary, or matching child summary/key)
 * and Status ('ALL' | IssueStatus).
 */
export function filterTimelineEpics(
  epics: JiraIssue[],
  allProjectIssues: JiraIssue[],
  searchKeyword: string,
  statusFilter: IssueStatus | 'ALL'
): JiraIssue[] {
  const kw = searchKeyword.trim().toLowerCase();

  return epics.filter((epic) => {
    if (statusFilter !== 'ALL') {
      if (statusFilter === 'In Progress') {
        if (epic.status !== 'In Progress' && epic.status !== 'In Review') {
          return false;
        }
      } else if (epic.status !== statusFilter) {
        return false;
      }
    }

    if (kw) {
      const epicMatches =
        epic.key.toLowerCase().includes(kw) ||
        epic.summary.toLowerCase().includes(kw);
      if (epicMatches) return true;

      const children = allProjectIssues.filter((i) => i.epicId === epic.id);
      const childMatches = children.some(
        (c) =>
          c.key.toLowerCase().includes(kw) ||
          c.summary.toLowerCase().includes(kw)
      );
      return childMatches;
    }

    return true;
  });
}

/**
 * Computes live child progress summary for an Epic.
 */
export function computeEpicProgress(
  epicId: string,
  projectIssues: JiraIssue[]
): {
  children: JiraIssue[];
  doneCount: number;
  totalCount: number;
  percent: number;
} {
  const children = projectIssues.filter(
    (issue) => issue.epicId === epicId && issue.type !== 'Epic'
  );
  const doneCount = children.filter((issue) => issue.status === 'Done').length;
  const totalCount = children.length;
  const percent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
  return { children, doneCount, totalCount, percent };
}
