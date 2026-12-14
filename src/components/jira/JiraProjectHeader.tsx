import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  MoreHorizontal,
  Zap,
  Users,
  Share2,
  MessageSquare,
  Maximize2,
  Globe,
  Columns3,
  ListTodo,
  GanttChart,
  Search,
  BarChart3,
  Plus,
  Star,
  Download,
  GitBranch,
  Tag,
  Check,
  X,
} from 'lucide-react';
import { buildProjectIssuesCsv } from '../../utils/reportsHelpers';
import {
  OptionalProjectTabId,
  resolveFallbackTabAfterRemove,
} from '../../utils/simulatorSettingsHelpers';

export type HorizontalProjectTabId =
  | 'summary'
  | 'board'
  | 'backlog'
  | 'timeline'
  | 'issues'
  | 'reports'
  | 'development'
  | 'releases';

interface JiraShellNavContextValue {
  activeHorizontalTab: HorizontalProjectTabId | null;
  onSelectHorizontalTab: (tab: HorizontalProjectTabId) => void;
}

export const JiraShellNavContext = createContext<JiraShellNavContextValue | null>(null);

/**
 * Official Jira Cloud Blue-Sky Cloud Project Avatar SVG.
 */
export const JiraCloudProjectIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
  <span
    className={`inline-flex items-center justify-center rounded-[5px] bg-[#0C66E4] text-white shrink-0 shadow-2xs relative overflow-hidden ${className}`}
  >
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none">
      <path
        d="M17.5 17H7a4 4 0 0 1-.4-7.98A5.5 5.5 0 0 1 17.3 8.1a3.5 3.5 0 0 1 .2 8.9Z"
        fill="#FFFFFF"
      />
      <circle cx="9.5" cy="13.5" r="1.3" fill="#FF991F" />
      <circle cx="14" cy="13.5" r="1.3" fill="#36B37E" />
    </svg>
  </span>
);

interface JiraProjectHeaderProps {
  titleOverride?: string;
  activeTab?:
    | 'summary'
    | 'backlog'
    | 'board'
    | 'timeline'
    | 'issues'
    | 'reports'
    | 'development'
    | 'releases'
    | 'none';
  rightActions?: React.ReactNode;
}

const BASE_HORIZONTAL_TABS: Array<{
  id: HorizontalProjectTabId;
  label: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'summary', label: 'Summary', icon: Globe },
  { id: 'board', label: 'Board', icon: Columns3 },
  { id: 'backlog', label: 'Backlog', icon: ListTodo },
  { id: 'timeline', label: 'Timeline', icon: GanttChart },
  { id: 'issues', label: 'Issues', icon: Search },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
];

const OPTIONAL_PROJECT_VIEWS: Array<{
  id: OptionalProjectTabId;
  label: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'development',
    label: 'Development',
    description: 'Track Git branches, commits, PRs & Smart Commits',
    icon: GitBranch,
  },
  {
    id: 'releases',
    label: 'Releases',
    description: 'Create versions like v1.0 & manage Fix Versions',
    icon: Tag,
  },
];

