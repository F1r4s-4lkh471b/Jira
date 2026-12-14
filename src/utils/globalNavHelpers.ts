import { JiraIssue, JiraProject } from '../types/jira';

export const MAX_RECENT_ITEMS = 6;
export const MAX_RECENT_PROJECTS = 6;

export interface GlobalSearchResults {
  workItems: JiraIssue[];
  projects: JiraProject[];
  totalCount: number;
}

/**
 * Prepends an ID to a bounded, deduplicated recency list (newest first).
 */
export function recordRecentId(
  existingIds: string[] | undefined,
  id: string,
  maxItems: number = MAX_RECENT_ITEMS
): string[] {
  const cleanId = id.trim();
  if (!cleanId) return Array.isArray(existingIds) ? existingIds.slice(0, maxItems) : [];
  const current = Array.isArray(existingIds) ? existingIds : [];
  return [cleanId, ...current.filter((entry) => entry !== cleanId)].slice(0, maxItems);
}

/**
 * Removes deleted IDs from a recency list without disturbing ordering.
 */
export function removeRecentIds(
  existingIds: string[] | undefined,
  idsToRemove: Set<string> | string[]
): string[] {
  if (!Array.isArray(existingIds)) return [];
  const removeSet = idsToRemove instanceof Set ? idsToRemove : new Set(idsToRemove);
  return existingIds.filter((id) => !removeSet.has(id));
}

/**
 * Toggles a project ID inside the persisted starredProjectIds array.
 */
export function toggleStarredId(
  existingIds: string[] | undefined,
  projectId: string
): string[] {
  const cleanId = projectId.trim();
  if (!cleanId) return Array.isArray(existingIds) ? [...existingIds] : [];
  const current = Array.isArray(existingIds) ? existingIds : [];
  if (current.includes(cleanId)) {
    return current.filter((id) => id !== cleanId);
  }
  return [cleanId, ...current];
}

/**
 * Performs instant cross-project global search across Work Items (key or summary)
 * and Projects (name or key), prioritizing exact and prefix key matches.
 */
export function searchGlobalEntities(
  issues: JiraIssue[],
  projects: JiraProject[],
  query: string,
  options?: { maxWorkItems?: number; maxProjects?: number }
): GlobalSearchResults {
  const normalized = query.trim().toLowerCase();
  const maxWorkItems = options?.maxWorkItems ?? 8;
  const maxProjects = options?.maxProjects ?? 5;

  if (!normalized) {
    return { workItems: [], projects: [], totalCount: 0 };
  }

  const matchedWorkItems = issues
    .filter(
      (item) =>
        item.key.toLowerCase().includes(normalized) ||
        item.summary.toLowerCase().includes(normalized)
    )
    .sort((a, b) => {
      const aKey = a.key.toLowerCase();
      const bKey = b.key.toLowerCase();
      const aExact = aKey === normalized ? 3 : aKey.startsWith(normalized) ? 2 : aKey.includes(normalized) ? 1 : 0;
      const bExact = bKey === normalized ? 3 : bKey.startsWith(normalized) ? 2 : bKey.includes(normalized) ? 1 : 0;
      if (bExact !== aExact) return bExact - aExact;
      const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
      const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
      return bTime - aTime;
    })
    .slice(0, maxWorkItems);

  const matchedProjects = projects
    .filter(
      (proj) =>
        proj.name.toLowerCase().includes(normalized) ||
        proj.key.toLowerCase().includes(normalized)
    )
    .sort((a, b) => {
      const aKey = a.key.toLowerCase();
      const bKey = b.key.toLowerCase();
      const aRank = aKey === normalized ? 2 : aKey.startsWith(normalized) ? 1 : 0;
      const bRank = bKey === normalized ? 2 : bKey.startsWith(normalized) ? 1 : 0;
      if (bRank !== aRank) return bRank - aRank;
      return a.name.localeCompare(b.name);
    })
    .slice(0, maxProjects);

  return {
    workItems: matchedWorkItems,
    projects: matchedProjects,
    totalCount: matchedWorkItems.length + matchedProjects.length,
  };
}

/**
 * Resolves recent work items from persisted `recentItemIds` in exact recency order.
 * Falls back to most recently updated issues only if `recentItemIds` has never been seeded.
 */
