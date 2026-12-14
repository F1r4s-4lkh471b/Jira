import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  IssuePriority,
  IssueStatus,
  IssueType,
  JiraIssue,
} from '../../types/jira';
import { JiraProjectHeader } from './JiraProjectHeader';
import { formatRelativeTime } from '../../utils/workItemHelpers';
import {
  computePriorityBreakdown,
  computeStatusDonutSegments,
  computeSummaryKpis,
  computeTeamWorkload,
  computeWorkTypeBreakdown,
  getRecentlyUpdatedWorkItems,
} from '../../utils/summaryHelpers';
import {
  CheckCircle2,
  Clock,
  Layers,
  CircleDot,
  Plus,
  Zap,
  Bookmark,
  CheckSquare,
  Bug,
  CornerDownRight,
  ArrowUp,
  ChevronsUp,
  Equal,
  ArrowDown,
  ChevronsDown,
  User,
  FolderKanban,
  Activity,
} from 'lucide-react';

interface ProjectSummaryViewProps {
  onViewAllWorkItems: () => void;
}

const AVATAR_TONES = [
  'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125]',
  'bg-[#6E5DC6] dark:bg-[#9F8FEF] text-white dark:text-[#1D2125]',
  'bg-[#1F845A] dark:bg-[#4BCE97] text-white dark:text-[#1D2125]',
  'bg-[#AE2E24] dark:bg-[#F87168] text-white dark:text-[#1D2125]',
];

