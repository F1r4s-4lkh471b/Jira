import {
  IssuePriority,
  IssueStatus,
  IssueType,
  JiraIssue,
  JiraProject,
  JiraSprint,
  JiraUser,
} from '../types/jira';

export interface BasicIssueFilters {
  keyword: string;
  type: IssueType | 'ALL';
  status: IssueStatus | 'ALL';
  assignee: string; // 'ALL' | 'UNASSIGNED' | user id or name
  priority: IssuePriority | 'ALL';
  sprintId: string; // 'ALL' | 'BACKLOG' | sprint id
}

export const DEFAULT_BASIC_ISSUE_FILTERS: BasicIssueFilters = {
  keyword: '',
  type: 'ALL',
  status: 'ALL',
  assignee: 'ALL',
  priority: 'ALL',
  sprintId: 'ALL',
};

export interface ResolvedAssignee {
  id: string;
  name: string;
  initials: string;
}

function deriveInitials(label: string): string {
  const parts = label.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function resolveAssigneeInfo(
  assigneeValue: string | null | undefined,
  users: JiraUser[] = []
): ResolvedAssignee | null {
  if (!assigneeValue || !assigneeValue.trim()) return null;
  const trimmed = assigneeValue.trim();
  const lower = trimmed.toLowerCase();
  const matched = users.find(
    (u) => u.id.toLowerCase() === lower || u.name.toLowerCase() === lower
  );
  if (matched) {
    return {
      id: matched.id,
      name: matched.name,
      initials: matched.avatarInitials || deriveInitials(matched.name),
    };
  }
  return {
    id: trimmed,
    name: trimmed,
    initials: deriveInitials(trimmed),
  };
}

export function hasActiveBasicFilters(filters: BasicIssueFilters): boolean {
  return (
    filters.keyword.trim().length > 0 ||
    filters.type !== 'ALL' ||
    filters.status !== 'ALL' ||
    filters.assignee !== 'ALL' ||
    filters.priority !== 'ALL' ||
    filters.sprintId !== 'ALL'
  );
}

export function filterIssuesBasic(
  issues: JiraIssue[],
  filters: BasicIssueFilters,
  users: JiraUser[] = []
): JiraIssue[] {
  const kw = filters.keyword.trim().toLowerCase();

  return issues.filter((issue) => {
    if (kw) {
      const matchesKey = issue.key.toLowerCase().includes(kw);
      const matchesSummary = issue.summary.toLowerCase().includes(kw);
      if (!matchesKey && !matchesSummary) return false;
    }

    if (filters.type !== 'ALL' && issue.type !== filters.type) {
      return false;
    }

    if (filters.status !== 'ALL' && issue.status !== filters.status) {
      return false;
    }

    if (filters.assignee !== 'ALL') {
      if (filters.assignee === 'UNASSIGNED') {
        if (issue.assignee && issue.assignee.trim().length > 0) return false;
      } else {
        const target = filters.assignee.toLowerCase();
        const resolved = resolveAssigneeInfo(issue.assignee, users);
        if (!resolved) return false;
        const matchesId = resolved.id.toLowerCase() === target;
        const matchesName = resolved.name.toLowerCase() === target;
        const matchesRaw = (issue.assignee || '').toLowerCase() === target;
        if (!matchesId && !matchesName && !matchesRaw) {
          return false;
        }
      }
    }

    if (filters.priority !== 'ALL' && issue.priority !== filters.priority) {
      return false;
    }

    if (filters.sprintId !== 'ALL') {
      if (filters.sprintId === 'BACKLOG') {
        if (issue.sprintId !== null && issue.sprintId !== '') return false;
      } else if (issue.sprintId !== filters.sprintId) {
        return false;
      }
    }

    return true;
  });
}

export type JqlField =
  | 'status'
  | 'type'
  | 'priority'
  | 'assignee'
  | 'summary'
  | 'key'
  | 'project'
  | 'sprint'
  | 'fixversion'
  | 'labels'
  | 'component'
  | 'text';

export type JqlOperator = '=' | '!=' | '~' | 'IN';

export interface ParsedJqlClause {
  field: JqlField;
  operator: JqlOperator;
  values: string[];
}

export interface JqlParseResult {
  valid: boolean;
  error: string | null;
  clauses: ParsedJqlClause[];
  orderByField?: 'key' | 'summary' | 'status' | 'priority' | 'updated' | 'created';
  orderByDirection?: 'asc' | 'desc';
}

const JQL_FIELD_MAP: Record<string, JqlField> = {
  status: 'status',
  type: 'type',
  issuetype: 'type',
  priority: 'priority',
  assignee: 'assignee',
  summary: 'summary',
  key: 'key',
  issuekey: 'key',
  project: 'project',
  sprint: 'sprint',
  fixversion: 'fixversion',
  label: 'labels',
  labels: 'labels',
  component: 'component',
  components: 'component',
  text: 'text',
};

const SUPPORTED_FIELDS_HINT =
  'status, type, priority, assignee, summary, key, project, sprint, fixVersion, labels';

const ORDER_BY_FIELDS = new Set(['key', 'summary', 'status', 'priority', 'updated', 'created']);

function hasUnclosedQuote(input: string): boolean {
  let quoteChar: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (quoteChar) {
      if (ch === quoteChar) {
        quoteChar = null;
      }
    } else if (ch === '"' || ch === "'") {
      quoteChar = ch;
    }
  }
  return quoteChar !== null;
}