export function resolveRecentWorkItems(
  issues: JiraIssue[],
  recentItemIds: string[] | undefined,
  query: string = '',
  maxItems: number = MAX_RECENT_ITEMS
): JiraIssue[] {
  const issueMap = new Map<string, JiraIssue>();
  for (const issue of issues) {
    issueMap.set(issue.id, issue);
  }

  let ordered: JiraIssue[] = [];
  const seen = new Set<string>();

  if (Array.isArray(recentItemIds) && recentItemIds.length > 0) {
    for (const id of recentItemIds) {
      const found = issueMap.get(id);
      if (found && !seen.has(found.id)) {
        seen.add(found.id);
        ordered.push(found);
      }
    }
  } else {
    ordered = [...issues].sort((a, b) => {
      const aTime = Date.parse(a.updatedAt || a.createdAt || '') || 0;
      const bTime = Date.parse(b.updatedAt || b.createdAt || '') || 0;
      return bTime - aTime;
    });
  }

  const normalizedQuery = query.trim().toLowerCase();
  if (normalizedQuery) {
    ordered = ordered.filter(
      (iss) =>
        iss.key.toLowerCase().includes(normalizedQuery) ||
        iss.summary.toLowerCase().includes(normalizedQuery) ||
        iss.type.toLowerCase().includes(normalizedQuery) ||
        iss.status.toLowerCase().includes(normalizedQuery)
    );
  }

  return ordered.slice(0, maxItems);
}

/**
 * Orders projects for Recent / Switcher lists: active project or recentProjectIds first,
 * followed by remaining projects, optionally filtered by query.
 */
export function resolveOrderedProjects(
  projects: JiraProject[],
  recentProjectIds: string[] | undefined,
  activeProjectId: string | null,
  query: string = ''
): JiraProject[] {
  const projectMap = new Map<string, JiraProject>();
  for (const proj of projects) {
    projectMap.set(proj.id, proj);
  }

  const ordered: JiraProject[] = [];
  const seen = new Set<string>();

  const pushIfValid = (id?: string | null) => {
    if (!id || seen.has(id)) return;
    const found = projectMap.get(id);
    if (found) {
      seen.add(found.id);
      ordered.push(found);
    }
  };

  pushIfValid(activeProjectId);
  if (Array.isArray(recentProjectIds)) {
    for (const id of recentProjectIds) {
      pushIfValid(id);
    }
  }
  for (const proj of projects) {
    pushIfValid(proj.id);
  }

  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return ordered;

  return ordered.filter(
    (proj) =>
      proj.name.toLowerCase().includes(normalizedQuery) ||
      proj.key.toLowerCase().includes(normalizedQuery) ||
      proj.template.toLowerCase().includes(normalizedQuery)
  );
}

/**
 * Resolves starred projects from persisted `starredProjectIds`.
 */
export function resolveStarredProjects(
  projects: JiraProject[],
  starredProjectIds: string[] | undefined
): JiraProject[] {
  if (!Array.isArray(starredProjectIds) || starredProjectIds.length === 0) {
    return [];
  }
  const projectMap = new Map<string, JiraProject>();
  for (const proj of projects) {
    projectMap.set(proj.id, proj);
  }
  const result: JiraProject[] = [];
  const seen = new Set<string>();
  for (const id of starredProjectIds) {
    const found = projectMap.get(id);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      result.push(found);
    }
  }
  return result;
}

export type SpacesModalFilterMode = 'all' | 'starred';

export interface SpacesModalFilterResult {
  spaces: JiraProject[];
  allMatchingCount: number;
  starredMatchingCount: number;
}

/**
 * Counts live work items per projectId across all work items.
 */
export function countWorkItemsByProject(
  issues: JiraIssue[]
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const issue of issues) {
    counts[issue.projectId] = (counts[issue.projectId] || 0) + 1;
  }
  return counts;
}

/**
 * Filters ordered spaces for the "All spaces" search modal by name or key (case-insensitive)
 * and filter mode ('all' | 'starred'), returning live counts for both pills.
 */
export function filterSpacesForModal(
  orderedProjects: JiraProject[],
  starredProjectIds: string[] | undefined,
  query: string,
  filterMode: SpacesModalFilterMode
): SpacesModalFilterResult {
  const starredSet = new Set(Array.isArray(starredProjectIds) ? starredProjectIds : []);
  const normalized = query.trim().toLowerCase();

  const matchingByQuery = normalized
    ? orderedProjects.filter(
        (proj) =>
          proj.name.toLowerCase().includes(normalized) ||
          proj.key.toLowerCase().includes(normalized)
      )
    : orderedProjects;

  const matchingStarred = matchingByQuery.filter((proj) => starredSet.has(proj.id));

  return {
    spaces: filterMode === 'starred' ? matchingStarred : matchingByQuery,
    allMatchingCount: matchingByQuery.length,
    starredMatchingCount: matchingStarred.length,
  };
}

