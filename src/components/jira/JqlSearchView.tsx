import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import { JiraProjectHeader } from './JiraProjectHeader';
import {
  IssuePriority,
  IssueStatus,
  IssueType,
  JiraIssue,
} from '../../types/jira';
import {
  BasicIssueFilters,
  DEFAULT_BASIC_ISSUE_FILTERS,
  IssueSortKey,
  SortDirection,
  evaluateIssuesJql,
  filterIssuesBasic,
  hasActiveBasicFilters,
  parseAndValidateIssuesJql,
  resolveAssigneeInfo,
  sortIssuesTable,
} from '../../utils/issuesHelpers';
import {
  formatJiraTimestamp,
  formatRelativeTime,
} from '../../utils/workItemHelpers';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Bookmark,
  Bug,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Code2,
  CornerDownRight,
  Equal,
  Filter,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  User,
  X,
  Zap,
} from 'lucide-react';

const ISSUE_TYPES: IssueType[] = ['Epic', 'Story', 'Task', 'Bug', 'Sub-task'];
const ISSUE_STATUSES: IssueStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];
const ISSUE_PRIORITIES: IssuePriority[] = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];

function getStatusPillClasses(status: IssueStatus): string {
  switch (status) {
    case 'Done':
      return 'bg-[#DCFFF1] text-[#1F845A] hover:bg-[#BAF3DB] dark:bg-[#1C3329] dark:text-[#4BCE97] dark:hover:bg-[#234334] border-[#BAF3DB] dark:border-[#284D3D]';
    case 'In Progress':
    case 'In Review':
      return 'bg-[#E9F2FF] text-[#0C66E4] hover:bg-[#CCE0FF] dark:bg-[#1C2B41] dark:text-[#579DFF] dark:hover:bg-[#233754] border-[#CCE0FF] dark:border-[#2C4263]';
    case 'To Do':
    default:
      return 'bg-[#F1F2F4] text-[#44546F] hover:bg-[#DFE1E6] dark:bg-[#2C333A] dark:text-[#B6C2CF] dark:hover:bg-[#38414A] border-[#DFE1E6] dark:border-slate-600';
  }
}

function getTypeIcon(type: IssueType) {
  switch (type) {
    case 'Epic':
      return <Zap className="w-3.5 h-3.5 text-[#6E5DC6] dark:text-[#9F8FEF] shrink-0" />;
    case 'Story':
      return <Bookmark className="w-3.5 h-3.5 text-[#1F845A] dark:text-[#4BCE97] shrink-0" />;
    case 'Task':
      return <CheckSquare className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF] shrink-0" />;
    case 'Bug':
      return <Bug className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87168] shrink-0" />;
    case 'Sub-task':
      return <CornerDownRight className="w-3.5 h-3.5 text-[#44546F] dark:text-[#9FADBC] shrink-0" />;
  }
}

function getPriorityDisplay(priority: IssuePriority) {
  switch (priority) {
    case 'Highest':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#AE2E24] dark:text-[#F87168]">
          <ArrowUp className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Highest</span>
        </span>
      );
    case 'High':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C9372C] dark:text-[#F87168]">
          <ArrowUp className="w-3.5 h-3.5" />
          <span>High</span>
        </span>
      );
    case 'Medium':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E56910] dark:text-[#FEA362]">
          <Equal className="w-3.5 h-3.5" />
          <span>Medium</span>
        </span>
      );
    case 'Low':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF]">
          <ArrowDown className="w-3.5 h-3.5" />
          <span>Low</span>
        </span>
      );
    case 'Lowest':
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#44546F] dark:text-[#8C9BAB]">
          <ArrowDown className="w-3.5 h-3.5" />
          <span>Lowest</span>
        </span>
      );
  }
}

