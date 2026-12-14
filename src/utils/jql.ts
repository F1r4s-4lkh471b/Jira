import { JiraIssue, JiraProject } from '../types/jira';

export interface JqlCondition {
  field:
    | 'project'
    | 'type'
    | 'status'
    | 'priority'
    | 'fixversion'
    | 'assignee'
    | 'label'
    | 'component'
    | 'key'
    | 'summary'
    | 'sprint'
    | 'text';
  operator: '=' | '!=' | 'IN' | '~';
  values: string[];
}

export interface ParsedJql {
  valid: boolean;
  error?: string;
  conditions: JqlCondition[];
  orderByField?: string;
  orderByDir?: 'ASC' | 'DESC';
}

const FIELD_ALIASES: Record<string, JqlCondition['field']> = {
  project: 'project',
  type: 'type',
  issuetype: 'type',
  status: 'status',
  priority: 'priority',
  fixversion: 'fixversion',
  fixversions: 'fixversion',
  assignee: 'assignee',
  labels: 'label',
  label: 'label',
  component: 'component',
  components: 'component',
  key: 'key',
  issuekey: 'key',
  summary: 'summary',
  sprint: 'sprint',
  text: 'text',
};

function stripQuotes(val: string): string {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function parseJqlQuery(rawQuery: string): ParsedJql {
  const query = rawQuery.trim();
  if (!query) {
    return { valid: true, conditions: [] };
  }

  let mainPart = query;
  let orderByField: string | undefined;
  let orderByDir: 'ASC' | 'DESC' | undefined;

  const orderByMatch = query.match(/\s+ORDER\s+BY\s+([a-zA-Z_]+)(?:\s+(ASC|DESC))?$/i);
  if (orderByMatch && orderByMatch.index !== undefined) {
    mainPart = query.slice(0, orderByMatch.index).trim();
    orderByField = orderByMatch[1].toLowerCase();
    orderByDir = (orderByMatch[2]?.toUpperCase() as 'ASC' | 'DESC') || 'ASC';
  }

  if (!mainPart) {
    return { valid: true, conditions: [], orderByField, orderByDir };
  }

  // Split by AND (case-insensitive)
  const rawClauses = mainPart.split(/\s+AND\s+/i);
  const conditions: JqlCondition[] = [];

  for (const rawClause of rawClauses) {
    const clause = rawClause.trim();
    if (!clause) continue;

    // Match IN operator: field IN (val1, val2)
    const inMatch = clause.match(/^([a-zA-Z_]+)\s+IN\s*\(([^)]+)\)$/i);
    if (inMatch) {
      const rawField = inMatch[1].toLowerCase();
      const mappedField = FIELD_ALIASES[rawField];
      if (!mappedField) {
        return {
          valid: false,
          error: `الحقل "${inMatch[1]}" غير مدعوم في JQL. الحقول المدعومة: project, type, status, priority, fixVersion`,
          conditions: [],
        };
      }
      const values = inMatch[2]
        .split(',')
        .map((v) => stripQuotes(v))
        .filter(Boolean);
      conditions.push({
        field: mappedField,
        operator: 'IN',
        values,
      });
      continue;
    }

    // Match =, !=, ~ operators
    const opMatch = clause.match(/^([a-zA-Z_]+)\s*(!=|=|~)\s*(.+)$/);
    if (opMatch) {
      const rawField = opMatch[1].toLowerCase();
      const mappedField = FIELD_ALIASES[rawField];
      if (!mappedField) {
        return {
          valid: false,
          error: `الحقل "${opMatch[1]}" غير مدعوم في JQL. الحقول المدعومة: project, type, status, priority, fixVersion`,
          conditions: [],
        };
      }
      const operator = opMatch[2] as '=' | '!=' | '~';
      const val = stripQuotes(opMatch[3]);
      if (!val) {
        return {
          valid: false,
          error: `قيمة مفقودة للحقل "${opMatch[1]}"`,
          conditions: [],
        };
      }
      conditions.push({
        field: mappedField,
        operator,
        values: [val],
      });
      continue;
    }

    return {
      valid: false,
      error: `صيغة غير صالحة في التعبير: "${clause}"`,
      conditions: [],
    };
  }

  return {
    valid: true,
    conditions,
    orderByField,
    orderByDir,
  };
}