export const JiraProjectHeader: React.FC<JiraProjectHeaderProps> = ({
  titleOverride,
  activeTab,
  rightActions,
}) => {
  const {
    state,
    activeProject,
    projectIssues,
    projectSprints,
    starredProjectIds,
    enabledOptionalTabs,
    toggleOptionalProjectTab,
    simulatorSettings,
    toggleStarProject,
    setActiveView,
    setProjectModalOpen,
    showToast,
  } = useJiraState();
  const shellNav = useContext(JiraShellNavContext);

  const [isAddViewOpen, setIsAddViewOpen] = useState(false);
  const addViewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAddViewOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (addViewRef.current && !addViewRef.current.contains(e.target as Node)) {
        setIsAddViewOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsAddViewOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAddViewOpen]);

  if (!activeProject) return null;

  const isStarred = starredProjectIds.includes(activeProject.id);

  const handleExportCsv = () => {
    const csvContent = buildProjectIssuesCsv(
      activeProject,
      projectIssues,
      state.users,
      projectSprints
    );
    try {
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${activeProject.key.toLowerCase()}-work-items.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback gracefully if download API is restricted
    }
    showToast({
      message: `Exported ${projectIssues.length} work item${
        projectIssues.length === 1 ? '' : 's'
      } to ${activeProject.key.toLowerCase()}-work-items.csv`,
      tone: 'success',
    });
  };

  const displayTitle = titleOverride || activeProject.name;

  // Resolve currently active horizontal tab
  const resolvedActiveTab: HorizontalProjectTabId | null = (() => {
    if (shellNav) return shellNav.activeHorizontalTab;
    if (activeTab === 'none') return null;
    if (
      activeTab === 'summary' ||
      activeTab === 'board' ||
      activeTab === 'backlog' ||
      activeTab === 'timeline' ||
      activeTab === 'issues' ||
      activeTab === 'reports' ||
      activeTab === 'development' ||
      activeTab === 'releases'
    ) {
      return activeTab;
    }
    if (state.activeView === 'board') return 'board';
    if (state.activeView === 'backlog') return 'backlog';
    if (state.activeView === 'timeline') return 'timeline';
    if (state.activeView === 'jql') return 'issues';
    if (state.activeView === 'dashboards') return 'reports';
    return null;
  })();

  const handleSelectTab = (tabId: HorizontalProjectTabId) => {
    if (shellNav) {
      shellNav.onSelectHorizontalTab(tabId);
      return;
    }
    if (tabId === 'board') setActiveView('board');
    else if (tabId === 'backlog') setActiveView('backlog');
    else if (tabId === 'timeline' || tabId === 'releases') setActiveView('timeline');
    else if (tabId === 'issues') setActiveView('jql');
    else if (tabId === 'reports') setActiveView('dashboards');
    else if (tabId === 'development') setActiveView('settings');
  };

  const handleToggleOptionalView = (tabId: OptionalProjectTabId) => {
    const viewMeta = OPTIONAL_PROJECT_VIEWS.find((v) => v.id === tabId);
    const label = viewMeta?.label || tabId;
    const { added } = toggleOptionalProjectTab(tabId);

    if (added) {
      handleSelectTab(tabId);
      setIsAddViewOpen(false);
      showToast({
        message: `${label} added to project`,
        tone: 'success',
      });
    } else {
      const fallback = resolveFallbackTabAfterRemove(
        resolvedActiveTab,
        tabId,
        simulatorSettings.defaultLandingTab
      );
      if (fallback) {
        handleSelectTab(fallback);
      }
      showToast({
        message: `${label} removed from project`,
        tone: 'info',
      });
    }
  };

  // Combine base tabs with enabled optional views (preserving selection order)
  const visibleTabs = [
    ...BASE_HORIZONTAL_TABS,
    ...enabledOptionalTabs
      .map((optId) => OPTIONAL_PROJECT_VIEWS.find((v) => v.id === optId))
      .filter((v): v is (typeof OPTIONAL_PROJECT_VIEWS)[number] => Boolean(v))
      .map((v) => ({ id: v.id as HorizontalProjectTabId, label: v.label, icon: v.icon })),
  ];

  return (
    <div className="select-none">
      {/* Row 1: Breadcrumb (`Spaces /`) */}
      <div className="flex items-center gap-1.5 text-[12px] text-[#626F86] dark:text-[#9FADBC] mb-1.5">
        <button
          type="button"
          onClick={() => setProjectModalOpen(true)}
          className="hover:underline cursor-pointer"
        >
          Spaces
        </button>
        <span>/</span>
      </div>

      {/* Row 2: Project Icon + Title + Team/Settings Buttons on Left, Action Buttons on Right */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <JiraCloudProjectIcon className="w-6 h-6" />
          <h2 className="text-[20px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] tracking-tight leading-tight">
            {displayTitle}
          </h2>
          <button
            type="button"
            data-testid="project-header-star-btn"
            aria-label={isStarred ? `Unstar project ${activeProject.name}` : `Star project ${activeProject.name}`}
            aria-pressed={isStarred}
            title={isStarred ? 'Remove from Starred' : 'Add to Starred'}
            onClick={() => {
              toggleStarProject(activeProject.id);
              showToast({
                message: isStarred
                  ? `Removed ${activeProject.name} from Starred`
                  : `Starred ${activeProject.name}`,
                tone: 'info',
              });
            }}
            className={`w-7 h-7 rounded-[4px] border flex items-center justify-center transition-colors cursor-pointer ${
              isStarred
                ? 'border-[#F5CD47]/70 dark:border-[#E2B203]/50 bg-[#FFF7D6] dark:bg-[#332E1B] text-[#CF9F02] dark:text-[#F5CD47]'
                : 'border-[#DFE1E6] dark:border-slate-600 text-[#626F86] dark:text-[#9FADBC] hover:text-[#CF9F02] dark:hover:text-[#F5CD47] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B]'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-current' : ''}`} />
          </button>
          <button
            type="button"
            title="Project team and permissions"
            aria-label="Project team and permissions"
            onClick={() => setActiveView('settings')}
            className="w-7 h-7 rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="More project settings"
            title="Project settings"
            onClick={() => setActiveView('settings')}
            className="w-7 h-7 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        {/* Right Interactive Utility & Custom Actions */}
        <div className="flex items-center gap-1.5">
          {rightActions}
          <button
            type="button"
            data-testid="project-header-export-csv-btn"
            title="Export work items as CSV"
            aria-label="Export work items as CSV"
            onClick={handleExportCsv}
            className="w-8 h-8 rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            data-testid="project-header-share-btn"
            title="Share project link"
            aria-label="Share project"
            onClick={() => {
              const simulatedUrl = `https://jira-lab.atlassian.net/jira/software/projects/${activeProject.key}/boards`;
              try {
                navigator.clipboard?.writeText(simulatedUrl);
              } catch {
                // Ignore clipboard restrictions
              }
              showToast({
                message: `Link copied — ${activeProject.key} project URL ready to share`,
                tone: 'info',
              });
            }}
            className="w-8 h-8 rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setActiveView('automation')}
            title="Automation rules"
            aria-label="Automation rules"
            className="w-8 h-8 rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Give feedback"
            aria-label="Give feedback"
            onClick={() =>
              showToast({
                message: `Project ${activeProject.key} workspace is live and synced`,
                tone: 'info',
              })
            }
            className="w-8 h-8 rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            title="Expand view"
            aria-label="Expand view"
            onClick={() => {
              if (document.fullscreenElement) {
                document.exitFullscreen?.().catch(() => {});
              } else {
                document.documentElement.requestFullscreen?.().catch(() => {
                  showToast({
                    message: 'Fullscreen is restricted in this embedded frame',
                    tone: 'info',
                  });
                });
              }
            }}
            className="w-8 h-8 rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] flex items-center justify-center transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Row 3: Full-Width Horizontal Project Navigation Tab Bar + Interactive "+" View Picker */}
      <div
        data-testid="jira-horizontal-project-tabs"
        className="flex items-center border-b border-[#DFE1E6] dark:border-slate-600 relative"
      >
        <div className="flex items-center gap-1 overflow-x-auto min-w-0">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = resolvedActiveTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`jira-horizontal-tab-${tab.id}`}
                onClick={() => handleSelectTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium transition-colors cursor-pointer shrink-0 ${
                  isActive
                    ? 'text-[#0C66E4] dark:text-[#579DFF]'
                    : 'text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4]/60 dark:hover:bg-[#22272B]/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
                {isActive && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#0C66E4] dark:bg-[#579DFF] rounded-t-full" />
                )}
              </button>
            );
          })}
        </div>

        {/* Interactive "+" Add Views Popover Trigger (kept outside overflow-x-auto so popover never clips) */}
        <div ref={addViewRef} className="relative ml-1 shrink-0">
          <button
            type="button"
            data-testid="jira-add-view-btn"
            aria-expanded={isAddViewOpen}
            aria-haspopup="menu"
            aria-label="Add views to project"
            title="Add views to project"
            onClick={() => setIsAddViewOpen((prev) => !prev)}
            className={`w-7 h-7 rounded-[4px] flex items-center justify-center transition-colors cursor-pointer ${
              isAddViewOpen
                ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                : 'text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B]'
            }`}
          >
            <Plus className="w-4 h-4" />
          </button>

          {isAddViewOpen && (
            <div
              dir="ltr"
              role="menu"
              data-testid="jira-add-view-popover"
              aria-label="Add views to project"
              className="absolute left-0 sm:left-auto sm:right-0 lg:left-0 mt-1.5 w-[310px] rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 shadow-xl z-50 overflow-hidden"
            >
              <div className="px-3.5 py-2.5 bg-[#F7F8F9] dark:bg-[#161A1D] border-b border-[#DFE1E6] dark:border-slate-700 flex items-center justify-between">
                <div>
                  <div className="text-[12.5px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    Add views to project
                  </div>
                  <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
                    Toggle optional views on your project bar
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddViewOpen(false)}
                  aria-label="Close add views menu"
                  className="w-6 h-6 rounded-[4px] flex items-center justify-center text-[#626F86] dark:text-[#8C9BAB] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-2 space-y-1">
                {OPTIONAL_PROJECT_VIEWS.map((view) => {
                  const Icon = view.icon;
                  const isAdded = enabledOptionalTabs.includes(view.id);
                  return (
                    <button
                      key={view.id}
                      type="button"
                      role="menuitemcheckbox"
                      aria-checked={isAdded}
                      data-testid={`jira-add-view-option-${view.id}`}
                      onClick={() => handleToggleOptionalView(view.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-[6px] text-left border transition-colors cursor-pointer ${
                        isAdded
                          ? 'bg-[#E9F2FF]/65 dark:bg-[#1C2B41]/70 border-[#0C66E4]/25 dark:border-[#579DFF]/35 hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41]'
                          : 'bg-transparent border-transparent hover:bg-[#F4F5F7] dark:hover:bg-[#282E33]'
                      }`}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-[6px] flex items-center justify-center shrink-0 mt-0.5 ${
                            isAdded
                              ? 'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#0B0F19]'
                              : 'bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] leading-tight">
                            {view.label}
                          </div>
                          <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] leading-snug mt-0.5">
                            {view.description}
                          </div>
                        </div>
                      </div>

                      <span
                        data-testid={`jira-add-view-badge-${view.id}`}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[4px] text-[11px] font-semibold shrink-0 border ${
                          isAdded
                            ? 'bg-[#DCFFF1] dark:bg-[#1C3329] text-[#1F845A] dark:text-[#4BCE97] border-[#1F845A]/20 dark:border-[#4BCE97]/30'
                            : 'bg-white dark:bg-[#1D2125] text-[#0C66E4] dark:text-[#579DFF] border-[#DFE1E6] dark:border-slate-600'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            <span>Add</span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