/**
 * Splits a JQL WHERE clause on top-level `AND` keywords outside quotes/parentheses.
 */
function splitTopLevelAnd(input: string): string[] {
  const parts: string[] = [];
  let current = '';
  let quoteChar: '"' | "'" | null = null;
  let parenDepth = 0;
  let i = 0;

  while (i < input.length) {
    const ch = input[i];

    if (quoteChar) {
      current += ch;
      if (ch === quoteChar) quoteChar = null;
      i += 1;
      continue;
    }

    if (ch === '"' || ch === "'") {
      quoteChar = ch;
      current += ch;
      i += 1;
      continue;
    }

    if (ch === '(') {
      parenDepth += 1;
      current += ch;
      i += 1;
      continue;
    }

    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      current += ch;
      i += 1;
      continue;
    }

    if (parenDepth === 0) {
      const rest = input.slice(i);
      const andMatch = rest.match(/^\s+AND(?:\s+|$)/i);
      if (andMatch && current.trim().length > 0) {
        parts.push(current.trim());
        current = '';
        i += andMatch[0].length;
        continue;
      }
    }

    current += ch;
    i += 1;
  }

  parts.push(current.trim());
  return parts;
}

function stripOuterQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function splitCommaValues(listStr: string): string[] {
  const values: string[] = [];
  let current = '';
  let quoteChar: '"' | "'" | null = null;

  for (let i = 0; i < listStr.length; i += 1) {
    const ch = listStr[i];
    if (quoteChar) {
      current += ch;
      if (ch === quoteChar) quoteChar = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quoteChar = ch;
      current += ch;
      continue;
    }
    if (ch === ',') {
      values.push(stripOuterQuotes(current));
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim().length > 0) {
    values.push(stripOuterQuotes(current));
  }
  return values.filter((v) => v.length > 0);
}

/**
 * Parses and validates a client-side JQL query supporting AND clauses with
 * `=`, `!=`, `~` (contains), `IN (...)`, and optional `ORDER BY`.
 */
export function parseAndValidateIssuesJql(rawQuery: string): JqlParseResult {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return { valid: true, error: null, clauses: [] };
  }

  if (hasUnclosedQuote(trimmed)) {
    return {
      valid: false,
      error: 'Unclosed quote detected. Wrap multi-word values like status = "In Progress".',
      clauses: [],
    };
  }

  // Extract optional ORDER BY at the end (outside quotes)
  let wherePart = trimmed;
  let orderByField: JqlParseResult['orderByField'];
  let orderByDirection: JqlParseResult['orderByDirection'];

  const orderByRegex = /\bORDER\s+BY\s+([a-zA-Z_]+)(?:\s+(ASC|DESC))?\s*$/i;
  const orderByMatch = trimmed.match(orderByRegex);
  if (orderByMatch && orderByMatch.index !== undefined) {
    const rawOrderField = orderByMatch[1].toLowerCase();
    if (!ORDER_BY_FIELDS.has(rawOrderField)) {
      return {
        valid: false,
        error: `Unsupported ORDER BY field "${orderByMatch[1]}". Try: key, summary, status, priority, updated, or created.`,
        clauses: [],
      };
    }
    orderByField = rawOrderField as JqlParseResult['orderByField'];
    orderByDirection = orderByMatch[2]?.toLowerCase() === 'desc' ? 'desc' : 'asc';
    wherePart = trimmed.slice(0, orderByMatch.index).trim();
  } else if (/\bORDER\s+BY\b/i.test(trimmed)) {
    return {
      valid: false,
      error: 'Incomplete ORDER BY clause. Example: status != Done ORDER BY priority DESC',
      clauses: [],
    };
  }

  if (!wherePart) {
    return {
      valid: true,
      error: null,
      clauses: [],
      orderByField,
      orderByDirection,
    };
  }

  if (/^AND\b/i.test(wherePart) || /\bAND$/i.test(wherePart)) {
    return {
      valid: false,
      error: 'Incomplete AND clause. Example: type = Bug AND priority = High',
      clauses: [],
    };
  }

  const rawClauses = splitTopLevelAnd(wherePart);
  if (rawClauses.some((c) => c.length === 0)) {
    return {
      valid: false,
      error: 'Empty condition next to AND. Example: type = Bug AND status != Done',
      clauses: [],
    };
  }

  const clauses: ParsedJqlClause[] = [];

  for (const clause of rawClauses) {
    // Reject obvious unsupported double/comparison operators early
    const badOpMatch = clause.match(/^([a-zA-Z_]+)\s*(==|<>|>=|<=|>|<)\s*(.*)$/);
    if (badOpMatch) {
      return {
        valid: false,
        error: `Unsupported operator "${badOpMatch[2]}" in "${clause}". Use =, !=, or ~ (e.g., status = "In Progress").`,
        clauses: [],
      };
    }

    // Match IN (...) clause
    const inMatch = clause.match(/^([a-zA-Z_]+)\s+IN\s*\(([^)]*)\)$/i);
    if (inMatch) {
      const rawField = inMatch[1].toLowerCase();
      const mapped = JQL_FIELD_MAP[rawField];
      if (!mapped) {
        return {
          valid: false,
          error: `Unknown field "${inMatch[1]}". Supported fields: ${SUPPORTED_FIELDS_HINT}.`,
          clauses: [],
        };
      }
      const values = splitCommaValues(inMatch[2]);
      if (values.length === 0) {
        return {
          valid: false,
          error: `Empty list in "${clause}". Example: status IN ("To Do", "In Progress")`,
          clauses: [],
        };
      }
      clauses.push({ field: mapped, operator: 'IN', values });
      continue;
    }

    // Match =, !=, ~ operators
    const opMatch = clause.match(/^([a-zA-Z_]+)\s*(!=|=|~)\s*(.+)$/);
    if (!opMatch) {
      return {
        valid: false,
        error: `Invalid JQL syntax near "${clause}". Expected: field = value, field != value, or field ~ "text".`,
        clauses: [],
      };
    }

    const rawField = opMatch[1].toLowerCase();
    const mapped = JQL_FIELD_MAP[rawField];
    if (!mapped) {
      return {
        valid: false,
        error: `Unknown field "${opMatch[1]}". Supported fields: ${SUPPORTED_FIELDS_HINT}.`,
        clauses: [],
      };
    }

    const operator = opMatch[2] as '=' | '!=' | '~';
    const rawValue = opMatch[3].trim();

    // Detect missing AND between two clauses, e.g., `type = Bug priority = High`
    const isQuoted =
      (rawValue.startsWith('"') && rawValue.endsWith('"')) ||
      (rawValue.startsWith("'") && rawValue.endsWith("'"));
    if (!isQuoted && /(!=|=|~)/.test(rawValue)) {
      return {
        valid: false,
        error: `Missing AND between conditions in "${clause}". Example: type = Bug AND priority = High`,
        clauses: [],
      };
    }

    const unquotedValue = stripOuterQuotes(rawValue);
    if (!unquotedValue) {
      return {
        valid: false,
        error: `Missing value for field "${opMatch[1]}". Example: ${opMatch[1]} = "In Progress"`,
        clauses: [],
      };
    }

    clauses.push({
      field: mapped,
      operator,
      values: [unquotedValue],
    });
  }

  return {
    valid: true,
    error: null,
    clauses,
    orderByField,
    orderByDirection,
  };
}