export function evaluateJql(
  rawQuery: string,
  issues: JiraIssue[],
  projects: JiraProject[]
): { parsed: ParsedJql; results: JiraIssue[] } {
  const parsed = parseJqlQuery(rawQuery);
  if (!parsed.valid) {
    return { parsed, results: [] };
  }

  const projectMap = new Map<string, JiraProject>();
  for (const p of projects) {
    projectMap.set(p.id, p);
  }

  const filtered = issues.filter((issue) => {
    const proj = projectMap.get(issue.projectId);
    for (const cond of parsed.conditions) {
      const targetValues = cond.values.map((v) => v.toLowerCase());
      let actualValue = '';

      switch (cond.field) {
        case 'project':
          actualValue = (proj?.key || '').toLowerCase();
          break;
        case 'type':
          actualValue = issue.type.toLowerCase();
          break;
        case 'status':
          actualValue = issue.status.toLowerCase();
          break;
        case 'priority':
          actualValue = issue.priority.toLowerCase();
          break;
        case 'fixversion':
          actualValue = (issue.fixVersion || '').toLowerCase();
          break;
        case 'assignee':
          actualValue = (issue.assignee || '').toLowerCase();
          break;
        case 'label':
          actualValue = issue.labels.map((l) => l.toLowerCase()).join(',');
          break;
        case 'component':
          actualValue = issue.components.map((c) => c.toLowerCase()).join(',');
          break;
        case 'key':
          actualValue = issue.key.toLowerCase();
          break;
        case 'summary':
          actualValue = issue.summary.toLowerCase();
          break;
        case 'sprint':
          actualValue = (issue.sprintId || '').toLowerCase();
          break;
        case 'text':
          actualValue = `${issue.key} ${issue.summary} ${issue.description}`.toLowerCase();
          break;
      }

      if (cond.operator === '=') {
        if (cond.field === 'label') {
          if (!issue.labels.some((l) => l.toLowerCase() === targetValues[0])) return false;
        } else if (cond.field === 'component') {
          if (!issue.components.some((c) => c.toLowerCase() === targetValues[0])) return false;
        } else if (actualValue !== targetValues[0]) {
          return false;
        }
      } else if (cond.operator === '!=') {
        if (actualValue === targetValues[0]) return false;
      } else if (cond.operator === 'IN') {
        if (!targetValues.includes(actualValue)) return false;
      } else if (cond.operator === '~') {
        if (!actualValue.includes(targetValues[0])) return false;
      }
    }
    return true;
  });

  if (parsed.orderByField) {
    const dir = parsed.orderByDir === 'DESC' ? -1 : 1;
    filtered.sort((a, b) => {
      if (parsed.orderByField === 'priority') {
        const rank: Record<string, number> = {
          Highest: 5,
          High: 4,
          Medium: 3,
          Low: 2,
          Lowest: 1,
        };
        return ((rank[a.priority] || 0) - (rank[b.priority] || 0)) * dir;
      }
      if (parsed.orderByField === 'created') {
        return a.createdAt.localeCompare(b.createdAt) * dir;
      }
      if (parsed.orderByField === 'updated') {
        return (a.updatedAt || a.createdAt).localeCompare(b.updatedAt || b.createdAt) * dir;
      }
      if (parsed.orderByField === 'key') {
        return a.key.localeCompare(b.key) * dir;
      }
      if (parsed.orderByField === 'summary') {
        return a.summary.localeCompare(b.summary) * dir;
      }
      if (parsed.orderByField === 'status') {
        return a.status.localeCompare(b.status) * dir;
      }
      return (a.order - b.order) * dir;
    });
  }

  return { parsed, results: filtered };
}

export function jqlHasExactConditions(
  rawQuery: string,
  expected: Record<string, string>
): boolean {
  const parsed = parseJqlQuery(rawQuery);
  if (!parsed.valid) return false;

  for (const [rawField, expectedVal] of Object.entries(expected)) {
    const mappedField = FIELD_ALIASES[rawField.toLowerCase()];
    if (!mappedField) return false;
    const found = parsed.conditions.some(
      (c) =>
        c.field === mappedField &&
        (c.operator === '=' || c.operator === 'IN') &&
        c.values.some((v) => v.toLowerCase() === expectedVal.toLowerCase())
    );
    if (!found) return false;
  }
  return true;
}
