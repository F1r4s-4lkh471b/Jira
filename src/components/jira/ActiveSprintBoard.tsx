import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  JiraIssue,
  IssueStatus,
  IssueType,
  IssuePriority,
  SwimlaneMode,
} from '../../types/jira';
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
  Share2,
  Maximize2,
  SlidersHorizontal,
  Filter,
  Globe,
  ListTodo,
  Kanban,
  Calendar,
  FileText,
  Tag,
} from 'lucide-react';

const COLUMNS: { id: IssueStatus; titleEn: string }[] = [
  { id: 'To Do', titleEn: 'To Do' },
  { id: 'In Progress', titleEn: 'In Progress' },
  { id: 'In Review', titleEn: 'In Review' },
  { id: 'Done', titleEn: 'Done' },
];

export const ActiveSprintBoard: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    projectSprints,
    epics,
    updateIssue,
    completeSprint,
    setSelectedIssueId,
    setActiveView,
    setSwimlaneMode,
    openCreateIssueModal,
  } = useJiraState();

  const [searchQuery, setSearchQuery] = useState('');
  const [onlyMyIssues, setOnlyMyIssues] = useState(false);
  const [selectedUserFilter, setSelectedUserFilter] = useState<string>('ALL');
  const [selectedEpicFilter, setSelectedEpicFilter] = useState<string>('ALL');
  const [draggedIssueId, setDraggedIssueId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<IssueStatus | null>(null);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);

  if (!activeProject) {
    return (
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] p-8 text-center space-y-3">
        <FolderKanban className="w-10 h-10 text-[#0C66E4] mx-auto" />
        <h3 className="text-base font-bold text-[#172B4D]">
          No active project selected
        </h3>
        <p className="text-xs text-[#44546F]">
          Create or select a project from the top navigation bar to view the board.
        </p>
      </div>
    );
  }

  const isKanban = activeProject.template === 'kanban';

  const activeSprint = projectSprints.find((s) => s.status === 'active');

  // Determine issues displayed on the board
  const baseBoardIssues = projectIssues.filter((i) => {
    if (i.type === 'Epic') return false;
    if (isKanban) return true;
    return activeSprint ? i.sprintId === activeSprint.id : false;
  });

  const filteredIssues = baseBoardIssues.filter((issue) => {
    const matchesSearch =
      !searchQuery.trim() ||
      issue.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.key.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesMine =
      !onlyMyIssues ||
      issue.assignee === state.currentUser.id ||
      issue.assignee === state.currentUser.name;

    const matchesUser =
      selectedUserFilter === 'ALL' ||
      issue.assignee === selectedUserFilter;

    const matchesEpic =
      selectedEpicFilter === 'ALL' || issue.epicId === selectedEpicFilter;

    return matchesSearch && matchesMine && matchesUser && matchesEpic;
  });

  const getTypeIcon = (type: IssueType) => {
    switch (type) {
      case 'Epic':
        return <Zap className="w-3.5 h-3.5 text-[#6E5DC6] shrink-0" />;
      case 'Story':
        return <Bookmark className="w-3.5 h-3.5 text-[#1F845A] shrink-0" />;
      case 'Task':
        return <CheckSquare className="w-3.5 h-3.5 text-[#0C66E4] shrink-0" />;
      case 'Bug':
        return <Bug className="w-3.5 h-3.5 text-[#C9372C] shrink-0" />;
      case 'Sub-task':
        return <CornerDownRight className="w-3.5 h-3.5 text-[#44546F] shrink-0" />;
    }
  };

  const getPriorityIcon = (priority: IssuePriority) => {
    switch (priority) {
      case 'Highest':
      case 'High':
        return (
          <span title="High priority">
            <ArrowUp className="w-3.5 h-3.5 text-[#C9372C]" />
          </span>
        );
      case 'Medium':
        return (
          <span title="Medium priority">
            <Equal className="w-3.5 h-3.5 text-[#E56910]" />
          </span>
        );
      case 'Low':
      case 'Lowest':
        return (
          <span title="Low priority">
            <ArrowDown className="w-3.5 h-3.5 text-[#0C66E4]" />
          </span>
        );
    }
  };

  const getEpicTitle = (epicId: string | null) => {
    if (!epicId) return null;
    const epic = epics.find((e) => e.id === epicId);
    return epic ? epic.summary : null;
  };

  const handleDragStart = (e: React.DragEvent, issueId: string) => {
    setDraggedIssueId(issueId);
    e.dataTransfer.setData('text/plain', issueId);
  };

  const handleDragOver = (e: React.DragEvent, status: IssueStatus) => {
    e.preventDefault();
    if (dragOverColumn !== status) {
      setDragOverColumn(status);
    }
  };

  const handleDrop = (e: React.DragEvent, targetStatus: IssueStatus) => {
    e.preventDefault();
    const issueId = e.dataTransfer.getData('text/plain') || draggedIssueId;
    if (issueId) {
      updateIssue(issueId, { status: targetStatus });
    }
    setDraggedIssueId(null);
    setDragOverColumn(null);
  };

  const getSwimlaneGroups = (): { id: string; title: string; issues: JiraIssue[] }[] => {
    const mode = state.swimlaneMode;
    if (mode === 'none') {
      return [{ id: 'all', title: '', issues: filteredIssues }];
    }
    if (mode === 'epic') {
      const groups: { id: string; title: string; issues: JiraIssue[] }[] = [];
      epics.forEach((epic) => {
        const list = filteredIssues.filter((i) => i.epicId === epic.id);
        if (list.length > 0) {
          groups.push({
            id: epic.id,
            title: `Epic: ${epic.key} — ${epic.summary}`,
            issues: list,
          });
        }
      });
      const withoutEpic = filteredIssues.filter((i) => !i.epicId);
      if (withoutEpic.length > 0) {
        groups.push({
          id: 'no-epic',
          title: 'Issues without epic',
          issues: withoutEpic,
        });
      }
      return groups;
    }
    if (mode === 'assignee') {
      const groups: { id: string; title: string; issues: JiraIssue[] }[] = [];
      state.users.forEach((u) => {
        const list = filteredIssues.filter(
          (i) => i.assignee === u.id || i.assignee === u.name
        );
        if (list.length > 0) {
          groups.push({
            id: u.id,
            title: `Assignee: ${u.name} (${u.role})`,
            issues: list,
          });
        }
      });
      const unassigned = filteredIssues.filter((i) => !i.assignee);
      if (unassigned.length > 0) {
        groups.push({
          id: 'unassigned',
          title: 'Unassigned',
          issues: unassigned,
        });
      }
      return groups;
    }
    const priorities: IssuePriority[] = ['Highest', 'High', 'Medium', 'Low', 'Lowest'];
    return priorities
      .map((p) => ({
        id: p,
        title: `Priority: ${p}`,
        issues: filteredIssues.filter((i) => i.priority === p),
      }))
      .filter((g) => g.issues.length > 0);
  };

  const renderIssueCard = (issue: JiraIssue) => {
    const epicTitle = getEpicTitle(issue.epicId);
    const isAssignedToMe =
      issue.assignee === state.currentUser.id ||
      issue.assignee === state.currentUser.name;
    const childSubtasks = projectIssues.filter((s) => s.parentId === issue.id);
    const doneSubtasks = childSubtasks.filter((s) => s.status === 'Done').length;
    const assigneeUser = state.users.find(
      (u) => u.id === issue.assignee || u.name === issue.assignee
    );

    return (
      <div
        key={issue.id}
        draggable
        onDragStart={(e) => handleDragStart(e, issue.id)}
        onClick={() => setSelectedIssueId(issue.id)}
        className="bg-white p-3 rounded-[4px] border border-[#DFE1E6] shadow-2xs hover:bg-[#F7F8F9] hover:border-[#B3D4FF] transition-all cursor-pointer select-none space-y-2 group"
      >
        {/* Epic Lozenge if linked */}
        {epicTitle && (
          <div>
            <span className="inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#F3F0FF] text-[#6E5DC6] truncate max-w-full">
              {epicTitle}
            </span>
          </div>
        )}

        {/* Issue Summary */}
        <p className="text-[13px] font-medium text-[#172B4D] leading-snug group-hover:text-[#0C66E4] transition-colors">
          {issue.summary}
        </p>

        {/* Subtasks mini counter & Labels / Fix Version */}
        {(childSubtasks.length > 0 || issue.fixVersion || issue.labels.length > 0) && (
          <div className="flex flex-wrap items-center gap-1">
            {childSubtasks.length > 0 && (
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] text-[#44546F]">
                Sub-tasks {doneSubtasks}/{childSubtasks.length}
              </span>
            )}
            {issue.fixVersion && (
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-[3px] bg-[#DCFFF1] text-[#1F845A]">
                {issue.fixVersion}
              </span>
            )}
            {issue.labels.slice(0, 2).map((lbl) => (
              <span
                key={lbl}
                className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] text-[#44546F]"
              >
                {lbl}
              </span>
            ))}
          </div>
        )}

        {/* Quick Status + Assign Bar */}
        <div
          className="pt-1.5 border-t border-[#F1F2F4] flex items-center justify-between gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          <select
            aria-label={`Change status for ${issue.key}`}
            value={issue.status}
            onChange={(e) =>
              updateIssue(issue.id, { status: e.target.value as IssueStatus })
            }
            className="text-[11px] font-semibold bg-[#F1F2F4] hover:bg-[#DFE1E6] text-[#172B4D] rounded-[3px] px-1.5 py-0.5 border border-[#DFE1E6] focus:outline-none focus:border-[#0C66E4] cursor-pointer"
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="In Review">In Review</option>
            <option value="Done">Done</option>
          </select>

          {!isAssignedToMe ? (
            <button
              type="button"
              onClick={() =>
                updateIssue(issue.id, { assignee: state.currentUser.id })
              }
              className="text-[10px] font-semibold text-[#0C66E4] hover:bg-[#E9F2FF] px-1.5 py-0.5 rounded-[3px] flex items-center gap-1 transition-colors cursor-pointer"
              title="Assign to me"
            >
              <UserCheck className="w-3 h-3" />
              <span>Assign to me</span>
            </button>
          ) : (
            <span className="text-[10px] text-[#1F845A] font-semibold px-1.5 py-0.5 bg-[#DCFFF1] rounded-[3px]">
              Assigned to you
            </span>
          )}
        </div>

        {/* Bottom Metadata Row: Type Icon + Key on left, Story Points + Priority + Avatar on right */}
        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-1.5">
            {getTypeIcon(issue.type)}
            <span
              className={`font-mono text-[11px] font-semibold ${
                issue.status === 'Done'
                  ? 'line-through text-[#626F86]'
                  : 'text-[#626F86]'
              }`}
            >
              {issue.key}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {issue.storyPoints !== null && (
              <span
                className="text-[11px] font-mono font-bold px-1.5 py-0.2 rounded-full bg-[#DFE1E6] text-[#172B4D]"
                title="Story points"
              >
                {issue.storyPoints}
              </span>
            )}
            {getPriorityIcon(issue.priority)}
            {issue.assignee ? (
              <div
                className="w-5 h-5 rounded-full bg-[#0C66E4] text-white text-[10px] font-bold flex items-center justify-center"
                title={`Assignee: ${assigneeUser?.name || issue.assignee}`}
              >
                {assigneeUser?.avatarInitials ||
                  issue.assignee.slice(0, 2).toUpperCase()}
              </div>
            ) : (
              <div
                className="w-5 h-5 rounded-full bg-[#F1F2F4] border border-dashed border-[#8590A2] text-[#626F86] text-[10px] flex items-center justify-center"
                title="Unassigned"
              >
                ?
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const completedInSprintCount = baseBoardIssues.filter(
    (i) => i.status === 'Done'
  ).length;
  const incompleteInSprintCount =
    baseBoardIssues.length - completedInSprintCount;

  return (
    <div className="space-y-4">
      {/* Official Jira Cloud Header Block matching the attached screenshot */}
      <div className="space-y-3 border-b border-[#DFE1E6] pb-0">
        {/* Top Row: Breadcrumb + Right Action Icons */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-[#626F86]">
              <span>Projects</span>
              <span>/</span>
              <span className="hover:underline cursor-pointer">{activeProject.name}</span>
              <span>/</span>
              <span className="font-mono text-[11px] text-[#44546F]">
                {activeProject.key}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-[4px] bg-[#0C66E4] text-white flex items-center justify-center font-mono text-xs font-bold shadow-2xs">
                {activeProject.key.slice(0, 2)}
              </span>
              <h2 className="text-lg font-bold text-[#172B4D] tracking-tight">
                {isKanban
                  ? `${activeProject.name} Board`
                  : activeSprint
                  ? activeSprint.name
                  : `${activeProject.name}`}
              </h2>
              <button
                type="button"
                aria-label="More project actions"
                className="w-7 h-7 rounded-[4px] text-[#44546F] hover:bg-[#F1F2F4] flex items-center justify-center cursor-pointer"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {!isKanban && activeSprint && (
              <button
                type="button"
                onClick={() => setIsCompleteModalOpen(true)}
                className="px-3 py-1.5 text-xs font-semibold text-[#172B4D] bg-[#F1F2F4] hover:bg-[#DFE1E6] rounded-[4px] transition-colors cursor-pointer"
              >
                Complete sprint
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveView('automation')}
              title="Automation rules"
              className="w-7 h-7 rounded-[4px] border border-[#DFE1E6] text-[#44546F] hover:bg-[#F1F2F4] flex items-center justify-center cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Share board"
              className="w-7 h-7 rounded-[4px] border border-[#DFE1E6] text-[#44546F] hover:bg-[#F1F2F4] flex items-center justify-center cursor-pointer"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              title="Full screen"
              className="w-7 h-7 rounded-[4px] border border-[#DFE1E6] text-[#44546F] hover:bg-[#F1F2F4] flex items-center justify-center cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Horizontal View Switcher Tabs (Summary, Backlog, Board, Timeline, Issues, Releases) matching screenshot */}
        <div className="flex items-center gap-1 overflow-x-auto text-xs font-medium text-[#44546F] -mb-px">
          <button
            type="button"
            onClick={() => setActiveView('dashboards')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Summary</span>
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
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-[#0C66E4] text-[#0C66E4] font-semibold transition-colors cursor-pointer whitespace-nowrap"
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
          <button
            type="button"
            onClick={() => openCreateIssueModal()}
            title="Create issue"
            className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] text-[#44546F] hover:bg-[#F1F2F4] transition-colors cursor-pointer ml-1"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {activeSprint?.goal && (
        <p className="text-xs text-[#44546F] bg-[#F7F8F9] px-3 py-1.5 rounded-[4px] border border-[#DFE1E6]">
          <span className="font-semibold text-[#172B4D]">Sprint goal:</span>{' '}
          {activeSprint.goal}
        </p>
      )}

      {/* Official Jira Filter & Group Toolbar matching screenshot */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {/* Search Board Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#626F86] absolute left-2.5 top-2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search board"
              className="pl-8 pr-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] hover:bg-[#F7F8F9] focus:bg-white rounded-[4px] focus:outline-none focus:border-[#0C66E4] text-[#172B4D] w-40 sm:w-48"
            />
          </div>

          {/* Overlapping User Avatar Filters */}
          <div className="flex items-center -space-x-1">
            {state.users.map((u) => {
              const isSelected =
                selectedUserFilter === u.id || selectedUserFilter === u.name;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() =>
                    setSelectedUserFilter(isSelected ? 'ALL' : u.id)
                  }
                  title={`Filter by ${u.name} (${u.role})`}
                  className={`w-7 h-7 rounded-full text-[10px] font-bold flex items-center justify-center border-2 transition-transform cursor-pointer ${
                    isSelected
                      ? 'bg-[#0C66E4] text-white border-[#172B4D] scale-110 z-10'
                      : 'bg-[#F1F2F4] text-[#172B4D] border-white hover:bg-[#DFE1E6]'
                  }`}
                >
                  {u.avatarInitials}
                </button>
              );
            })}
          </div>

          {/* Only My Issues Button */}
          <button
            type="button"
            onClick={() => setOnlyMyIssues((prev) => !prev)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-[4px] border transition-colors cursor-pointer ${
              onlyMyIssues
                ? 'bg-[#E9F2FF] text-[#0C66E4] border-[#0C66E4] font-semibold'
                : 'bg-white text-[#44546F] border-[#DFE1E6] hover:bg-[#F7F8F9]'
            }`}
          >
            Only my issues
          </button>

          {/* Epic Filter Dropdown */}
          <div className="relative inline-flex items-center">
            <Filter className="w-3.5 h-3.5 text-[#44546F] absolute left-2.5 pointer-events-none" />
            <select
              aria-label="Filter by Epic"
              value={selectedEpicFilter}
              onChange={(e) => setSelectedEpicFilter(e.target.value)}
              className="text-xs font-medium bg-white border border-[#DFE1E6] hover:bg-[#F7F8F9] rounded-[4px] pl-7 pr-2.5 py-1.5 text-[#44546F] focus:outline-none focus:border-[#0C66E4] cursor-pointer"
            >
              <option value="ALL">Filter: All Epics</option>
              {epics.map((ep) => (
                <option key={ep.id} value={ep.id}>
                  {ep.key} — {ep.summary}
                </option>
              ))}
            </select>
          </div>

          {/* Group / Swimlane Selector */}
          <div className="relative inline-flex items-center">
            <Layers className="w-3.5 h-3.5 text-[#44546F] absolute left-2.5 pointer-events-none" />
            <select
              aria-label="Group board by"
              value={state.swimlaneMode}
              onChange={(e) => setSwimlaneMode(e.target.value as SwimlaneMode)}
              className="text-xs font-medium bg-white border border-[#DFE1E6] hover:bg-[#F7F8F9] rounded-[4px] pl-7 pr-2.5 py-1.5 text-[#44546F] focus:outline-none focus:border-[#0C66E4] cursor-pointer"
            >
              <option value="none">Group: None</option>
              <option value="epic">Group: Epic</option>
              <option value="assignee">Group: Assignee</option>
              <option value="priority">Group: Priority</option>
            </select>
          </div>
        </div>

        {/* Right side board controls icon */}
        <div className="hidden sm:flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveView('settings')}
            title="Board settings"
            className="w-7 h-7 rounded-[4px] border border-[#DFE1E6] text-[#44546F] hover:bg-[#F1F2F4] flex items-center justify-center cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Empty state if Scrum and no active sprint */}
      {!isKanban && !activeSprint ? (
        <div className="bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] p-10 text-center space-y-3">
          <h3 className="text-sm font-bold text-[#172B4D]">
            There are no active sprints
          </h3>
          <p className="text-xs text-[#44546F] max-w-md mx-auto leading-relaxed">
            Head over to the{' '}
            <span className="font-mono font-bold">Backlog</span> to plan your sprint, add stories or tasks, and click{' '}
            <span className="font-mono font-bold">Start sprint</span>.
          </p>
          <button
            type="button"
            onClick={() => setActiveView('backlog')}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] transition-colors cursor-pointer"
          >
            Go to Backlog
          </button>
        </div>
      ) : (
        /* Swimlanes + 4 Columns Grid */
        <div className="space-y-6">
          {getSwimlaneGroups().map((group) => (
            <div key={group.id} className="space-y-2">
              {group.title && (
                <div className="px-3 py-1.5 bg-[#E9F2FF] border border-[#B3D4FF] rounded-[4px] text-xs font-bold text-[#0C66E4] flex items-center justify-between">
                  <span>{group.title}</span>
                  <span className="font-mono text-[11px]">
                    {group.issues.length} issues
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
                {COLUMNS.map((col) => {
                  const colIssues = group.issues.filter(
                    (i) => i.status === col.id
                  );
                  const isOver = dragOverColumn === col.id;

                  return (
                    <div
                      key={col.id}
                      onDragOver={(e) => handleDragOver(e, col.id)}
                      onDragLeave={() => setDragOverColumn(null)}
                      onDrop={(e) => handleDrop(e, col.id)}
                      className={`bg-[#F7F8F9] rounded-[6px] p-2.5 min-h-[340px] flex flex-col border transition-colors ${
                        isOver
                          ? 'border-[#0C66E4] bg-[#E9F2FF]/40'
                          : 'border-[#DFE1E6]/80'
                      }`}
                    >
                      {/* Column Header matching official Jira screenshot */}
                      <div className="px-1.5 py-1 mb-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-[#44546F]">
                            {col.titleEn}
                          </span>
                          <span className="text-[11px] font-mono font-semibold px-1.5 py-0.2 rounded-full bg-[#DFE1E6]/80 text-[#44546F]">
                            {colIssues.length}
                          </span>
                        </div>
                        {col.id === 'Done' && colIssues.length > 0 && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1F845A]" />
                        )}
                      </div>

                      {/* Column Cards List */}
                      <div className="space-y-2 flex-1">
                        {colIssues.map((issue) => renderIssueCard(issue))}
                      </div>

                      {/* Inline "+ Create" trigger at bottom of column (matching official Jira screenshot) */}
                      <button
                        type="button"
                        onClick={() =>
                          openCreateIssueModal({
                            sprintId: activeSprint ? activeSprint.id : null,
                          })
                        }
                        className="mt-2 w-full py-1.5 px-2 rounded-[4px] border border-transparent hover:border-[#DFE1E6] hover:bg-[#EBECF0]/70 text-[#44546F] hover:text-[#172B4D] text-xs font-medium flex items-center justify-center gap-1 transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Create</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Complete Sprint Modal */}
      {isCompleteModalOpen && activeSprint && (
        <div className="fixed inset-0 z-50 bg-[#091E42]/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFE1E6] rounded-[4px] shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-[#DFE1E6]">
              <h3 className="text-base font-bold text-[#172B4D]">
                Complete {activeSprint.name}
              </h3>
            </div>
            <div className="p-5 space-y-3 text-xs text-[#172B4D]">
              <div className="p-3 bg-[#F7F8F9] rounded-[4px] border border-[#DFE1E6] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[#44546F]">Completed issues (Done):</span>
                  <span className="font-mono font-bold text-[#1F845A]">
                    {completedInSprintCount} issues
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#44546F]">Open issues:</span>
                  <span className="font-mono font-bold text-[#E56910]">
                    {incompleteInSprintCount} issues
                  </span>
                </div>
              </div>

              {incompleteInSprintCount > 0 && (
                <div className="space-y-1">
                  <label className="block font-bold text-[#44546F]">
                    Move open issues to:
                  </label>
                  <select className="w-full px-3 py-2 bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-xs font-semibold">
                    <option value="backlog">Backlog</option>
                  </select>
                </div>
              )}
            </div>
            <div className="px-5 py-3 bg-[#F7F8F9] border-t border-[#DFE1E6] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCompleteModalOpen(false)}
                className="px-3 py-1.5 text-xs font-semibold text-[#44546F] hover:bg-[#DFE1E6] rounded-[4px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  completeSprint(activeSprint.id, null);
                  setIsCompleteModalOpen(false);
                }}
                className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] cursor-pointer"
              >
                Complete sprint
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