function getFieldValueForJql(
  issue: JiraIssue,
  field: JqlField,
  projectKeyById: Map<string, string>,
  sprintNameById: Map<string, string>
): string {
  switch (field) {
    case 'status':
      return issue.status;
    case 'type':
      return issue.type;
    case 'priority':
      return issue.priority;
    case 'assignee':
      return issue.assignee || 'Unassigned';
    case 'summary':
      return issue.summary;
    case 'key':
      return issue.key;
    case 'project':
      return projectKeyById.get(issue.projectId) || '';
    case 'sprint':
      return issue.sprintId ? sprintNameById.get(issue.sprintId) || '' : 'Backlog';
    case 'fixversion':
      return issue.fixVersion || '';
    case 'labels':
      return issue.labels.join(', ');
    case 'component':
      return issue.components.join(', ');
    case 'text':
      return `${issue.key} ${issue.summary} ${issue.description}`;
  }
}

function matchesClause(
  issue: JiraIssue,
  clause: ParsedJqlClause,
  projectKeyById: Map<string, string>,
  sprintNameById: Map<string, string>,
  users: JiraUser[]
): boolean {
  const actual = getFieldValueForJql(issue, clause.field, projectKeyById, sprintNameById);
  const actualLower = actual.toLowerCase();
  const targetsLower = clause.values.map((v) => v.toLowerCase());
  const target = targetsLower[0] || '';

  const normalizeEmptyAlias = (val: string) =>
    val === 'empty' || val === 'null' ? 'unassigned' : val;

  if (clause.field === 'assignee') {
    const resolved = resolveAssigneeInfo(issue.assignee, users);
    const candidates = resolved
      ? [resolved.id.toLowerCase(), resolved.name.toLowerCase()]
      : ['unassigned'];

    if (clause.operator === '=') {
      const normalizedTarget = normalizeEmptyAlias(target);
      return candidates.some((c) => c === normalizedTarget);
    }
    if (clause.operator === '!=') {
      const normalizedTarget = normalizeEmptyAlias(target);
      return candidates.every((c) => c !== normalizedTarget);
    }
    if (clause.operator === '~') {
      return candidates.some((c) => c.includes(target));
    }
    if (clause.operator === 'IN') {
      const normalizedTargets = targetsLower.map(normalizeEmptyAlias);
      return candidates.some((c) => normalizedTargets.includes(c));
    }
  }

  if (clause.operator === '=') {
    if (clause.field === 'labels') {
      return issue.labels.some((l) => l.toLowerCase() === target);
    }
    if (clause.field === 'component') {
      return issue.components.some((c) => c.toLowerCase() === target);
    }
    if (clause.field === 'sprint' && (target === 'empty' || target === 'null')) {
      return !issue.sprintId;
    }
    return actualLower === target;
  }

  if (clause.operator === '!=') {
    if (clause.field === 'labels') {
      return !issue.labels.some((l) => l.toLowerCase() === target);
    }
    if (clause.field === 'sprint' && (target === 'empty' || target === 'null')) {
      return Boolean(issue.sprintId);
    }
    return actualLower !== target;
  }

  if (clause.operator === '~') {
    if (clause.field === 'labels') {
      return issue.labels.some((l) => l.toLowerCase().includes(target));
    }
    return actualLower.includes(target);
  }

  if (clause.operator === 'IN') {
    if (clause.field === 'labels') {
      return issue.labels.some((l) => targetsLower.includes(l.toLowerCase()));
    }
    return targetsLower.includes(actualLower);
  }

  return true;
}