export const JqlSearchView: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    projectSprints,
    setActiveJqlQuery,
    saveFilter,
    deleteFilter,
    openWorkItem,
    updateWorkItem,
    showToast,
  } = useJiraState();

  const [searchMode, setSearchMode] = useState<'basic' | 'jql'>('basic');
  const [basicFilters, setBasicFilters] = useState<BasicIssueFilters>(
    DEFAULT_BASIC_ISSUE_FILTERS
  );

  // JQL draft input + applied JQL query
  const [jqlInput, setJqlInput] = useState<string>(state.activeJqlQuery || '');
  const [appliedJql, setAppliedJql] = useState<string>(state.activeJqlQuery || '');

  // Save filter inline form (preserves Module 5 & Capstone workflows)
  const [filterNameInput, setFilterNameInput] = useState('');
  const [showSaveFilterForm, setShowSaveFilterForm] = useState(false);

  // Sorting state
  const [sortKey, setSortKey] = useState<IssueSortKey>('key');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Inline Status dropdown state
  const [openStatusIssueId, setOpenStatusIssueId] = useState<string | null>(null);
  const statusMenuRef = useRef<HTMLDivElement | null>(null);

  // Sync external activeJqlQuery changes (e.g. reset exercise / module switch)
  useEffect(() => {
    setJqlInput(state.activeJqlQuery || '');
    setAppliedJql(state.activeJqlQuery || '');
  }, [state.activeJqlQuery]);

  // Reset Basic filters when switching active project so user never sees stale sprint filter
  useEffect(() => {
    setBasicFilters(DEFAULT_BASIC_ISSUE_FILTERS);
    setOpenStatusIssueId(null);
  }, [activeProject?.id]);

  // Close inline status menu on outside click or Escape
  useEffect(() => {
    if (!openStatusIssueId) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        statusMenuRef.current &&
        !statusMenuRef.current.contains(event.target as Node)
      ) {
        setOpenStatusIssueId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenStatusIssueId(null);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [openStatusIssueId]);

  // Build deduplicated assignee dropdown options resolving user IDs to display names
  const assigneeOptions = useMemo(() => {
    const optionsById = new Map<string, string>();
    state.users.forEach((u) => {
      if (u.id.trim() && u.name.trim()) {
        optionsById.set(u.id, u.name);
      }
    });
    projectIssues.forEach((issue) => {
      const resolved = resolveAssigneeInfo(issue.assignee, state.users);
      if (resolved && !optionsById.has(resolved.id)) {
        optionsById.set(resolved.id, resolved.name);
      }
    });
    return Array.from(optionsById.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [state.users, projectIssues]);

  // Map sprintId -> sprint name for fast table rendering
  const sprintById = useMemo(() => {
    const map = new Map<string, { name: string; status: string }>();
    state.sprints.forEach((s) => {
      map.set(s.id, { name: s.name, status: s.status });
    });
    return map;
  }, [state.sprints]);

  // Live syntax validation of the JQL draft input
  const liveJqlValidation = useMemo(
    () => parseAndValidateIssuesJql(jqlInput),
    [jqlInput]
  );

  // Evaluate active mode results
  const jqlOutcome = useMemo(
    () =>
      evaluateIssuesJql(
        appliedJql,
        projectIssues,
        state.issues,
        state.projects,
        state.sprints,
        state.users
      ),
    [appliedJql, projectIssues, state.issues, state.projects, state.sprints, state.users]
  );

  const basicFilteredIssues = useMemo(
    () => filterIssuesBasic(projectIssues, basicFilters, state.users),
    [projectIssues, basicFilters, state.users]
  );

  const activeBasicFilterFlag = hasActiveBasicFilters(basicFilters);

  const unfilteredIssues =
    searchMode === 'basic' ? basicFilteredIssues : jqlOutcome.results;

  const totalPoolCount =
    searchMode === 'basic' ? projectIssues.length : jqlOutcome.scopedPoolCount;

  const sortedIssues = useMemo(
    () => sortIssuesTable(unfilteredIssues, sortKey, sortDirection),
    [unfilteredIssues, sortKey, sortDirection]
  );

  // Quick JQL example chips
  const quickJqlChips = useMemo(() => {
    const chips: { label: string; query: string }[] = [
      { label: 'status = "In Progress"', query: 'status = "In Progress"' },
      {
        label: 'type = Bug AND priority = High',
        query: 'type = Bug AND priority = High',
      },
      { label: 'status != Done', query: 'status != Done' },
      { label: 'assignee = Unassigned', query: 'assignee = Unassigned' },
    ];
    const hasShopProject = state.projects.some(
      (p) => p.key.toUpperCase() === 'SHOP'
    );
    if (hasShopProject) {
      chips.push({
        label: 'project = SHOP AND type = Bug AND status = Done',
        query: 'project = SHOP AND type = Bug AND status = Done',
      });
    } else if (activeProject) {
      chips.push({
        label: `key ~ "${activeProject.key}-"`,
        query: `key ~ "${activeProject.key}-"`,
      });
    }
    return chips;
  }, [state.projects, activeProject]);

  const handleSortColumn = (column: IssueSortKey) => {
    if (sortKey === column) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(column);
      setSortDirection(column === 'updated' ? 'desc' : 'asc');
    }
  };

  const handleClearBasicFilters = () => {
    setBasicFilters(DEFAULT_BASIC_ISSUE_FILTERS);
  };

  const handleResetFilters = () => {
    if (searchMode === 'basic') {
      setBasicFilters(DEFAULT_BASIC_ISSUE_FILTERS);
    } else {
      setJqlInput('');
      setAppliedJql('');
      setActiveJqlQuery('');
    }
  };

  const handleRunJqlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = jqlInput.trim();
    const parsed = parseAndValidateIssuesJql(trimmed);
    setAppliedJql(trimmed);
    if (parsed.valid) {
      setActiveJqlQuery(trimmed);
      if (parsed.orderByField) {
        setSortKey(
          parsed.orderByField === 'created' ? 'updated' : parsed.orderByField
        );
        setSortDirection(parsed.orderByDirection || 'asc');
      }
    }
  };

  const handleApplyJqlChip = (query: string) => {
    setSearchMode('jql');
    setJqlInput(query);
    setAppliedJql(query);
    setActiveJqlQuery(query);
  };

  const handleSaveFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const queryToSave = jqlInput.trim() || appliedJql.trim();
    if (!queryToSave) {
      showToast({
        message: 'Enter a JQL query before saving a filter.',
        tone: 'warning',
      });
      return;
    }
    const validation = parseAndValidateIssuesJql(queryToSave);
    if (!validation.valid) {
      showToast({
        message: 'Fix JQL syntax errors before saving this filter.',
        tone: 'warning',
      });
      return;
    }
    const nameToSave = filterNameInput.trim() || 'Saved JQL Filter';
    setAppliedJql(queryToSave);
    setActiveJqlQuery(queryToSave);
    saveFilter(nameToSave, queryToSave);
    setFilterNameInput('');
    setShowSaveFilterForm(false);
    showToast({
      message: `Filter "${nameToSave}" saved.`,
      tone: 'success',
    });
  };

  const handleInlineStatusChange = (
    issue: JiraIssue,
    nextStatus: IssueStatus
  ) => {
    setOpenStatusIssueId(null);
    if (issue.status === nextStatus) return;
    updateWorkItem(issue.id, { status: nextStatus });
    showToast({
      message: `${issue.key} moved to ${nextStatus}`,
      issueId: issue.id,
      issueKey: issue.key,
      tone: 'success',
    });
  };

  const renderSortIcon = (column: IssueSortKey) => {
    if (sortKey !== column) {
      return (
        <ArrowUpDown className="w-3 h-3 text-[#8590A2] dark:text-[#626F86] opacity-70 group-hover:opacity-100 transition-opacity" />
      );
    }
    return sortDirection === 'asc' ? (
      <ArrowUp className="w-3 h-3 text-[#0C66E4] dark:text-[#579DFF]" />
    ) : (
      <ArrowDown className="w-3 h-3 text-[#0C66E4] dark:text-[#579DFF]" />
    );
  };

  const getAriaSort = (
    column: IssueSortKey
  ): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== column) return 'none';
    return sortDirection === 'asc' ? 'ascending' : 'descending';
  };

  const isInvalidJqlState =
    searchMode === 'jql' && !liveJqlValidation.valid;

  return (
    <div className="space-y-4" data-testid="jira-issues-view">
      <JiraProjectHeader activeTab="issues" />

      {/* Filter Toolbar Container (Basic Search or JQL Mode) */}
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] p-3.5 space-y-3">
        {searchMode === 'basic' ? (
          /* ================= BASIC SEARCH TOOLBAR ================= */
          <div
            className="flex flex-wrap items-center justify-between gap-2"
            data-testid="issues-basic-toolbar"
          >
            <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
              {/* Keyword Search */}
              <div className="relative min-w-[165px] flex-1 sm:flex-initial sm:w-44">
                <Search className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={basicFilters.keyword}
                  onChange={(e) =>
                    setBasicFilters((prev) => ({
                      ...prev,
                      keyword: e.target.value,
                    }))
                  }
                  placeholder="Search work items"
                  aria-label="Search work items by key or summary"
                  className="w-full pl-8 pr-6 py-1.5 text-xs bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                />
                {basicFilters.keyword && (
                  <button
                    type="button"
                    onClick={() =>
                      setBasicFilters((prev) => ({ ...prev, keyword: '' }))
                    }
                    aria-label="Clear keyword search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#626F86] hover:text-[#172B4D] dark:text-[#8C9BAB] dark:hover:text-[#DEE4EA] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Work Type Dropdown */}
              <select
                aria-label="Filter by work type"
                value={basicFilters.type}
                onChange={(e) =>
                  setBasicFilters((prev) => ({
                    ...prev,
                    type: e.target.value as IssueType | 'ALL',
                  }))
                }
                className={`px-2 py-1.5 text-xs font-medium rounded-[3px] border cursor-pointer max-w-[116px] truncate focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF] ${
                  basicFilters.type !== 'ALL'
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4]/40 dark:border-[#579DFF]/50 text-[#0C66E4] dark:text-[#579DFF]'
                    : 'bg-[#F7F8F9] dark:bg-[#282E33] border-[#DFE1E6] dark:border-slate-600 text-[#172B4D] dark:text-[#DEE4EA]'
                }`}
              >
                <option value="ALL">Type: All</option>
                {ISSUE_TYPES.map((type) => (
                  <option key={type} value={type}>
                    Type: {type}
                  </option>
                ))}
              </select>

              {/* Status Dropdown */}
              <select
                aria-label="Filter by status"
                value={basicFilters.status}
                onChange={(e) =>
                  setBasicFilters((prev) => ({
                    ...prev,
                    status: e.target.value as IssueStatus | 'ALL',
                  }))
                }
                className={`px-2 py-1.5 text-xs font-medium rounded-[3px] border cursor-pointer max-w-[130px] truncate focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF] ${
                  basicFilters.status !== 'ALL'
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4]/40 dark:border-[#579DFF]/50 text-[#0C66E4] dark:text-[#579DFF]'
                    : 'bg-[#F7F8F9] dark:bg-[#282E33] border-[#DFE1E6] dark:border-slate-600 text-[#172B4D] dark:text-[#DEE4EA]'
                }`}
              >
                <option value="ALL">Status: All</option>
                {ISSUE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    Status: {st}
                  </option>
                ))}
              </select>

              {/* Assignee Dropdown */}
              <select
                aria-label="Filter by assignee"
                value={basicFilters.assignee}
                onChange={(e) =>
                  setBasicFilters((prev) => ({
                    ...prev,
                    assignee: e.target.value,
                  }))
                }
                className={`px-2 py-1.5 text-xs font-medium rounded-[3px] border cursor-pointer max-w-[145px] truncate focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF] ${
                  basicFilters.assignee !== 'ALL'
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4]/40 dark:border-[#579DFF]/50 text-[#0C66E4] dark:text-[#579DFF]'
                    : 'bg-[#F7F8F9] dark:bg-[#282E33] border-[#DFE1E6] dark:border-slate-600 text-[#172B4D] dark:text-[#DEE4EA]'
                }`}
              >
                <option value="ALL">Assignee: All</option>
                <option value="UNASSIGNED">Unassigned</option>
                {assigneeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {/* Priority Dropdown */}
              <select
                aria-label="Filter by priority"
                value={basicFilters.priority}
                onChange={(e) =>
                  setBasicFilters((prev) => ({
                    ...prev,
                    priority: e.target.value as IssuePriority | 'ALL',
                  }))
                }
                className={`px-2 py-1.5 text-xs font-medium rounded-[3px] border cursor-pointer max-w-[126px] truncate focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF] ${
                  basicFilters.priority !== 'ALL'
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4]/40 dark:border-[#579DFF]/50 text-[#0C66E4] dark:text-[#579DFF]'
                    : 'bg-[#F7F8F9] dark:bg-[#282E33] border-[#DFE1E6] dark:border-slate-600 text-[#172B4D] dark:text-[#DEE4EA]'
                }`}
              >
                <option value="ALL">Priority: All</option>
                {ISSUE_PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    Priority: {priority}
                  </option>
                ))}
              </select>

              {/* Sprint Dropdown */}
              <select
                aria-label="Filter by sprint"
                value={basicFilters.sprintId}
                onChange={(e) =>
                  setBasicFilters((prev) => ({
                    ...prev,
                    sprintId: e.target.value,
                  }))
                }
                className={`px-2 py-1.5 text-xs font-medium rounded-[3px] border cursor-pointer max-w-[136px] truncate focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF] ${
                  basicFilters.sprintId !== 'ALL'
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4]/40 dark:border-[#579DFF]/50 text-[#0C66E4] dark:text-[#579DFF]'
                    : 'bg-[#F7F8F9] dark:bg-[#282E33] border-[#DFE1E6] dark:border-slate-600 text-[#172B4D] dark:text-[#DEE4EA]'
                }`}
              >
                <option value="ALL">Sprint: All</option>
                <option value="BACKLOG">Backlog (No sprint)</option>
                {projectSprints.map((sprint) => (
                  <option key={sprint.id} value={sprint.id}>
                    {sprint.name}
                    {sprint.status === 'active'
                      ? ' (Active)'
                      : sprint.status === 'completed'
                      ? ' (Completed)'
                      : ''}
                  </option>
                ))}
              </select>

              {/* Clear Filters Button */}
              {activeBasicFilterFlag && (
                <button
                  type="button"
                  onClick={handleClearBasicFilters}
                  className="px-2 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[3px] flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear filters</span>
                </button>
              )}
            </div>

            {/* Right Toggle: Switch to JQL */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setSearchMode('jql')}
                className="px-3 py-1.5 text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] rounded-[3px] border border-transparent hover:border-[#CCE0FF] dark:hover:border-[#2C4263] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Switch to JQL</span>
              </button>
            </div>
          </div>
        ) : (
          /* ================= JQL MODE TOOLBAR ================= */
          <div className="space-y-2.5" data-testid="issues-jql-toolbar">
            <form
              onSubmit={handleRunJqlSubmit}
              className="flex flex-wrap items-center gap-2"
            >
              {/* Monospace JQL Input with Live Syntax Checkmark / Warning Badge */}
              <div className="relative flex-1 min-w-[260px]">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-[3px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] select-none">
                  JQL
                </span>
                <input
                  type="text"
                  value={jqlInput}
                  onChange={(e) => setJqlInput(e.target.value)}
                  placeholder='type = Bug AND priority = High AND status != Done'
                  aria-label="JQL query input"
                  className={`w-full pl-12 pr-24 py-1.5 text-xs font-mono bg-white dark:bg-[#1D2125] border rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none ${
                    liveJqlValidation.valid
                      ? 'border-[#DFE1E6] dark:border-slate-600 focus:border-[#0C66E4] dark:focus:border-[#579DFF]'
                      : 'border-[#C9372C] dark:border-[#F87168] focus:border-[#C9372C] dark:focus:border-[#F87168]'
                  }`}
                />
                {/* Live Validation Badge */}
                <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  {liveJqlValidation.valid ? (
                    <span
                      data-testid="jql-valid-badge"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1F845A] dark:text-[#4BCE97] bg-[#DCFFF1] dark:bg-[#1C3329] px-1.5 py-0.5 rounded-[3px]"
                      title="Valid JQL syntax"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Valid</span>
                    </span>
                  ) : (
                    <span
                      data-testid="jql-invalid-badge"
                      className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#C9372C] dark:text-[#F87168] bg-[#FFECEB] dark:bg-[#42221F] px-1.5 py-0.5 rounded-[3px]"
                      title="JQL syntax error"
                    >
                      <AlertCircle className="w-3 h-3" />
                      <span>Syntax</span>
                    </span>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="px-3.5 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[3px] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Search</span>
              </button>

              <button
                type="button"
                onClick={() => setShowSaveFilterForm((prev) => !prev)}
                className="px-3 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#B6C2CF] bg-[#F7F8F9] dark:bg-[#282E33] hover:bg-[#EBECF0] dark:hover:bg-[#323940] border border-[#DFE1E6] dark:border-slate-600 rounded-[3px] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save filter</span>
              </button>

              <button
                type="button"
                onClick={() => setSearchMode('basic')}
                className="px-3 py-1.5 text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] rounded-[3px] border border-transparent hover:border-[#CCE0FF] dark:hover:border-[#2C4263] flex items-center gap-1.5 transition-colors cursor-pointer ml-auto"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Switch to Basic</span>
              </button>
            </form>

            {/* Inline Syntax Hint on Invalid JQL */}
            {!liveJqlValidation.valid && liveJqlValidation.error && (
              <div
                role="alert"
                data-testid="jql-syntax-error"
                className="flex items-start gap-2 px-3 py-2 text-xs text-[#AE2E24] dark:text-[#F87168] bg-[#FFECEB] dark:bg-[#42221F]/70 border border-[#FFD5D2] dark:border-[#AE2E24]/50 rounded-[3px]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{liveJqlValidation.error}</span>
              </div>
            )}

            {/* Quick-Example JQL Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span className="text-[11px] font-semibold text-[#626F86] dark:text-[#9FADBC] inline-flex items-center gap-1 mr-0.5">
                <Sparkles className="w-3 h-3 text-[#0C66E4] dark:text-[#579DFF]" />
                Examples:
              </span>
              {quickJqlChips.map((chip) => (
                <button
                  key={chip.query}
                  type="button"
                  onClick={() => handleApplyJqlChip(chip.query)}
                  className="text-[11px] font-mono px-2 py-0.5 rounded-[3px] bg-[#F1F2F4] dark:bg-[#282E33] text-[#172B4D] dark:text-[#B6C2CF] hover:bg-[#E9F2FF] hover:text-[#0C66E4] dark:hover:bg-[#1C2B41] dark:hover:text-[#579DFF] border border-[#DFE1E6] dark:border-slate-600 transition-colors cursor-pointer"
                >
                  {chip.label}
                </button>
              ))}
            </div>

            {/* Inline Save Filter Form */}
            {showSaveFilterForm && (
              <form
                onSubmit={handleSaveFilterSubmit}
                className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#DFE1E6] dark:border-slate-600"
              >
                <Filter className="w-3.5 h-3.5 text-[#44546F] dark:text-[#9FADBC]" />
                <input
                  type="text"
                  value={filterNameInput}
                  onChange={(e) => setFilterNameInput(e.target.value)}
                  placeholder="Filter name (e.g., Resolved Bugs)"
                  aria-label="Saved filter name"
                  className="flex-1 min-w-[200px] px-2.5 py-1.5 text-xs bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[3px] cursor-pointer"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setShowSaveFilterForm(false)}
                  className="px-2.5 py-1.5 text-xs font-medium text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[3px] cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            )}

            {/* Saved Filters Strip (Preserves Module 5 & Capstone workflows cleanly) */}
            {state.filters.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#DFE1E6] dark:border-slate-600">
                <span className="text-[11px] font-semibold text-[#626F86] dark:text-[#9FADBC] inline-flex items-center gap-1 mr-0.5">
                  <Filter className="w-3 h-3" />
                  Saved filters ({state.filters.length}):
                </span>
                {state.filters.map((sf) => (
                  <div
                    key={sf.id}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] bg-[#E9F2FF] dark:bg-[#1C2B41] border border-[#CCE0FF] dark:border-[#2C4263] text-[11px]"
                  >
                    <button
                      type="button"
                      onClick={() => handleApplyJqlChip(sf.jql)}
                      className="font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
                      title={sf.jql}
                    >
                      {sf.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFilter(sf.id)}
                      aria-label={`Delete filter ${sf.name}`}
                      className="text-[#44546F] dark:text-[#8C9BAB] hover:text-[#C9372C] dark:hover:text-[#F87168] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Results Header & Interactive Sortable Table */}
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] overflow-visible">
        {/* Live Counter Bar */}
        <div className="px-4 py-2.5 bg-[#F7F8F9] dark:bg-[#1D2125] border-b border-[#DFE1E6] dark:border-slate-600 flex flex-wrap items-center justify-between gap-2 rounded-t-[4px]">
          <div className="flex items-center gap-2">
            <span
              data-testid="issues-result-counter"
              className="text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA]"
            >
              Showing {sortedIssues.length} of {totalPoolCount}{' '}
              {totalPoolCount === 1 ? 'work item' : 'work items'}
            </span>
            {searchMode === 'jql' && appliedJql.trim() && jqlOutcome.parsed.valid && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded-[3px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] max-w-[380px] truncate">
                {appliedJql.trim()}
              </span>
            )}
          </div>

          <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
            Click a Status pill to update inline, or click Key / Summary for full details
          </div>
        </div>

        {/* Empty State vs. Work Items Table */}
        {sortedIssues.length === 0 ? (
          <div
            data-testid="issues-empty-state"
            className="px-6 py-12 text-center space-y-3"
          >
            <div className="w-11 h-11 rounded-full bg-[#F1F2F4] dark:bg-[#282E33] text-[#626F86] dark:text-[#9FADBC] flex items-center justify-center mx-auto">
              <Search className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                {isInvalidJqlState
                  ? 'Fix JQL syntax to see results'
                  : 'No work items match your current filters'}
              </h3>
              <p className="text-xs text-[#626F86] dark:text-[#9FADBC] max-w-md mx-auto">
                {searchMode === 'basic'
                  ? 'Try adjusting your search text, status, type, assignee, priority, or sprint selection.'
                  : 'Try modifying your JQL query clauses or click one of the example queries above.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[3px] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset filters</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#F7F8F9] dark:bg-[#1D2125] border-b border-[#DFE1E6] dark:border-slate-600 text-[11px] font-semibold text-[#44546F] dark:text-[#9FADBC]">
                <tr>
                  <th className="px-3 py-2.5 w-[88px] whitespace-nowrap">Type</th>
                  <th
                    className="px-3 py-2.5 w-[104px] whitespace-nowrap"
                    aria-sort={getAriaSort('key')}
                  >
                    <button
                      type="button"
                      onClick={() => handleSortColumn('key')}
                      className="group inline-flex items-center gap-1 hover:text-[#172B4D] dark:hover:text-[#DEE4EA] cursor-pointer"
                    >
                      <span>Key</span>
                      {renderSortIcon('key')}
                    </button>
                  </th>
                  <th
                    className="px-3 py-2.5 min-w-[240px]"
                    aria-sort={getAriaSort('summary')}
                  >
                    <button
                      type="button"
                      onClick={() => handleSortColumn('summary')}
                      className="group inline-flex items-center gap-1 hover:text-[#172B4D] dark:hover:text-[#DEE4EA] cursor-pointer"
                    >
                      <span>Summary</span>
                      {renderSortIcon('summary')}
                    </button>
                  </th>
                  <th
                    className="px-3 py-2.5 w-[140px] whitespace-nowrap"
                    aria-sort={getAriaSort('status')}
                  >
                    <button
                      type="button"
                      onClick={() => handleSortColumn('status')}
                      className="group inline-flex items-center gap-1 hover:text-[#172B4D] dark:hover:text-[#DEE4EA] cursor-pointer"
                    >
                      <span>Status</span>
                      {renderSortIcon('status')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 w-[155px] whitespace-nowrap">
                    Assignee
                  </th>
                  <th
                    className="px-3 py-2.5 w-[108px] whitespace-nowrap"
                    aria-sort={getAriaSort('priority')}
                  >
                    <button
                      type="button"
                      onClick={() => handleSortColumn('priority')}
                      className="group inline-flex items-center gap-1 hover:text-[#172B4D] dark:hover:text-[#DEE4EA] cursor-pointer"
                    >
                      <span>Priority</span>
                      {renderSortIcon('priority')}
                    </button>
                  </th>
                  <th className="px-3 py-2.5 w-[145px] whitespace-nowrap">
                    Sprint
                  </th>
                  <th
                    className="px-3 py-2.5 w-[112px] whitespace-nowrap text-right"
                    aria-sort={getAriaSort('updated')}
                  >
                    <button
                      type="button"
                      onClick={() => handleSortColumn('updated')}
                      className="group inline-flex items-center justify-end gap-1 hover:text-[#172B4D] dark:hover:text-[#DEE4EA] cursor-pointer ml-auto"
                    >
                      <span>Updated</span>
                      {renderSortIcon('updated')}
                    </button>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#EBECF0] dark:divide-slate-700">
                {sortedIssues.map((issue) => {
                  const sprintMeta = issue.sprintId
                    ? sprintById.get(issue.sprintId)
                    : null;
                  const resolvedAssignee = resolveAssigneeInfo(
                    issue.assignee,
                    state.users
                  );
                  const updatedIso = issue.updatedAt || issue.createdAt;
                  const isStatusMenuOpen = openStatusIssueId === issue.id;

                  return (
                    <tr
                      key={issue.id}
                      data-testid={`issue-row-${issue.key}`}
                      className="hover:bg-[#F7F8F9] dark:hover:bg-[#282E33] transition-colors"
                    >
                      {/* Type */}
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {getTypeIcon(issue.type)}
                          <span className="text-[11px] text-[#44546F] dark:text-[#B6C2CF]">
                            {issue.type}
                          </span>
                        </div>
                      </td>

                      {/* Key (Opens Work Item Detail Modal) */}
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openWorkItem(issue.id)}
                          className="font-mono font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
                        >
                          {issue.key}
                        </button>
                      </td>

                      {/* Summary (Opens Work Item Detail Modal) */}
                      <td className="px-3 py-2.5">
                        <button
                          type="button"
                          onClick={() => openWorkItem(issue.id)}
                          className="text-left font-medium text-[#172B4D] dark:text-[#DEE4EA] hover:text-[#0C66E4] dark:hover:text-[#579DFF] hover:underline cursor-pointer line-clamp-1"
                        >
                          {issue.summary}
                        </button>
                      </td>

                      {/* Status (Inline Editable Pill with Popover Menu) */}
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        <div
                          className="relative inline-block"
                          ref={isStatusMenuOpen ? statusMenuRef : undefined}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenStatusIssueId((prev) =>
                                prev === issue.id ? null : issue.id
                              );
                            }}
                            aria-haspopup="menu"
                            aria-expanded={isStatusMenuOpen}
                            aria-label={`Change status for ${issue.key}, currently ${issue.status}`}
                            data-testid={`inline-status-btn-${issue.key}`}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide rounded-[3px] border transition-colors cursor-pointer ${getStatusPillClasses(
                              issue.status
                            )}`}
                          >
                            <span>{issue.status}</span>
                            <ChevronDown className="w-3 h-3 opacity-80" />
                          </button>

                          {isStatusMenuOpen && (
                            <div
                              role="menu"
                              aria-label={`Select status for ${issue.key}`}
                              onClick={(e) => e.stopPropagation()}
                              className="absolute left-0 top-full mt-1 z-40 w-36 bg-white dark:bg-[#282E33] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-lg py-1"
                            >
                              {ISSUE_STATUSES.map((statusOption) => {
                                const isCurrent = issue.status === statusOption;
                                return (
                                  <button
                                    key={statusOption}
                                    type="button"
                                    role="menuitem"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleInlineStatusChange(
                                        issue,
                                        statusOption
                                      );
                                    }}
                                    className={`w-full px-2.5 py-1.5 text-left flex items-center justify-between hover:bg-[#F1F2F4] dark:hover:bg-[#323940] cursor-pointer ${
                                      isCurrent
                                        ? 'bg-[#F7F8F9] dark:bg-[#2C333A]'
                                        : ''
                                    }`}
                                  >
                                    <span
                                      className={`inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold uppercase rounded-[3px] border ${getStatusPillClasses(
                                        statusOption
                                      )}`}
                                    >
                                      {statusOption}
                                    </span>
                                    {isCurrent && (
                                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF]" />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Assignee */}
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {resolvedAssignee ? (
                          <div
                            className="inline-flex items-center gap-2 max-w-[165px]"
                            title={resolvedAssignee.name}
                          >
                            <span className="w-5 h-5 rounded-full bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] text-[10px] font-bold inline-flex items-center justify-center shrink-0">
                              {resolvedAssignee.initials}
                            </span>
                            <span className="text-xs text-[#172B4D] dark:text-[#DEE4EA] truncate">
                              {resolvedAssignee.name}
                            </span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1.5 text-[#626F86] dark:text-[#8C9BAB]">
                            <span className="w-5 h-5 rounded-full bg-[#F1F2F4] dark:bg-[#2C333A] inline-flex items-center justify-center shrink-0">
                              <User className="w-3 h-3" />
                            </span>
                            <span className="text-xs">Unassigned</span>
                          </div>
                        )}
                      </td>

                      {/* Priority */}
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {getPriorityDisplay(issue.priority)}
                      </td>

                      {/* Sprint */}
                      <td className="px-3 py-2.5 whitespace-nowrap">
                        {sprintMeta ? (
                          <span
                            className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-[3px] max-w-[135px] truncate ${
                              sprintMeta.status === 'active'
                                ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                                : 'bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF]'
                            }`}
                            title={sprintMeta.name}
                          >
                            {sprintMeta.name}
                          </span>
                        ) : (
                          <span className="text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
                            Backlog
                          </span>
                        )}
                      </td>

                      {/* Updated */}
                      <td
                        className="px-3 py-2.5 whitespace-nowrap text-right text-[11px] text-[#626F86] dark:text-[#8C9BAB]"
                        title={formatJiraTimestamp(updatedIso)}
                      >
                        {formatRelativeTime(updatedIso)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
