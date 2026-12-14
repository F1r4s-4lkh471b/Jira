import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Bug,
  Check,
  CheckSquare,
  ChevronDown,
  CornerDownRight,
  FolderPlus,
  Search,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { IssueType } from '../../types/jira';
import {
  resolveOrderedProjects,
  resolveRecentWorkItems,
  resolveStarredProjects,
} from '../../utils/globalNavHelpers';
import { formatRelativeTime } from '../../utils/workItemHelpers';
import { JiraCloudProjectIcon } from './JiraProjectHeader';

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

const getStatusBadgeClasses = (status: string): string => {
  if (status === 'Done') {
    return 'bg-[#DCFFF1] dark:bg-[#1C3329] text-[#216E4E] dark:text-[#4BCE97]';
  }
  if (status === 'In Progress' || status === 'In Review') {
    return 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0055CC] dark:text-[#579DFF]';
  }
  return 'bg-[#DFE1E6] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF]';
};

interface TopBarProjectsDropdownProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const TopBarProjectsDropdown: React.FC<TopBarProjectsDropdownProps> = ({
  isOpen,
  onToggle,
  onClose,
}) => {
  const {
    state,
    activeProject,
    recentProjectIds,
    starredProjectIds,
    selectProject,
    toggleStarProject,
    setProjectModalOpen,
  } = useJiraState();

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen, onClose]);

  const starredProjects = useMemo(
    () => resolveStarredProjects(state.projects, starredProjectIds),
    [state.projects, starredProjectIds]
  );

  const orderedProjects = useMemo(
    () => resolveOrderedProjects(state.projects, recentProjectIds, activeProject?.id || null),
    [state.projects, recentProjectIds, activeProject?.id]
  );

  const renderProjectRow = (proj: (typeof state.projects)[number], testPrefix: string) => {
    const isActive = activeProject?.id === proj.id;
    const isStarred = starredProjectIds.includes(proj.id);

    return (
      <div
        key={`${testPrefix}-${proj.id}`}
        className={`flex items-center gap-1 px-1.5 py-0.5 rounded-[6px] transition-colors ${
          isActive
            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41]'
            : 'hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A]'
        }`}
      >
        <button
          type="button"
          data-testid={`${testPrefix}-${proj.key}`}
          onClick={() => {
            selectProject(proj.id);
            onClose();
          }}
          className="flex-1 min-w-0 flex items-center gap-2.5 px-1.5 py-1.5 text-left cursor-pointer"
        >
          <JiraCloudProjectIcon className="w-6 h-6" />
          <div className="min-w-0 flex-1">
            <div
              className={`text-[13px] truncate leading-tight ${
                isActive
                  ? 'font-semibold text-[#0C66E4] dark:text-[#579DFF]'
                  : 'font-medium text-[#172B4D] dark:text-[#DEE4EA]'
              }`}
            >
              {proj.name}
            </div>
            <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] truncate mt-0.5 flex items-center gap-1">
              <span className="font-mono font-semibold">{proj.key}</span>
              <span>·</span>
              <span>{proj.template === 'scrum' ? 'Scrum' : 'Kanban'}</span>
            </div>
          </div>
          {isActive && (
            <Check className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF] shrink-0" />
          )}
        </button>

        <button
          type="button"
          data-testid={`${testPrefix}-star-${proj.key}`}
          aria-label={isStarred ? `Unstar project ${proj.name}` : `Star project ${proj.name}`}
          aria-pressed={isStarred}
          title={isStarred ? 'Remove from Starred' : 'Add to Starred'}
          onClick={(e) => {
            e.stopPropagation();
            toggleStarProject(proj.id);
          }}
          className={`w-7 h-7 rounded-[4px] flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            isStarred
              ? 'text-[#E2B203] dark:text-[#F5CD47] hover:bg-[#DFE1E6]/60 dark:hover:bg-[#38414A]'
              : 'text-[#8590A2] dark:text-[#738496] hover:text-[#E2B203] dark:hover:text-[#F5CD47] hover:bg-[#DFE1E6]/60 dark:hover:bg-[#38414A]'
          }`}
        >
          <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-current' : ''}`} />
        </button>
      </div>
    );
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        data-testid="jira-topbar-projects-btn"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={`inline-flex items-center gap-1 h-8 px-2.5 rounded-[4px] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
          isOpen
            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
            : 'text-[#44546F] dark:text-[#B6C2CF] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA]'
        }`}
      >
        <span>Projects</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div
          data-testid="jira-topbar-projects-menu"
          role="dialog"
          aria-label="Projects switcher"
          className="absolute left-0 mt-1.5 w-[310px] max-w-[90vw] rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 shadow-2xl py-2 z-50 text-left"
        >
          <div className="max-h-[340px] overflow-y-auto px-2 space-y-2.5">
            {starredProjects.length > 0 && (
              <div className="space-y-0.5">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#9FADBC]">
                  Starred
                </div>
                {starredProjects.map((proj) => renderProjectRow(proj, 'topbar-starred-project'))}
              </div>
            )}

            <div className="space-y-0.5">
              <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#9FADBC]">
                Recent Projects ({orderedProjects.length})
              </div>
              {orderedProjects.map((proj) => renderProjectRow(proj, 'topbar-project-option'))}
            </div>
          </div>

          <div className="border-t border-[#DFE1E6] dark:border-slate-600 mt-2 pt-1.5 px-2">
            <button
              type="button"
              data-testid="topbar-projects-create-btn"
              onClick={() => {
                onClose();
                setProjectModalOpen(true);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-[13px] font-medium text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-pointer text-left"
            >
              <FolderPlus className="w-4 h-4 shrink-0" />
              <span>Create project</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

interface RecentHistoryPopoverProps {
  isOpen: boolean;
  isSidebarOpen: boolean;
  popoverRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
  onViewAllIssues: () => void;
}

export const RecentHistoryPopover: React.FC<RecentHistoryPopoverProps> = ({
  isOpen,
  isSidebarOpen,
  popoverRef,
  onClose,
  onViewAllIssues,
}) => {
  const {
    state,
    activeProject,
    recentItemIds,
    recentProjectIds,
    starredProjectIds,
    selectProject,
    toggleStarProject,
    openWorkItem,
  } = useJiraState();

  const [recentSearchText, setRecentSearchText] = useState('');

  const recentWorkItems = useMemo(
    () => resolveRecentWorkItems(state.issues, recentItemIds, recentSearchText, 6),
    [state.issues, recentItemIds, recentSearchText]
  );

  const orderedRecentProjects = useMemo(
    () =>
      resolveOrderedProjects(
        state.projects,
        recentProjectIds,
        activeProject?.id || null,
        recentSearchText
      ),
    [state.projects, recentProjectIds, activeProject?.id, recentSearchText]
  );

  if (!isOpen) return null;

  const hasResults = recentWorkItems.length > 0 || orderedRecentProjects.length > 0;

  return (
    <div
      ref={popoverRef}
      data-testid="jira-recent-popover"
      role="dialog"
      aria-label="Recent items"
      className={`absolute top-[52px] ${
        isSidebarOpen ? 'left-[248px]' : 'left-3'
      } w-[364px] max-w-[92vw] rounded-[10px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 shadow-2xl p-4 z-50 space-y-3 select-none transition-colors duration-150`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-[15px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
          Recent
        </span>
        <button
          type="button"
          data-testid="jira-recent-popover-close-btn"
          onClick={onClose}
          aria-label="Close Recent popover"
          className="w-7 h-7 rounded-[4px] text-[#626F86] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#333C43] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#626F86] dark:text-[#8C9BAB] absolute left-3 top-2.5 pointer-events-none" />
        <input
          type="text"
          data-testid="jira-recent-search-input"
          value={recentSearchText}
          onChange={(e) => setRecentSearchText(e.target.value)}
          placeholder="Search recent items"
          aria-label="Search recent items"
          className="w-full h-9 pl-9 pr-3 text-[13px] rounded-[6px] bg-white dark:bg-[#1D2125] border border-[#8590A2] dark:border-[#738496] focus:border-[#0C66E4] dark:focus:border-[#85B8FF] focus:outline-none text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB]"
        />
      </div>

      {/* Recent Work Items + Projects */}
      <div className="space-y-1 max-h-[320px] overflow-y-auto">
        {!hasResults ? (
          <div className="py-6 text-center text-xs text-[#626F86] dark:text-[#9FADBC]">
            No matching recent items
          </div>
        ) : (
          <>
            {recentWorkItems.length > 0 && (
              <>
                <div className="text-[11px] font-semibold text-[#626F86] dark:text-[#9FADBC] px-1 pt-0.5">
                  Recent work items
                </div>
                {recentWorkItems.map((iss) => (
                  <button
                    key={iss.id}
                    type="button"
                    data-testid={`recent-popover-item-${iss.key}`}
                    onClick={() => {
                      if (activeProject?.id !== iss.projectId) {
                        selectProject(iss.projectId);
                      }
                      openWorkItem(iss.id);
                      onClose();
                    }}
                    className="w-full flex items-center gap-2.5 px-2 py-2 rounded-[6px] hover:bg-[#F1F2F4] dark:hover:bg-[#333C43] transition-colors cursor-pointer text-left"
                  >
                    <span className="w-6 h-6 rounded-[4px] bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 flex items-center justify-center shrink-0">
                      {renderWorkTypeIcon(iss.type)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] truncate leading-tight">
                        {iss.summary}
                      </div>
                      <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] truncate mt-0.5 flex items-center gap-1.5">
                        <span className="font-mono font-semibold">{iss.key}</span>
                        <span>·</span>
                        <span>{formatRelativeTime(iss.updatedAt || iss.createdAt)}</span>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[3px] shrink-0 ${getStatusBadgeClasses(
                        iss.status
                      )}`}
                    >
                      {iss.status}
                    </span>
                  </button>
                ))}
              </>
            )}

            {orderedRecentProjects.length > 0 && (
              <>
                <div className="text-[11px] font-semibold text-[#626F86] dark:text-[#9FADBC] px-1 pt-2">
                  Recent projects
                </div>
                {orderedRecentProjects.map((proj) => {
                  const isStarred = starredProjectIds.includes(proj.id);
                  const isActive = activeProject?.id === proj.id;
                  return (
                    <div
                      key={proj.id}
                      className={`flex items-center gap-1 rounded-[6px] transition-colors ${
                        isActive
                          ? 'bg-[#E9F2FF] dark:bg-[#1C2B41]'
                          : 'hover:bg-[#F1F2F4] dark:hover:bg-[#333C43]'
                      }`}
                    >
                      <button
                        type="button"
                        data-testid={`recent-popover-project-${proj.key}`}
                        onClick={() => {
                          selectProject(proj.id);
                          onClose();
                        }}
                        className="flex-1 min-w-0 flex items-center gap-2.5 px-2 py-2 cursor-pointer text-left"
                      >
                        <JiraCloudProjectIcon className="w-6 h-6" />
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] truncate leading-tight">
                            {proj.name}
                          </div>
                          <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] truncate mt-0.5">
                            {proj.key} · {proj.template === 'scrum' ? 'Scrum' : 'Kanban'} project
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        data-testid={`recent-popover-star-${proj.key}`}
                        aria-label={isStarred ? `Unstar project ${proj.name}` : `Star project ${proj.name}`}
                        aria-pressed={isStarred}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStarProject(proj.id);
                        }}
                        className={`mr-1.5 w-7 h-7 rounded-[4px] flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                          isStarred
                            ? 'text-[#E2B203] dark:text-[#F5CD47] hover:bg-[#DFE1E6]/60 dark:hover:bg-[#38414A]'
                            : 'text-[#8590A2] dark:text-[#738496] hover:text-[#E2B203] dark:hover:text-[#F5CD47] hover:bg-[#DFE1E6]/60 dark:hover:bg-[#38414A]'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  );
                })}
              </>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-[#DFE1E6] dark:border-slate-600 pt-2">
        <button
          type="button"
          data-testid="jira-recent-view-all-btn"
          onClick={() => {
            onViewAllIssues();
            onClose();
          }}
          className="w-full flex items-center gap-2.5 px-2 py-1.5 rounded-[6px] text-[13px] font-medium text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#333C43] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] transition-colors cursor-pointer text-left"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="w-4 h-4 shrink-0"
          >
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="15" y2="12" />
            <line x1="4" y1="17" x2="11" y2="17" />
          </svg>
          <span>View all recent items</span>
        </button>
      </div>
    </div>
  );
};

interface StarredProjectsPopoverProps {
  isOpen: boolean;
  isSidebarOpen: boolean;
  popoverRef: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
}

export const StarredProjectsPopover: React.FC<StarredProjectsPopoverProps> = ({
  isOpen,
  isSidebarOpen,
  popoverRef,
  onClose,
}) => {
  const {
    state,
    activeProject,
    starredProjectIds,
    selectProject,
    toggleStarProject,
  } = useJiraState();

  const starredProjects = useMemo(
    () => resolveStarredProjects(state.projects, starredProjectIds),
    [state.projects, starredProjectIds]
  );

  if (!isOpen) return null;

  return (
    <div
      ref={popoverRef}
      data-testid="jira-starred-popover"
      role="dialog"
      aria-label="Starred projects"
      className={`absolute top-[86px] ${
        isSidebarOpen ? 'left-[248px]' : 'left-3'
      } w-[332px] max-w-[92vw] rounded-[10px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 shadow-2xl p-4 z-50 space-y-3 select-none transition-colors duration-150`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-[#E2B203] dark:text-[#F5CD47] fill-current" />
          <span className="text-[15px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
            Starred
          </span>
        </div>
        <button
          type="button"
          data-testid="jira-starred-popover-close-btn"
          onClick={onClose}
          aria-label="Close Starred popover"
          className="w-7 h-7 rounded-[4px] text-[#626F86] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#333C43] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {starredProjects.length === 0 ? (
        <div
          data-testid="jira-starred-empty"
          className="py-6 px-2 text-center space-y-1.5"
        >
          <div className="w-9 h-9 rounded-full bg-[#F1F2F4] dark:bg-[#2C333A] text-[#8590A2] dark:text-[#8C9BAB] flex items-center justify-center mx-auto">
            <Star className="w-4 h-4" />
          </div>
          <p className="text-[13px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
            No starred projects yet
          </p>
          <p className="text-[11px] text-[#626F86] dark:text-[#9FADBC] leading-relaxed">
            Click the star icon next to any project to keep it pinned here for quick switching.
          </p>
        </div>
      ) : (
        <div className="space-y-1 max-h-[280px] overflow-y-auto">
          {starredProjects.map((proj) => {
            const isActive = activeProject?.id === proj.id;
            return (
              <div
                key={proj.id}
                className={`flex items-center gap-1 rounded-[6px] transition-colors ${
                  isActive
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41]'
                    : 'hover:bg-[#F1F2F4] dark:hover:bg-[#333C43]'
                }`}
              >
                <button
                  type="button"
                  data-testid={`starred-popover-project-${proj.key}`}
                  onClick={() => {
                    selectProject(proj.id);
                    onClose();
                  }}
                  className="flex-1 min-w-0 flex items-center gap-2.5 px-2 py-2 cursor-pointer text-left"
                >
                  <JiraCloudProjectIcon className="w-6 h-6" />
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-[13px] truncate leading-tight ${
                        isActive
                          ? 'font-semibold text-[#0C66E4] dark:text-[#579DFF]'
                          : 'font-medium text-[#172B4D] dark:text-[#DEE4EA]'
                      }`}
                    >
                      {proj.name}
                    </div>
                    <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] truncate mt-0.5">
                      <span className="font-mono font-semibold">{proj.key}</span> ·{' '}
                      {proj.template === 'scrum' ? 'Scrum' : 'Kanban'} project
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  data-testid={`starred-popover-unstar-${proj.key}`}
                  aria-label={`Unstar project ${proj.name}`}
                  title="Remove from Starred"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStarProject(proj.id);
                  }}
                  className="mr-1.5 w-7 h-7 rounded-[4px] text-[#E2B203] dark:text-[#F5CD47] hover:bg-[#DFE1E6]/60 dark:hover:bg-[#38414A] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Star className="w-3.5 h-3.5 fill-current" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
