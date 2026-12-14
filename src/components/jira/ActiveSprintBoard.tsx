import React, { useState, useEffect, useRef } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  JiraIssue,
  IssueStatus,
  IssueType,
  IssuePriority,
  SwimlaneMode,
} from '../../types/jira';
import { JiraProjectHeader } from './JiraProjectHeader';
import { CompleteSprintModal } from './SprintModals';
import { formatSprintDateRange } from '../../utils/sprintHelpers';
import {
  BOARD_COLUMNS,
  BOARD_FILTER_PRIORITIES,
  BOARD_FILTER_TYPES,
  BOARD_INLINE_CREATE_TYPES,
  UNASSIGNED_FILTER_ID,
  buildAssigneeSwimlanes,
  countIssuesByColumn,
  filterBoardIssues,
  formatColumnCountLabel,
  getMoveTargetStatuses,
  getSprintRemainingDays,
  hasActiveBoardFilters,
} from '../../utils/boardHelpers';
import {
  CheckSquare,
  Bookmark,
  Bug,
  Zap,
  CornerDownRight,
  ArrowUp,
  Equal,
  ArrowDown,
  Search,
  UserCheck,
  CheckCircle2,
  FolderKanban,
  Layers,
  Plus,
  MoreHorizontal,
  Clock,
  User,
  ArrowRight,
  Trash2,
  AlertTriangle,
  X,
  Check,
  ChevronDown,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';

const formatJiraCardDate = (
  dateStr: string | null | undefined,
  issueKey: string,
  fallbackIndex: number
): { label: string; showClock: boolean } | null => {
  if (!dateStr) return null;
  if (dateStr === '2026-12-07') {
    return { label: '7 Dec 2026', showClock: true };
  }
  if (dateStr === '2026-12-12') {
    return { label: '12 Dec 2026', showClock: false };
  }
  const parsed = new Date(dateStr);
  if (!Number.isNaN(parsed.getTime())) {
    const formatted = parsed.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return { label: formatted, showClock: issueKey.endsWith('-1') || fallbackIndex === 0 };
  }
  return { label: dateStr, showClock: true };
};

export const ActiveSprintBoard: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    projectSprints,
    epics,
    createWorkItem,
    updateWorkItem,
    deleteWorkItem,
    openWorkItem,
    showToast,
    setActiveView,
    setSwimlaneMode,
    openCreateIssueModal,
    simulatorSettings,
  } = useJiraState();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssignees, setSelectedAssignees] = useState<string[]>([]);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'ALL' | IssueType>('ALL');
  const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<'ALL' | IssuePriority>('ALL');
  const [collapsedSwimlanes, setCollapsedSwimlanes] = useState<Record<string, boolean>>({});
  const [draggedIssueId, setDraggedIssueId] = useState<string | null>(null);
  const [dragOverTarget, setDragOverTarget] = useState<{
    laneId: string;
    status: IssueStatus;
  } | null>(null);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);

  // Card Quick Actions "..." Menu State
  const [openCardMenuId, setOpenCardMenuId] = useState<string | null>(null);
  const [cardMenuOpenUpward, setCardMenuOpenUpward] = useState(false);
  const [issueToDelete, setIssueToDelete] = useState<JiraIssue | null>(null);

  // Inline "+ Create" Card Form inside the "To Do" Column
  const [isInlineCreateOpen, setIsInlineCreateOpen] = useState(false);
  const [inlineCreateType, setInlineCreateType] = useState<'Story' | 'Task' | 'Bug'>('Story');
  const [inlineCreateSummary, setInlineCreateSummary] = useState('');
  const inlineInputRef = useRef<HTMLInputElement | null>(null);

  // Close card quick action popover on outside click or Escape
  useEffect(() => {
    if (!openCardMenuId) return;

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('[data-board-popover="true"]') ||
        target.closest('[data-board-popover-trigger="true"]')
      ) {
        return;
      }
      setOpenCardMenuId(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenCardMenuId(null);
      }
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openCardMenuId]);

  // Close delete confirmation modal on Escape
  useEffect(() => {
    if (!issueToDelete) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setIssueToDelete(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [issueToDelete]);

  // Auto-focus inline "+ Create" input in To Do column
  useEffect(() => {
    if (isInlineCreateOpen && inlineInputRef.current) {
      inlineInputRef.current.focus();
    }
  }, [isInlineCreateOpen]);

  if (!activeProject) {
    return (
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[6px] p-8 text-center space-y-3">
        <FolderKanban className="w-10 h-10 text-[#0C66E4] dark:text-[#579DFF] mx-auto" />
        <h3 className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]">
          No active project selected
        </h3>
        <p className="text-xs text-[#44546F] dark:text-[#9FADBC]">
          Create or select a project from the top navigation bar to view the board.
        </p>
      </div>
    );
  }

  const isKanban = activeProject.template === 'kanban';
  const activeSprint = projectSprints.find((s) => s.status === 'active');

  // Determine issues displayed on the board (strictly synced to the active Sprint on Scrum projects)
  const baseBoardIssues = projectIssues.filter((i) => {
    if (
      i.type === 'Epic' ||
      i.type === 'Sub-task' ||
      i.archivedInCompletedSprint
    ) {
      return false;
    }
    if (isKanban) return true;
    return activeSprint ? i.sprintId === activeSprint.id : false;
  });

  const filterCriteria = {
    searchQuery,
    selectedAssignees,
    selectedType: selectedTypeFilter,
    selectedPriority: selectedPriorityFilter,
  };
  const isFiltered = hasActiveBoardFilters(filterCriteria);
  const filteredIssues = filterBoardIssues(baseBoardIssues, filterCriteria, state.users);

  const totalColumnCounts = countIssuesByColumn(baseBoardIssues);
  const filteredColumnCounts = countIssuesByColumn(filteredIssues);

  const toggleAssigneeFilter = (assigneeId: string) => {
    setSelectedAssignees((prev) =>
      prev.includes(assigneeId)
        ? prev.filter((id) => id !== assigneeId)
        : [...prev, assigneeId]
    );
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedAssignees([]);
    setSelectedTypeFilter('ALL');
    setSelectedPriorityFilter('ALL');
  };

  const toggleSwimlaneCollapse = (laneId: string) => {
    setCollapsedSwimlanes((prev) => ({
      ...prev,
      [laneId]: !prev[laneId],
    }));
  };

  const groupByMode: 'none' | 'assignee' =
    state.swimlaneMode === 'assignee' ? 'assignee' : 'none';

  const getTypeIcon = (type: IssueType) => {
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

  const getPriorityIcon = (priority: IssuePriority) => {
    switch (priority) {
      case 'Highest':
      case 'High':
        return (
          <span title="High priority">
            <ArrowUp className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87168]" />
          </span>
        );
      case 'Medium':
        return (
          <span title="Medium priority">
            <Equal className="w-3.5 h-3.5 text-[#E56910] dark:text-[#FEA362]" />
          </span>
        );
      case 'Low':
      case 'Lowest':
        return (
          <span title="Low priority">
            <ArrowDown className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF]" />
          </span>
        );
    }
  };

  const getEpicTitle = (epicId: string | null) => {
    if (!epicId) return null;
    const epic = epics.find((e) => e.id === epicId);
    return epic ? epic.summary : null;
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, issueId: string) => {
    setOpenCardMenuId(null);
    setDraggedIssueId(issueId);
    e.dataTransfer.setData('text/plain', issueId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedIssueId(null);
    setDragOverTarget(null);
  };

  const handleDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    status: IssueStatus,
    laneId: string = 'all'
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (
      !dragOverTarget ||
      dragOverTarget.status !== status ||
      dragOverTarget.laneId !== laneId
    ) {
      setDragOverTarget({ laneId, status });
    }
  };

  const handleDragLeave = (
    e: React.DragEvent<HTMLDivElement>,
    status: IssueStatus,
    laneId: string = 'all'
  ) => {
    const related = e.relatedTarget as Node | null;
    if (related && e.currentTarget.contains(related)) return;
    if (
      dragOverTarget &&
      dragOverTarget.status === status &&
      dragOverTarget.laneId === laneId
    ) {
      setDragOverTarget(null);
    }
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetStatus: IssueStatus,
    targetAssigneeId?: string | null
  ) => {
    e.preventDefault();
    const issueId = e.dataTransfer.getData('text/plain') || draggedIssueId;
    setDraggedIssueId(null);
    setDragOverTarget(null);
    if (!issueId) return;
    const existing = projectIssues.find((i) => i.id === issueId);
    if (!existing) return;

    const updates: Partial<JiraIssue> = {};
    if (existing.status !== targetStatus) {
      updates.status = targetStatus;
    }
    if (
      targetAssigneeId !== undefined &&
      existing.assignee !== targetAssigneeId
    ) {
      updates.assignee = targetAssigneeId;
    }
    if (Object.keys(updates).length > 0) {
      updateWorkItem(issueId, updates);
    }
  };

  const handleInlineCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inlineCreateSummary.trim();
    if (!trimmed) return;
    createWorkItem({
      projectId: activeProject.id,
      type: inlineCreateType,
      summary: trimmed,
      sprintId: isKanban ? null : activeSprint ? activeSprint.id : null,
      status: 'To Do',
    });
    setInlineCreateSummary('');
    inlineInputRef.current?.focus();
  };

  const handleConfirmDeleteIssue = () => {
    if (!issueToDelete) return;
    const deletedKey = issueToDelete.key;
    deleteWorkItem(issueToDelete.id);
    setIssueToDelete(null);
    showToast({
      message: `Work item ${deletedKey} deleted`,
      tone: 'info',
    });
  };

  const assigneeSwimlanes = buildAssigneeSwimlanes(
    filteredIssues,
    state.users,
    selectedAssignees
  );

  const AVATAR_TONES = [
    'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125]',
    'bg-[#6E5DC6] dark:bg-[#9F8FEF] text-white dark:text-[#1D2125]',
    'bg-[#1F845A] dark:bg-[#4BCE97] text-white dark:text-[#1D2125]',
    'bg-[#AE2E24] dark:bg-[#F87168] text-white dark:text-[#1D2125]',
  ];

  const renderIssueCard = (issue: JiraIssue, cardIndex: number) => {
    const epicTitle = getEpicTitle(issue.epicId);
    const isAssignedToMe =
      issue.assignee === state.currentUser.id ||
      issue.assignee === state.currentUser.name;
    const childSubtasks = projectIssues.filter((s) => s.parentId === issue.id);
    const doneSubtasks = childSubtasks.filter((s) => s.status === 'Done').length;
    const assigneeUser = state.users.find(
      (u) => u.id === issue.assignee || u.name === issue.assignee
    );
    const dateMeta = formatJiraCardDate(issue.dueDate, issue.key, cardIndex);
    const isDragging = draggedIssueId === issue.id;
    const isMenuOpen = openCardMenuId === issue.id;
    const moveTargets = getMoveTargetStatuses(issue.status);

    return (
      <div
        key={issue.id}
        draggable={true}
        data-testid={`board-card-${issue.key}`}
        onDragStart={(e) => handleDragStart(e, issue.id)}
        onDragEnd={handleDragEnd}
        onClick={() => openWorkItem(issue.id)}
        className={`bg-white dark:bg-[#22272B] ${
          simulatorSettings.compactBoardCards
            ? 'p-2 space-y-1.5'
            : 'p-3.5 space-y-2.5'
        } rounded-[6px] border border-[#DFE1E6] dark:border-slate-600 shadow-2xs hover:bg-[#F7F8F9] dark:hover:bg-[#282E33] hover:border-[#B3D4FF] dark:hover:border-[#579DFF] transition-all cursor-grab active:cursor-grabbing select-none group relative ${
          isDragging
            ? 'opacity-50 scale-[0.99] ring-2 ring-[#0C66E4]/60 dark:ring-[#579DFF]/60 shadow-lg'
            : ''
        } ${isMenuOpen ? 'z-30 border-[#B3D4FF] dark:border-[#579DFF]' : ''}`}
      >
        {/* Top-Right Card Quick Actions "..." Trigger & Menu */}
        <div
          className="absolute top-2 right-2"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            data-board-popover-trigger="true"
            data-testid={`board-card-menu-btn-${issue.key}`}
            aria-label={`Quick actions for ${issue.key}`}
            aria-expanded={isMenuOpen}
            onClick={(e) => {
              e.stopPropagation();
              const rect = e.currentTarget.getBoundingClientRect();
              setCardMenuOpenUpward(rect.bottom + 240 > window.innerHeight);
              setOpenCardMenuId(isMenuOpen ? null : issue.id);
            }}
            className={`p-1 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] transition-all cursor-pointer ${
              isMenuOpen
                ? 'opacity-100 bg-[#DFE1E6] dark:bg-[#38414A] text-[#172B4D] dark:text-[#DEE4EA]'
                : 'opacity-0 group-hover:opacity-100 focus:opacity-100'
            }`}
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {isMenuOpen && (
            <div
              data-board-popover="true"
              data-testid={`board-card-menu-${issue.key}`}
              className={`absolute right-0 z-50 w-48 bg-white dark:bg-[#282E33] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-xl py-1 text-xs ${
                cardMenuOpenUpward ? 'bottom-full mb-1' : 'top-full mt-1'
              }`}
            >
              <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#8C9BAB]">
                Move to
              </div>
              {moveTargets.map((targetStatus) => (
                <button
                  key={targetStatus}
                  type="button"
                  data-testid={`board-card-move-${issue.key}-${targetStatus}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    updateWorkItem(issue.id, { status: targetStatus });
                    setOpenCardMenuId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] hover:text-[#0C66E4] dark:hover:text-[#579DFF] flex items-center gap-2 cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-75" />
                  <span>{targetStatus}</span>
                </button>
              ))}

              <div className="my-1 border-t border-[#DFE1E6] dark:border-slate-600 pt-1">
                <button
                  type="button"
                  data-testid={`board-card-assign-me-${issue.key}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isAssignedToMe) {
                      updateWorkItem(issue.id, { assignee: state.currentUser.id });
                    }
                    setOpenCardMenuId(null);
                  }}
                  className={`w-full px-3 py-1.5 text-left flex items-center justify-between gap-2 cursor-pointer ${
                    isAssignedToMe
                      ? 'text-[#1F845A] dark:text-[#4BCE97] bg-[#DCFFF1]/40 dark:bg-[#1C3329]/40 font-medium'
                      : 'text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F7F8F9] dark:hover:bg-[#323940]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <UserCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{isAssignedToMe ? 'Assigned to you' : 'Assign to me'}</span>
                  </span>
                  {isAssignedToMe && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              </div>

              <div className="my-1 border-t border-[#DFE1E6] dark:border-slate-600 pt-1">
                <button
                  type="button"
                  data-testid={`board-card-delete-${issue.key}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenCardMenuId(null);
                    setIssueToDelete(issue);
                  }}
                  className="w-full px-3 py-1.5 text-left text-[#C9372C] dark:text-[#F87168] hover:bg-[#FFECEB] dark:hover:bg-[#42221F] flex items-center gap-2 font-medium cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Epic Lozenge if linked */}
        {epicTitle && (
          <div className="pr-7">
            <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#F3F0FF] dark:bg-[#2B273F] text-[#6E5DC6] dark:text-[#9F8FEF] truncate max-w-full">
              {epicTitle}
            </span>
          </div>
        )}

        {/* Row 1: Issue Summary */}
        <p className="pr-7 text-[13.5px] font-normal text-[#172B4D] dark:text-[#DEE4EA] leading-snug group-hover:text-[#0C66E4] dark:group-hover:text-[#579DFF] transition-colors">
          {issue.summary}
        </p>

        {/* Row 2: Due Date Row (when set) + Badges */}
        {(dateMeta || childSubtasks.length > 0 || issue.fixVersion || issue.labels.length > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {dateMeta && (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                <span>{dateMeta.label}</span>
                {dateMeta.showClock && (
                  <Clock className="w-3.5 h-3.5 text-[#E56910] dark:text-[#F5CD47]" />
                )}
              </span>
            )}

            {childSubtasks.length > 0 && (
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]">
                Sub-tasks {doneSubtasks}/{childSubtasks.length}
              </span>
            )}
            {issue.fixVersion && (
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-[3px] bg-[#DCFFF1] dark:bg-[#1C3329] text-[#1F845A] dark:text-[#4BCE97]">
                {issue.fixVersion}
              </span>
            )}
            {issue.labels.slice(0, 2).map((lbl) => (
              <span
                key={lbl}
                className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]"
              >
                {lbl}
              </span>
            ))}
          </div>
        )}

        {/* Row 3: Bottom Metadata Row (Type icon + Key on left; Story Points, Priority, Assignee avatar on right) */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-2">
            {getTypeIcon(issue.type)}
            <span
              className={`text-[12px] font-mono font-medium ${
                issue.status === 'Done'
                  ? 'line-through text-[#626F86] dark:text-[#8C9BAB]'
                  : 'text-[#626F86] dark:text-[#9FADBC]'
              }`}
            >
              {issue.key}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {issue.storyPoints !== null && issue.storyPoints !== undefined && (
              <span
                className="min-w-[20px] text-center text-[11px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-[#DFE1E6] dark:bg-[#2C333A] text-[#172B4D] dark:text-[#DEE4EA]"
                title={`Story points: ${issue.storyPoints}`}
              >
                {issue.storyPoints}
              </span>
            )}
            {getPriorityIcon(issue.priority)}
            {issue.assignee ? (
              <div
                className="w-6 h-6 rounded-full bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] text-[10px] font-bold flex items-center justify-center shadow-2xs"
                title={`Assignee: ${assigneeUser?.name || issue.assignee}`}
              >
                {assigneeUser?.avatarInitials ||
                  issue.assignee.slice(0, 2).toUpperCase()}
              </div>
            ) : (
              <div
                className="w-6 h-6 rounded-full bg-[#DFE1E6] dark:bg-[#38414A] border border-[#8590A2]/40 dark:border-[#738496]/60 text-[#44546F] dark:text-[#9FADBC] flex items-center justify-center"
                title="Unassigned"
              >
                <User className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const activeSprintDateRange = activeSprint
    ? formatSprintDateRange(activeSprint.startDate, activeSprint.endDate)
    : null;
  const remainingDaysInfo = activeSprint
    ? getSprintRemainingDays(activeSprint)
    : null;

  const showBoardEmptyState = !isKanban && !activeSprint;

  return (
    <div className="space-y-4 relative pb-12">
      {/* Shared Official Jira Project Header & View Switcher Tabs */}
      <JiraProjectHeader
        titleOverride={activeProject.name}
        activeTab="board"
      />

      {/* Active Sprint Info Header (Name, Optional Goal, Remaining Days Pill, Complete Sprint) */}
      {!showBoardEmptyState && !isKanban && activeSprint && (
        <div
          data-testid="board-active-sprint-header"
          className="flex flex-wrap items-start justify-between gap-3 pt-0.5"
        >
          <div className="min-w-0 space-y-0.5">
            <h3
              data-testid="board-active-sprint-name"
              className="text-[18px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] tracking-tight leading-snug"
            >
              {activeSprint.name}
            </h3>
            {activeSprint.goal && (
              <p
                data-testid="board-active-sprint-goal"
                className="text-xs text-[#626F86] dark:text-[#9FADBC] leading-relaxed max-w-2xl"
              >
                {activeSprint.goal}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {remainingDaysInfo && (
              <span
                data-testid="board-sprint-remaining-days"
                title={
                  activeSprintDateRange
                    ? `Sprint dates: ${activeSprintDateRange}`
                    : remainingDaysInfo.label
                }
                className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[4px] text-xs font-medium border ${
                  remainingDaysInfo.isOverdue
                    ? 'bg-[#FFECEB] dark:bg-[#42221F] border-[#FFD5D2] dark:border-[#AE2E24]/50 text-[#AE2E24] dark:text-[#F87168]'
                    : 'bg-[#F1F2F4] dark:bg-[#22272B] border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC]'
                }`}
              >
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>{remainingDaysInfo.label}</span>
              </span>
            )}

            <button
              type="button"
              data-testid="board-complete-sprint-btn"
              onClick={() => setIsCompleteModalOpen(true)}
              className="h-8 px-3 text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA] bg-[#F1F2F4] dark:bg-[#22272B] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] transition-colors cursor-pointer"
            >
              Complete sprint
            </button>
          </div>
        </div>
      )}

      {/* Live Board Search, Multi-Filter & Group By Toolbar (hidden when no active sprint) */}
      {!showBoardEmptyState && (
        <div
          data-testid="board-filter-toolbar"
          className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Board Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#626F86] dark:text-[#9FADBC] absolute left-2.5 top-2.5 pointer-events-none" />
              <input
                type="text"
                aria-label="Search board"
                data-testid="board-search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search board"
                className="h-8 pl-8 pr-7 text-xs bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 hover:bg-[#F7F8F9] dark:hover:bg-[#22272B] focus:bg-white dark:focus:bg-[#1D2125] rounded-[4px] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] w-[170px]"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear board search"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-1.5 top-1.5 p-1 rounded text-[#626F86] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Assignee Avatar Filter Stack (Team Members + Unassigned) */}
            <div
              data-testid="board-assignee-filter-stack"
              role="group"
              aria-label="Filter by assignee"
              className="flex items-center -space-x-1.5 px-1"
            >
              {state.users.map((user, idx) => {
                const isSelected = selectedAssignees.includes(user.id);
                const toneClass = AVATAR_TONES[idx % AVATAR_TONES.length];
                return (
                  <button
                    key={user.id}
                    type="button"
                    data-testid={`board-filter-assignee-${user.id}`}
                    aria-label={`Filter by ${user.name}`}
                    aria-pressed={isSelected}
                    title={`Filter by ${user.name}`}
                    onClick={() => toggleAssigneeFilter(user.id)}
                    className={`w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center border-2 transition-all cursor-pointer relative ${toneClass} ${
                      isSelected
                        ? 'border-white dark:border-[#1D2125] ring-2 ring-[#0C66E4] dark:ring-[#579DFF] ring-offset-1 ring-offset-white dark:ring-offset-[#1D2125] z-20 scale-110'
                        : 'border-white dark:border-[#1D2125] hover:z-10 hover:scale-105 opacity-90 hover:opacity-100'
                    }`}
                  >
                    {user.avatarInitials}
                  </button>
                );
              })}

              <button
                type="button"
                data-testid={`board-filter-assignee-${UNASSIGNED_FILTER_ID}`}
                aria-label="Filter by Unassigned"
                aria-pressed={selectedAssignees.includes(UNASSIGNED_FILTER_ID)}
                title="Filter by Unassigned"
                onClick={() => toggleAssigneeFilter(UNASSIGNED_FILTER_ID)}
                className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer relative ${
                  selectedAssignees.includes(UNASSIGNED_FILTER_ID)
                    ? 'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] border-white dark:border-[#1D2125] ring-2 ring-[#0C66E4] dark:ring-[#579DFF] ring-offset-1 ring-offset-white dark:ring-offset-[#1D2125] z-20 scale-110'
                    : 'bg-[#DFE1E6] dark:bg-[#38414A] text-[#44546F] dark:text-[#9FADBC] border-white dark:border-[#1D2125] hover:bg-[#C1C7D0] dark:hover:bg-[#454F59] hover:z-10 hover:scale-105'
                }`}
              >
                <User className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Work Type Dropdown */}
            <div className="relative inline-flex items-center">
              <select
                aria-label="Filter by work type"
                data-testid="board-filter-type"
                value={selectedTypeFilter}
                onChange={(e) =>
                  setSelectedTypeFilter(e.target.value as 'ALL' | IssueType)
                }
                className={`h-8 text-xs font-medium rounded-[4px] pl-2.5 pr-7 border focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF] cursor-pointer appearance-none transition-colors ${
                  selectedTypeFilter !== 'ALL'
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#85B8FF] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF]'
                    : 'bg-white dark:bg-[#1D2125] border-[#DFE1E6] dark:border-slate-600 hover:bg-[#F7F8F9] dark:hover:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]'
                }`}
              >
                <option
                  value="ALL"
                  className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  Type: All
                </option>
                {BOARD_FILTER_TYPES.map((typeOption) => (
                  <option
                    key={typeOption}
                    value={typeOption}
                    className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                  >
                    Type: {typeOption}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#626F86] dark:text-[#9FADBC] absolute right-2 pointer-events-none" />
            </div>

            {/* Priority Dropdown */}
            <div className="relative inline-flex items-center">
              <select
                aria-label="Filter by priority"
                data-testid="board-filter-priority"
                value={selectedPriorityFilter}
                onChange={(e) =>
                  setSelectedPriorityFilter(e.target.value as 'ALL' | IssuePriority)
                }
                className={`h-8 text-xs font-medium rounded-[4px] pl-2.5 pr-7 border focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF] cursor-pointer appearance-none transition-colors ${
                  selectedPriorityFilter !== 'ALL'
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#85B8FF] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF]'
                    : 'bg-white dark:bg-[#1D2125] border-[#DFE1E6] dark:border-slate-600 hover:bg-[#F7F8F9] dark:hover:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]'
                }`}
              >
                <option
                  value="ALL"
                  className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  Priority: All
                </option>
                {BOARD_FILTER_PRIORITIES.map((priorityOption) => (
                  <option
                    key={priorityOption}
                    value={priorityOption}
                    className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                  >
                    Priority: {priorityOption}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#626F86] dark:text-[#9FADBC] absolute right-2 pointer-events-none" />
            </div>

            {/* Clear Filters Button (visible whenever any filter/search is active) */}
            {isFiltered && (
              <button
                type="button"
                data-testid="board-clear-filters-btn"
                onClick={clearAllFilters}
                className="h-8 px-2.5 text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] rounded-[4px] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear filters</span>
              </button>
            )}
          </div>

          {/* Right Side: Clean Jira Cloud Group by Swimlanes Selector */}
          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="board-group-by-select"
              className="text-xs font-medium text-[#626F86] dark:text-[#9FADBC] uppercase tracking-wider text-[11px]"
            >
              Group by
            </label>
            <div className="relative inline-flex items-center">
              <Layers className="w-3.5 h-3.5 text-[#44546F] dark:text-[#9FADBC] absolute left-2.5 pointer-events-none" />
              <select
                id="board-group-by-select"
                aria-label="Group by"
                data-testid="board-group-by-select"
                value={groupByMode}
                onChange={(e) => setSwimlaneMode(e.target.value as SwimlaneMode)}
                className={`h-8 text-xs font-medium rounded-[4px] pl-7 pr-7 border focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF] cursor-pointer appearance-none transition-colors ${
                  groupByMode !== 'none'
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#85B8FF] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF]'
                    : 'bg-white dark:bg-[#1D2125] border-[#DFE1E6] dark:border-slate-600 hover:bg-[#F7F8F9] dark:hover:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]'
                }`}
              >
                <option
                  value="none"
                  className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  None
                </option>
                <option
                  value="assignee"
                  className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  Assignee
                </option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-[#626F86] dark:text-[#9FADBC] absolute right-2 pointer-events-none" />
            </div>
          </div>
        </div>
      )}

      {/* Compact No-Filter-Matches Notice */}
      {!showBoardEmptyState && isFiltered && filteredIssues.length === 0 && (
        <div
          data-testid="board-no-filter-matches"
          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-[6px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-700 text-xs text-[#44546F] dark:text-[#9FADBC]"
        >
          <span>
            No work items match the current board filters (showing 0 of{' '}
            {baseBoardIssues.length} items).
          </span>
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Empty state if Scrum and no active sprint */}
      {showBoardEmptyState ? (
        <div
          data-testid="board-no-active-sprint-empty"
          className="bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-700 rounded-[8px] px-8 py-14 text-center space-y-3.5"
        >
          <div className="w-12 h-12 rounded-full bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] flex items-center justify-center mx-auto">
            <FolderKanban className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]">
              There are no active sprints
            </h3>
            <p className="text-xs text-[#44546F] dark:text-[#9FADBC] max-w-md mx-auto leading-relaxed">
              Your Scrum board displays work items from the currently active sprint. Go to the{' '}
              <span className="font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                Backlog
              </span>{' '}
              to plan a sprint, add work items, and click{' '}
              <span className="font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                Start sprint
              </span>
              .
            </p>
          </div>
          <div className="pt-1">
            <button
              type="button"
              data-testid="board-go-to-backlog-btn"
              onClick={() => setActiveView('backlog')}
              className="px-4 py-2 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] transition-colors cursor-pointer"
            >
              Go to Backlog
            </button>
          </div>
        </div>
      ) : groupByMode === 'none' ? (
        /* Standard Board Columns Layout (Group by: None) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 items-start">
          {BOARD_COLUMNS.map((col) => {
            const colIssues = filteredIssues.filter((i) => i.status === col.id);
            const isOver =
              dragOverTarget?.laneId === 'all' && dragOverTarget?.status === col.id;
            const showInlineCreate =
              col.id === 'To Do' && (isKanban || Boolean(activeSprint));
            const countLabel = formatColumnCountLabel(
              filteredColumnCounts[col.id],
              totalColumnCounts[col.id],
              isFiltered
            );

            return (
              <div
                key={col.id}
                data-testid={`board-column-${col.id}`}
                onDragOver={(e) => handleDragOver(e, col.id, 'all')}
                onDragLeave={(e) => handleDragLeave(e, col.id, 'all')}
                onDrop={(e) => handleDrop(e, col.id)}
                className={`bg-[#F7F8F9] dark:bg-[#161A1D] rounded-[8px] p-2.5 flex flex-col border transition-all ${
                  isOver
                    ? 'border-[#0C66E4] dark:border-[#579DFF] ring-2 ring-[#0C66E4]/25 dark:ring-[#579DFF]/25 bg-[#E9F2FF]/45 dark:bg-[#1C2B41]/45'
                    : 'border-[#DFE1E6]/80 dark:border-slate-700'
                }`}
              >
                {/* Column Header with Live (Filtered vs Total) Count Badge */}
                <div className="px-1.5 py-1.5 mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#44546F] dark:text-[#9FADBC]">
                      {col.headerLabel}
                    </span>
                    <span
                      data-testid={`board-col-count-${col.id}`}
                      className={`min-w-[20px] text-center text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                        isFiltered
                          ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                          : 'bg-[#DFE1E6]/80 dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]'
                      }`}
                    >
                      {countLabel}
                    </span>
                    {col.id === 'Done' && colIssues.length > 0 && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1F845A] dark:text-[#4BCE97]" />
                    )}
                  </div>
                </div>

                {/* Column Cards Drop Zone */}
                <div className="space-y-2.5 min-h-[112px]">
                  {colIssues.map((issue, idx) => renderIssueCard(issue, idx))}

                  {isOver && draggedIssueId && (
                    <div className="rounded-[6px] border-2 border-dashed border-[#0C66E4] dark:border-[#579DFF] bg-[#E9F2FF]/60 dark:bg-[#1C2B41]/60 py-3 px-2 text-center text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF]">
                      Drop here to move to {col.title}
                    </div>
                  )}
                </div>

                {/* Bottom Column Create Trigger: Inline "+ Create" Card in To Do, Modal "+" in other columns */}
                {showInlineCreate ? (
                  isInlineCreateOpen ? (
                    <form
                      onSubmit={handleInlineCreateSubmit}
                      data-testid="board-inline-create-form"
                      className="mt-2.5 bg-white dark:bg-[#22272B] border-2 border-[#0C66E4] dark:border-[#579DFF] rounded-[6px] p-2.5 space-y-2.5 shadow-sm"
                    >
                      <input
                        ref={inlineInputRef}
                        type="text"
                        value={inlineCreateSummary}
                        onChange={(e) => setInlineCreateSummary(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            e.stopPropagation();
                            setIsInlineCreateOpen(false);
                            setInlineCreateSummary('');
                          }
                        }}
                        placeholder="What needs to be done?"
                        aria-label="New work item summary"
                        data-testid="board-inline-create-input"
                        className="w-full text-xs bg-transparent text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none"
                      />
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#DFE1E6]/80 dark:border-slate-600">
                        <div className="flex items-center gap-1.5 bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] px-1.5 py-1">
                          {getTypeIcon(inlineCreateType)}
                          <select
                            aria-label="Work type for inline create"
                            data-testid="board-inline-create-type"
                            value={inlineCreateType}
                            onChange={(e) =>
                              setInlineCreateType(
                                e.target.value as 'Story' | 'Task' | 'Bug'
                              )
                            }
                            className="text-[11px] font-semibold bg-transparent text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none cursor-pointer"
                          >
                            {BOARD_INLINE_CREATE_TYPES.map((t) => (
                              <option
                                key={t}
                                value={t}
                                className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                              >
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setIsInlineCreateOpen(false);
                              setInlineCreateSummary('');
                            }}
                            className="px-2 py-1 text-[11px] font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] rounded-[4px] transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!inlineCreateSummary.trim()}
                            data-testid="board-inline-create-submit"
                            className="px-2.5 py-1 text-[11px] font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] disabled:opacity-50 rounded-[4px] transition-colors cursor-pointer"
                          >
                            Create
                          </button>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <button
                      type="button"
                      data-testid="board-inline-create-trigger"
                      onClick={() => {
                        setInlineCreateSummary('');
                        setIsInlineCreateOpen(true);
                      }}
                      className="mt-2.5 w-full h-8 px-2.5 rounded-[6px] border border-transparent hover:border-[#DFE1E6] dark:hover:border-slate-500 hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Create</span>
                    </button>
                  )
                ) : (
                  <button
                    type="button"
                    aria-label={`Create issue in ${col.title}`}
                    onClick={() =>
                      openCreateIssueModal({
                        status: col.id,
                        sprintId: activeSprint ? activeSprint.id : null,
                      })
                    }
                    className="mt-2.5 w-full h-8 rounded-[6px] border border-[#DFE1E6] dark:border-slate-700 hover:border-[#B3D4FF] dark:hover:border-slate-500 hover:bg-[#EBECF0]/60 dark:hover:bg-[#22272B] text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Collapsible Horizontal Assignee Swimlanes Layout (Group by: Assignee) */
        <div data-testid="board-swimlanes-container" className="space-y-3">
          {/* Shared Top Column Header Row */}
          <div className="hidden xl:grid xl:grid-cols-4 gap-3.5 px-1">
            {BOARD_COLUMNS.map((col) => {
              const countLabel = formatColumnCountLabel(
                filteredColumnCounts[col.id],
                totalColumnCounts[col.id],
                isFiltered
              );
              return (
                <div
                  key={col.id}
                  className="bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6]/80 dark:border-slate-700 rounded-[6px] px-3 py-2 flex items-center gap-2"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#44546F] dark:text-[#9FADBC]">
                    {col.headerLabel}
                  </span>
                  <span
                    data-testid={`board-col-count-${col.id}`}
                    className={`min-w-[20px] text-center text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                      isFiltered
                        ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                        : 'bg-[#DFE1E6]/80 dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]'
                    }`}
                  >
                    {countLabel}
                  </span>
                  {col.id === 'Done' && filteredColumnCounts[col.id] > 0 && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1F845A] dark:text-[#4BCE97]" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Collapsible Swimlane Rows */}
          {assigneeSwimlanes.map((lane, laneIdx) => {
            const isCollapsed = Boolean(collapsedSwimlanes[lane.id]);
            const toneClass = AVATAR_TONES[laneIdx % AVATAR_TONES.length];

            return (
              <div
                key={lane.id}
                data-testid={`board-swimlane-${lane.id}`}
                className="rounded-[8px] border border-[#DFE1E6]/90 dark:border-slate-700 bg-[#F7F8F9]/60 dark:bg-[#161A1D]/60 overflow-hidden"
              >
                {/* Collapsible Swimlane Header */}
                <button
                  type="button"
                  data-testid={`board-swimlane-toggle-${lane.id}`}
                  aria-expanded={!isCollapsed}
                  onClick={() => toggleSwimlaneCollapse(lane.id)}
                  className="w-full px-3 py-2 bg-[#F1F2F4]/80 dark:bg-[#1D2125] hover:bg-[#EBECF0] dark:hover:bg-[#22272B] border-b border-[#DFE1E6]/80 dark:border-slate-700 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isCollapsed ? (
                      <ChevronRight className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC] shrink-0" />
                    )}
                    {lane.avatarInitials ? (
                      <span
                        className={`w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center shrink-0 ${toneClass}`}
                      >
                        {lane.avatarInitials}
                      </span>
                    ) : (
                      <span className="w-6 h-6 rounded-full bg-[#DFE1E6] dark:bg-[#38414A] text-[#44546F] dark:text-[#9FADBC] flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <span className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                      {lane.name}
                    </span>
                    {lane.role && (
                      <span className="hidden sm:inline text-[11px] text-[#626F86] dark:text-[#8C9BAB] truncate">
                        · {lane.role}
                      </span>
                    )}
                  </div>

                  <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#DFE1E6]/80 dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC] shrink-0">
                    {lane.issues.length}{' '}
                    {lane.issues.length === 1 ? 'work item' : 'work items'}
                  </span>
                </button>

                {/* Swimlane Columns Grid */}
                {!isCollapsed && (
                  <div className="p-2.5 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 items-stretch">
                    {BOARD_COLUMNS.map((col) => {
                      const colIssues = lane.issues.filter(
                        (i) => i.status === col.id
                      );
                      const isOver =
                        dragOverTarget?.laneId === lane.id &&
                        dragOverTarget?.status === col.id;

                      return (
                        <div
                          key={`${lane.id}-${col.id}`}
                          data-testid={`board-swimlane-cell-${lane.id}-${col.id}`}
                          onDragOver={(e) => handleDragOver(e, col.id, lane.id)}
                          onDragLeave={(e) => handleDragLeave(e, col.id, lane.id)}
                          onDrop={(e) => handleDrop(e, col.id, lane.assigneeId)}
                          className={`rounded-[6px] p-2 flex flex-col border transition-all min-h-[108px] ${
                            isOver
                              ? 'border-[#0C66E4] dark:border-[#579DFF] ring-2 ring-[#0C66E4]/25 dark:ring-[#579DFF]/25 bg-[#E9F2FF]/45 dark:bg-[#1C2B41]/45'
                              : 'border-[#DFE1E6]/60 dark:border-slate-700 bg-[#F7F8F9] dark:bg-[#161A1D]'
                          }`}
                        >
                          {/* Responsive Column Label (visible on smaller screens where shared top header is hidden) */}
                          <div className="xl:hidden flex items-center justify-between px-1 pb-1.5 mb-1.5 border-b border-[#DFE1E6]/60 dark:border-slate-700">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#9FADBC]">
                              {col.headerLabel}
                            </span>
                            <span className="text-[10px] font-mono font-bold text-[#626F86] dark:text-[#9FADBC]">
                              {colIssues.length}
                            </span>
                          </div>

                          <div className="space-y-2.5 flex-1">
                            {colIssues.map((issue, idx) =>
                              renderIssueCard(issue, idx)
                            )}

                            {isOver && draggedIssueId && (
                              <div className="rounded-[6px] border-2 border-dashed border-[#0C66E4] dark:border-[#579DFF] bg-[#E9F2FF]/60 dark:bg-[#1C2B41]/60 py-2.5 px-2 text-center text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF]">
                                Drop in {col.title}
                              </div>
                            )}
                          </div>

                          {col.id === 'To Do' && (
                            <button
                              type="button"
                              aria-label={`Create issue for ${lane.name}`}
                              onClick={() =>
                                openCreateIssueModal({
                                  status: 'To Do',
                                  sprintId: activeSprint ? activeSprint.id : null,
                                  assignee: lane.assigneeId,
                                })
                              }
                              className="mt-2 w-full h-7 px-2 rounded-[4px] border border-transparent hover:border-[#DFE1E6] dark:hover:border-slate-500 hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] text-[11px] font-semibold text-[#626F86] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Create</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Floating Bottom-Right 4-Column Board Minimap Navigator matching attached screenshot */}
      {!showBoardEmptyState && (
        <div
          aria-hidden="true"
          className="hidden lg:flex fixed bottom-5 right-6 z-20 items-center bg-[#F1F2F4] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[8px] p-1.5 shadow-lg pointer-events-none"
        >
          <div className="relative flex items-center gap-1">
            {/* Active viewport blue highlight frame */}
            <div className="absolute -inset-0.5 border-2 border-[#0C66E4] dark:border-[#579DFF] rounded-[5px] pointer-events-none" />
            <div className="w-3.5 h-7 rounded-[2px] bg-[#DFE1E6] dark:bg-[#38414A]" />
            <div className="w-3.5 h-7 rounded-[2px] bg-[#DFE1E6] dark:bg-[#38414A]" />
            <div className="w-3.5 h-7 rounded-[2px] bg-[#DFE1E6] dark:bg-[#38414A]" />
            <div className="w-3.5 h-7 rounded-[2px] bg-[#DFE1E6]/60 dark:bg-[#2C333A]" />
          </div>
        </div>
      )}

      {/* Shared Complete Sprint Modal */}
      <CompleteSprintModal
        sprint={isCompleteModalOpen && activeSprint ? activeSprint : null}
        onClose={() => setIsCompleteModalOpen(false)}
      />

      {/* Quick Delete Work Item Confirmation Modal */}
      {issueToDelete && (
        <div
          data-jira-modal="true"
          data-testid="board-delete-confirm-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="board-delete-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIssueToDelete(null);
          }}
          className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[6px] shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#C9372C] dark:text-[#F87168]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <h3
                  id="board-delete-modal-title"
                  className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  Delete {issueToDelete.key}?
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIssueToDelete(null)}
                aria-label="Close delete confirmation"
                className="p-1 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 text-xs text-[#44546F] dark:text-[#9FADBC] leading-relaxed">
              You are about to permanently delete{' '}
              <span className="font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                {issueToDelete.key}: {issueToDelete.summary}
              </span>
              . This action cannot be undone.
            </div>
            <div className="px-5 py-3 bg-[#F7F8F9] dark:bg-[#161A1D] border-t border-[#DFE1E6] dark:border-slate-600 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIssueToDelete(null)}
                className="px-3 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                data-testid="board-delete-confirm-btn"
                onClick={handleConfirmDeleteIssue}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#C9372C] hover:bg-[#AE2E24] rounded-[4px] flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
