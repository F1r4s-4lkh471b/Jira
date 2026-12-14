import React, { useMemo, useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import { IssuePriority, IssueType, JiraDashboardGadget } from '../../types/jira';
import { JiraProjectHeader } from './JiraProjectHeader';
import { computeSprintVelocity } from '../../utils/workItemHelpers';
import {
  computeCompletedVsRemainingByPriority,
  computeCompletedVsRemainingByType,
  computeSprintBurndownSummary,
} from '../../utils/reportsHelpers';
import {
  BarChart3,
  Bookmark,
  Bug,
  CheckCircle2,
  CheckSquare,
  CornerDownRight,
  Flag,
  History,
  Layers,
  LayoutDashboard,
  PieChart,
  Plus,
  TrendingDown,
  X,
  Zap,
} from 'lucide-react';

type GadgetType = JiraDashboardGadget['type'];

const renderWorkTypeIcon = (type: IssueType) => {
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

const getPriorityColorClass = (priority: IssuePriority): string => {
  switch (priority) {
    case 'Highest':
      return 'text-[#C9372C] dark:text-[#F87168]';
    case 'High':
      return 'text-[#E5493A] dark:text-[#FF7452]';
    case 'Medium':
      return 'text-[#E2B203] dark:text-[#F5CD47]';
    case 'Low':
      return 'text-[#0C66E4] dark:text-[#579DFF]';
    case 'Lowest':
      return 'text-[#626F86] dark:text-[#9FADBC]';
  }
};

export const ReportsDashboardsView: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    projectSprints,
    openWorkItem,
    createDashboard,
    addDashboardGadget,
    removeDashboardGadget,
    showToast,
  } = useJiraState();

  const [dashboardNameInput, setDashboardNameInput] = useState(
    'Store Project Summary'
  );
  const [selectedDashboardId, setSelectedDashboardId] = useState<string>('');
  const [gadgetTypeInput, setGadgetTypeInput] =
    useState<GadgetType>('Pie Chart');
  const [gadgetTitleInput, setGadgetTitleInput] = useState(
    'Issue Distribution by Status'
  );

  const issuesToAnalyze = activeProject ? projectIssues : state.issues;

  const todoCount = issuesToAnalyze.filter((i) => i.status === 'To Do').length;
  const inProgressCount = issuesToAnalyze.filter(
    (i) => i.status === 'In Progress' || i.status === 'In Review'
  ).length;
  const doneCount = issuesToAnalyze.filter((i) => i.status === 'Done').length;
  const totalIssuesDenominator = issuesToAnalyze.length || 1;

  const burndownSummary = useMemo(
    () =>
      computeSprintBurndownSummary(
        projectSprints,
        issuesToAnalyze,
        activeProject?.name
      ),
    [projectSprints, issuesToAnalyze, activeProject?.name]
  );

  const velocitySeries = useMemo(
    () => computeSprintVelocity(projectSprints, issuesToAnalyze),
    [projectSprints, issuesToAnalyze]
  );

  const typeBreakdown = useMemo(
    () => computeCompletedVsRemainingByType(issuesToAnalyze),
    [issuesToAnalyze]
  );

  const priorityBreakdown = useMemo(
    () => computeCompletedVsRemainingByPriority(issuesToAnalyze),
    [issuesToAnalyze]
  );

  const totalProjectPoints = issuesToAnalyze.reduce(
    (sum, i) => sum + (i.storyPoints || 0),
    0
  );
  const completedProjectPoints = issuesToAnalyze
    .filter((i) => i.status === 'Done')
    .reduce((sum, i) => sum + (i.storyPoints || 0), 0);

  const activeDashboard =
    state.dashboards.find((d) => d.id === selectedDashboardId) ||
    state.dashboards[0] ||
    null;

  const handleCreateDashboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dashboardNameInput.trim()) return;
    const created = createDashboard(dashboardNameInput.trim());
    setSelectedDashboardId(created.id);
    setDashboardNameInput('');
    showToast({
      message: `Dashboard "${created.name}" created`,
      tone: 'success',
    });
  };

  const handleAddGadget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDashboard) return;
    addDashboardGadget(activeDashboard.id, {
      type: gadgetTypeInput,
      title: gadgetTitleInput.trim() || gadgetTypeInput,
      config: { statType: 'status' },
    });
    showToast({
      message: `Added ${gadgetTypeInput} gadget to ${activeDashboard.name}`,
      tone: 'success',
    });
  };

  const handleQuickAddPieChartGadget = () => {
    if (!activeDashboard) return;
    addDashboardGadget(activeDashboard.id, {
      type: 'Pie Chart',
      title: 'Issue Distribution by Status',
      config: { statType: 'status' },
    });
    showToast({
      message: `Added Pie Chart gadget to ${activeDashboard.name}`,
      tone: 'success',
    });
  };

  const handleQuickAddFilterResultsGadget = () => {
    if (!activeDashboard) return;
    addDashboardGadget(activeDashboard.id, {
      type: 'Filter Results',
      title: 'Filter Results',
      config: {},
    });
    showToast({
      message: `Added Filter Results gadget to ${activeDashboard.name}`,
      tone: 'success',
    });
  };

  const velocityBars =
    velocitySeries.length > 0
      ? velocitySeries.slice(-4)
      : [
          {
            sprintId: 'current-workspace',
            sprintName: activeProject ? `${activeProject.key} Board` : 'Current',
            status: 'active' as const,
            committedPoints: totalProjectPoints,
            completedPoints: completedProjectPoints,
            issueCount: issuesToAnalyze.length,
          },
        ];

  const maxVelocityPoints = Math.max(
    1,
    ...velocityBars.map((b) => Math.max(b.committedPoints, b.completedPoints))
  );

  const burndownPolyline = burndownSummary.burndownPoints
    .map((pt) => `${pt.x},${pt.y}`)
    .join(' ');

  return (
    <div className="space-y-6" data-testid="jira-reports-view">
      {/* Shared Official Jira Project Header & View Switcher Tabs */}
      <JiraProjectHeader
        titleOverride={activeProject ? `${activeProject.name} — Reports` : 'Reports'}
        activeTab="reports"
      />

      {/* SECTION 1: Live Sprint Progress / Burndown & Velocity Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Sprint Progress / Burndown Card */}
        <div
          data-testid="reports-sprint-burndown-card"
          className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[6px] p-4 space-y-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <TrendingDown className="w-4 h-4 text-[#C9372C] dark:text-[#F87168] shrink-0" />
              <div className="min-w-0">
                <h3 className="text-[13px] font-bold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                  Sprint Progress &amp; Burndown
                </h3>
                <p className="text-[11px] text-[#626F86] dark:text-[#9FADBC] truncate">
                  {burndownSummary.scopeLabel}
                  {burndownSummary.isActiveSprint ? ' · Active Sprint' : ''}
                </p>
              </div>
            </div>
            <span
              data-testid="reports-burndown-remaining-pill"
              className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] shrink-0"
            >
              Remaining: {burndownSummary.remainingPoints} / {burndownSummary.totalPoints} SP
            </span>
          </div>

          {/* Live Story Points & Work Items Progress Bars */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-2.5 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#44546F] dark:text-[#9FADBC]">
                  Story Points
                </span>
                <span
                  data-testid="reports-points-progress"
                  className="font-mono font-bold text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  {burndownSummary.completedPoints}/{burndownSummary.totalPoints} SP (
                  {burndownSummary.pointsCompletionPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#DFE1E6] dark:bg-[#2C333A] overflow-hidden">
                <div
                  className="h-full bg-[#1F845A] dark:bg-[#4BCE97] rounded-full transition-all duration-300"
                  style={{ width: `${burndownSummary.pointsCompletionPct}%` }}
                />
              </div>
            </div>

            <div className="p-2.5 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-[#44546F] dark:text-[#9FADBC]">
                  Work Items
                </span>
                <span
                  data-testid="reports-items-progress"
                  className="font-mono font-bold text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  {burndownSummary.completedItems}/{burndownSummary.totalItems} Done (
                  {burndownSummary.itemsCompletionPct}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#DFE1E6] dark:bg-[#2C333A] overflow-hidden">
                <div
                  className="h-full bg-[#0C66E4] dark:bg-[#579DFF] rounded-full transition-all duration-300"
                  style={{ width: `${burndownSummary.itemsCompletionPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Live SVG Burndown Chart */}
          <div className="p-3 bg-[#F7F8F9] dark:bg-[#161A1D] rounded-[4px] border border-[#DFE1E6] dark:border-slate-600">
            <svg viewBox="0 0 320 112" className="w-full h-28" role="img" aria-label="Sprint burndown chart">
              <line
                x1="30"
                y1="20"
                x2="300"
                y2="20"
                className="stroke-[#DFE1E6] dark:stroke-[#38414A]"
                strokeWidth="1"
              />
              <line
                x1="30"
                y1="57"
                x2="300"
                y2="57"
                className="stroke-[#DFE1E6] dark:stroke-[#38414A]"
                strokeWidth="1"
              />
              <line
                x1="30"
                y1="95"
                x2="300"
                y2="95"
                className="stroke-[#8590A2] dark:stroke-[#738496]"
                strokeWidth="1.5"
              />
              {/* Ideal Guideline */}
              <line
                x1="30"
                y1="20"
                x2="295"
                y2="95"
                className="stroke-[#8590A2] dark:stroke-[#9FADBC]"
                strokeDasharray="4 4"
                strokeWidth="1.5"
              />
              {/* Actual Remaining Line computed from live sprint state */}
              <polyline
                fill="none"
                className="stroke-[#C9372C] dark:stroke-[#F87168]"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={burndownPolyline}
              />
              {burndownSummary.burndownPoints.map((pt) => (
                <g key={pt.label}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="3.5"
                    className="fill-[#C9372C] dark:fill-[#F87168]"
                  />
                  <text
                    x={pt.x}
                    y="108"
                    textAnchor="middle"
                    className="fill-[#626F86] dark:fill-[#9FADBC] text-[8px] font-mono"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
            <div className="flex items-center justify-between text-[10px] text-[#626F86] dark:text-[#9FADBC] mt-1">
              <span>--- Ideal Burndown</span>
              <span className="text-[#C9372C] dark:text-[#F87168] font-bold">
                — Remaining ({burndownSummary.remainingPoints} SP · {burndownSummary.remainingItems} open)
              </span>
            </div>
          </div>

          {/* Completed Sprints History (if any) */}
          {burndownSummary.completedSprintsHistory.length > 0 && (
            <div
              data-testid="reports-completed-sprints-history"
              className="pt-1 space-y-1.5"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#44546F] dark:text-[#9FADBC]">
                <History className="w-3.5 h-3.5" />
                <span>Completed Sprints History ({burndownSummary.completedSprintsHistory.length})</span>
              </div>
              <div className="space-y-1">
                {burndownSummary.completedSprintsHistory.map((hist) => (
                  <div
                    key={hist.sprintId}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 text-[11px]"
                  >
                    <span className="font-semibold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                      {hist.sprintName}
                    </span>
                    <div className="flex items-center gap-2 shrink-0 font-mono text-[10px]">
                      <span className="text-[#1F845A] dark:text-[#4BCE97] font-bold">
                        {hist.completedPoints} SP
                      </span>
                      <span className="text-[#626F86] dark:text-[#9FADBC]">
                        ({hist.completedItems}/{hist.totalItems} items · {hist.completionPct}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Velocity Chart Card */}
        <div
          data-testid="reports-velocity-card"
          className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[6px] p-4 space-y-3.5 flex flex-col justify-between"
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-[#1F845A] dark:text-[#4BCE97]" />
                <div>
                  <h3 className="text-[13px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    Velocity Chart
                  </h3>
                  <p className="text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                    Committed vs. completed Story Points per sprint
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#DCFFF1] dark:bg-[#1C3329] text-[#1F845A] dark:text-[#4BCE97] font-bold">
                Total Done: {completedProjectPoints} SP
              </span>
            </div>

            <div className="p-3 bg-[#F7F8F9] dark:bg-[#161A1D] rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 space-y-3">
              <div className="flex items-end justify-around gap-4 h-32 pt-3 px-2">
                {velocityBars.map((bar) => {
                  const committedPct =
                    bar.committedPoints > 0
                      ? Math.max(14, Math.round((bar.committedPoints / maxVelocityPoints) * 100))
                      : 8;
                  const completedPct =
                    bar.completedPoints > 0
                      ? Math.max(14, Math.round((bar.completedPoints / maxVelocityPoints) * 100))
                      : 5;
                  return (
                    <div key={bar.sprintId} className="flex flex-col items-center gap-1.5">
                      <div className="flex items-end gap-1.5 h-20">
                        <div className="flex flex-col items-center gap-0.5 h-full justify-end">
                          <span className="text-[9px] font-mono text-[#626F86] dark:text-[#9FADBC]">
                            {bar.committedPoints}
                          </span>
                          <div
                            className="w-6 bg-[#B3BAC5] dark:bg-[#454F59] rounded-t transition-all"
                            style={{ height: `${committedPct}%` }}
                            title={`Committed: ${bar.committedPoints} SP`}
                          />
                        </div>
                        <div className="flex flex-col items-center gap-0.5 h-full justify-end">
                          <span className="text-[9px] font-mono font-bold text-[#1F845A] dark:text-[#4BCE97]">
                            {bar.completedPoints}
                          </span>
                          <div
                            className="w-6 bg-[#1F845A] dark:bg-[#4BCE97] rounded-t transition-all"
                            style={{ height: `${completedPct}%` }}
                            title={`Completed: ${bar.completedPoints} SP`}
                          />
                        </div>
                      </div>
                      <div className="text-center">
                        <div
                          className={`text-[10px] font-mono truncate max-w-[95px] ${
                            bar.status === 'active'
                              ? 'font-bold text-[#0C66E4] dark:text-[#579DFF]'
                              : 'text-[#44546F] dark:text-[#9FADBC]'
                          }`}
                        >
                          {bar.sprintName}
                        </div>
                        <div className="text-[9px] uppercase text-[#626F86] dark:text-[#8C9BAB]">
                          {bar.status}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[10px] text-[#626F86] dark:text-[#9FADBC] border-t border-[#DFE1E6] dark:border-slate-600 pt-2">
                <span>■ Gray: Committed SP</span>
                <span className="text-[#1F845A] dark:text-[#4BCE97] font-bold">
                  ■ Green: Completed SP
                </span>
              </div>
            </div>
          </div>

          {/* Live Project Throughput KPI Strip */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600">
              <div className="text-sm font-mono font-bold text-[#1F845A] dark:text-[#4BCE97]">
                {doneCount}
              </div>
              <div className="text-[10px] text-[#626F86] dark:text-[#9FADBC]">
                Done items
              </div>
            </div>
            <div className="p-2 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600">
              <div className="text-sm font-mono font-bold text-[#0C66E4] dark:text-[#579DFF]">
                {inProgressCount}
              </div>
              <div className="text-[10px] text-[#626F86] dark:text-[#9FADBC]">
                In Progress
              </div>
            </div>
            <div className="p-2 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600">
              <div className="text-sm font-mono font-bold text-[#44546F] dark:text-[#DEE4EA]">
                {todoCount}
              </div>
              <div className="text-[10px] text-[#626F86] dark:text-[#9FADBC]">
                To Do
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Completed vs. Remaining Work Summary (By Type & By Priority) */}
      <div
        data-testid="reports-completed-work-summary"
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        {/* By Work Type */}
        <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[6px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#0C66E4] dark:text-[#579DFF]" />
              <h3 className="text-[13px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                Completed vs. Remaining by Type
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#626F86] dark:text-[#9FADBC]">
              {doneCount}/{issuesToAnalyze.length} Done
            </span>
          </div>

          <div className="space-y-2.5">
            {typeBreakdown.map((row) => (
              <div key={row.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-[#172B4D] dark:text-[#DEE4EA]">
                    {renderWorkTypeIcon(row.key)}
                    <span>{row.key}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                    <span className="font-bold text-[#1F845A] dark:text-[#4BCE97]">
                      {row.completed} done
                    </span>{' '}
                    · {row.remaining} open
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#EBECF0] dark:bg-[#2C333A] overflow-hidden flex">
                  <div
                    className="h-full bg-[#1F845A] dark:bg-[#4BCE97] transition-all duration-300"
                    style={{ width: `${row.completionPct}%` }}
                  />
                  {row.remaining > 0 && (
                    <div
                      className="h-full bg-[#8590A2]/60 dark:bg-[#596773] transition-all duration-300"
                      style={{ width: `${100 - row.completionPct}%` }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Priority */}
        <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[6px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-[#E5493A] dark:text-[#FF7452]" />
              <h3 className="text-[13px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                Completed vs. Remaining by Priority
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#626F86] dark:text-[#9FADBC]">
              Live breakdown
            </span>
          </div>

          <div className="space-y-2.5">
            {priorityBreakdown.map((row) => (
              <div key={row.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-medium text-[#172B4D] dark:text-[#DEE4EA]">
                    <span className={`font-bold text-xs ${getPriorityColorClass(row.key)}`}>
                      ●
                    </span>
                    <span>{row.key}</span>
                  </span>
                  <span className="font-mono text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                    <span className="font-bold text-[#1F845A] dark:text-[#4BCE97]">
                      {row.completed} done
                    </span>{' '}
                    · {row.remaining} open
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#EBECF0] dark:bg-[#2C333A] overflow-hidden flex">
                  <div
                    className="h-full bg-[#1F845A] dark:bg-[#4BCE97] transition-all duration-300"
                    style={{ width: `${row.completionPct}%` }}
                  />
                  {row.remaining > 0 && (
                    <div
                      className="h-full bg-[#0C66E4]/45 dark:bg-[#579DFF]/45 transition-all duration-300"
                      style={{ width: `${100 - row.completionPct}%` }}
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 3: Interactive Dashboards & Gadgets Builder (Preserved for Module 8 ExerciseValidator) */}
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[6px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F7F8F9] dark:bg-[#161A1D] border-b border-[#DFE1E6] dark:border-slate-600 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-[#0C66E4] dark:text-[#579DFF]" />
            <div>
              <h3 className="text-sm font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                Dashboards &amp; Gadgets
              </h3>
              <p className="text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                Create a customized dashboard (e.g.,{' '}
                <span className="font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                  Store Project Summary
                </span>
                ) and add interactive reporting Gadgets.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-5">
          {/* Create Dashboard Form */}
          <form
            onSubmit={handleCreateDashboard}
            className="p-3.5 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 flex flex-wrap items-center gap-2.5"
          >
            <label className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]">
              New dashboard name:
            </label>
            <input
              type="text"
              value={dashboardNameInput}
              onChange={(e) => setDashboardNameInput(e.target.value)}
              placeholder="Store Project Summary or ملخص مشروع المتجر"
              className="flex-1 min-w-[220px] px-3 py-1.5 text-xs bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
            />
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create dashboard</span>
            </button>
          </form>

          {/* Existing Dashboards Tabs & Add Gadget Bar */}
          {state.dashboards.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#626F86] dark:text-[#9FADBC] border border-dashed border-[#DFE1E6] dark:border-slate-600 rounded-[4px]">
              No dashboards created yet. Click{' '}
              <span className="font-bold text-[#0C66E4] dark:text-[#579DFF]">
                Create dashboard
              </span>{' '}
              above to create your first dashboard.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dashboard Switcher Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE1E6] dark:border-slate-600 pb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {state.dashboards.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDashboardId(d.id)}
                      className={`px-3 py-1.5 rounded-[4px] text-xs font-bold transition-colors cursor-pointer ${
                        activeDashboard?.id === d.id
                          ? 'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125]'
                          : 'bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A]'
                      }`}
                    >
                      {d.name} ({d.gadgets.length} Gadgets)
                    </button>
                  ))}
                </div>

                {/* Quick 1-click Add Gadget buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleQuickAddPieChartGadget}
                    className="px-3 py-1.5 text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] bg-[#E9F2FF] dark:bg-[#1C2B41] hover:bg-[#CCE0FF] dark:hover:bg-[#2C3E5D] rounded-[4px] flex items-center gap-1 cursor-pointer"
                  >
                    <PieChart className="w-3.5 h-3.5" />
                    <span>+ Add Pie Chart Gadget (by Status)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickAddFilterResultsGadget}
                    className="px-3 py-1.5 text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA] bg-[#F1F2F4] dark:bg-[#2C333A] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] rounded-[4px] cursor-pointer"
                  >
                    + Add Filter Results Gadget
                  </button>
                </div>
              </div>

              {/* Custom Gadget Adder Form */}
              {activeDashboard && (
                <form
                  onSubmit={handleAddGadget}
                  className="p-3 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 flex flex-wrap items-center gap-2"
                >
                  <span className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    Add gadget to &quot;{activeDashboard.name}&quot;:
                  </span>
                  <select
                    aria-label="Select Gadget Type"
                    value={gadgetTypeInput}
                    onChange={(e) =>
                      setGadgetTypeInput(e.target.value as GadgetType)
                    }
                    className="px-2.5 py-1.5 text-xs bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] font-semibold"
                  >
                    <option value="Pie Chart">Pie Chart (by Status)</option>
                    <option value="Filter Results">Filter Results</option>
                    <option value="Sprint Burndown">Sprint Burndown</option>
                    <option value="Assigned to Me">Assigned to Me</option>
                  </select>
                  <input
                    type="text"
                    value={gadgetTitleInput}
                    onChange={(e) => setGadgetTitleInput(e.target.value)}
                    placeholder="Gadget title..."
                    className="flex-1 min-w-[180px] px-2.5 py-1.5 text-xs bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] cursor-pointer"
                  >
                    Add gadget
                  </button>
                </form>
              )}

              {/* Rendered Gadgets Grid */}
              {activeDashboard && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeDashboard.gadgets.length === 0 ? (
                    <div className="col-span-2 p-6 text-center text-xs text-[#626F86] dark:text-[#9FADBC] bg-[#F7F8F9] dark:bg-[#161A1D] rounded-[4px] border border-dashed border-[#DFE1E6] dark:border-slate-600">
                      This dashboard has no gadgets yet. Click{' '}
                      <span className="font-bold text-[#0C66E4] dark:text-[#579DFF]">
                        + Add Pie Chart Gadget (by Status)
                      </span>{' '}
                      to populate it.
                    </div>
                  ) : (
                    activeDashboard.gadgets.map((g) => (
                      <div
                        key={g.id}
                        className="p-4 rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 bg-white dark:bg-[#161A1D] shadow-2xs space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-[#DFE1E6] dark:border-slate-600 pb-2">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1F845A] dark:text-[#4BCE97] shrink-0" />
                            <span className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                              {g.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]">
                              {g.type}
                            </span>
                            <button
                              type="button"
                              aria-label={`Remove gadget ${g.title}`}
                              title="Remove gadget"
                              onClick={() => removeDashboardGadget(activeDashboard.id, g.id)}
                              className="w-5 h-5 rounded hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] text-[#626F86] dark:text-[#9FADBC] flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        {g.type === 'Pie Chart' ? (
                          <div className="space-y-2.5 text-xs">
                            <div className="h-4 w-full rounded-full overflow-hidden flex bg-[#DFE1E6] dark:bg-[#2C333A]">
                              <div
                                className="bg-[#8590A2] dark:bg-[#738496]"
                                style={{
                                  width: `${Math.round(
                                    (todoCount / totalIssuesDenominator) * 100
                                  )}%`,
                                }}
                                title={`To Do: ${todoCount}`}
                              />
                              <div
                                className="bg-[#0C66E4] dark:bg-[#579DFF]"
                                style={{
                                  width: `${Math.round(
                                    (inProgressCount / totalIssuesDenominator) * 100
                                  )}%`,
                                }}
                                title={`In Progress: ${inProgressCount}`}
                              />
                              <div
                                className="bg-[#1F845A] dark:bg-[#4BCE97]"
                                style={{
                                  width: `${Math.round(
                                    (doneCount / totalIssuesDenominator) * 100
                                  )}%`,
                                }}
                                title={`Done: ${doneCount}`}
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="p-2 rounded bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600">
                                <div className="font-mono font-bold text-sm text-[#44546F] dark:text-[#DEE4EA]">
                                  {todoCount}
                                </div>
                                <div className="text-[10px] text-[#626F86] dark:text-[#9FADBC]">
                                  To Do
                                </div>
                              </div>
                              <div className="p-2 rounded bg-[#E9F2FF] dark:bg-[#1C2B41] border border-[#0C66E4]/20 dark:border-[#579DFF]/30">
                                <div className="font-mono font-bold text-sm text-[#0C66E4] dark:text-[#579DFF]">
                                  {inProgressCount}
                                </div>
                                <div className="text-[10px] text-[#0C66E4] dark:text-[#579DFF]">
                                  In Progress
                                </div>
                              </div>
                              <div className="p-2 rounded bg-[#DCFFF1] dark:bg-[#1C3329] border border-[#1F845A]/20 dark:border-[#4BCE97]/30">
                                <div className="font-mono font-bold text-sm text-[#1F845A] dark:text-[#4BCE97]">
                                  {doneCount}
                                </div>
                                <div className="text-[10px] text-[#1F845A] dark:text-[#4BCE97]">
                                  Done
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1.5 text-xs">
                            {issuesToAnalyze.slice(0, 6).map((iss) => (
                              <button
                                key={iss.id}
                                type="button"
                                onClick={() => openWorkItem(iss.id)}
                                className="w-full text-left flex items-center justify-between p-1.5 rounded bg-[#F7F8F9] dark:bg-[#22272B] hover:bg-[#E9F2FF]/60 dark:hover:bg-[#282E33] border border-[#DFE1E6] dark:border-slate-600 transition-colors cursor-pointer"
                              >
                                <span className="font-mono font-bold text-[#0C66E4] dark:text-[#579DFF]">
                                  {iss.key}
                                </span>
                                <span className="truncate flex-1 mx-2 text-[#172B4D] dark:text-[#DEE4EA]">
                                  {iss.summary}
                                </span>
                                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 text-[#172B4D] dark:text-[#DEE4EA]">
                                  {iss.status}
                                </span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