export interface JqlEvaluationOutcome {
  parsed: JqlParseResult;
  results: JiraIssue[];
  scopedPoolCount: number;
}

/**
 * Evaluates a JQL query against active project issues, automatically widening
 * to `allIssues` when the query explicitly includes a `project` clause so
 * cross-project JQL & saved filters work seamlessly.
 */
export function evaluateIssuesJql(
  rawQuery: string,
  projectIssues: JiraIssue[],
  allIssues: JiraIssue[],
  projects: JiraProject[],
  sprints: JiraSprint[],
  users: JiraUser[] = []
): JqlEvaluationOutcome {
  const parsed = parseAndValidateIssuesJql(rawQuery);
  const hasProjectClause = parsed.clauses.some((c) => c.field === 'project');
  const pool = hasProjectClause ? allIssues : projectIssues;

  if (!parsed.valid) {
    return {
      parsed,
      results: [],
      scopedPoolCount: pool.length,
    };
  }

  if (parsed.clauses.length === 0) {
    const ordered = parsed.orderByField
      ? sortIssuesTable(
          pool,
          parsed.orderByField === 'created' ? 'updated' : parsed.orderByField,
          parsed.orderByDirection || 'asc'
        )
      : [...pool];
    return {
      parsed,
      results: ordered,
      scopedPoolCount: pool.length,
    };
  }

  const projectKeyById = new Map<string, string>();
  for (const proj of projects) {
    projectKeyById.set(proj.id, proj.key);
  }

  const sprintNameById = new Map<string, string>();
  for (const sp of sprints) {
    sprintNameById.set(sp.id, sp.name);
  }

  const matched = pool.filter((issue) =>
    parsed.clauses.every((clause) =>
      matchesClause(issue, clause, projectKeyById, sprintNameById, users)
    )
  );

  const ordered = parsed.orderByField
    ? sortIssuesTable(
        matched,
        parsed.orderByField === 'created' ? 'updated' : parsed.orderByField,
        parsed.orderByDirection || 'asc'
      )
    : matched;

  return {
    parsed,
    results: ordered,
    scopedPoolCount: pool.length,
  };
}