const DONUT_RADIUS = 72;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export const ProjectSummaryView: React.FC<ProjectSummaryViewProps> = ({
  onViewAllWorkItems,
}) => {
  const {
    state,
    activeProject,
    projectIssues,
    recentActivity,
    openWorkItem,
    openCreateIssueModal,
    lessonTheme,
  } = useJiraState();

  const [hoveredStatus, setHoveredStatus] = useState<IssueStatus | null>(null);

  if (!activeProject) {
    return (
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[6px] p-8 text-center space-y-3">
        <FolderKanban className="w-10 h-10 text-[#0C66E4] dark:text-[#579DFF] mx-auto" />
        <h3 className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]">
          No active project selected
        </h3>
        <p className="text-xs text-[#44546F] dark:text-[#9FADBC]">
          Select or create a project to view its live Summary dashboard.
        </p>
      </div>
    );
  }

  const isDark = lessonTheme === 'dark';
  const kpis = computeSummaryKpis(projectIssues);
  const donutSegments = computeStatusDonutSegments(
    projectIssues,
    DONUT_CIRCUMFERENCE
  );
  const priorityRows = computePriorityBreakdown(projectIssues);
  const workTypeRows = computeWorkTypeBreakdown(projectIssues);
  const teamWorkloadRows = computeTeamWorkload(projectIssues, state.users);
  const recentlyUpdatedItems = getRecentlyUpdatedWorkItems(projectIssues, 8);

  const hoveredSegment = hoveredStatus
    ? donutSegments.find((s) => s.status === hoveredStatus) || null
    : null;

  const getWorkTypeIcon = (type: IssueType) => {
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
  };

  const getWorkTypeBarClass = (type: IssueType) => {
    switch (type) {
      case 'Epic':
        return 'bg-[#6E5DC6] dark:bg-[#9F8FEF]';
      case 'Story':
        return 'bg-[#1F845A] dark:bg-[#4BCE97]';
      case 'Task':
        return 'bg-[#0C66E4] dark:bg-[#579DFF]';
      case 'Bug':
        return 'bg-[#C9372C] dark:bg-[#F87168]';
      case 'Sub-task':
        return 'bg-[#626F86] dark:bg-[#8C9BAB]';
    }
  };

  const getPriorityIcon = (priority: IssuePriority) => {
    switch (priority) {
      case 'Highest':
        return <ChevronsUp className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87168] shrink-0" />;
      case 'High':
        return <ArrowUp className="w-3.5 h-3.5 text-[#E2483D] dark:text-[#F87168] shrink-0" />;
      case 'Medium':
        return <Equal className="w-3.5 h-3.5 text-[#E56910] dark:text-[#FEA362] shrink-0" />;
      case 'Low':
        return <ArrowDown className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF] shrink-0" />;
      case 'Lowest':
        return <ChevronsDown className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB] shrink-0" />;
    }
  };

  const getPriorityBarClass = (priority: IssuePriority) => {
    switch (priority) {
      case 'Highest':
        return 'bg-[#C9372C] dark:bg-[#F87168]';
      case 'High':
        return 'bg-[#E2483D] dark:bg-[#FD9891]';
      case 'Medium':
        return 'bg-[#E56910] dark:bg-[#FEA362]';
      case 'Low':
        return 'bg-[#0C66E4] dark:bg-[#579DFF]';
      case 'Lowest':
        return 'bg-[#626F86] dark:bg-[#8C9BAB]';
    }
  };

  const getStatusLozengeClass = (status: IssueStatus) => {
    if (status === 'Done') {
      return 'bg-[#DCFFF1] dark:bg-[#1C3329] text-[#216E4E] dark:text-[#4BCE97]';
    }
    if (status === 'In Progress' || status === 'In Review') {
      return 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0055CC] dark:text-[#579DFF]';
    }
    return 'bg-[#DFE1E6] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF]';
  };

  const getLatestActivityDetail = (issue: JiraIssue): string | null => {
    const match = recentActivity.find(
      (act) => act.issueId === issue.id || act.issueKey === issue.key
    );
    return match?.detail || null;
  };

  const getAvatarToneForUserId = (userId: string | null) => {
    if (!userId) {
      return 'bg-[#DFE1E6] dark:bg-[#38414A] text-[#44546F] dark:text-[#9FADBC]';
    }
    const idx = state.users.findIndex((u) => u.id === userId || u.name === userId);
    const resolvedIdx = idx >= 0 ? idx : 0;
    return AVATAR_TONES[resolvedIdx % AVATAR_TONES.length];
  };

  return (
    <div className="space-y-4 pb-10" data-testid="jira-summary-view">
      <JiraProjectHeader activeTab="summary" />

      {/* 1. Top 4 Live KPI Cards */}
      <div
        data-testid="summary-kpi-grid"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
      >
        {/* KPI 1: Done + Completion % */}
        <div
          data-testid="summary-kpi-card-done"
          className="p-4 rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 flex items-center gap-3.5 shadow-2xs"
        >
          <div className="w-10 h-10 rounded-[8px] bg-[#DCFFF1] dark:bg-[#1C3329] text-[#1F845A] dark:text-[#4BCE97] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span
                data-testid="summary-kpi-done"
                className="text-xl font-bold text-[#172B4D] dark:text-[#DEE4EA] font-mono leading-none"
              >
                {kpis.done}
              </span>
              <span className="text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                done
              </span>
            </div>
            <div
              data-testid="summary-kpi-done-pct"
              className="text-[11px] font-medium text-[#1F845A] dark:text-[#4BCE97] mt-1"
            >
              {kpis.completionPct}% completed
            </div>
          </div>
        </div>

        {/* KPI 2: In Progress */}
        <div
          data-testid="summary-kpi-card-in-progress"
          className="p-4 rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 flex items-center gap-3.5 shadow-2xs"
        >
          <div className="w-10 h-10 rounded-[8px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span
                data-testid="summary-kpi-in-progress"
                className="text-xl font-bold text-[#172B4D] dark:text-[#DEE4EA] font-mono leading-none"
              >
                {kpis.inProgress}
              </span>
              <span className="text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                in progress
              </span>
            </div>
            <div className="text-[11px] text-[#626F86] dark:text-[#9FADBC] mt-1">
              {kpis.inReview > 0
                ? `+ ${kpis.inReview} in review`
                : 'actively being worked on'}
            </div>
          </div>
        </div>

        {/* KPI 3: Created / Total */}
        <div
          data-testid="summary-kpi-card-total"
          className="p-4 rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 flex items-center gap-3.5 shadow-2xs"
        >
          <div className="w-10 h-10 rounded-[8px] bg-[#F3F0FF] dark:bg-[#2B273F] text-[#6E5DC6] dark:text-[#9F8FEF] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span
                data-testid="summary-total-count"
                className="text-xl font-bold text-[#172B4D] dark:text-[#DEE4EA] font-mono leading-none"
              >
                {kpis.total}
              </span>
              <span className="text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                created
              </span>
            </div>
            <div className="text-[11px] text-[#626F86] dark:text-[#9FADBC] mt-1">
              total in {activeProject.key}
            </div>
          </div>
        </div>

        {/* KPI 4: To Do / Open */}
        <div
          data-testid="summary-kpi-card-todo"
          className="p-4 rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 flex items-center gap-3.5 shadow-2xs"
        >
          <div className="w-10 h-10 rounded-[8px] bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC] flex items-center justify-center shrink-0">
            <CircleDot className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span
                data-testid="summary-kpi-todo"
                className="text-xl font-bold text-[#172B4D] dark:text-[#DEE4EA] font-mono leading-none"
              >
                {kpis.todo}
              </span>
              <span className="text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                to do
              </span>
            </div>
            <div className="text-[11px] text-[#626F86] dark:text-[#9FADBC] mt-1">
              open &amp; queued work
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Status Overview (Donut + Legend) & Live Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 2. Status Overview Card (Interactive SVG Donut + Legend) */}
        <section
          data-testid="summary-status-overview-card"
          className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[8px] p-5 flex flex-col justify-between space-y-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                Status overview
              </h3>
              <p className="text-xs text-[#626F86] dark:text-[#9FADBC] mt-0.5">
                Get a live snapshot of the status of your work items.{' '}
                <button
                  type="button"
                  onClick={onViewAllWorkItems}
                  className="text-[#0C66E4] dark:text-[#579DFF] hover:underline font-medium cursor-pointer"
                >
                  View all work items
                </button>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-6 py-2">
            {/* Interactive SVG Donut */}
            <div className="relative w-[196px] h-[196px] shrink-0 flex items-center justify-center">
              <svg
                viewBox="0 0 200 200"
                className="w-full h-full overflow-visible"
                role="img"
                aria-label={`Status overview chart showing ${kpis.total} total work items`}
              >
                {/* Background Track Ring */}
                <circle
                  cx="100"
                  cy="100"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke={isDark ? '#2C333A' : '#EBECF0'}
                  strokeWidth="20"
                />

                {/* Live Status Arcs */}
                {kpis.total > 0 &&
                  donutSegments.map((seg) => {
                    if (seg.count === 0) return null;
                    const isHovered = hoveredStatus === seg.status;
                    const isDimmed = hoveredStatus !== null && !isHovered;

                    return (
                      <circle
                        key={seg.status}
                        data-testid={`summary-donut-segment-${seg.status}`}
                        cx="100"
                        cy="100"
                        r={DONUT_RADIUS}
                        fill="none"
                        stroke={isDark ? seg.darkColor : seg.color}
                        strokeWidth={isHovered ? 25 : 20}
                        strokeDasharray={seg.strokeDasharray}
                        strokeDashoffset={seg.strokeDashoffset}
                        transform="rotate(-90 100 100)"
                        className="transition-all duration-200 cursor-pointer outline-none"
                        style={{ opacity: isDimmed ? 0.35 : 1 }}
                        tabIndex={0}
                        aria-label={`${seg.label}: ${seg.count} items (${seg.pct}%)`}
                        onMouseEnter={() => setHoveredStatus(seg.status)}
                        onMouseLeave={() => setHoveredStatus(null)}
                        onFocus={() => setHoveredStatus(seg.status)}
                        onBlur={() => setHoveredStatus(null)}
                      />
                    );
                  })}
              </svg>

              {/* Center Metric Readout */}
              <div
                data-testid="summary-donut-center"
                className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-6"
              >
                {hoveredSegment ? (
                  <>
                    <span className="text-2xl font-bold font-mono text-[#172B4D] dark:text-[#DEE4EA] leading-tight">
                      {hoveredSegment.pct}%
                    </span>
                    <span className="text-[11px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] mt-0.5">
                      {hoveredSegment.label}
                    </span>
                    <span className="text-[10px] font-mono text-[#626F86] dark:text-[#9FADBC]">
                      {hoveredSegment.count}{' '}
                      {hoveredSegment.count === 1 ? 'item' : 'items'}
                    </span>
                  </>
                ) : (
                  <>
                    <span
                      data-testid="summary-donut-total"
                      className="text-2xl font-bold font-mono text-[#172B4D] dark:text-[#DEE4EA] leading-tight"
                    >
                      {kpis.total}
                    </span>
                    <span className="text-[11px] font-medium text-[#626F86] dark:text-[#9FADBC] mt-0.5">
                      Total work items
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Interactive Legend */}
            <div className="flex-1 w-full space-y-2">
              {donutSegments.map((seg) => {
                const isHovered = hoveredStatus === seg.status;
                return (
                  <button
                    key={seg.status}
                    type="button"
                    data-testid={`summary-donut-legend-${seg.status}`}
                    onMouseEnter={() => setHoveredStatus(seg.status)}
                    onMouseLeave={() => setHoveredStatus(null)}
                    onFocus={() => setHoveredStatus(seg.status)}
                    onBlur={() => setHoveredStatus(null)}
                    className={`w-full px-2.5 py-2 rounded-[6px] flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer ${
                      isHovered
                        ? 'bg-[#F1F2F4] dark:bg-[#2C333A]'
                        : 'hover:bg-[#F7F8F9] dark:hover:bg-[#282E33]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3 h-3 rounded-[3px] shrink-0"
                        style={{ backgroundColor: isDark ? seg.darkColor : seg.color }}
                      />
                      <span className="font-medium text-[#172B4D] dark:text-[#DEE4EA] truncate">
                        {seg.label}
                      </span>
                    </span>
                    <span className="font-mono text-[11px] text-[#626F86] dark:text-[#9FADBC] shrink-0">
                      <strong className="text-[#172B4D] dark:text-[#DEE4EA] font-semibold">
                        {seg.count}
                      </strong>{' '}
                      ({seg.pct}%)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-[#DFE1E6]/70 dark:border-slate-600 flex items-center justify-between text-[11px] text-[#626F86] dark:text-[#9FADBC]">
            <span>Hover any segment or legend row to inspect status share</span>
            <span className="font-mono font-semibold text-[#1F845A] dark:text-[#4BCE97]">
              {kpis.completionPct}% done
            </span>
          </div>
        </section>

        {/* 5. Live Recent Activity Feed (Sorted by updatedAt desc, clickable into Global Detail Modal) */}
        <section
          data-testid="summary-recent-activity-card"
          className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[8px] p-5 flex flex-col space-y-3.5"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#172B4D] dark:text-[#DEE4EA] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#0C66E4] dark:text-[#579DFF]" />
                <span>Recent activity</span>
              </h3>
              <p className="text-xs text-[#626F86] dark:text-[#9FADBC] mt-0.5">
                Most recently created and updated work items across {activeProject.key}.
              </p>
            </div>
            <button
              type="button"
              onClick={onViewAllWorkItems}
              className="text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline shrink-0 cursor-pointer"
            >
              View all
            </button>
          </div>

          {recentlyUpdatedItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center space-y-2.5">
              <p className="text-xs text-[#626F86] dark:text-[#9FADBC]">
                No work items in {activeProject.key} yet.
              </p>
              <button
                type="button"
                onClick={() => openCreateIssueModal()}
                className="px-3 py-1.5 text-xs font-semibold rounded-[4px] bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create work item</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#DFE1E6]/70 dark:divide-slate-700 max-h-[285px] overflow-y-auto pr-1">
              {recentlyUpdatedItems.map((issue) => {
                const assigneeUser = state.users.find(
                  (u) => u.id === issue.assignee || u.name === issue.assignee
                );
                const activityDetail = getLatestActivityDetail(issue);
                const timestamp = issue.updatedAt || issue.createdAt;

                return (
                  <button
                    key={issue.id}
                    type="button"
                    data-testid={`summary-activity-item-${issue.key}`}
                    onClick={() => openWorkItem(issue.id)}
                    className="w-full py-2.5 px-2 -mx-1 rounded-[6px] flex items-start justify-between gap-3 text-left hover:bg-[#F7F8F9] dark:hover:bg-[#282E33] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <span className="mt-0.5">{getWorkTypeIcon(issue.type)}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono text-xs font-bold text-[#0C66E4] dark:text-[#579DFF] group-hover:underline shrink-0">
                            {issue.key}
                          </span>
                          <span className="text-xs font-medium text-[#172B4D] dark:text-[#DEE4EA] truncate group-hover:text-[#0C66E4] dark:group-hover:text-[#579DFF]">
                            {issue.summary}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded-[3px] uppercase ${getStatusLozengeClass(
                              issue.status
                            )}`}
                          >
                            {issue.status}
                          </span>
                          {activityDetail && (
                            <span className="text-[11px] text-[#626F86] dark:text-[#9FADBC] truncate max-w-[200px]">
                              {activityDetail}
                            </span>
                          )}
                          <span className="text-[10px] text-[#626F86] dark:text-[#8C9BAB]">
                            {formatRelativeTime(timestamp)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {assigneeUser ? (
                      <span
                        title={`Assignee: ${assigneeUser.name}`}
                        className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${getAvatarToneForUserId(
                          assigneeUser.id
                        )}`}
                      >
                        {assigneeUser.avatarInitials}
                      </span>
                    ) : (
                      <span
                        title="Unassigned"
                        className="w-6 h-6 rounded-full bg-[#DFE1E6] dark:bg-[#38414A] text-[#626F86] dark:text-[#9FADBC] flex items-center justify-center shrink-0 mt-0.5"
                      >
                        <User className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Row 3: Priority Breakdown & Types of Work Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 3A. Priority Breakdown Card */}
        <section
          data-testid="summary-priority-card"
          className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[8px] p-5 space-y-4"
        >
          <div>
            <h3 className="text-sm font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
              Priority breakdown
            </h3>
            <p className="text-xs text-[#626F86] dark:text-[#9FADBC] mt-0.5">
              Live distribution of how work is prioritized across {activeProject.key}.
            </p>
          </div>

          <div className="space-y-3">
            {priorityRows.map((row) => (
              <div
                key={row.priority}
                data-testid={`summary-priority-row-${row.priority}`}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-[#172B4D] dark:text-[#DEE4EA]">
                    {getPriorityIcon(row.priority)}
                    <span>{row.priority}</span>
                  </span>
                  <span
                    data-testid={`summary-priority-count-${row.priority}`}
                    className="font-mono text-[11px] text-[#626F86] dark:text-[#9FADBC]"
                  >
                    <strong className="text-[#172B4D] dark:text-[#DEE4EA] font-semibold">
                      {row.count}
                    </strong>{' '}
                    ({row.pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#F1F2F4] dark:bg-[#2C333A] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${getPriorityBarClass(
                      row.priority
                    )}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3B. Types of Work Card */}
        <section
          data-testid="summary-types-card"
          className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[8px] p-5 space-y-4"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                Types of work
              </h3>
              <p className="text-xs text-[#626F86] dark:text-[#9FADBC] mt-0.5">
                Live breakdown of work items by type across {activeProject.key}.
              </p>
            </div>
            <button
              type="button"
              data-testid="summary-create-btn"
              onClick={() => openCreateIssueModal()}
              className="px-2.5 py-1 text-xs font-semibold rounded-[4px] bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] flex items-center gap-1 shrink-0 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create</span>
            </button>
          </div>

          <div className="space-y-3">
            {workTypeRows.map((row) => (
              <div
                key={row.type}
                data-testid={`summary-type-row-${row.type}`}
                className="space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-2 font-medium text-[#172B4D] dark:text-[#DEE4EA]">
                    {getWorkTypeIcon(row.type)}
                    <span>{row.type}</span>
                  </span>
                  <span
                    data-testid={`summary-type-count-${row.type}`}
                    className="font-mono text-[11px] text-[#626F86] dark:text-[#9FADBC]"
                  >
                    <strong className="text-[#172B4D] dark:text-[#DEE4EA] font-semibold">
                      {row.count}
                    </strong>{' '}
                    ({row.pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#F1F2F4] dark:bg-[#2C333A] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${getWorkTypeBarClass(
                      row.type
                    )}`}
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 4. Team Workload Card */}
      <section
        data-testid="summary-workload-card"
        className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[8px] p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
              Team workload
            </h3>
            <p className="text-xs text-[#626F86] dark:text-[#9FADBC] mt-0.5">
              Monitor assignee capacity and work distribution across {activeProject.key}.
            </p>
          </div>
          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]">
            {kpis.total} total {kpis.total === 1 ? 'item' : 'items'}
          </span>
        </div>

        {teamWorkloadRows.length === 0 ? (
          <p className="text-xs text-[#626F86] dark:text-[#9FADBC] py-4 text-center">
            No work items assigned yet. Create or assign work items to see team workload distribution.
          </p>
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-12 text-[11px] font-semibold uppercase tracking-wider text-[#626F86] dark:text-[#8C9BAB] pb-1 border-b border-[#DFE1E6]/70 dark:border-slate-700">
              <div className="col-span-5 sm:col-span-4">Assignee</div>
              <div className="col-span-7 sm:col-span-8">Work distribution</div>
            </div>

            {teamWorkloadRows.map((member) => (
              <div
                key={member.id}
                data-testid={`summary-workload-row-${member.id}`}
                className="grid grid-cols-12 items-center gap-3"
              >
                <div className="col-span-5 sm:col-span-4 flex items-center gap-2.5 min-w-0">
                  {member.avatarInitials ? (
                    <span
                      className={`w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${getAvatarToneForUserId(
                        member.assigneeId
                      )}`}
                    >
                      {member.avatarInitials}
                    </span>
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-[#DFE1E6] dark:bg-[#38414A] text-[#44546F] dark:text-[#9FADBC] flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#172B4D] dark:text-[#DEE4EA] truncate">
                      {member.name}
                    </div>
                    {member.role && (
                      <div className="text-[10px] text-[#626F86] dark:text-[#8C9BAB] truncate">
                        {member.role}
                      </div>
                    )}
                  </div>
                </div>

                <div className="col-span-7 sm:col-span-8 flex items-center gap-3">
                  <div className="flex-1 h-5 rounded-[4px] bg-[#F1F2F4] dark:bg-[#2C333A] overflow-hidden relative">
                    <div
                      className={`h-full rounded-[4px] transition-all duration-300 flex items-center px-2 ${
                        member.assigneeId
                          ? 'bg-[#0C66E4] dark:bg-[#579DFF]'
                          : 'bg-[#8590A2] dark:bg-[#738496]'
                      }`}
                      style={{ width: `${Math.max(member.pct, member.count > 0 ? 8 : 0)}%` }}
                    >
                      {member.pct >= 18 && (
                        <span className="text-[10px] font-mono font-bold text-white dark:text-[#1D2125]">
                          {member.pct}%
                        </span>
                      )}
                    </div>
                  </div>
                  <span
                    data-testid={`summary-workload-count-${member.id}`}
                    className="w-24 text-right font-mono text-[11px] text-[#626F86] dark:text-[#9FADBC] shrink-0"
                  >
                    <strong className="text-[#172B4D] dark:text-[#DEE4EA] font-semibold">
                      {member.count}
                    </strong>{' '}
                    ({member.pct}%)
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
