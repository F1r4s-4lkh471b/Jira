import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Search,
  Star,
  X,
  Plus,
  FolderSearch,
  RotateCcw,
  Layers,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  countWorkItemsByProject,
  filterSpacesForModal,
  resolveOrderedProjects,
  SpacesModalFilterMode,
} from '../../utils/globalNavHelpers';
import { JiraProject } from '../../types/jira';
import {
  SpaceContextMenuButton,
  SpaceContextModalKind,
} from './SpaceContextMenu';

interface AllSpacesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateSpace: () => void;
  onOpenSpaceAction?: (kind: SpaceContextModalKind, project: JiraProject) => void;
}

const SPACE_BADGE_PALETTES = [
  'bg-[#0C66E4] text-white',
  'bg-[#00875A] text-white',
  'bg-[#6554C0] text-white',
  'bg-[#DE350B] text-white',
  'bg-[#00A3BF] text-white',
  'bg-[#FF991F] text-[#172B4D]',
];

function getSpaceBadgeStyle(proj: JiraProject): string {
  const key = proj.key || proj.name || 'S';
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % SPACE_BADGE_PALETTES.length;
  }
  return SPACE_BADGE_PALETTES[Math.abs(hash) % SPACE_BADGE_PALETTES.length];
}

export const AllSpacesModal: React.FC<AllSpacesModalProps> = ({
  isOpen,
  onClose,
  onCreateSpace,
  onOpenSpaceAction,
}) => {
  const {
    state,
    recentProjectIds,
    starredProjectIds,
    activeProject,
    selectProject,
    toggleStarProject,
  } = useJiraState();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<SpacesModalFilterMode>('all');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Reset search & focus input whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setSearchQuery('');
    setFilterMode('all');
    const rafId = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(rafId);
  }, [isOpen]);

  // Close modal cleanly on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const orderedProjects = useMemo(
    () =>
      resolveOrderedProjects(
        state.projects,
        recentProjectIds,
        state.activeProjectId
      ),
    [state.projects, recentProjectIds, state.activeProjectId]
  );

  const workItemCounts = useMemo(
    () => countWorkItemsByProject(state.issues),
    [state.issues]
  );

  const { spaces, allMatchingCount, starredMatchingCount } = useMemo(
    () =>
      filterSpacesForModal(
        orderedProjects,
        starredProjectIds,
        searchQuery,
        filterMode
      ),
    [orderedProjects, starredProjectIds, searchQuery, filterMode]
  );

  if (!isOpen) return null;

  const handleSelectSpace = (projectId: string) => {
    selectProject(projectId);
    onClose();
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setFilterMode('all');
    searchInputRef.current?.focus();
  };

  const handleCreateClick = () => {
    onClose();
    onCreateSpace();
  };

  return (
    <div
      dir="ltr"
      data-jira-modal="true"
      data-testid="all-spaces-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-spaces-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 backdrop-blur-[1px] flex items-center justify-center p-4"
    >
      <div
        data-testid="all-spaces-modal"
        className="w-full max-w-[560px] max-h-[82vh] flex flex-col bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 rounded-[10px] shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-700 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-[6px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] border border-[#0C66E4]/20 dark:border-[#579DFF]/30 flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="all-spaces-modal-title"
                className="text-[15px] font-bold text-[#172B4D] dark:text-[#DEE4EA] leading-tight"
              >
                All spaces
              </h2>
              <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] truncate">
                Search, star, and switch across your Jira spaces
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="all-spaces-close-x"
            onClick={onClose}
            aria-label="Close all spaces modal"
            className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#626F86] dark:text-[#9FADBC] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] hover:text-[#172B4D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Live Search & Filter Pills Header */}
        <div className="px-5 py-3.5 bg-[#F7F8F9] dark:bg-[#161A1D] border-b border-[#DFE1E6] dark:border-slate-700 space-y-2.5 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[#626F86] dark:text-[#8C9BAB] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search spaces by name or key..."
              aria-label="Search spaces by name or key"
              data-testid="all-spaces-search-input"
              className="w-full h-9 pl-9 pr-9 rounded-[6px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 hover:border-[#B3BAC5] dark:hover:border-slate-500 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF] focus:ring-2 focus:ring-[#0C66E4]/20 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                data-testid="all-spaces-search-clear-icon"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear search text"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-[4px] flex items-center justify-center text-[#626F86] dark:text-[#8C9BAB] hover:text-[#172B4D] dark:hover:text-white hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter spaces"
            className="flex items-center gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'all'}
              data-testid="all-spaces-filter-all"
              onClick={() => setFilterMode('all')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[12px] font-semibold border transition-colors cursor-pointer ${
                filterMode === 'all'
                  ? 'bg-[#0C66E4] text-white border-[#0C66E4]'
                  : 'bg-white dark:bg-[#22272B] text-[#44546F] dark:text-[#B6C2CF] border-[#DFE1E6] dark:border-slate-600 hover:bg-[#EBECF0]/70 dark:hover:bg-[#2C333A]'
              }`}
            >
              <span>All</span>
              <span
                className={`font-mono text-[10.5px] px-1.5 py-0.2 rounded tabular-nums ${
                  filterMode === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#EBECF0] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]'
                }`}
              >
                {allMatchingCount}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={filterMode === 'starred'}
              data-testid="all-spaces-filter-starred"
              onClick={() => setFilterMode('starred')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] text-[12px] font-semibold border transition-colors cursor-pointer ${
                filterMode === 'starred'
                  ? 'bg-[#0C66E4] text-white border-[#0C66E4]'
                  : 'bg-white dark:bg-[#22272B] text-[#44546F] dark:text-[#B6C2CF] border-[#DFE1E6] dark:border-slate-600 hover:bg-[#EBECF0]/70 dark:hover:bg-[#2C333A]'
              }`}
            >
              <Star
                className={`w-3.5 h-3.5 ${
                  filterMode === 'starred'
                    ? 'text-white fill-current'
                    : 'text-[#E2B203] dark:text-[#F5CD47]'
                }`}
              />
              <span>Starred</span>
              <span
                className={`font-mono text-[10.5px] px-1.5 py-0.2 rounded tabular-nums ${
                  filterMode === 'starred'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#EBECF0] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]'
                }`}
              >
                {starredMatchingCount}
              </span>
            </button>
          </div>
        </div>

        {/* Interactive Results List or Clean Empty State */}
        <div className="flex-1 overflow-y-auto p-3 min-h-[220px]">
          {spaces.length === 0 ? (
            <div
              data-testid="all-spaces-empty-state"
              className="py-10 px-4 flex flex-col items-center justify-center text-center"
            >
              <div className="w-11 h-11 rounded-xl bg-[#F4F5F7] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 flex items-center justify-center text-[#626F86] dark:text-[#8C9BAB] mb-3">
                <FolderSearch className="w-5 h-5" />
              </div>
              <p className="text-[14px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                No spaces match your search
              </p>
              <p className="text-[12px] text-[#626F86] dark:text-[#8C9BAB] mt-1 max-w-xs">
                {filterMode === 'starred' && !searchQuery.trim()
                  ? 'Star any space to pin it here for quick access, or view all spaces.'
                  : 'Try another space name or project key, or clear your current filters.'}
              </p>
              <button
                type="button"
                data-testid="all-spaces-clear-btn"
                onClick={handleClearSearch}
                className="mt-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold bg-[#F4F5F7] dark:bg-[#22272B] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear search</span>
              </button>
            </div>
          ) : (
            <ul
              data-testid="all-spaces-list"
              className="space-y-1.5"
              role="listbox"
              aria-label="Available spaces"
            >
              {spaces.map((proj) => {
                const isActive = activeProject?.id === proj.id;
                const isStarred = starredProjectIds.includes(proj.id);
                const itemCount = workItemCounts[proj.id] || 0;
                const badgeStyle = getSpaceBadgeStyle(proj);
                const templateLabel =
                  proj.template === 'scrum' ? 'Scrum' : 'Kanban';

                return (
                  <li key={proj.id}>
                    <div
                      role="option"
                      aria-selected={isActive}
                      tabIndex={0}
                      data-testid={`all-spaces-row-${proj.key}`}
                      onClick={() => handleSelectSpace(proj.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectSpace(proj.id);
                        }
                      }}
                      className={`group flex items-center justify-between gap-3 px-3 py-2.5 rounded-[8px] border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#E9F2FF]/80 dark:bg-[#1C2B41]/90 border-[#0C66E4]/40 dark:border-[#579DFF]/45'
                          : 'bg-white dark:bg-[#22272B]/70 border-[#DFE1E6] dark:border-slate-700 hover:bg-[#F7F8F9] dark:hover:bg-[#282E33] hover:border-[#B3BAC5] dark:hover:border-slate-500'
                      }`}
                    >
                      {/* Left: Space Icon/Color Badge + Name + Meta */}
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span
                          className={`w-8 h-8 rounded-[6px] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 shadow-2xs ${badgeStyle}`}
                        >
                          {proj.key.slice(0, 2).toUpperCase()}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[13.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                              {proj.name}
                            </span>
                            <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#EBECF0] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF] border border-[#DFE1E6] dark:border-slate-600 shrink-0">
                              {proj.key}
                            </span>
                            {isActive && (
                              <span
                                data-testid="all-spaces-active-badge"
                                className="text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#0B0F19] shrink-0"
                              >
                                Active
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                            <span>{templateLabel} space</span>
                            <span aria-hidden="true">·</span>
                            <span
                              data-testid={`all-spaces-count-${proj.key}`}
                              className="tabular-nums"
                            >
                              {itemCount}{' '}
                              {itemCount === 1 ? 'work item' : 'work items'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Working Star Toggle & 7-Item Space Context Menu */}
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          data-testid={`all-spaces-star-${proj.key}`}
                          aria-label={
                            isStarred
                              ? `Unstar space ${proj.name}`
                              : `Star space ${proj.name}`
                          }
                          aria-pressed={isStarred}
                          title={
                            isStarred
                              ? 'Remove from Starred'
                              : 'Add to Starred'
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStarProject(proj.id);
                          }}
                          className={`w-8 h-8 rounded-[6px] flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                            isStarred
                              ? 'text-[#E2B203] dark:text-[#F5CD47] bg-[#FFF7D6]/70 dark:bg-[#F5CD47]/15 hover:bg-[#FFF7D6] dark:hover:bg-[#F5CD47]/25'
                              : 'text-[#8590A2] dark:text-[#738496] hover:text-[#E2B203] dark:hover:text-[#F5CD47] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A]'
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 ${isStarred ? 'fill-current' : ''}`}
                          />
                        </button>
                        {onOpenSpaceAction && (
                          <SpaceContextMenuButton
                            project={proj}
                            testIdPrefix="all-spaces"
                            alwaysVisible
                            align="left"
                            onTriggerModal={(kind, targetProj) => {
                              onOpenSpaceAction(kind, targetProj);
                            }}
                          />
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Clean Modal Footer */}
        <div className="px-5 py-3 bg-[#F7F8F9] dark:bg-[#161A1D] border-t border-[#DFE1E6] dark:border-slate-700 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            data-testid="all-spaces-create-btn"
            onClick={handleCreateClick}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create space</span>
          </button>

          <button
            type="button"
            data-testid="all-spaces-close-btn"
            onClick={onClose}
            className="px-3.5 py-1.5 rounded-[6px] text-[12.5px] font-semibold text-[#44546F] dark:text-[#B6C2CF] bg-white dark:bg-[#22272B] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] border border-[#DFE1E6] dark:border-slate-600 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
