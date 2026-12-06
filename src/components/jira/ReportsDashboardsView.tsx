import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import { JiraDashboardGadget } from '../../types/jira';
import {
  BarChart3,
  PieChart,
  TrendingDown,
  LayoutDashboard,
  Plus,
  CheckCircle2,
  Globe,
  ListTodo,
  Kanban,
  Calendar,
  FileText,
  Tag,
} from 'lucide-react';

type GadgetType = JiraDashboardGadget['type'];

export const ReportsDashboardsView: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    createDashboard,
    addDashboardGadget,
    setActiveView,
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
  const totalIssues = issuesToAnalyze.length || 1;

  const totalPoints = issuesToAnalyze.reduce(
    (sum, i) => sum + (i.storyPoints || 0),
    0
  );
  const completedPoints = issuesToAnalyze
    .filter((i) => i.status === 'Done')
    .reduce((sum, i) => sum + (i.storyPoints || 0), 0);
  const remainingPoints = Math.max(0, totalPoints - completedPoints);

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
  };

  const handleAddGadget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDashboard) return;
    addDashboardGadget(activeDashboard.id, {
      type: gadgetTypeInput,
      title: gadgetTitleInput.trim() || gadgetTypeInput,
      config: { statType: 'status' },
    });
  };

  const handleQuickAddPieChartGadget = () => {
    if (!activeDashboard) return;
    addDashboardGadget(activeDashboard.id, {
      type: 'Pie Chart',
      title: 'Issue Distribution by Status',
      config: { statType: 'status' },
    });
  };

  const handleQuickAddFilterResultsGadget = () => {
    if (!activeDashboard) return;
    addDashboardGadget(activeDashboard.id, {
      type: 'Filter Results',
      title: 'Filter Results',
      config: {},
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Top View Tabs */}
      <div className="space-y-3 border-b border-[#DFE1E6] pb-0">
        <div>
          <div className="text-xs text-[#626F86]">
            Reports &amp; Dashboards
          </div>
          <h2 className="text-lg font-bold text-[#172B4D] mt-0.5">
            Project Summary, Agile Reports &amp; Dashboards
          </h2>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto text-xs font-medium text-[#44546F] -mb-px">
          <button
            type="button"
            onClick={() => setActiveView('dashboards')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-[#0C66E4] text-[#0C66E4] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Summary &amp; Reports</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('backlog')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>Backlog</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('board')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Board</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('timeline')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Timeline</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('jql')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Issues</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('timeline')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Releases</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: Agile Reports (Burndown Chart & Velocity Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Burndown Chart */}
        <div className="bg-white border border-[#DFE1E6] rounded-[4px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-[#C9372C]" />
              <h3 className="text-xs font-bold text-[#172B4D]">
                Burndown Chart
              </h3>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#F7F8F9] border border-[#DFE1E6] text-[#44546F]">
              Remaining: {remainingPoints} / {totalPoints} SP
            </span>
          </div>

          {/* SVG Burndown Visualization */}
          <div className="p-3 bg-[#F7F8F9] rounded-[4px] border border-[#DFE1E6]">
            <svg viewBox="0 0 320 110" className="w-full h-28">
              <line
                x1="30"
                y1="15"
                x2="300"
                y2="15"
                stroke="#DFE1E6"
                strokeWidth="1"
              />
              <line
                x1="30"
                y1="55"
                x2="300"
                y2="55"
                stroke="#DFE1E6"
                strokeWidth="1"
              />
              <line
                x1="30"
                y1="95"
                x2="300"
                y2="95"
                stroke="#8590A2"
                strokeWidth="1.5"
              />
              {/* Ideal Guideline (Gray Dashed) */}
              <line
                x1="30"
                y1="20"
                x2="295"
                y2="95"
                stroke="#8590A2"
                strokeDasharray="4 4"
                strokeWidth="1.5"
              />
              {/* Actual Remaining Work Line (Red) */}
              <polyline
                fill="none"
                stroke="#C9372C"
                strokeWidth="2.5"
                points={`30,20 100,35 170,50 240,${
                  totalPoints > 0
                    ? Math.round(95 - (remainingPoints / totalPoints) * 75)
                    : 50
                } 295,${
                  totalPoints > 0
                    ? Math.round(95 - (remainingPoints / totalPoints) * 75)
                    : 30
                }`}
              />
            </svg>
            <div className="flex items-center justify-between text-[10px] text-[#626F86] mt-1">
              <span>--- Ideal Burndown</span>
              <span className="text-[#C9372C] font-bold">
                — Actual Remaining Work ({remainingPoints} SP)
              </span>
            </div>
          </div>
        </div>

        {/* Velocity Chart */}
        <div className="bg-white border border-[#DFE1E6] rounded-[4px] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#1F845A]" />
              <h3 className="text-xs font-bold text-[#172B4D]">
                Velocity Chart
              </h3>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#DCFFF1] text-[#1F845A] font-bold">
              Completed: {completedPoints} SP
            </span>
          </div>

          <div className="p-3 bg-[#F7F8F9] rounded-[4px] border border-[#DFE1E6] space-y-2.5">
            <div className="grid grid-cols-3 gap-4 items-end h-24 pt-2 px-4">
              {/* Sprint 1 sample */}
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-end gap-1.5 h-16">
                  <div
                    className="w-5 bg-[#DFE1E6] rounded-t"
                    style={{ height: '85%' }}
                    title="Committed: 15 SP"
                  />
                  <div
                    className="w-5 bg-[#1F845A] rounded-t"
                    style={{ height: '80%' }}
                    title="Completed: 14 SP"
                  />
                </div>
                <span className="text-[10px] font-mono text-[#44546F]">
                  Sprint 1
                </span>
              </div>

              {/* Current Sprint */}
              <div className="flex flex-col items-center gap-1">
                <div className="flex items-end gap-1.5 h-16">
                  <div
                    className="w-5 bg-[#DFE1E6] rounded-t"
                    style={{ height: '100%' }}
                    title={`Committed: ${totalPoints} SP`}
                  />
                  <div
                    className="w-5 bg-[#1F845A] rounded-t"
                    style={{
                      height: `${
                        totalPoints > 0
                          ? Math.max(
                              15,
                              Math.round((completedPoints / totalPoints) * 100)
                            )
                          : 40
                      }%`,
                    }}
                    title={`Completed: ${completedPoints} SP`}
                  />
                </div>
                <span className="text-[10px] font-mono font-bold text-[#0C66E4]">
                  Current Sprint
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[10px] text-[#626F86]">
              <span>■ Gray: Committed Story Points</span>
              <span className="text-[#1F845A] font-bold">
                ■ Green: Completed Story Points
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Interactive Dashboards & Gadgets Builder */}
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F7F8F9] border-b border-[#DFE1E6] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-[#0C66E4]" />
            <div>
              <h3 className="text-sm font-bold text-[#172B4D]">
                Dashboards &amp; Gadgets
              </h3>
              <p className="text-[11px] text-[#626F86]">
                Create a customized dashboard (e.g.,{' '}
                <span className="font-bold text-[#172B4D]">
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
            className="p-3.5 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] flex flex-wrap items-center gap-2.5"
          >
            <label className="text-xs font-bold text-[#172B4D]">
              New dashboard name:
            </label>
            <input
              type="text"
              value={dashboardNameInput}
              onChange={(e) => setDashboardNameInput(e.target.value)}
              placeholder="Store Project Summary or ملخص مشروع المتجر"
              className="flex-1 min-w-[220px] px-3 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
            />
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create dashboard</span>
            </button>
          </form>

          {/* Existing Dashboards Tabs & Add Gadget Bar */}
          {state.dashboards.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#626F86] border border-dashed border-[#DFE1E6] rounded-[4px]">
              No dashboards created yet. Click{' '}
              <span className="font-bold text-[#0C66E4]">
                Create dashboard
              </span>{' '}
              above to create your first dashboard.
            </div>
          ) : (
            <div className="space-y-4">
              {/* Dashboard Switcher Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DFE1E6] pb-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {state.dashboards.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setSelectedDashboardId(d.id)}
                      className={`px-3 py-1.5 rounded-[4px] text-xs font-bold transition-colors cursor-pointer ${
                        activeDashboard?.id === d.id
                          ? 'bg-[#0C66E4] text-white'
                          : 'bg-[#F1F2F4] text-[#44546F] hover:bg-[#DFE1E6]'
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
                    className="px-3 py-1.5 text-xs font-semibold text-[#0C66E4] bg-[#E9F2FF] hover:bg-[#CCE0FF] rounded-[4px] flex items-center gap-1 cursor-pointer"
                  >
                    <PieChart className="w-3.5 h-3.5" />
                    <span>+ Add Pie Chart Gadget (by Status)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickAddFilterResultsGadget}
                    className="px-3 py-1.5 text-xs font-semibold text-[#172B4D] bg-[#F1F2F4] hover:bg-[#DFE1E6] rounded-[4px] cursor-pointer"
                  >
                    + Add Filter Results Gadget
                  </button>
                </div>
              </div>

              {/* Custom Gadget Adder Form */}
              {activeDashboard && (
                <form
                  onSubmit={handleAddGadget}
                  className="p-3 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] flex flex-wrap items-center gap-2"
                >
                  <span className="text-xs font-bold text-[#172B4D]">
                    Add gadget to &quot;{activeDashboard.name}&quot;:
                  </span>
                  <select
                    aria-label="Select Gadget Type"
                    value={gadgetTypeInput}
                    onChange={(e) =>
                      setGadgetTypeInput(e.target.value as GadgetType)
                    }
                    className="px-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] font-semibold"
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
                    className="flex-1 min-w-[180px] px-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] cursor-pointer"
                  >
                    Add gadget
                  </button>
                </form>
              )}

              {/* Rendered Gadgets Grid */}
              {activeDashboard && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeDashboard.gadgets.length === 0 ? (
                    <div className="col-span-2 p-6 text-center text-xs text-[#626F86] bg-[#F7F8F9] rounded-[4px] border border-dashed border-[#DFE1E6]">
                      This dashboard has no gadgets yet. Click{' '}
                      <span className="font-bold text-[#0C66E4]">
                        + Add Pie Chart Gadget (by Status)
                      </span>{' '}
                      to populate it.
                    </div>
                  ) : (
                    activeDashboard.gadgets.map((g) => (
                      <div
                        key={g.id}
                        className="p-4 rounded-[4px] border border-[#DFE1E6] bg-white shadow-2xs space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-[#DFE1E6] pb-2">
                          <div className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1F845A]" />
                            <span className="text-xs font-bold text-[#172B4D]">
                              {g.title}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-[#E9F2FF] text-[#0C66E4]">
                            {g.type}
                          </span>
                        </div>

                        {g.type === 'Pie Chart' ? (
                          <div className="space-y-2.5 text-xs">
                            {/* Visual Horizontal Stacked Bar + Legend */}
                            <div className="h-4 w-full rounded-full overflow-hidden flex bg-[#DFE1E6]">
                              <div
                                className="bg-[#8590A2]"
                                style={{
                                  width: `${Math.round(
                                    (todoCount / totalIssues) * 100
                                  )}%`,
                                }}
                                title={`To Do: ${todoCount}`}
                              />
                              <div
                                className="bg-[#0C66E4]"
                                style={{
                                  width: `${Math.round(
                                    (inProgressCount / totalIssues) * 100
                                  )}%`,
                                }}
                                title={`In Progress: ${inProgressCount}`}
                              />
                              <div
                                className="bg-[#1F845A]"
                                style={{
                                  width: `${Math.round(
                                    (doneCount / totalIssues) * 100
                                  )}%`,
                                }}
                                title={`Done: ${doneCount}`}
                              />
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-center">
                              <div className="p-2 rounded bg-[#F7F8F9] border border-[#DFE1E6]">
                                <div className="font-mono font-bold text-sm text-[#44546F]">
                                  {todoCount}
                                </div>
                                <div className="text-[10px] text-[#626F86]">
                                  To Do
                                </div>
                              </div>
                              <div className="p-2 rounded bg-[#E9F2FF] border border-[#0C66E4]/20">
                                <div className="font-mono font-bold text-sm text-[#0C66E4]">
                                  {inProgressCount}
                                </div>
                                <div className="text-[10px] text-[#0C66E4]">
                                  In Progress
                                </div>
                              </div>
                              <div className="p-2 rounded bg-[#DCFFF1] border border-[#1F845A]/20">
                                <div className="font-mono font-bold text-sm text-[#1F845A]">
                                  {doneCount}
                                </div>
                                <div className="text-[10px] text-[#1F845A]">
                                  Done
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-1.5 text-xs">
                            {issuesToAnalyze.slice(0, 4).map((iss) => (
                              <div
                                key={iss.id}
                                className="flex items-center justify-between p-1.5 rounded bg-[#F7F8F9] border border-[#DFE1E6]"
                              >
                                <span className="font-mono font-bold text-[#0C66E4]">
                                  {iss.key}
                                </span>
                                <span className="truncate flex-1 mx-2 text-[#172B4D]">
                                  {iss.summary}
                                </span>
                                <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white border border-[#DFE1E6]">
                                  {iss.status}
                                </span>
                              </div>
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