export type IssueSortKey = 'key' | 'summary' | 'status' | 'priority' | 'updated';
export type SortDirection = 'asc' | 'desc';

const STATUS_SORT_RANK: Record<IssueStatus, number> = {
  'To Do': 1,
  'In Progress': 2,
  'In Review': 3,
  Done: 4,
};

// Rank 1 = Highest (sorts first in ascending order), 5 = Lowest
const PRIORITY_SORT_RANK: Record<IssuePriority, number> = {
  Highest: 1,
  High: 2,
  Medium: 3,
  Low: 4,
  Lowest: 5,
};

function compareIssueKeys(aKey: string, bKey: string): number {
  const aMatch = aKey.match(/^([A-Za-z0-9]+)-(\d+)$/);
  const bMatch = bKey.match(/^([A-Za-z0-9]+)-(\d+)$/);
  if (aMatch && bMatch) {
    const prefixCmp = aMatch[1].localeCompare(bMatch[1], undefined, { sensitivity: 'base' });
    if (prefixCmp !== 0) return prefixCmp;
    return Number.parseInt(aMatch[2], 10) - Number.parseInt(bMatch[2], 10);
  }
  return aKey.localeCompare(bKey, undefined, { numeric: true, sensitivity: 'base' });
}

export function sortIssuesTable(
  issues: JiraIssue[],
  sortKey: IssueSortKey,
  direction: SortDirection
): JiraIssue[] {
  const factor = direction === 'asc' ? 1 : -1;
  return [...issues].sort((a, b) => {
    let cmp = 0;
    switch (sortKey) {
      case 'key':
        cmp = compareIssueKeys(a.key, b.key);
        break;
      case 'summary':
        cmp = a.summary.localeCompare(b.summary, undefined, { sensitivity: 'base' });
        break;
      case 'status':
        cmp = (STATUS_SORT_RANK[a.status] || 99) - (STATUS_SORT_RANK[b.status] || 99);
        break;
      case 'priority':
        cmp = (PRIORITY_SORT_RANK[a.priority] || 99) - (PRIORITY_SORT_RANK[b.priority] || 99);
        break;
      case 'updated': {
        const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
        const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
        cmp = aTime - bTime;
        break;
      }
    }
    if (cmp !== 0) return cmp * factor;
    return compareIssueKeys(a.key, b.key);
  });
}
