import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import { JiraProjectHeader } from './JiraProjectHeader';
import { IssueStatus, IssueType, JiraIssue } from '../../types/jira';
import {
  TimelineScale,
  buildTimelineWindow,
  computeEpicProgress,
  computeGanttBarLayout,
  filterTimelineEpics,
  formatShortDateRange,
  getCurrentMonthRange,
  parseYmdToMs,
  shiftTimelineAnchor,
} from '../../utils/timelineHelpers';
import {
  Bookmark,
  Bug,
  Calendar,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CornerDownRight,
  FileText,
  Plus,
  Search,
  Tag,
  X,
  Zap,
} from 'lucide-react';

interface TimelineReleasesViewProps {
  activeSubView?: 'timeline' | 'releases';
}

const STATUS_FILTERS: Array<{ value: IssueStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'To Do', label: 'To Do' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Done', label: 'Done' },
];

const SCALE_OPTIONS: Array<{ value: TimelineScale; label: string }> = [
  { value: 'weeks', label: 'Weeks' },
  { value: 'months', label: 'Months' },
  { value: 'quarters', label: 'Quarters' },
];

function getStatusPillClass(status: IssueStatus): string {
  switch (status) {
    case 'Done':
      return 'bg-[#DCFFF1] text-[#1F845A] dark:bg-[#1C3329] dark:text-[#4BCE97]';
    case 'In Progress':
    case 'In Review':
      return 'bg-[#E9F2FF] text-[#0C66E4] dark:bg-[#1C2B41] dark:text-[#579DFF]';
    case 'To Do':
    default:
      return 'bg-[#F1F2F4] text-[#44546F] dark:bg-[#2C333A] dark:text-[#B6C2CF]';
  }
}

function getBarColorClass(issue: JiraIssue, isDefaultFallback: boolean): string {
  if (isDefaultFallback) {
    return 'bg-[#6E5DC6]/25 dark:bg-[#9F8FEF]/25 border border-dashed border-[#6E5DC6] dark:border-[#9F8FEF] text-[#403294] dark:text-[#DFD8FD] hover:bg-[#6E5DC6]/35';
  }
  if (issue.type === 'Epic') {
    if (issue.status === 'Done') {
      return 'bg-[#1F845A] dark:bg-[#2ABB7F] text-white dark:text-[#1D2125] hover:bg-[#166D49] dark:hover:bg-[#4BCE97]';
    }
    if (issue.status === 'In Progress' || issue.status === 'In Review') {
      return 'bg-[#6E5DC6] dark:bg-[#8F7EE7] text-white dark:text-[#1D2125] hover:bg-[#5E4DB2] dark:hover:bg-[#9F8FEF]';
    }
    return 'bg-[#8270DB] dark:bg-[#6E5DC6] text-white hover:bg-[#6E5DC6] dark:hover:bg-[#8F7EE7]';
  }
  if (issue.status === 'Done') {
    return 'bg-[#22A06B] dark:bg-[#4BCE97] text-white dark:text-[#1D2125] hover:bg-[#1F845A]';
  }
  if (issue.type === 'Bug') {
    return 'bg-[#C9372C] dark:bg-[#F87168] text-white dark:text-[#1D2125] hover:bg-[#AE2E24]';
  }
  return 'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] hover:bg-[#0055CC]';
}

