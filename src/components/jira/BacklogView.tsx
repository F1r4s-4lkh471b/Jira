import React, { useState, useEffect, useRef } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  JiraIssue,
  IssueType,
  IssuePriority,
  IssueStatus,
  JiraSprint,
} from '../../types/jira';
import { JiraProjectHeader } from './JiraProjectHeader';
import {
  computeStoryPointBreakdown,
  filterBacklogWorkItems,
  hasActiveBacklogFilters,
} from '../../utils/backlogHelpers';
import { formatSprintDateRange } from '../../utils/sprintHelpers';
import {
  StartSprintModal,
  CompleteSprintModal,
  EditSprintModal,
  DeleteSprintModal,
} from './SprintModals';
import {
  Plus,
  Play,
  CheckSquare,
  Bookmark,
  Bug,
  Zap,
  CornerDownRight,
  ArrowUp,
  Equal,
  ArrowDown,
  ChevronDown,
  ChevronRight,
  Layers,
  FolderPlus,
  Search,
  X,
  MoreHorizontal,
  GripVertical,
  Trash2,
  ArrowUpToLine,
  ArrowDownToLine,
  ArrowRightLeft,
  Check,
  UserX,
  Pencil,
  Calendar,
} from 'lucide-react';

const STATUS_OPTIONS: IssueStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];
const INLINE_CREATE_TYPES: Array<'Story' | 'Task' | 'Bug'> = ['Story', 'Task', 'Bug'];

