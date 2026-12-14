import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Bug,
  CheckSquare,
  CornerDownRight,
  Search,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { IssueType } from '../../types/jira';
import { searchGlobalEntities } from '../../utils/globalNavHelpers';
import { JiraCloudProjectIcon } from './JiraProjectHeader';

interface GlobalSearchDropdownProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  onNavigateToIssuesView: (query: string) => void;
}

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

export const GlobalSearchDropdown: React.FC<GlobalSearchDropdownProps> = ({
  inputRef,
  onNavigateToIssuesView,
}) => {
  const {
    state,
    activeProject,
    starredProjectIds,
    selectProject,
    openWorkItem,
  } = useJiraState();

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmedQuery = query.trim();

  const results = useMemo(
    () => searchGlobalEntities(state.issues, state.projects, trimmedQuery),
    [state.issues, state.projects, trimmedQuery]
  );

  const projectById = useMemo(() => {
    const map = new Map<string, string>();
    for (const proj of state.projects) {
      map.set(proj.id, proj.name);
    }
    return map;
  }, [state.projects]);

  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    return () => document.removeEventListener('mousedown', handleMouseDown);
  }, []);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    setIsOpen(false);
    onNavigateToIssuesView(trimmedQuery);
  };

  const handleSelectWorkItem = (itemId: string, itemProjectId: string) => {
    if (activeProject?.id !== itemProjectId) {
      selectProject(itemProjectId);
    }
    openWorkItem(itemId);
    setIsOpen(false);
  };

  const handleSelectProject = (projectId: string) => {
    selectProject(projectId);
    setIsOpen(false);
  };

  const showPopover = isOpen && trimmedQuery.length > 0;

  return (
    <div
      ref={containerRef}
      className="flex-1 relative max-w-[520px] min-w-[160px]"
    >
      <form onSubmit={handleSubmit} className="w-full flex items-center relative">
        <Search className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB] absolute left-3 pointer-events-none" />
        <input
          ref={inputRef}
          data-testid="jira-global-search-input"
          type="text"
          value={query}
          onChange={(e) => {
            const nextValue = e.target.value;
            setQuery(nextValue);
            setIsOpen(nextValue.trim().length > 0);
          }}
          onFocus={() => {
            if (trimmedQuery.length > 0) {
              setIsOpen(true);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search"
          aria-label="Search Jira"
          aria-expanded={showPopover}
          aria-autocomplete="list"
          className="w-full h-8 pl-8 pr-8 text-xs bg-white dark:bg-[#1D2125] border border-[#8590A2] dark:border-[#738496] hover:bg-[#F7F8F9] dark:hover:bg-[#22272B] focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF] focus:ring-1 focus:ring-[#0C66E4]/30 dark:focus:ring-[#85B8FF]/30 rounded-[6px] focus:outline-none text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#9FADBC] transition-colors"
        />
        {query.length > 0 && (
          <button
            type="button"
            data-testid="jira-global-search-clear-btn"
            aria-label="Clear search"
            onClick={() => {
              setQuery('');
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="w-5 h-5 rounded-full text-[#626F86] dark:text-[#8C9BAB] hover:bg-[#EBECF0] dark:hover:bg-[#333C43] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] flex items-center justify-center absolute right-2 transition-colors cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </form>

      {showPopover && (
        <div
          data-testid="jira-global-search-popover"
          role="dialog"
          aria-label="Global search results"
          className="absolute left-0 right-0 mt-1.5 rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 shadow-2xl overflow-hidden z-50 text-left"
        >
          {results.totalCount === 0 ? (
            <div
              data-testid="jira-global-search-empty"
              className="px-4 py-7 text-center space-y-1.5"
            >
              <div className="w-8 h-8 rounded-full bg-[#F1F2F4] dark:bg-[#2C333A] text-[#626F86] dark:text-[#9FADBC] flex items-center justify-center mx-auto">
                <Search className="w-4 h-4" />
              </div>
              <p className="text-[13px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                No matching work items or projects
              </p>
              <p className="text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                Try searching by issue key, summary, or project name.
              </p>
            </div>
          ) : (
            <div className="max-h-[380px] overflow-y-auto py-2 divide-y divide-[#EBECF0] dark:divide-slate-700">
              {/* Work Items Group */}
              {results.workItems.length > 0 && (
                <div className="pb-2">
                  <div className="px-3.5 py-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#9FADBC]">
                    <span>Work Items</span>
                    <span>{results.workItems.length}</span>
                  </div>
                  <div className="px-1.5 space-y-0.5">
                    {results.workItems.map((item) => {
                      const projName = projectById.get(item.projectId);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={`global-search-item-${item.key}`}
                          onClick={() => handleSelectWorkItem(item.id, item.projectId)}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-pointer text-left"
                        >
                          <span className="w-6 h-6 rounded-[4px] bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 flex items-center justify-center shrink-0">
                            {renderWorkTypeIcon(item.type)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] truncate leading-tight">
                              {item.summary}
                            </div>
                            <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] flex items-center gap-1.5 mt-0.5 truncate">
                              <span className="font-mono font-semibold text-[#44546F] dark:text-[#B6C2CF]">
                                {item.key}
                              </span>
                              {projName && (
                                <>
                                  <span>·</span>
                                  <span className="truncate">{projName}</span>
                                </>
                              )}
                            </div>
                          </div>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-[3px] shrink-0 ${getStatusBadgeClasses(
                              item.status
                            )}`}
                          >
                            {item.status}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Projects Group */}
              {results.projects.length > 0 && (
                <div className="pt-2 pb-1">
                  <div className="px-3.5 py-1 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#9FADBC]">
                    <span>Projects</span>
                    <span>{results.projects.length}</span>
                  </div>
                  <div className="px-1.5 space-y-0.5">
                    {results.projects.map((proj) => {
                      const isStarred = starredProjectIds.includes(proj.id);
                      const isActive = activeProject?.id === proj.id;
                      return (
                        <button
                          key={proj.id}
                          type="button"
                          data-testid={`global-search-project-${proj.key}`}
                          onClick={() => handleSelectProject(proj.id)}
                          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[6px] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-pointer text-left"
                        >
                          <JiraCloudProjectIcon className="w-6 h-6" />
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] truncate leading-tight flex items-center gap-1.5">
                              <span className="truncate">{proj.name}</span>
                              {isActive && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] shrink-0">
                                  Active
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5 flex items-center gap-1.5">
                              <span className="font-mono font-semibold">{proj.key}</span>
                              <span>·</span>
                              <span>
                                {proj.template === 'scrum'
                                  ? 'Scrum software project'
                                  : 'Kanban software project'}
                              </span>
                            </div>
                          </div>
                          {isStarred && (
                            <Star className="w-3.5 h-3.5 text-[#E2B203] dark:text-[#F5CD47] fill-current shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer Action */}
          <div className="border-t border-[#DFE1E6] dark:border-slate-600 bg-[#F7F8F9] dark:bg-[#1D2125] px-3 py-1.5 flex items-center justify-between text-[11px]">
            <span className="text-[#626F86] dark:text-[#8C9BAB]">
              Press <kbd className="font-mono px-1 py-0.5 rounded bg-white dark:bg-[#2C333A] border border-[#DFE1E6] dark:border-slate-600 text-[10px]">Esc</kbd> to close
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onNavigateToIssuesView(trimmedQuery);
              }}
              className="font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
            >
              Advanced search in Issues
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