function getWorkItemIcon(type: IssueType) {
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

export const TimelineReleasesView: React.FC<TimelineReleasesViewProps> = ({
  activeSubView = 'timeline',
}) => {
  const {
    state,
    activeProject,
    projectIssues,
    epics,
    createWorkItem,
    updateWorkItem,
    openWorkItem,
    createRelease,
    updateReleaseStatus,
    showToast,
  } = useJiraState();

  // Timeline Scale & Anchor Window State
  const [scale, setScale] = useState<TimelineScale>('months');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());

  // Live Timeline Filters
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'ALL'>('ALL');

  // Expanded Epics (default expand first Epic when available)
  const [expandedEpicIds, setExpandedEpicIds] = useState<Record<string, boolean>>({});

  // Inline "+ Create Epic" at bottom of left list
  const [isCreatingEpic, setIsCreatingEpic] = useState(false);
  const [newEpicSummary, setNewEpicSummary] = useState('');

  // Inline "+ Add child item" inside expanded Epic
  const [addingChildEpicId, setAddingChildEpicId] = useState<string | null>(null);
  const [newChildSummary, setNewChildSummary] = useState('');
  const [newChildType, setNewChildType] = useState<'Story' | 'Task'>('Task');

  // Lightweight Inline Schedule Edit Popover
  const [editingScheduleIssueId, setEditingScheduleIssueId] = useState<string | null>(null);
  const [scheduleStartDraft, setScheduleStartDraft] = useState('');
  const [scheduleDueDraft, setScheduleDueDraft] = useState('');
  const schedulePopoverRef = useRef<HTMLDivElement | null>(null);

  // Releases section state (preserved for Module 7 & Capstone)
  const [releaseName, setReleaseName] = useState('v1.0');
  const [releaseDate, setReleaseDate] = useState('2025-06-30');
  const [selectedReleaseForNotes, setSelectedReleaseForNotes] = useState<string | null>(null);

  // Auto-expand the first Epic when switching projects for immediate discoverability
  useEffect(() => {
    if (epics.length > 0) {
      setExpandedEpicIds((prev) => {
        if (Object.keys(prev).length > 0) return prev;
        return { [epics[0].id]: true };
      });
    }
  }, [activeProject?.id, epics]);

  // Close schedule edit popover on outside click or Escape
  useEffect(() => {
    if (!editingScheduleIssueId) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        schedulePopoverRef.current &&
        !schedulePopoverRef.current.contains(event.target as Node)
      ) {
        setEditingScheduleIssueId(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setEditingScheduleIssueId(null);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [editingScheduleIssueId]);

  const timelineWindow = useMemo(
    () => buildTimelineWindow(scale, anchorDate, new Date()),
    [scale, anchorDate]
  );

  const filteredEpics = useMemo(
    () => filterTimelineEpics(epics, projectIssues, searchKeyword, statusFilter),
    [epics, projectIssues, searchKeyword, statusFilter]
  );

  const hasActiveFilters = searchKeyword.trim().length > 0 || statusFilter !== 'ALL';

  if (!activeProject) {
    return (
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] p-8 text-center text-xs text-[#44546F] dark:text-[#9FADBC]">
        Please create or select a project first to view Timeline and Releases.
      </div>
    );
  }

  const nonEpicIssues = projectIssues.filter((i) => i.type !== 'Epic');
  const projectReleases = state.releases.filter(
    (r) => r.projectId === activeProject.id
  );

  const toggleExpandEpic = (epicId: string) => {
    setExpandedEpicIds((prev) => ({
      ...prev,
      [epicId]: !prev[epicId],
    }));
  };

  const openSchedulePopover = (issue: JiraIssue, fallbackStart?: string, fallbackDue?: string) => {
    const defaults = getCurrentMonthRange();
    setEditingScheduleIssueId(issue.id);
    setScheduleStartDraft(issue.startDate || fallbackStart || defaults.startDate);
    setScheduleDueDraft(issue.dueDate || fallbackDue || defaults.dueDate);
  };

  const handleSaveSchedule = (issue: JiraIssue, e: React.FormEvent) => {
    e.preventDefault();
    const startVal = scheduleStartDraft.trim() || null;
    const dueVal = scheduleDueDraft.trim() || null;

    // Normalize if user entered due < start
    let normalizedStart = startVal;
    let normalizedDue = dueVal;
    const sMs = parseYmdToMs(startVal);
    const dMs = parseYmdToMs(dueVal);
    if (sMs !== null && dMs !== null && dMs < sMs) {
      normalizedStart = dueVal;
      normalizedDue = startVal;
    }

    updateWorkItem(issue.id, {
      startDate: normalizedStart,
      dueDate: normalizedDue,
    });
    setEditingScheduleIssueId(null);
    showToast({
      message:
        normalizedStart && normalizedDue
          ? `Updated schedule for ${issue.key} (${formatShortDateRange(normalizedStart, normalizedDue)})`
          : `Updated schedule for ${issue.key}`,
      issueId: issue.id,
      issueKey: issue.key,
      tone: 'success',
    });
  };

  const handleClearSchedule = (issue: JiraIssue) => {
    updateWorkItem(issue.id, { startDate: null, dueDate: null });
    setEditingScheduleIssueId(null);
    showToast({
      message: `Cleared schedule dates for ${issue.key}`,
      issueId: issue.id,
      issueKey: issue.key,
      tone: 'info',
    });
  };

  const handleCreateInlineEpic = (e: React.FormEvent) => {
    e.preventDefault();
    const summary = newEpicSummary.trim();
    if (!summary) return;

    const created = createWorkItem({
      projectId: activeProject.id,
      type: 'Epic',
      summary,
      status: 'To Do',
      priority: 'Medium',
      suppressToast: true,
    });

    if (created) {
      const monthRange = getCurrentMonthRange();
      updateWorkItem(created.id, {
        startDate: monthRange.startDate,
        dueDate: monthRange.dueDate,
      });
      setExpandedEpicIds((prev) => ({ ...prev, [created.id]: true }));
      showToast({
        message: `Created Epic ${created.key} scheduled for current month`,
        issueId: created.id,
        issueKey: created.key,
        actionLabel: 'View item',
        tone: 'success',
      });
    }

    setNewEpicSummary('');
    setIsCreatingEpic(false);
  };

  const handleCreateInlineChild = (epic: JiraIssue, e: React.FormEvent) => {
    e.preventDefault();
    const summary = newChildSummary.trim();
    if (!summary) return;

    const created = createWorkItem({
      projectId: activeProject.id,
      type: newChildType,
      summary,
      epicId: epic.id,
      status: 'To Do',
      priority: 'Medium',
      suppressToast: true,
    });

    if (created) {
      showToast({
        message: `Added ${created.type} ${created.key} under ${epic.key}`,
        issueId: created.id,
        issueKey: created.key,
        actionLabel: 'View item',
        tone: 'success',
      });
    }

    setNewChildSummary('');
    setAddingChildEpicId(null);
  };

  const handleJumpToDate = (isoDate: string) => {
    const ms = parseYmdToMs(isoDate);
    if (ms !== null) {
      setAnchorDate(new Date(ms));
    }
  };

  const handleCreateRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!releaseName.trim()) return;
    createRelease(releaseName.trim(), releaseDate);
    setReleaseName(releaseName.trim() === 'v1.0' ? 'v2.0' : '');
  };

  const isReleasesPrimary = activeSubView === 'releases';

  const renderSchedulePopover = (issue: JiraIssue) => {
    if (editingScheduleIssueId !== issue.id) return null;

    return (
      <div
        ref={schedulePopoverRef}
        role="dialog"
        aria-label={`Edit schedule for ${issue.key}`}
        data-testid={`schedule-popover-${issue.key}`}
        onClick={(e) => e.stopPropagation()}
        className="absolute right-2 top-full mt-1 z-50 w-72 bg-white dark:bg-[#282E33] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-xl p-3 space-y-2.5 text-left"
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#EBECF0] dark:border-slate-600 pb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Calendar className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF] shrink-0" />
            <span className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] truncate">
              Schedule {issue.key}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setEditingScheduleIssueId(null)}
            aria-label="Close schedule editor"
            className="text-[#626F86] hover:text-[#172B4D] dark:text-[#8C9BAB] dark:hover:text-[#DEE4EA] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <form onSubmit={(e) => handleSaveSchedule(issue, e)} className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label
                htmlFor={`start-date-${issue.id}`}
                className="block text-[10px] font-semibold uppercase tracking-wide text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Start date
              </label>
              <input
                id={`start-date-${issue.id}`}
                type="date"
                aria-label="Start date"
                value={scheduleStartDraft}
                onChange={(e) => setScheduleStartDraft(e.target.value)}
                className="w-full px-2 py-1 text-[11px] font-mono bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
              />
            </div>

            <div>
              <label
                htmlFor={`due-date-${issue.id}`}
                className="block text-[10px] font-semibold uppercase tracking-wide text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Due date
              </label>
              <input
                id={`due-date-${issue.id}`}
                type="date"
                aria-label="Due date"
                value={scheduleDueDraft}
                onChange={(e) => setScheduleDueDraft(e.target.value)}
                className="w-full px-2 py-1 text-[11px] font-mono bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const range = getCurrentMonthRange();
                  setScheduleStartDraft(range.startDate);
                  setScheduleDueDraft(range.dueDate);
                }}
                className="text-[11px] font-medium text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
              >
                This month
              </button>
              {(issue.startDate || issue.dueDate) && (
                <button
                  type="button"
                  onClick={() => handleClearSchedule(issue)}
                  className="text-[11px] font-medium text-[#626F86] dark:text-[#8C9BAB] hover:text-[#C9372C] dark:hover:text-[#F87168] cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setEditingScheduleIssueId(null)}
                className="px-2 py-1 text-[11px] font-medium text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#323940] rounded-[3px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-2.5 py-1 text-[11px] font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[3px] cursor-pointer"
              >
                Save dates
              </button>
            </div>
          </div>
        </form>
      </div>
    );
  };

  return (
    <div className="space-y-6" data-testid="jira-timeline-view">
      {/* Shared Official Jira Project Header */}
      <JiraProjectHeader
        titleOverride={isReleasesPrimary ? 'Releases & Fix Versions' : undefined}
        activeTab={isReleasesPrimary ? 'releases' : 'timeline'}
      />

      <div className="flex flex-col gap-6">
        {/* ================= SECTION 1: LIVE INTERACTIVE TIMELINE (ROADMAP) ================= */}
        <div
          className={`space-y-3 ${isReleasesPrimary ? 'order-2' : 'order-1'}`}
        >
          {/* Timeline Controls Toolbar: Search + Status Filter + Date Nav + Scale Switcher */}
          <div
            className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
            data-testid="timeline-toolbar"
          >
            {/* Left: Live Search & Status Filter */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-52">
                <Search className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="Search timeline"
                  aria-label="Search timeline epics"
                  className="w-full pl-8 pr-6 py-1.5 text-xs bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                />
                {searchKeyword && (
                  <button
                    type="button"
                    onClick={() => setSearchKeyword('')}
                    aria-label="Clear timeline search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#626F86] hover:text-[#172B4D] dark:text-[#8C9BAB] dark:hover:text-[#DEE4EA] cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Status Filter Segmented Controls */}
              <div
                role="group"
                aria-label="Filter timeline epics by status"
                className="inline-flex items-center rounded-[3px] border border-[#DFE1E6] dark:border-slate-600 bg-[#F7F8F9] dark:bg-[#1D2125] p-0.5"
              >
                {STATUS_FILTERS.map((opt) => {
                  const active = statusFilter === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setStatusFilter(opt.value)}
                      aria-pressed={active}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-[2px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125]'
                          : 'text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchKeyword('');
                    setStatusFilter('ALL');
                  }}
                  className="px-2 py-1 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[3px] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Right: Navigation (< Today >) + Scale Switcher (Weeks | Months | Quarters) */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center rounded-[3px] border border-[#DFE1E6] dark:border-slate-600 bg-[#F7F8F9] dark:bg-[#1D2125]">
                <button
                  type="button"
                  onClick={() =>
                    setAnchorDate((prev) => shiftTimelineAnchor(prev, scale, -1))
                  }
                  aria-label="Previous time range"
                  className="p-1.5 text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAnchorDate(new Date())}
                  className="px-2.5 py-1 text-[11px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] border-x border-[#DFE1E6] dark:border-slate-600 cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAnchorDate((prev) => shiftTimelineAnchor(prev, scale, 1))
                  }
                  aria-label="Next time range"
                  className="p-1.5 text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Scale Switcher: Weeks | Months | Quarters */}
              <div
                role="group"
                aria-label="Timeline scale switcher"
                data-testid="timeline-scale-switcher"
                className="inline-flex items-center rounded-[3px] border border-[#DFE1E6] dark:border-slate-600 bg-[#F7F8F9] dark:bg-[#1D2125] p-0.5"
              >
                {SCALE_OPTIONS.map((opt) => {
                  const active = scale === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setScale(opt.value)}
                      aria-pressed={active}
                      className={`px-2.5 py-1 text-[11px] font-semibold rounded-[2px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125]'
                          : 'text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Split-Pane Gantt Roadmap Card */}
          <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] overflow-visible">
            <div className="overflow-x-auto">
              <div className="min-w-[820px]">
                {/* Header Row: Left Epic Column + Right Horizontal Calendar Columns */}
                <div className="grid grid-cols-[340px_1fr] bg-[#F7F8F9] dark:bg-[#1D2125] border-b border-[#DFE1E6] dark:border-slate-600">
                  <div className="px-3.5 py-2.5 border-r border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#44546F] dark:text-[#9FADBC]">
                      Epics ({filteredEpics.length})
                    </span>
                    <span className="text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
                      Progress
                    </span>
                  </div>

                  {/* Calendar Scale Columns */}
                  <div
                    className="relative grid"
                    data-testid="timeline-calendar-header"
                    style={{
                      gridTemplateColumns: `repeat(${timelineWindow.columns.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {timelineWindow.columns.map((col) => (
                      <div
                        key={col.key}
                        className={`px-2 pt-2 pb-4 text-center border-r last:border-r-0 border-[#EBECF0] dark:border-slate-700 ${
                          col.isCurrent
                            ? 'bg-[#E9F2FF]/60 dark:bg-[#1C2B41]/60'
                            : ''
                        }`}
                      >
                        <div
                          className={`text-[11px] font-bold leading-tight ${
                            col.isCurrent
                              ? 'text-[#0C66E4] dark:text-[#579DFF]'
                              : 'text-[#172B4D] dark:text-[#DEE4EA]'
                          }`}
                        >
                          {col.label}
                          {col.subLabel && (
                            <span className="ml-1 text-[10px] font-normal text-[#626F86] dark:text-[#8C9BAB]">
                              {col.subLabel}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}

                    {/* Today Label Pin on Header */}
                    {timelineWindow.todayPercent !== null && (
                      <div
                        data-testid="timeline-today-marker"
                        style={{ left: `${timelineWindow.todayPercent}%` }}
                        className="absolute bottom-0 -translate-x-1/2 z-20 pointer-events-none"
                      >
                        <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-[#E5493A] dark:bg-[#F87168] text-white dark:text-[#1D2125] rounded-t-[3px] shadow-xs">
                          Today
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Body Rows + Vertical Gridlines & Today Indicator */}
                <div className="relative">
                  {filteredEpics.length === 0 ? (
                    <div
                      data-testid="timeline-empty-state"
                      className="grid grid-cols-[340px_1fr] border-b border-[#EBECF0] dark:border-slate-700"
                    >
                      <div className="px-4 py-8 border-r border-[#DFE1E6] dark:border-slate-600 text-xs text-[#626F86] dark:text-[#9FADBC] space-y-2">
                        <p className="font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                          {hasActiveFilters
                            ? 'No Epics match your filters'
                            : 'No Epics in this project yet'}
                        </p>
                        <p className="text-[11px]">
                          {hasActiveFilters
                            ? 'Reset your search or status filter to view all Epics.'
                            : 'Use "+ Create Epic" below to add your first roadmap Epic.'}
                        </p>
                        {hasActiveFilters && (
                          <button
                            type="button"
                            onClick={() => {
                              setSearchKeyword('');
                              setStatusFilter('ALL');
                            }}
                            className="px-2.5 py-1 text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF] bg-[#E9F2FF] dark:bg-[#1C2B41] rounded-[3px] cursor-pointer"
                          >
                            Reset filters
                          </button>
                        )}
                      </div>
                      <div className="bg-[#FAFBFC] dark:bg-[#1D2125]/40" />
                    </div>
                  ) : (
                    filteredEpics.map((epic, epicIndex) => {
                      const isExpanded = Boolean(expandedEpicIds[epic.id]);
                      const { children, doneCount, totalCount, percent } =
                        computeEpicProgress(epic.id, projectIssues);
                      const epicBar = computeGanttBarLayout(
                        epic,
                        timelineWindow,
                        epicIndex,
                        new Date()
                      );

                      return (
                        <React.Fragment key={epic.id}>
                          {/* ===== EPIC ROW ===== */}
                          <div
                            data-testid={`timeline-epic-row-${epic.key}`}
                            className="group grid grid-cols-[340px_1fr] border-b border-[#EBECF0] dark:border-slate-700 hover:bg-[#F7F8F9]/70 dark:hover:bg-[#282E33]/70 transition-colors"
                          >
                            {/* Left Pane: Epic Chevron + Title + Progress + Hover Schedule Button */}
                            <div className="relative px-2.5 py-2 border-r border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between gap-2 min-h-[48px]">
                              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                <button
                                  type="button"
                                  onClick={() => toggleExpandEpic(epic.id)}
                                  aria-expanded={isExpanded}
                                  aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${epic.key}`}
                                  data-testid={`toggle-epic-${epic.key}`}
                                  className="p-0.5 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0] dark:hover:bg-[#323940] rounded-[3px] shrink-0 cursor-pointer"
                                >
                                  {isExpanded ? (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  )}
                                </button>

                                <Zap className="w-3.5 h-3.5 text-[#6E5DC6] dark:text-[#9F8FEF] shrink-0" />

                                <button
                                  type="button"
                                  onClick={() => openWorkItem(epic.id)}
                                  className="min-w-0 flex-1 text-left flex items-center gap-1.5 hover:text-[#0C66E4] dark:hover:text-[#579DFF] cursor-pointer"
                                >
                                  <span className="font-mono text-[11px] font-semibold text-[#6E5DC6] dark:text-[#9F8FEF] shrink-0">
                                    {epic.key}
                                  </span>
                                  <span className="text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                                    {epic.summary}
                                  </span>
                                </button>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <span
                                  data-testid={`epic-progress-${epic.key}`}
                                  className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF]"
                                  title={`${percent}% completed`}
                                >
                                  {doneCount}/{totalCount} Done
                                </span>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openSchedulePopover(
                                      epic,
                                      epicBar?.startDate,
                                      epicBar?.dueDate
                                    );
                                  }}
                                  aria-label={`Edit schedule for ${epic.key}`}
                                  title="Edit Start & Due dates"
                                  className="p-1 text-[#626F86] dark:text-[#8C9BAB] opacity-70 group-hover:opacity-100 hover:text-[#0C66E4] dark:hover:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] rounded-[3px] transition-all cursor-pointer"
                                >
                                  <Calendar className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {renderSchedulePopover(epic)}
                            </div>

                            {/* Right Pane: Gantt Track for Epic */}
                            <div className="relative min-h-[48px] flex items-center">
                              {/* Vertical Column Dividers */}
                              <div
                                className="absolute inset-0 grid pointer-events-none"
                                style={{
                                  gridTemplateColumns: `repeat(${timelineWindow.columns.length}, minmax(0, 1fr))`,
                                }}
                              >
                                {timelineWindow.columns.map((col) => (
                                  <div
                                    key={col.key}
                                    className={`border-r last:border-r-0 border-[#F1F2F4] dark:border-slate-700/80 ${
                                      col.isCurrent
                                        ? 'bg-[#E9F2FF]/20 dark:bg-[#1C2B41]/20'
                                        : ''
                                    }`}
                                  />
                                ))}
                              </div>

                              {/* Vertical Today Indicator Line */}
                              {timelineWindow.todayPercent !== null && (
                                <div
                                  style={{ left: `${timelineWindow.todayPercent}%` }}
                                  className="absolute top-0 bottom-0 w-[2px] bg-[#E5493A]/85 dark:bg-[#F87168]/85 z-10 pointer-events-none"
                                />
                              )}

                              {/* Epic Gantt Bar (Visible or Off-Range Indicator) */}
                              {epicBar && epicBar.visibility === 'visible' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    openSchedulePopover(
                                      epic,
                                      epicBar.startDate,
                                      epicBar.dueDate
                                    )
                                  }
                                  data-testid={`gantt-bar-${epic.key}`}
                                  style={{
                                    left: `${epicBar.leftPercent}%`,
                                    width: `${epicBar.widthPercent}%`,
                                  }}
                                  title={`${epic.key}: ${epic.summary} (${formatShortDateRange(
                                    epicBar.startDate,
                                    epicBar.dueDate
                                  )})${epicBar.isDefaultFallback ? ' — Click to set dates' : ''}`}
                                  className={`relative z-20 h-7 rounded-[4px] px-2 flex items-center justify-between gap-1.5 text-[11px] font-semibold shadow-2xs transition-all cursor-pointer overflow-hidden ${getBarColorClass(
                                    epic,
                                    epicBar.isDefaultFallback
                                  )}`}
                                >
                                  {/* Subtle inner completion progress bar for scheduled Epics */}
                                  {!epicBar.isDefaultFallback && totalCount > 0 && percent > 0 && percent < 100 && (
                                    <span
                                      style={{ width: `${percent}%` }}
                                      className="absolute inset-y-0 left-0 bg-black/15 dark:bg-white/15 pointer-events-none"
                                    />
                                  )}
                                  <span className="relative truncate">
                                    {epic.summary}
                                  </span>
                                  {epicBar.widthPercent >= 26 && (
                                    <span className="relative text-[10px] font-mono opacity-90 shrink-0 hidden sm:inline">
                                      {formatShortDateRange(
                                        epicBar.startDate,
                                        epicBar.dueDate
                                      )}
                                    </span>
                                  )}
                                </button>
                              )}

                              {epicBar && epicBar.visibility !== 'visible' && (
                                <div
                                  className={`relative z-20 w-full flex items-center px-2 ${
                                    epicBar.visibility === 'before'
                                      ? 'justify-start'
                                      : 'justify-end'
                                  }`}
                                >
                                  <div className="inline-flex items-center rounded-[3px] border border-[#DFE1E6] dark:border-slate-600 bg-[#F7F8F9] dark:bg-[#282E33] overflow-hidden shadow-2xs">
                                    <button
                                      type="button"
                                      onClick={() => handleJumpToDate(epicBar.startDate)}
                                      title="Jump timeline to this Epic's scheduled range"
                                      className="px-2 py-1 text-[10px] font-mono font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] cursor-pointer"
                                    >
                                      {epicBar.visibility === 'before' ? '← ' : ''}
                                      {formatShortDateRange(
                                        epicBar.startDate,
                                        epicBar.dueDate
                                      )}
                                      {epicBar.visibility === 'after' ? ' →' : ''}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        openSchedulePopover(
                                          epic,
                                          epicBar.startDate,
                                          epicBar.dueDate
                                        )
                                      }
                                      data-testid={`gantt-bar-${epic.key}`}
                                      aria-label={`Schedule ${epic.key}`}
                                      className="px-1.5 py-1 text-[#44546F] dark:text-[#9FADBC] hover:text-[#0C66E4] dark:hover:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] border-l border-[#DFE1E6] dark:border-slate-600 cursor-pointer"
                                    >
                                      <Calendar className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* ===== EXPANDED CHILD WORK ITEMS ===== */}
                          {isExpanded && (
                            <>
                              {children.map((child) => {
                                const childBar = computeGanttBarLayout(
                                  child,
                                  timelineWindow,
                                  0,
                                  new Date()
                                );

                                return (
                                  <div
                                    key={child.id}
                                    data-testid={`timeline-child-row-${child.key}`}
                                    className="group grid grid-cols-[340px_1fr] border-b border-[#F1F2F4] dark:border-slate-700/80 bg-[#FAFBFC] dark:bg-[#1D2125]/50 hover:bg-[#F1F2F4]/60 dark:hover:bg-[#282E33]/60 transition-colors"
                                  >
                                    {/* Left Pane: Child Item */}
                                    <div className="relative pl-8 pr-2.5 py-1.5 border-r border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between gap-2 min-h-[40px]">
                                      <div className="flex items-center gap-1.5 min-w-0 flex-1">
                                        {getWorkItemIcon(child.type)}
                                        <button
                                          type="button"
                                          onClick={() => openWorkItem(child.id)}
                                          className="min-w-0 flex-1 text-left flex items-center gap-1.5 hover:text-[#0C66E4] dark:hover:text-[#579DFF] cursor-pointer"
                                        >
                                          <span className="font-mono text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF] shrink-0">
                                            {child.key}
                                          </span>
                                          <span className="text-xs text-[#172B4D] dark:text-[#DEE4EA] truncate">
                                            {child.summary}
                                          </span>
                                        </button>
                                      </div>

                                      <div className="flex items-center gap-1.5 shrink-0">
                                        <span
                                          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-[3px] ${getStatusPillClass(
                                            child.status
                                          )}`}
                                        >
                                          {child.status}
                                        </span>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            openSchedulePopover(child);
                                          }}
                                          aria-label={`Edit schedule for ${child.key}`}
                                          title="Schedule child item"
                                          className="p-1 text-[#626F86] dark:text-[#8C9BAB] opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-[#0C66E4] dark:hover:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] rounded-[3px] transition-all cursor-pointer"
                                        >
                                          <Calendar className="w-3 h-3" />
                                        </button>
                                      </div>

                                      {renderSchedulePopover(child)}
                                    </div>

                                    {/* Right Pane: Child Gantt Track */}
                                    <div className="relative min-h-[40px] flex items-center">
                                      <div
                                        className="absolute inset-0 grid pointer-events-none"
                                        style={{
                                          gridTemplateColumns: `repeat(${timelineWindow.columns.length}, minmax(0, 1fr))`,
                                        }}
                                      >
                                        {timelineWindow.columns.map((col) => (
                                          <div
                                            key={col.key}
                                            className={`border-r last:border-r-0 border-[#F1F2F4] dark:border-slate-700/80 ${
                                              col.isCurrent
                                                ? 'bg-[#E9F2FF]/15 dark:bg-[#1C2B41]/15'
                                                : ''
                                            }`}
                                          />
                                        ))}
                                      </div>

                                      {timelineWindow.todayPercent !== null && (
                                        <div
                                          style={{
                                            left: `${timelineWindow.todayPercent}%`,
                                          }}
                                          className="absolute top-0 bottom-0 w-[2px] bg-[#E5493A]/75 dark:bg-[#F87168]/75 z-10 pointer-events-none"
                                        />
                                      )}

                                      {childBar && childBar.visibility === 'visible' ? (
                                        <button
                                          type="button"
                                          onClick={() => openSchedulePopover(child)}
                                          data-testid={`gantt-bar-${child.key}`}
                                          style={{
                                            left: `${childBar.leftPercent}%`,
                                            width: `${childBar.widthPercent}%`,
                                          }}
                                          title={`${child.key}: ${formatShortDateRange(
                                            childBar.startDate,
                                            childBar.dueDate
                                          )}`}
                                          className={`relative z-20 h-5 rounded-[3px] px-2 flex items-center justify-between text-[10px] font-semibold shadow-2xs transition-colors cursor-pointer overflow-hidden ${getBarColorClass(
                                            child,
                                            false
                                          )}`}
                                        >
                                          <span className="truncate">{child.key}</span>
                                        </button>
                                      ) : childBar && childBar.visibility !== 'visible' ? (
                                        <div
                                          className={`relative z-20 w-full flex items-center px-2 ${
                                            childBar.visibility === 'before'
                                              ? 'justify-start'
                                              : 'justify-end'
                                          }`}
                                        >
                                          <button
                                            type="button"
                                            onClick={() => openSchedulePopover(child)}
                                            className="px-2 py-0.5 text-[10px] font-mono rounded-[3px] border border-[#DFE1E6] dark:border-slate-600 bg-white dark:bg-[#282E33] text-[#44546F] dark:text-[#9FADBC] hover:text-[#0C66E4] dark:hover:text-[#579DFF] cursor-pointer"
                                          >
                                            {formatShortDateRange(
                                              childBar.startDate,
                                              childBar.dueDate
                                            )}
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="relative z-20 px-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button
                                            type="button"
                                            onClick={() => openSchedulePopover(child)}
                                            className="text-[10px] font-medium text-[#626F86] dark:text-[#8C9BAB] hover:text-[#0C66E4] dark:hover:text-[#579DFF] inline-flex items-center gap-1 cursor-pointer"
                                          >
                                            <Calendar className="w-3 h-3" />
                                            <span>Set dates</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Inline "+ Add child item" Row inside Expanded Epic */}
                              <div className="grid grid-cols-[340px_1fr] border-b border-[#EBECF0] dark:border-slate-700 bg-[#FAFBFC] dark:bg-[#1D2125]/30">
                                <div className="pl-8 pr-2.5 py-1.5 border-r border-[#DFE1E6] dark:border-slate-600 min-h-[38px] flex items-center">
                                  {addingChildEpicId === epic.id ? (
                                    <form
                                      onSubmit={(e) =>
                                        handleCreateInlineChild(epic, e)
                                      }
                                      className="flex items-center gap-1.5 w-full"
                                    >
                                      <select
                                        aria-label="Child item type"
                                        value={newChildType}
                                        onChange={(e) =>
                                          setNewChildType(
                                            e.target.value as 'Story' | 'Task'
                                          )
                                        }
                                        className="px-1.5 py-1 text-[11px] font-semibold bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA]"
                                      >
                                        <option value="Task">Task</option>
                                        <option value="Story">Story</option>
                                      </select>
                                      <input
                                        type="text"
                                        autoFocus
                                        value={newChildSummary}
                                        onChange={(e) =>
                                          setNewChildSummary(e.target.value)
                                        }
                                        onKeyDown={(e) => {
                                          if (e.key === 'Escape') {
                                            setAddingChildEpicId(null);
                                            setNewChildSummary('');
                                          }
                                        }}
                                        placeholder="Child item summary..."
                                        aria-label={`New child item for ${epic.key}`}
                                        className="flex-1 min-w-0 px-2 py-1 text-xs bg-white dark:bg-[#1D2125] border border-[#0C66E4] dark:border-[#579DFF] rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none"
                                      />
                                      <button
                                        type="submit"
                                        className="px-2 py-1 text-[11px] font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] rounded-[3px] cursor-pointer shrink-0"
                                      >
                                        Add
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setAddingChildEpicId(null);
                                          setNewChildSummary('');
                                        }}
                                        aria-label="Cancel add child item"
                                        className="p-1 text-[#626F86] hover:text-[#172B4D] dark:text-[#8C9BAB] cursor-pointer"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </form>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAddingChildEpicId(epic.id);
                                        setNewChildSummary('');
                                        setNewChildType('Task');
                                      }}
                                      data-testid={`add-child-btn-${epic.key}`}
                                      className="text-[11px] font-semibold text-[#44546F] dark:text-[#9FADBC] hover:text-[#0C66E4] dark:hover:text-[#579DFF] inline-flex items-center gap-1 py-0.5 cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                      <span>Add child item</span>
                                    </button>
                                  )}
                                </div>

                                <div className="relative min-h-[38px]">
                                  <div
                                    className="absolute inset-0 grid pointer-events-none"
                                    style={{
                                      gridTemplateColumns: `repeat(${timelineWindow.columns.length}, minmax(0, 1fr))`,
                                    }}
                                  >
                                    {timelineWindow.columns.map((col) => (
                                      <div
                                        key={col.key}
                                        className="border-r last:border-r-0 border-[#F1F2F4] dark:border-slate-700/80"
                                      />
                                    ))}
                                  </div>
                                  {timelineWindow.todayPercent !== null && (
                                    <div
                                      style={{
                                        left: `${timelineWindow.todayPercent}%`,
                                      }}
                                      className="absolute top-0 bottom-0 w-[2px] bg-[#E5493A]/70 dark:bg-[#F87168]/70 z-10 pointer-events-none"
                                    />
                                  )}
                                </div>
                              </div>
                            </>
                          )}
                        </React.Fragment>
                      );
                    })
                  )}

                  {/* Bottom Inline "+ Create Epic" Row */}
                  <div className="grid grid-cols-[340px_1fr] bg-[#F7F8F9]/60 dark:bg-[#1D2125]/60 rounded-b-[4px]">
                    <div className="px-3 py-2 border-r border-[#DFE1E6] dark:border-slate-600 min-h-[44px] flex items-center">
                      {isCreatingEpic ? (
                        <form
                          onSubmit={handleCreateInlineEpic}
                          className="flex items-center gap-1.5 w-full"
                        >
                          <Zap className="w-3.5 h-3.5 text-[#6E5DC6] dark:text-[#9F8FEF] shrink-0" />
                          <input
                            type="text"
                            autoFocus
                            value={newEpicSummary}
                            onChange={(e) => setNewEpicSummary(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Escape') {
                                setIsCreatingEpic(false);
                                setNewEpicSummary('');
                              }
                            }}
                            placeholder="What needs to be done?"
                            aria-label="New Epic summary"
                            className="flex-1 min-w-0 px-2 py-1 text-xs bg-white dark:bg-[#1D2125] border border-[#0C66E4] dark:border-[#579DFF] rounded-[3px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="px-2.5 py-1 text-[11px] font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[3px] cursor-pointer shrink-0"
                          >
                            Create
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsCreatingEpic(false);
                              setNewEpicSummary('');
                            }}
                            aria-label="Cancel create Epic"
                            className="p-1 text-[#626F86] hover:text-[#172B4D] dark:text-[#8C9BAB] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setIsCreatingEpic(true)}
                          data-testid="timeline-create-epic-btn"
                          className="w-full text-left px-1.5 py-1 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:text-[#0C66E4] dark:hover:text-[#579DFF] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] rounded-[3px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Create Epic</span>
                        </button>
                      )}
                    </div>

                    <div className="relative min-h-[44px]">
                      <div
                        className="absolute inset-0 grid pointer-events-none"
                        style={{
                          gridTemplateColumns: `repeat(${timelineWindow.columns.length}, minmax(0, 1fr))`,
                        }}
                      >
                        {timelineWindow.columns.map((col) => (
                          <div
                            key={col.key}
                            className="border-r last:border-r-0 border-[#F1F2F4] dark:border-slate-700/80"
                          />
                        ))}
                      </div>
                      {timelineWindow.todayPercent !== null && (
                        <div
                          style={{ left: `${timelineWindow.todayPercent}%` }}
                          className="absolute top-0 bottom-0 w-[2px] bg-[#E5493A]/60 dark:bg-[#F87168]/60 z-10 pointer-events-none"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= SECTION 2: RELEASES & FIX VERSIONS (PRESERVED FOR MODULE 7 & CAPSTONE) ================= */}
        <div
          className={`bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] overflow-hidden ${
            isReleasesPrimary ? 'order-1' : 'order-2'
          }`}
        >
          <div className="px-4 py-3 bg-[#F7F8F9] dark:bg-[#161A1D] border-b border-[#DFE1E6] dark:border-slate-600 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#0C66E4] dark:text-[#579DFF]" />
              <div>
                <h3 className="text-sm font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                  Releases &amp; Fix Versions
                </h3>
                <p className="text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                  Create release versions (such as{' '}
                  <span className="font-mono font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    v1.0
                  </span>{' '}
                  or{' '}
                  <span className="font-mono font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    v2.0
                  </span>
                  ) and link project issues to them via{' '}
                  <span className="font-mono font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    Fix versions
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 space-y-5">
            {/* Create Release Form */}
            <form
              onSubmit={handleCreateRelease}
              className="p-3.5 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className="md:col-span-5">
                <label className="block text-[11px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1">
                  Version name{' '}
                  <span className="text-[#C9372C] dark:text-[#F87168]">*</span>
                </label>
                <input
                  type="text"
                  value={releaseName}
                  onChange={(e) => setReleaseName(e.target.value)}
                  placeholder="v1.0 or v2.0"
                  className="w-full px-3 py-1.5 text-xs font-mono font-bold bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-[11px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1">
                  Release date
                </label>
                <input
                  type="date"
                  value={releaseDate}
                  onChange={(e) => setReleaseDate(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
                />
              </div>

              <div className="md:col-span-3">
                <button
                  type="submit"
                  className="w-full px-3 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create release</span>
                </button>
              </div>
            </form>

            {/* Releases List */}
            {projectReleases.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#626F86] dark:text-[#9FADBC] border border-dashed border-[#DFE1E6] dark:border-slate-600 rounded-[4px]">
                No releases created yet. Enter a version name (e.g.,{' '}
                <span className="font-mono font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                  v1.0
                </span>
                ) and click{' '}
                <span className="font-bold text-[#0C66E4] dark:text-[#579DFF]">
                  Create release
                </span>
                .
              </div>
            ) : (
              <div className="space-y-3">
                {projectReleases.map((rel) => {
                  const relIssues = projectIssues.filter(
                    (i) => i.fixVersion === rel.name
                  );
                  const doneCount = relIssues.filter(
                    (i) => i.status === 'Done'
                  ).length;
                  const isReleased = rel.status === 'released';

                  return (
                    <div
                      key={rel.id}
                      className="p-3.5 rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 bg-white dark:bg-[#161A1D] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm font-bold text-[#0C66E4] dark:text-[#579DFF]">
                            {rel.name}
                          </span>
                          <span
                            className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-[3px] flex items-center gap-1 ${
                              isReleased
                                ? 'bg-[#DCFFF1] text-[#1F845A] dark:bg-[#1C3329] dark:text-[#4BCE97]'
                                : 'bg-[#FFF3EB] text-[#E56910] dark:bg-[#332E1B] dark:text-[#FEA362]'
                            }`}
                          >
                            {isReleased ? (
                              <CheckCircle2 className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            {rel.status}
                          </span>
                          {rel.releaseDate && (
                            <span className="text-xs text-[#626F86] dark:text-[#9FADBC]">
                              Release date:{' '}
                              <span className="font-mono">{rel.releaseDate}</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                            {doneCount}/{relIssues.length} issues Done
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedReleaseForNotes(
                                selectedReleaseForNotes === rel.name
                                  ? null
                                  : rel.name
                              )
                            }
                            className="px-2.5 py-1 text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] bg-[#E9F2FF] dark:bg-[#1C2B41] hover:bg-[#CCE0FF] dark:hover:bg-[#2C3E5D] rounded-[4px] flex items-center gap-1 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Release Notes</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateReleaseStatus(
                                rel.id,
                                isReleased ? 'unreleased' : 'released'
                              )
                            }
                            className="px-2.5 py-1 text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA] bg-[#F1F2F4] dark:bg-[#2C333A] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] rounded-[4px] cursor-pointer"
                          >
                            {isReleased ? 'Mark Unreleased' : 'Release version'}
                          </button>
                        </div>
                      </div>

                      {/* Release Notes Preview */}
                      {selectedReleaseForNotes === rel.name && (
                        <div className="p-3 rounded-[4px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-xs space-y-2">
                          <div className="font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                            Release Notes — Version {rel.name}
                          </div>
                          {relIssues.length === 0 ? (
                            <p className="text-[#626F86] dark:text-[#9FADBC]">
                              No issues linked to this release yet. Assign a Fix Version from the matrix below.
                            </p>
                          ) : (
                            <ul className="space-y-1 text-[#172B4D] dark:text-[#DEE4EA]">
                              {relIssues.map((ri) => (
                                <li key={ri.id}>
                                  <button
                                    type="button"
                                    onClick={() => openWorkItem(ri.id)}
                                    className="text-left hover:underline cursor-pointer"
                                  >
                                    <span className="font-mono font-bold text-[#0C66E4] dark:text-[#579DFF]">
                                      [{ri.key}]
                                    </span>{' '}
                                    {ri.summary} —{' '}
                                    <span className="font-mono text-[10px] text-[#44546F] dark:text-[#9FADBC]">
                                      ({ri.status})
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Quick Assign Fix Version Matrix for Project Issues */}
            {projectReleases.length > 0 && nonEpicIssues.length > 0 && (
              <div className="pt-3 border-t border-[#DFE1E6] dark:border-slate-600 space-y-2">
                <h4 className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                  Quickly link project issues to a Release (Fix versions):
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {nonEpicIssues.map((iss) => (
                    <div
                      key={iss.id}
                      className="flex items-center justify-between gap-2 p-2 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 text-xs"
                    >
                      <button
                        type="button"
                        onClick={() => openWorkItem(iss.id)}
                        className="flex items-center gap-1.5 min-w-0 text-left hover:underline cursor-pointer"
                      >
                        <span className="font-mono font-bold text-[#0C66E4] dark:text-[#579DFF] shrink-0">
                          {iss.key}
                        </span>
                        <span className="truncate text-[#172B4D] dark:text-[#DEE4EA]">
                          {iss.summary}
                        </span>
                      </button>
                      <select
                        aria-label={`Assign Fix Version for ${iss.key}`}
                        value={iss.fixVersion || ''}
                        onChange={(e) =>
                          updateWorkItem(iss.id, {
                            fixVersion: e.target.value || null,
                          })
                        }
                        className="text-xs font-mono font-bold bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] px-2 py-1 text-[#172B4D] dark:text-[#DEE4EA]"
                      >
                        <option value="">-- Fix Version --</option>
                        {projectReleases.map((r) => (
                          <option key={r.id} value={r.name}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