export const BacklogView: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    projectSprints,
    epics,
    openCreateIssueModal,
    openWorkItem,
    createWorkItem,
    updateWorkItem,
    deleteWorkItem,
    createSprint,
    moveWorkItemToSprint,
    showToast,
    setProjectModalOpen,
    setActiveView,
  } = useJiraState();

  // Toolbar Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState<string[]>([]);
  const [workTypeFilter, setWorkTypeFilter] = useState<'all' | IssueType>('all');
  const [selectedEpicId, setSelectedEpicId] = useState<string | null>(null);
  const [showEpicsPanel, setShowEpicsPanel] = useState(true);

  // Collapsible Containers State (keyed by sprint.id or 'backlog')
  const [collapsedContainers, setCollapsedContainers] = useState<Record<string, boolean>>({});

  // HTML5 Drag & Drop State
  const [draggedItemId, setDraggedItemId] = useState<string | null>(null);
  const [dragOverContainerId, setDragOverContainerId] = useState<string | null>(null);
  const [dragOverRow, setDragOverRow] = useState<{
    id: string;
    position: 'before' | 'after';
  } | null>(null);

  // Row Actions "..." Dropdown State
  const [openMenuIssueId, setOpenMenuIssueId] = useState<string | null>(null);
  const [menuOpenUpward, setMenuOpenUpward] = useState(false);

  // Inline Status Dropdown State
  const [editingStatusIssueId, setEditingStatusIssueId] = useState<string | null>(null);
  const [statusOpenUpward, setStatusOpenUpward] = useState(false);

  // Inline Story Points Edit State
  const [editingSpIssueId, setEditingSpIssueId] = useState<string | null>(null);
  const [editingSpValue, setEditingSpValue] = useState<string>('');

  // Inline Quick Create State (keyed by sprint.id or 'backlog')
  const [inlineCreateContainer, setInlineCreateContainer] = useState<string | null>(null);
  const [inlineCreateType, setInlineCreateType] = useState<'Story' | 'Task' | 'Bug'>('Story');
  const [inlineCreateSummary, setInlineCreateSummary] = useState('');
  const inlineInputRef = useRef<HTMLInputElement | null>(null);

  // Sprint Lifecycle Modals & Header "..." Menu State
  const [sprintToStart, setSprintToStart] = useState<JiraSprint | null>(null);
  const [sprintToComplete, setSprintToComplete] = useState<JiraSprint | null>(null);
  const [sprintToEdit, setSprintToEdit] = useState<JiraSprint | null>(null);
  const [sprintToDelete, setSprintToDelete] = useState<JiraSprint | null>(null);
  const [openSprintMenuId, setOpenSprintMenuId] = useState<string | null>(null);

  // Close floating menus on outside click or Escape
  useEffect(() => {
    if (!openMenuIssueId && !editingStatusIssueId && !openSprintMenuId) return;

    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('[data-backlog-popover="true"]') ||
        target.closest('[data-backlog-popover-trigger="true"]')
      ) {
        return;
      }
      setOpenMenuIssueId(null);
      setEditingStatusIssueId(null);
      setOpenSprintMenuId(null);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenuIssueId(null);
        setEditingStatusIssueId(null);
        setOpenSprintMenuId(null);
      }
    };

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenuIssueId, editingStatusIssueId, openSprintMenuId]);

  // Focus inline quick-create input when opened
  useEffect(() => {
    if (inlineCreateContainer && inlineInputRef.current) {
      inlineInputRef.current.focus();
    }
  }, [inlineCreateContainer]);

  if (!activeProject) {
    return (
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] flex items-center justify-center mx-auto">
          <FolderPlus className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]">
          No active project in workspace
        </h3>
        <p className="text-xs text-[#44546F] dark:text-[#9FADBC] max-w-md mx-auto leading-relaxed">
          Start by creating a new Jira project (Scrum or Kanban) so you can build your Product Backlog, Epics, Stories, and Sprints.
        </p>
        <button
          type="button"
          onClick={() => setProjectModalOpen(true)}
          className="px-4 py-2 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] transition-colors cursor-pointer"
        >
          + Create project
        </button>
      </div>
    );
  }

  const filterCriteria = {
    searchQuery,
    assigneeIds: selectedAssigneeIds,
    workType: workTypeFilter,
    epicId: selectedEpicId,
  };
  const filtersActive = hasActiveBacklogFilters(filterCriteria);

  // All non-archived, non-epic work items (unfiltered baseline for counts)
  const allWorkItemsInProject = projectIssues.filter(
    (i) =>
      i.type !== 'Epic' &&
      !i.archivedInCompletedSprint &&
      (i.type !== 'Sub-task' || workTypeFilter === 'Sub-task')
  );

  // Filtered work items rendered across Sprints & Backlog
  const filteredWorkItems = filterBacklogWorkItems(projectIssues, filterCriteria);

  // Active sprint(s) first, then planned sprint(s)
  const openSprints = projectSprints
    .filter((s) => s.status !== 'completed')
    .sort((a, b) => {
      if (a.status === 'active' && b.status !== 'active') return -1;
      if (a.status !== 'active' && b.status === 'active') return 1;
      return 0;
    });

  const backlogIssues = filteredWorkItems
    .filter((i) => i.sprintId === null)
    .sort((a, b) => a.order - b.order);

  const toggleContainerCollapse = (containerKey: string) => {
    setCollapsedContainers((prev) => ({
      ...prev,
      [containerKey]: !prev[containerKey],
    }));
  };

  const toggleAssigneeFilter = (assigneeId: string) => {
    setSelectedAssigneeIds((prev) =>
      prev.includes(assigneeId)
        ? prev.filter((id) => id !== assigneeId)
        : [...prev, assigneeId]
    );
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedAssigneeIds([]);
    setWorkTypeFilter('all');
    setSelectedEpicId(null);
  };

  const handleCreateSprintClick = () => {
    const created = createSprint(activeProject.id);
    if (created) {
      showToast({
        message: `Sprint "${created.name}" created`,
        tone: 'success',
      });
    }
  };

  const hasActiveSprint = openSprints.some((s) => s.status === 'active');

  const handleOpenInlineCreate = (containerKey: string) => {
    setCollapsedContainers((prev) => ({ ...prev, [containerKey]: false }));
    setInlineCreateContainer(containerKey);
    setInlineCreateSummary('');
  };

  const handleInlineCreateSubmit = (
    e: React.FormEvent,
    targetSprintId: string | null
  ) => {
    e.preventDefault();
    const trimmed = inlineCreateSummary.trim();
    if (!trimmed) return;

    createWorkItem({
      projectId: activeProject.id,
      type: inlineCreateType,
      summary: trimmed,
      sprintId: targetSprintId,
      epicId:
        selectedEpicId && selectedEpicId !== 'no-epic' ? selectedEpicId : null,
      status: 'To Do',
    });

    setInlineCreateSummary('');
    inlineInputRef.current?.focus();
  };

  const startEditingStoryPoints = (issue: JiraIssue, e: React.MouseEvent) => {
    e.stopPropagation();
    setOpenMenuIssueId(null);
    setEditingStatusIssueId(null);
    setEditingSpIssueId(issue.id);
    setEditingSpValue(
      issue.storyPoints !== null && issue.storyPoints !== undefined
        ? String(issue.storyPoints)
        : ''
    );
  };

  const commitStoryPointsEdit = (issue: JiraIssue) => {
    if (editingSpIssueId !== issue.id) return;
    const trimmed = editingSpValue.trim();
    if (trimmed === '') {
      if (issue.storyPoints !== null) {
        updateWorkItem(issue.id, { storyPoints: null });
      }
    } else {
      const parsed = Number(trimmed);
      if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 999) {
        if (parsed !== issue.storyPoints) {
          updateWorkItem(issue.id, { storyPoints: parsed });
        }
      }
    }
    setEditingSpIssueId(null);
  };

  // Drag & Drop Handlers
  const clearDragState = () => {
    setDraggedItemId(null);
    setDragOverContainerId(null);
    setDragOverRow(null);
  };

  const handleRowDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    issue: JiraIssue
  ) => {
    setDraggedItemId(issue.id);
    e.dataTransfer.setData('text/plain', issue.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleContainerDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    containerKey: string
  ) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverContainerId !== containerKey) {
      setDragOverContainerId(containerKey);
    }
  };

  const handleContainerDragLeave = (
    e: React.DragEvent<HTMLDivElement>,
    containerKey: string
  ) => {
    const related = e.relatedTarget as Node | null;
    if (related && e.currentTarget.contains(related)) return;
    if (dragOverContainerId === containerKey) {
      setDragOverContainerId(null);
    }
  };

  const handleContainerDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetSprintId: string | null
  ) => {
    e.preventDefault();
    const itemId = draggedItemId || e.dataTransfer.getData('text/plain');
    clearDragState();
    if (!itemId) return;
    moveWorkItemToSprint(itemId, targetSprintId);
  };

  const handleRowDragOver = (
    e: React.DragEvent<HTMLDivElement>,
    issue: JiraIssue,
    containerKey: string
  ) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverContainerId !== containerKey) {
      setDragOverContainerId(containerKey);
    }
    if (issue.id === draggedItemId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const position: 'before' | 'after' =
      e.clientY - rect.top < rect.height / 2 ? 'before' : 'after';
    if (
      !dragOverRow ||
      dragOverRow.id !== issue.id ||
      dragOverRow.position !== position
    ) {
      setDragOverRow({ id: issue.id, position });
    }
  };

  const handleRowDrop = (
    e: React.DragEvent<HTMLDivElement>,
    targetIssue: JiraIssue,
    targetSprintId: string | null,
    targetRowIndex: number
  ) => {
    e.preventDefault();
    e.stopPropagation();
    const itemId = draggedItemId || e.dataTransfer.getData('text/plain');
    const dropPos =
      dragOverRow && dragOverRow.id === targetIssue.id
        ? dragOverRow.position
        : 'before';
    clearDragState();

    if (!itemId || itemId === targetIssue.id) return;

    // Compute exact insertion index within peer list (excluding dragged item)
    const fullTargetPeers = projectIssues
      .filter(
        (i) =>
          i.projectId === activeProject.id &&
          i.id !== itemId &&
          i.sprintId === targetSprintId &&
          i.type !== 'Epic' &&
          i.type !== 'Sub-task' &&
          !i.archivedInCompletedSprint
      )
      .sort((a, b) => a.order - b.order);

    const peerIdx = fullTargetPeers.findIndex((i) => i.id === targetIssue.id);
    const baseIdx = peerIdx !== -1 ? peerIdx : targetRowIndex;
    const targetIndex = dropPos === 'after' ? baseIdx + 1 : baseIdx;

    moveWorkItemToSprint(itemId, targetSprintId, targetIndex);
  };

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
          <span
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#C9372C] dark:text-[#F87168] bg-[#FFECEB] dark:bg-[#42221F] px-1.5 py-0.5 rounded-[3px]"
            title={`Priority: ${priority}`}
          >
            <ArrowUp className="w-3 h-3" />
            {priority}
          </span>
        );
      case 'Medium':
        return (
          <span
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#E56910] dark:text-[#FEA362] bg-[#FFF3EB] dark:bg-[#332E1B] px-1.5 py-0.5 rounded-[3px]"
            title="Priority: Medium"
          >
            <Equal className="w-3 h-3" />
            Medium
          </span>
        );
      case 'Low':
      case 'Lowest':
        return (
          <span
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#0C66E4] dark:text-[#579DFF] bg-[#E9F2FF] dark:bg-[#1C2B41] px-1.5 py-0.5 rounded-[3px]"
            title={`Priority: ${priority}`}
          >
            <ArrowDown className="w-3 h-3" />
            {priority}
          </span>
        );
    }
  };

  const getStatusBadgeClasses = (status: IssueStatus) => {
    switch (status) {
      case 'To Do':
        return 'bg-[#DFE1E6] text-[#44546F] dark:bg-[#2C333A] dark:text-[#9FADBC] hover:bg-[#D0D4DC] dark:hover:bg-[#38414A]';
      case 'In Progress':
      case 'In Review':
        return 'bg-[#E9F2FF] text-[#0C66E4] dark:bg-[#1C2B41] dark:text-[#579DFF] hover:bg-[#CCE0FF] dark:hover:bg-[#243854]';
      case 'Done':
        return 'bg-[#DCFFF1] text-[#1F845A] dark:bg-[#1C3329] dark:text-[#4BCE97] hover:bg-[#BAF3DB] dark:hover:bg-[#214536]';
    }
  };

  const getEpicTitle = (epicId: string | null) => {
    if (!epicId) return null;
    const found = epics.find((e) => e.id === epicId);
    return found ? found.summary : null;
  };

  const renderStoryPointPills = (issues: JiraIssue[], testIdPrefix: string) => {
    const breakdown = computeStoryPointBreakdown(issues);
    return (
      <div
        className="flex items-center gap-1"
        data-testid={`sp-pills-${testIdPrefix}`}
      >
        <span
          className="min-w-[22px] text-center text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#DFE1E6] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]"
          title={`To Do: ${breakdown.toDo} Story Points`}
          data-testid={`sp-todo-${testIdPrefix}`}
        >
          {breakdown.toDo}
        </span>
        <span
          className="min-w-[22px] text-center text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]"
          title={`In Progress / In Review: ${breakdown.inProgress} Story Points`}
          data-testid={`sp-inprogress-${testIdPrefix}`}
        >
          {breakdown.inProgress}
        </span>
        <span
          className="min-w-[22px] text-center text-[11px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#DCFFF1] dark:bg-[#1C3329] text-[#1F845A] dark:text-[#4BCE97]"
          title={`Done: ${breakdown.done} Story Points`}
          data-testid={`sp-done-${testIdPrefix}`}
        >
          {breakdown.done}
        </span>
      </div>
    );
  };

  const renderInlineQuickCreate = (
    containerKey: string,
    targetSprintId: string | null
  ) => {
    const isOpen = inlineCreateContainer === containerKey;
    const testIdSuffix = containerKey === 'backlog' ? 'backlog' : containerKey;

    if (!isOpen) {
      return (
        <div className="px-3 py-2 bg-white dark:bg-[#22272B] border-t border-[#DFE1E6] dark:border-slate-600 rounded-b-[4px]">
          <button
            type="button"
            data-testid={`inline-create-trigger-${testIdSuffix}`}
            onClick={() => handleOpenInlineCreate(containerKey)}
            className="w-full text-left px-1.5 py-1 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:text-[#0C66E4] dark:hover:text-[#579DFF] hover:bg-[#F7F8F9] dark:hover:bg-[#282E33] rounded-[3px] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create work item</span>
          </button>
        </div>
      );
    }

    return (
      <form
        onSubmit={(e) => handleInlineCreateSubmit(e, targetSprintId)}
        data-testid={`inline-create-form-${testIdSuffix}`}
        className="px-3 py-2 bg-[#F7F8F9] dark:bg-[#1D2125] border-t-2 border-t-[#0C66E4] dark:border-t-[#579DFF] rounded-b-[4px] flex flex-wrap items-center gap-2"
      >
        <div className="flex items-center gap-1.5 bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] px-2 py-1">
          {getTypeIcon(inlineCreateType)}
          <select
            aria-label="Work type for quick create"
            data-testid={`inline-create-type-${testIdSuffix}`}
            value={inlineCreateType}
            onChange={(e) =>
              setInlineCreateType(e.target.value as 'Story' | 'Task' | 'Bug')
            }
            className="text-xs font-semibold bg-transparent text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none cursor-pointer"
          >
            {INLINE_CREATE_TYPES.map((t) => (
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

        <input
          ref={inlineInputRef}
          type="text"
          value={inlineCreateSummary}
          onChange={(e) => setInlineCreateSummary(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              setInlineCreateContainer(null);
              setInlineCreateSummary('');
            }
          }}
          placeholder="What needs to be done? Press Enter to create..."
          aria-label="New work item summary"
          data-testid={`inline-create-input-${testIdSuffix}`}
          className="flex-1 min-w-[200px] px-2.5 py-1.5 text-xs bg-white dark:bg-[#22272B] border border-[#0C66E4] dark:border-[#579DFF] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] rounded-[4px] focus:outline-none"
        />

        <div className="flex items-center gap-1.5">
          <button
            type="submit"
            disabled={!inlineCreateSummary.trim()}
            data-testid={`inline-create-submit-${testIdSuffix}`}
            className="px-3 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] disabled:opacity-50 rounded-[4px] transition-colors cursor-pointer"
          >
            Create
          </button>
          <button
            type="button"
            onClick={() => {
              setInlineCreateContainer(null);
              setInlineCreateSummary('');
            }}
            className="px-2 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] rounded-[4px] transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  };

  const renderIssueRow = (
    issue: JiraIssue,
    index: number,
    containerKey: string,
    containerSprintId: string | null
  ) => {
    const epicTitle = getEpicTitle(issue.epicId);
    const childSubtasks = projectIssues.filter((s) => s.parentId === issue.id);
    const assigneeUser = state.users.find(
      (u) => u.id === issue.assignee || u.name === issue.assignee
    );

    const isDragging = draggedItemId === issue.id;
    const isDropBefore =
      dragOverRow?.id === issue.id && dragOverRow.position === 'before';
    const isDropAfter =
      dragOverRow?.id === issue.id && dragOverRow.position === 'after';
    const isMenuOpen = openMenuIssueId === issue.id;
    const isStatusOpen = editingStatusIssueId === issue.id;
    const isEditingSp = editingSpIssueId === issue.id;

    return (
      <div
        key={issue.id}
        draggable
        data-testid={`backlog-row-${issue.key}`}
        onDragStart={(e) => handleRowDragStart(e, issue)}
        onDragEnd={clearDragState}
        onDragOver={(e) => handleRowDragOver(e, issue, containerKey)}
        onDrop={(e) => handleRowDrop(e, issue, containerSprintId, index)}
        className={`group relative flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-[#22272B] hover:bg-[#F7F8F9] dark:hover:bg-[#282E33] border-b border-[#DFE1E6] dark:border-slate-600 last:border-b-0 transition-colors text-xs ${
          isDragging ? 'opacity-45 bg-[#E9F2FF]/40 dark:bg-[#1C2B41]/40' : ''
        } ${
          isDropBefore
            ? 'border-t-2 border-t-[#0C66E4] dark:border-t-[#579DFF]'
            : ''
        } ${
          isDropAfter
            ? 'border-b-2 border-b-[#0C66E4] dark:border-b-[#579DFF]'
            : ''
        }`}
      >
        {/* Left side: Drag handle + Type Icon + Clickable Key & Summary + Epic Badge + Subtasks */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span
            className="text-[#8590A2] dark:text-[#738496] opacity-50 group-hover:opacity-100 cursor-grab active:cursor-grabbing shrink-0"
            title="Drag to reorder or move to another sprint"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </span>

          {getTypeIcon(issue.type)}

          <button
            type="button"
            onClick={() => openWorkItem(issue.id)}
            data-testid={`backlog-row-open-${issue.key}`}
            className="flex items-center gap-2 min-w-0 text-left flex-1 cursor-pointer focus:outline-none"
          >
            <span
              className={`font-mono text-[11px] font-semibold shrink-0 hover:underline ${
                issue.status === 'Done'
                  ? 'line-through text-[#626F86] dark:text-[#8C9BAB]'
                  : 'text-[#44546F] dark:text-[#9FADBC]'
              }`}
            >
              {issue.key}
            </span>
            <span className="font-medium text-[#172B4D] dark:text-[#DEE4EA] truncate group-hover:text-[#0C66E4] dark:group-hover:text-[#579DFF] transition-colors">
              {issue.summary}
            </span>
          </button>

          {epicTitle && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#F3F0FF] dark:bg-[#2B273F] text-[#6E5DC6] dark:text-[#9F8FEF] shrink-0 max-w-[140px] truncate">
              {epicTitle}
            </span>
          )}

          {childSubtasks.length > 0 && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC] shrink-0">
              {childSubtasks.length} sub-task{childSubtasks.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {/* Right side: Inline Status, Inline Story Points, Priority, Assignee, "..." Actions Menu */}
        <div
          className="flex items-center gap-1.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Inline Editable Status Pill */}
          <div className="relative">
            <button
              type="button"
              data-backlog-popover-trigger="true"
              data-testid={`backlog-status-btn-${issue.key}`}
              onClick={(e) => {
                e.stopPropagation();
                setOpenMenuIssueId(null);
                setEditingSpIssueId(null);
                const rect = e.currentTarget.getBoundingClientRect();
                setStatusOpenUpward(rect.bottom + 170 > window.innerHeight);
                setEditingStatusIssueId(isStatusOpen ? null : issue.id);
              }}
              title="Click to change status"
              className={`inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-[3px] transition-colors cursor-pointer ${getStatusBadgeClasses(
                issue.status
              )}`}
            >
              <span>{issue.status}</span>
              <ChevronDown className="w-2.5 h-2.5 opacity-75" />
            </button>

            {isStatusOpen && (
              <div
                data-backlog-popover="true"
                data-testid={`backlog-status-menu-${issue.key}`}
                className={`absolute right-0 z-30 w-36 bg-white dark:bg-[#282E33] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-lg py-1 ${
                  statusOpenUpward ? 'bottom-full mb-1' : 'top-full mt-1'
                }`}
              >
                {STATUS_OPTIONS.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateWorkItem(issue.id, { status: st });
                      setEditingStatusIssueId(null);
                    }}
                    className="w-full px-2.5 py-1.5 text-left flex items-center justify-between hover:bg-[#F7F8F9] dark:hover:bg-[#323940] cursor-pointer"
                  >
                    <span
                      className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-[3px] ${getStatusBadgeClasses(
                        st
                      )}`}
                    >
                      {st}
                    </span>
                    {issue.status === st && (
                      <Check className="w-3 h-3 text-[#0C66E4] dark:text-[#579DFF]" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Inline Editable Story Points Pill */}
          {isEditingSp ? (
            <input
              type="number"
              min={0}
              max={999}
              autoFocus
              aria-label={`Edit story points for ${issue.key}`}
              data-testid={`backlog-sp-input-${issue.key}`}
              value={editingSpValue}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => setEditingSpValue(e.target.value)}
              onBlur={() => commitStoryPointsEdit(issue)}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === 'Enter') {
                  commitStoryPointsEdit(issue);
                } else if (e.key === 'Escape') {
                  setEditingSpIssueId(null);
                }
              }}
              className="w-12 text-center font-mono text-[11px] font-bold bg-white dark:bg-[#1D2125] border border-[#0C66E4] dark:border-[#579DFF] text-[#172B4D] dark:text-[#DEE4EA] rounded-full px-1.5 py-0.5 focus:outline-none"
            />
          ) : (
            <button
              type="button"
              data-testid={`backlog-sp-btn-${issue.key}`}
              onClick={(e) => startEditingStoryPoints(issue, e)}
              title="Click to edit Story Points"
              className="min-w-[28px] text-center font-mono text-[11px] font-bold bg-[#DFE1E6]/85 dark:bg-[#2C333A] hover:bg-[#CCE0FF] dark:hover:bg-[#1C2B41] text-[#172B4D] dark:text-[#DEE4EA] hover:text-[#0C66E4] dark:hover:text-[#579DFF] rounded-full px-2 py-0.5 transition-colors cursor-pointer"
            >
              {issue.storyPoints !== null && issue.storyPoints !== undefined
                ? issue.storyPoints
                : '-'}
            </button>
          )}

          {/* Priority Badge */}
          {getPriorityIcon(issue.priority)}

          {/* Assignee Avatar */}
          {issue.assignee ? (
            <div
              className="w-6 h-6 rounded-full bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] text-[10px] font-bold flex items-center justify-center shrink-0"
              title={`Assignee: ${assigneeUser?.name || issue.assignee}`}
            >
              {assigneeUser?.avatarInitials ||
                issue.assignee.slice(0, 2).toUpperCase()}
            </div>
          ) : (
            <div
              className="w-6 h-6 rounded-full bg-[#F1F2F4] dark:bg-[#2C333A] border border-dashed border-[#8590A2] dark:border-[#738496] text-[#626F86] dark:text-[#9FADBC] text-[10px] flex items-center justify-center shrink-0"
              title="Unassigned"
            >
              ?
            </div>
          )}

          {/* Row "..." Actions Menu */}
          <div className="relative">
            <button
              type="button"
              data-backlog-popover-trigger="true"
              data-testid={`backlog-row-menu-btn-${issue.key}`}
              aria-label={`Actions for ${issue.key}`}
              onClick={(e) => {
                e.stopPropagation();
                setEditingStatusIssueId(null);
                setEditingSpIssueId(null);
                const rect = e.currentTarget.getBoundingClientRect();
                setMenuOpenUpward(rect.bottom + 240 > window.innerHeight);
                setOpenMenuIssueId(isMenuOpen ? null : issue.id);
              }}
              className="p-1 rounded-[3px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] transition-colors cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <div
                data-backlog-popover="true"
                data-testid={`backlog-row-menu-${issue.key}`}
                className={`absolute right-0 z-40 w-52 bg-white dark:bg-[#282E33] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-xl py-1 text-xs ${
                  menuOpenUpward ? 'bottom-full mb-1' : 'top-full mt-1'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    moveWorkItemToSprint(issue.id, null, 0);
                    setOpenMenuIssueId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F7F8F9] dark:hover:bg-[#323940] flex items-center gap-2 cursor-pointer"
                >
                  <ArrowUpToLine className="w-3.5 h-3.5 text-[#44546F] dark:text-[#9FADBC]" />
                  <span>Move to top of backlog</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    moveWorkItemToSprint(issue.id, null);
                    setOpenMenuIssueId(null);
                  }}
                  className="w-full px-3 py-1.5 text-left text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F7F8F9] dark:hover:bg-[#323940] flex items-center gap-2 cursor-pointer"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5 text-[#44546F] dark:text-[#9FADBC]" />
                  <span>Move to bottom of backlog</span>
                </button>

                {openSprints.filter((sp) => sp.id !== issue.sprintId).length > 0 && (
                  <div className="my-1 border-t border-[#DFE1E6] dark:border-slate-600 pt-1">
                    {openSprints
                      .filter((sp) => sp.id !== issue.sprintId)
                      .map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveWorkItemToSprint(issue.id, sp.id);
                            setOpenMenuIssueId(null);
                          }}
                          className="w-full px-3 py-1.5 text-left text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] hover:text-[#0C66E4] dark:hover:text-[#579DFF] flex items-center gap-2 cursor-pointer"
                        >
                          <ArrowRightLeft className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">Move to {sp.name}</span>
                        </button>
                      ))}
                  </div>
                )}

                {(issue.type === 'Story' || issue.type === 'Task') && (
                  <div className="my-1 border-t border-[#DFE1E6] dark:border-slate-600 pt-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuIssueId(null);
                        openCreateIssueModal({
                          type: 'Sub-task',
                          parentId: issue.id,
                          sprintId: issue.sprintId,
                        });
                      }}
                      className="w-full px-3 py-1.5 text-left text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F7F8F9] dark:hover:bg-[#323940] flex items-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#44546F] dark:text-[#9FADBC]" />
                      <span>Add sub-task</span>
                    </button>
                  </div>
                )}

                <div className="my-1 border-t border-[#DFE1E6] dark:border-slate-600 pt-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuIssueId(null);
                      deleteWorkItem(issue.id);
                      showToast({
                        message: `Work item ${issue.key} deleted`,
                        tone: 'info',
                      });
                    }}
                    className="w-full px-3 py-1.5 text-left text-[#C9372C] dark:text-[#F87168] hover:bg-[#FFECEB] dark:hover:bg-[#42221F] flex items-center gap-2 font-medium cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Shared Official Jira Project Header & View Switcher Tabs */}
      <JiraProjectHeader
        titleOverride="Backlog"
        activeTab="backlog"
        rightActions={
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowEpicsPanel((prev) => !prev)}
              className={`h-8 px-2.5 text-xs font-semibold rounded-[4px] border flex items-center gap-1.5 transition-colors cursor-pointer ${
                showEpicsPanel
                  ? 'bg-[#F3F0FF] dark:bg-[#2B273F] text-[#6E5DC6] dark:text-[#9F8FEF] border-[#6E5DC6]/40 dark:border-[#9F8FEF]/40'
                  : 'bg-white dark:bg-[#22272B] text-[#44546F] dark:text-[#9FADBC] border-[#DFE1E6] dark:border-slate-600 hover:bg-[#F7F8F9] dark:hover:bg-[#282E33]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Epics ({epics.length})</span>
            </button>

            <button
              type="button"
              onClick={() => openCreateIssueModal({ type: 'Epic' })}
              className="h-8 px-2.5 text-xs font-semibold text-[#6E5DC6] dark:text-[#9F8FEF] bg-[#F3F0FF] dark:bg-[#2B273F] hover:bg-[#E8E2FF] dark:hover:bg-[#352C63] rounded-[4px] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>+ Create Epic</span>
            </button>
          </div>
        }
      />

      {/* Live Backlog Filter Toolbar */}
      <div
        data-testid="backlog-filter-toolbar"
        className="flex flex-wrap items-center justify-between gap-2.5 bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] px-3 py-2"
      >
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Search Input */}
          <div className="relative w-full sm:w-56">
            <Search className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search backlog"
              aria-label="Search backlog"
              data-testid="backlog-search-input"
              className="w-full h-8 pl-8 pr-7 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] rounded-[4px] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#626F86] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Assignee Avatar Stack */}
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Filter by assignee"
          >
            {state.users.map((user) => {
              const isSelected = selectedAssigneeIds.includes(user.id);
              return (
                <button
                  key={user.id}
                  type="button"
                  data-testid={`backlog-assignee-filter-${user.id}`}
                  onClick={() => toggleAssigneeFilter(user.id)}
                  title={`Filter by ${user.name}`}
                  aria-pressed={isSelected}
                  className={`w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] ring-2 ring-[#0C66E4] dark:ring-[#85B8FF] ring-offset-1 ring-offset-white dark:ring-offset-[#22272B] scale-105'
                      : 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#CCE0FF] dark:hover:bg-[#243854]'
                  }`}
                >
                  {user.avatarInitials}
                </button>
              );
            })}
            <button
              type="button"
              data-testid="backlog-assignee-filter-unassigned"
              onClick={() => toggleAssigneeFilter('unassigned')}
              title="Filter by Unassigned"
              aria-pressed={selectedAssigneeIds.includes('unassigned')}
              className={`w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center border border-dashed transition-all cursor-pointer ${
                selectedAssigneeIds.includes('unassigned')
                  ? 'bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#1D2125] border-[#0C66E4] ring-2 ring-[#0C66E4] dark:ring-[#85B8FF] ring-offset-1 ring-offset-white dark:ring-offset-[#22272B]'
                  : 'bg-[#F1F2F4] dark:bg-[#2C333A] text-[#626F86] dark:text-[#9FADBC] border-[#8590A2] dark:border-[#738496] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A]'
              }`}
            >
              <UserX className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Work Type Dropdown */}
          <select
            aria-label="Filter by work type"
            data-testid="backlog-type-filter"
            value={workTypeFilter}
            onChange={(e) =>
              setWorkTypeFilter(e.target.value as 'all' | IssueType)
            }
            className={`h-8 px-2.5 text-xs font-medium rounded-[4px] border focus:outline-none cursor-pointer ${
              workTypeFilter !== 'all'
                ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] border-[#0C66E4] dark:border-[#579DFF]'
                : 'bg-[#F7F8F9] dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] border-[#DFE1E6] dark:border-[#738496]'
            }`}
          >
            <option value="all">Type: All</option>
            <option value="Story">Story</option>
            <option value="Task">Task</option>
            <option value="Bug">Bug</option>
            <option value="Sub-task">Sub-task</option>
          </select>

          {/* Epic Filter Dropdown */}
          <select
            aria-label="Filter by epic"
            data-testid="backlog-epic-filter"
            value={selectedEpicId ?? ''}
            onChange={(e) =>
              setSelectedEpicId(e.target.value ? e.target.value : null)
            }
            className={`h-8 px-2.5 text-xs font-medium rounded-[4px] border focus:outline-none cursor-pointer max-w-[190px] ${
              selectedEpicId !== null
                ? 'bg-[#F3F0FF] dark:bg-[#2B273F] text-[#6E5DC6] dark:text-[#9F8FEF] border-[#6E5DC6] dark:border-[#9F8FEF]'
                : 'bg-[#F7F8F9] dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] border-[#DFE1E6] dark:border-[#738496]'
            }`}
          >
            <option value="">Epic: All</option>
            <option value="no-epic">No epic</option>
            {epics.map((ep) => (
              <option key={ep.id} value={ep.id}>
                {ep.key}: {ep.summary}
              </option>
            ))}
          </select>

          {/* Clear Filters Button */}
          {filtersActive && (
            <button
              type="button"
              data-testid="backlog-clear-filters-btn"
              onClick={handleClearFilters}
              className="h-8 px-2.5 text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] rounded-[4px] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Clear filters</span>
            </button>
          )}
        </div>

        {filtersActive && (
          <span
            data-testid="backlog-filter-count"
            className="text-[11px] font-medium text-[#626F86] dark:text-[#9FADBC]"
          >
            Showing {filteredWorkItems.length} of {allWorkItemsInProject.length}{' '}
            work items
          </span>
        )}
      </div>

      {/* Main Content Layout: Epics Panel + Sprints & Backlog Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Epics Panel */}
        {showEpicsPanel && (
          <div className="lg:col-span-3 bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#DFE1E6] dark:border-slate-600 pb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                <Zap className="w-3.5 h-3.5 text-[#6E5DC6] dark:text-[#9F8FEF]" />
                <span>Epics</span>
              </div>
              <button
                type="button"
                onClick={() => openCreateIssueModal({ type: 'Epic' })}
                className="text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
              >
                + Create Epic
              </button>
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setSelectedEpicId(null)}
                className={`w-full text-left px-2.5 py-1.5 rounded-[4px] text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                  selectedEpicId === null
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                    : 'text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B]'
                }`}
              >
                <span>All work items</span>
                <span className="font-mono text-[11px]">
                  {allWorkItemsInProject.length}
                </span>
              </button>

              {epics.length === 0 ? (
                <div className="p-3 bg-white dark:bg-[#22272B] rounded-[4px] border border-dashed border-[#DFE1E6] dark:border-slate-600 text-[11px] text-[#626F86] dark:text-[#9FADBC] text-center space-y-1.5">
                  <p>No Epics created yet.</p>
                  <button
                    type="button"
                    onClick={() => openCreateIssueModal({ type: 'Epic' })}
                    className="text-[#6E5DC6] dark:text-[#9F8FEF] font-semibold hover:underline cursor-pointer"
                  >
                    + Create your first Epic
                  </button>
                </div>
              ) : (
                epics.map((epic) => {
                  const linkedCount = projectIssues.filter(
                    (i) => i.epicId === epic.id && !i.archivedInCompletedSprint
                  ).length;
                  const isSelected = selectedEpicId === epic.id;

                  return (
                    <div
                      key={epic.id}
                      className={`p-2 rounded-[4px] border transition-colors ${
                        isSelected
                          ? 'bg-[#F3F0FF] dark:bg-[#2B273F] border-[#6E5DC6] dark:border-[#9F8FEF]'
                          : 'bg-white dark:bg-[#22272B] border-[#DFE1E6] dark:border-slate-600 hover:bg-[#F7F8F9] dark:hover:bg-[#282E33]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedEpicId(isSelected ? null : epic.id)
                          }
                          className="text-left flex-1 min-w-0 cursor-pointer"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="font-mono text-[10px] font-bold text-[#6E5DC6] dark:text-[#9F8FEF] shrink-0 whitespace-nowrap">
                              {epic.key}
                            </span>
                            <span className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                              {epic.summary}
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => openWorkItem(epic.id)}
                          className="text-[10px] text-[#0C66E4] dark:text-[#579DFF] hover:underline shrink-0 cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#626F86] dark:text-[#9FADBC]">
                        <span>{linkedCount} linked item(s)</span>
                        <button
                          type="button"
                          onClick={() =>
                            openCreateIssueModal({
                              type: 'Story',
                              epicId: epic.id,
                            })
                          }
                          className="text-[#6E5DC6] dark:text-[#9F8FEF] font-semibold hover:underline cursor-pointer"
                        >
                          + Add Story
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Sprints + Product Backlog Column */}
        <div
          className={`${
            showEpicsPanel ? 'lg:col-span-9' : 'lg:col-span-12'
          } space-y-4`}
        >
          {/* Active & Planned Sprint Containers (for Scrum projects) */}
          {activeProject.template === 'scrum' &&
            openSprints.map((sprint) => {
              const sprintIssues = filteredWorkItems
                .filter((i) => i.sprintId === sprint.id)
                .sort((a, b) => a.order - b.order);
              const totalSprintIssuesCount = allWorkItemsInProject.filter(
                (i) => i.sprintId === sprint.id
              ).length;
              const isCollapsed = Boolean(collapsedContainers[sprint.id]);
              const isDropTarget = dragOverContainerId === sprint.id;
              const dateRangeLabel = formatSprintDateRange(
                sprint.startDate,
                sprint.endDate
              );
              const startDisabled = totalSprintIssuesCount === 0 || hasActiveSprint;
              const startTooltip =
                totalSprintIssuesCount === 0
                  ? 'Add at least one work item to start this sprint'
                  : hasActiveSprint
                  ? 'Complete the active sprint before starting another sprint'
                  : 'Start sprint';
              const isSprintMenuOpen = openSprintMenuId === sprint.id;

              return (
                <div
                  key={sprint.id}
                  data-testid={`sprint-container-${sprint.id}`}
                  onDragOver={(e) => handleContainerDragOver(e, sprint.id)}
                  onDragLeave={(e) => handleContainerDragLeave(e, sprint.id)}
                  onDrop={(e) => handleContainerDrop(e, sprint.id)}
                  className={`bg-[#F7F8F9] dark:bg-[#161A1D] border rounded-[4px] transition-all ${
                    isDropTarget
                      ? 'border-[#0C66E4] dark:border-[#579DFF] ring-2 ring-[#0C66E4]/25 bg-[#E9F2FF]/35 dark:bg-[#1C2B41]/30'
                      : 'border-[#DFE1E6] dark:border-slate-600'
                  }`}
                >
                  {/* Sprint Header */}
                  <div
                    className={`px-3.5 py-2.5 bg-[#F1F2F4] dark:bg-[#22272B] flex flex-wrap items-center justify-between gap-2 ${
                      isCollapsed
                        ? 'rounded-[4px]'
                        : 'rounded-t-[4px] border-b border-[#DFE1E6] dark:border-slate-600'
                    }`}
                  >
                    <button
                      type="button"
                      aria-expanded={!isCollapsed}
                      data-testid={`toggle-container-${sprint.id}`}
                      onClick={() => toggleContainerCollapse(sprint.id)}
                      className="flex flex-wrap items-center gap-2 text-left cursor-pointer group"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC]" />
                      )}
                      <span className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] group-hover:text-[#0C66E4] dark:group-hover:text-[#579DFF] transition-colors">
                        {sprint.name}
                      </span>
                      {dateRangeLabel && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
                          <Calendar className="w-3 h-3" />
                          <span>{dateRangeLabel}</span>
                        </span>
                      )}
                      <span className="text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                        ({sprintIssues.length}{' '}
                        {sprintIssues.length === 1 ? 'work item' : 'work items'})
                      </span>
                      {sprint.status === 'active' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-[3px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-[3px] bg-[#DFE1E6] dark:bg-[#2C333A] text-[#44546F] dark:text-[#9FADBC]">
                          PLANNED
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-2">
                      {renderStoryPointPills(sprintIssues, sprint.id)}

                      {sprint.status === 'planned' ? (
                        <span title={startTooltip} className="inline-flex">
                          <button
                            type="button"
                            disabled={startDisabled}
                            title={startTooltip}
                            data-testid={`start-sprint-btn-${sprint.id}`}
                            onClick={() => setSprintToStart(sprint)}
                            className={`px-3 py-1 text-xs font-semibold rounded-[4px] flex items-center gap-1 transition-colors ${
                              startDisabled
                                ? 'bg-[#DFE1E6] dark:bg-[#2C333A] text-[#8590A2] dark:text-[#738496] cursor-not-allowed'
                                : 'bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] text-white dark:text-[#1D2125] cursor-pointer'
                            }`}
                          >
                            <Play className="w-3 h-3" />
                            <span>Start sprint</span>
                          </button>
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            data-testid={`complete-sprint-btn-${sprint.id}`}
                            onClick={() => setSprintToComplete(sprint)}
                            className="px-3 py-1 text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA] bg-white dark:bg-[#2C333A] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] transition-colors cursor-pointer"
                          >
                            Complete sprint
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveView('board')}
                            className="px-2.5 py-1 text-xs font-semibold bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] text-white dark:text-[#1D2125] rounded-[4px] transition-colors cursor-pointer"
                          >
                            Board
                          </button>
                        </div>
                      )}

                      {/* Sprint Header "..." Menu (Edit / Delete) */}
                      <div className="relative">
                        <button
                          type="button"
                          data-backlog-popover-trigger="true"
                          data-testid={`sprint-menu-btn-${sprint.id}`}
                          aria-label={`Sprint actions for ${sprint.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenMenuIssueId(null);
                            setEditingStatusIssueId(null);
                            setOpenSprintMenuId(isSprintMenuOpen ? null : sprint.id);
                          }}
                          className="p-1.5 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] transition-colors cursor-pointer"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </button>

                        {isSprintMenuOpen && (
                          <div
                            data-backlog-popover="true"
                            data-testid={`sprint-menu-${sprint.id}`}
                            className="absolute right-0 top-full mt-1 z-40 w-44 bg-white dark:bg-[#282E33] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-xl py-1 text-xs"
                          >
                            <button
                              type="button"
                              data-testid={`sprint-menu-edit-${sprint.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenSprintMenuId(null);
                                setSprintToEdit(sprint);
                              }}
                              className="w-full px-3 py-1.5 text-left text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F7F8F9] dark:hover:bg-[#323940] flex items-center gap-2 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5 text-[#44546F] dark:text-[#9FADBC]" />
                              <span>Edit sprint</span>
                            </button>

                            {sprint.status === 'planned' && (
                              <button
                                type="button"
                                data-testid={`sprint-menu-delete-${sprint.id}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setOpenSprintMenuId(null);
                                  setSprintToDelete(sprint);
                                }}
                                className="w-full px-3 py-1.5 text-left text-[#C9372C] dark:text-[#F87168] hover:bg-[#FFECEB] dark:hover:bg-[#42221F] flex items-center gap-2 font-medium cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete sprint</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {!isCollapsed && (
                    <>
                      {sprint.goal && (
                        <div className="px-3.5 py-1.5 bg-[#E9F2FF]/50 dark:bg-[#1C2B41]/60 border-b border-[#DFE1E6] dark:border-slate-600 text-[11px] text-[#172B4D] dark:text-[#DEE4EA]">
                          <span className="font-semibold">Sprint goal:</span>{' '}
                          {sprint.goal}
                        </div>
                      )}

                      {/* Sprint Work Items List */}
                      <div className="divide-y divide-[#DFE1E6] dark:divide-slate-700">
                        {sprintIssues.length === 0 ? (
                          <div
                            className={`p-5 text-center text-xs text-[#626F86] dark:text-[#9FADBC] border-2 border-dashed m-2.5 rounded-[4px] bg-white dark:bg-[#22272B] transition-colors ${
                              isDropTarget
                                ? 'border-[#0C66E4] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF] bg-[#E9F2FF]/40 dark:bg-[#1C2B41]/40'
                                : 'border-[#DFE1E6] dark:border-slate-600'
                            }`}
                          >
                            {filtersActive && totalSprintIssuesCount > 0
                              ? 'No work items in this sprint match the active filters.'
                              : 'Plan your sprint by dragging work items from the Backlog below, or create one directly in this sprint.'}
                          </div>
                        ) : (
                          sprintIssues.map((issue, idx) =>
                            renderIssueRow(issue, idx, sprint.id, sprint.id)
                          )
                        )}
                      </div>

                      {/* Inline Quick Create Footer */}
                      {renderInlineQuickCreate(sprint.id, sprint.id)}
                    </>
                  )}
                </div>
              );
            })}

          {/* Product Backlog Collapsible Container */}
          <div
            data-testid="backlog-container"
            onDragOver={(e) => handleContainerDragOver(e, 'backlog')}
            onDragLeave={(e) => handleContainerDragLeave(e, 'backlog')}
            onDrop={(e) => handleContainerDrop(e, null)}
            className={`bg-[#F7F8F9] dark:bg-[#161A1D] border rounded-[4px] transition-all ${
              dragOverContainerId === 'backlog'
                ? 'border-[#0C66E4] dark:border-[#579DFF] ring-2 ring-[#0C66E4]/25 bg-[#E9F2FF]/35 dark:bg-[#1C2B41]/30'
                : 'border-[#DFE1E6] dark:border-slate-600'
            }`}
          >
            <div
              className={`px-3.5 py-2.5 bg-[#F1F2F4] dark:bg-[#22272B] flex flex-wrap items-center justify-between gap-2 ${
                collapsedContainers['backlog']
                  ? 'rounded-[4px]'
                  : 'rounded-t-[4px] border-b border-[#DFE1E6] dark:border-slate-600'
              }`}
            >
              <button
                type="button"
                aria-expanded={!collapsedContainers['backlog']}
                data-testid="toggle-container-backlog"
                onClick={() => toggleContainerCollapse('backlog')}
                className="flex items-center gap-2 text-left cursor-pointer group"
              >
                {collapsedContainers['backlog'] ? (
                  <ChevronRight className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC]" />
                )}
                <span className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] group-hover:text-[#0C66E4] dark:group-hover:text-[#579DFF] transition-colors">
                  Backlog
                </span>
                <span className="text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                  ({backlogIssues.length}{' '}
                  {backlogIssues.length === 1 ? 'work item' : 'work items'})
                </span>
              </button>

              <div className="flex items-center gap-2.5">
                {renderStoryPointPills(backlogIssues, 'backlog')}

                {activeProject.template === 'scrum' && (
                  <button
                    type="button"
                    data-testid="backlog-create-sprint-btn"
                    onClick={handleCreateSprintClick}
                    className="px-3 py-1 text-xs font-semibold text-[#172B4D] dark:text-[#DEE4EA] bg-white dark:bg-[#2C333A] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] transition-colors cursor-pointer"
                  >
                    Create sprint
                  </button>
                )}
              </div>
            </div>

            {!collapsedContainers['backlog'] && (
              <>
                <div className="divide-y divide-[#DFE1E6] dark:divide-slate-700">
                  {backlogIssues.length === 0 ? (
                    <div
                      className={`p-6 text-center text-xs text-[#626F86] dark:text-[#9FADBC] bg-white dark:bg-[#22272B] ${
                        dragOverContainerId === 'backlog'
                          ? 'border-2 border-dashed border-[#0C66E4] dark:border-[#579DFF] m-2.5 rounded-[4px]'
                          : ''
                      }`}
                    >
                      {filtersActive ? (
                        <div className="space-y-2">
                          <p>No Backlog work items match your active filters.</p>
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="text-[#0C66E4] dark:text-[#579DFF] font-semibold hover:underline cursor-pointer"
                          >
                            Clear filters
                          </button>
                        </div>
                      ) : (
                        <>
                          Your Backlog is currently empty. Click{' '}
                          <span className="font-bold text-[#0C66E4] dark:text-[#579DFF]">
                            + Create work item
                          </span>{' '}
                          below to add stories, tasks, or bugs.
                        </>
                      )}
                    </div>
                  ) : (
                    backlogIssues.map((issue, idx) =>
                      renderIssueRow(issue, idx, 'backlog', null)
                    )
                  )}
                </div>

                {/* Inline Quick Create Footer */}
                {renderInlineQuickCreate('backlog', null)}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sprint Lifecycle Modals (Start / Complete / Edit / Delete) */}
      <StartSprintModal
        sprint={sprintToStart}
        workItemCount={
          sprintToStart
            ? allWorkItemsInProject.filter((i) => i.sprintId === sprintToStart.id)
                .length
            : 0
        }
        onClose={() => setSprintToStart(null)}
      />
      <CompleteSprintModal
        sprint={sprintToComplete}
        onClose={() => setSprintToComplete(null)}
      />
      <EditSprintModal
        sprint={sprintToEdit}
        onClose={() => setSprintToEdit(null)}
      />
      <DeleteSprintModal
        sprint={sprintToDelete}
        workItemCount={
          sprintToDelete
            ? allWorkItemsInProject.filter((i) => i.sprintId === sprintToDelete.id)
                .length
            : 0
        }
        onClose={() => setSprintToDelete(null)}
      />
    </div>
  );
};
