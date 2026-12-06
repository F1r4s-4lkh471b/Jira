import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  JiraIssue,
  IssueType,
  IssuePriority,
  JiraSprint,
} from '../../types/jira';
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
  Globe,
  ListTodo,
  Kanban,
  Calendar,
  FileText,
  Tag,
} from 'lucide-react';

const STORY_POINT_OPTIONS = [1, 2, 3, 5, 8, 13];

export const BacklogView: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    projectSprints,
    epics,
    openCreateIssueModal,
    setSelectedIssueId,
    createSprint,
    startSprint,
    moveIssueToSprint,
    updateIssue,
    reorderIssueToTop,
    setProjectModalOpen,
    setActiveView,
  } = useJiraState();

  const [selectedEpicId, setSelectedEpicId] = useState<string | null>(null);
  const [showEpicsPanel, setShowEpicsPanel] = useState(true);
  const [sprintToStart, setSprintToStart] = useState<JiraSprint | null>(null);
  const [sprintNameInput, setSprintNameInput] = useState('');
  const [sprintGoalInput, setSprintGoalInput] = useState('');
  const [sprintDurationWeeks, setSprintDurationWeeks] = useState(2);

  if (!activeProject) {
    return (
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] p-10 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#E9F2FF] text-[#0C66E4] flex items-center justify-center mx-auto">
          <FolderPlus className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-[#172B4D]">
          No active project in workspace
        </h3>
        <p className="text-xs text-[#44546F] max-w-md mx-auto leading-relaxed">
          Start by creating a new Jira project (Scrum or Kanban) so you can build your Product Backlog, Epics, Stories, and Sprints.
        </p>
        <button
          type="button"
          onClick={() => setProjectModalOpen(true)}
          className="px-4 py-2 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] transition-colors cursor-pointer"
        >
          + Create project
        </button>
      </div>
    );
  }

  // Filter non-epic issues by selected epic if any
  const nonEpicIssues = projectIssues.filter((i) => {
    if (i.type === 'Epic') return false;
    if (i.archivedInCompletedSprint) return false;
    if (selectedEpicId && i.epicId !== selectedEpicId) return false;
    return true;
  });

  const openSprints = projectSprints.filter((s) => s.status !== 'completed');

  const backlogIssues = nonEpicIssues
    .filter((i) => i.sprintId === null)
    .sort((a, b) => a.order - b.order);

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
          <span
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#C9372C] bg-[#FFECEB] px-1.5 py-0.5 rounded-[3px]"
            title="Priority: High"
          >
            <ArrowUp className="w-3 h-3" />
            High
          </span>
        );
      case 'Medium':
        return (
          <span
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#E56910] bg-[#FFF3EB] px-1.5 py-0.5 rounded-[3px]"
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
            className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#0C66E4] bg-[#E9F2FF] px-1.5 py-0.5 rounded-[3px]"
            title="Priority: Low"
          >
            <ArrowDown className="w-3 h-3" />
            Low
          </span>
        );
    }
  };

  const getStatusBadge = (status: JiraIssue['status']) => {
    switch (status) {
      case 'To Do':
        return 'bg-[#DFE1E6] text-[#44546F]';
      case 'In Progress':
      case 'In Review':
        return 'bg-[#E9F2FF] text-[#0C66E4]';
      case 'Done':
        return 'bg-[#DCFFF1] text-[#1F845A]';
    }
  };

  const getEpicTitle = (epicId: string | null) => {
    if (!epicId) return null;
    const found = epics.find((e) => e.id === epicId);
    return found ? found.summary : null;
  };

  const handleCreateSprintClick = () => {
    const nextNum = projectSprints.length + 1;
    createSprint({
      name: `${activeProject.key} Sprint ${nextNum}`,
      goal: '',
      durationWeeks: 2,
    });
  };

  const handleOpenStartSprintModal = (sprint: JiraSprint) => {
    setSprintToStart(sprint);
    setSprintNameInput(sprint.name);
    setSprintGoalInput(
      sprint.goal || 'Deliver the core user stories committed for this sprint'
    );
    setSprintDurationWeeks(sprint.durationWeeks || 2);
  };

  const handleConfirmStartSprint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sprintToStart) return;
    startSprint(sprintToStart.id, {
      name: sprintNameInput.trim() || sprintToStart.name,
      goal: sprintGoalInput.trim(),
      durationWeeks: sprintDurationWeeks,
    });
    setSprintToStart(null);
  };

  const renderIssueRow = (
    issue: JiraIssue,
    index: number,
    isBacklogList: boolean
  ) => {
    const epicTitle = getEpicTitle(issue.epicId);
    const childSubtasks = projectIssues.filter((s) => s.parentId === issue.id);
    const assigneeUser = state.users.find(
      (u) => u.id === issue.assignee || u.name === issue.assignee
    );

    return (
      <div
        key={issue.id}
        onClick={() => setSelectedIssueId(issue.id)}
        className="group flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white hover:bg-[#F7F8F9] border-b border-[#DFE1E6] last:border-b-0 transition-colors cursor-pointer text-xs"
      >
        {/* Left side: Type Icon + Key + Summary + Epic Badge + Subtasks count */}
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {getTypeIcon(issue.type)}
          <span
            className={`font-mono text-[11px] font-semibold shrink-0 ${
              issue.status === 'Done'
                ? 'line-through text-[#626F86]'
                : 'text-[#44546F]'
            }`}
          >
            {issue.key}
          </span>
          <span className="font-medium text-[#172B4D] truncate group-hover:text-[#0C66E4] transition-colors">
            {issue.summary}
          </span>

          {epicTitle && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#F3F0FF] text-[#6E5DC6] shrink-0">
              {epicTitle}
            </span>
          )}

          {childSubtasks.length > 0 && (
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] text-[#44546F] shrink-0">
              {childSubtasks.length} sub-task(s)
            </span>
          )}
        </div>

        {/* Right side: Quick Actions (Move to Top, Move to Sprint, Add Sub-task, Story Points, Priority, Status, Assignee) */}
        <div
          className="flex items-center gap-1.5 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Move to Top of Backlog button */}
          {isBacklogList && index > 0 && (
            <button
              type="button"
              onClick={() => reorderIssueToTop(issue.id)}
              title="Move to top of Backlog (#1)"
              className="px-1.5 py-0.5 text-[10px] font-semibold bg-[#F1F2F4] hover:bg-[#E9F2FF] text-[#172B4D] hover:text-[#0C66E4] rounded-[3px] border border-[#DFE1E6] transition-colors cursor-pointer"
            >
              ↑ Top #1
            </button>
          )}

          {/* Move to Sprint / Backlog selector */}
          {openSprints.length > 0 && (
            <select
              aria-label={`Transfer ${issue.key} between backlog and sprint`}
              value={issue.sprintId || ''}
              onChange={(e) =>
                moveIssueToSprint(
                  issue.id,
                  e.target.value ? e.target.value : null
                )
              }
              className="text-[11px] bg-[#F7F8F9] hover:bg-[#F1F2F4] border border-[#DFE1E6] rounded-[3px] px-1.5 py-0.5 text-[#172B4D] focus:outline-none focus:border-[#0C66E4] cursor-pointer"
            >
              <option value="">Backlog</option>
              {openSprints.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  Move to {sp.name}
                </option>
              ))}
            </select>
          )}

          {/* Quick Add Sub-task button for Stories/Tasks */}
          {(issue.type === 'Story' || issue.type === 'Task') && (
            <button
              type="button"
              onClick={() =>
                openCreateIssueModal({
                  type: 'Sub-task',
                  parentId: issue.id,
                  sprintId: issue.sprintId,
                })
              }
              title="Create a Sub-task under this issue"
              className="px-1.5 py-0.5 text-[10px] font-semibold text-[#44546F] hover:text-[#0C66E4] bg-[#F1F2F4] hover:bg-[#E9F2FF] rounded-[3px] transition-colors cursor-pointer"
            >
              + Sub-task
            </button>
          )}

          {/* Story Points inline badge / selector */}
          <select
            aria-label={`Story point estimate for ${issue.key}`}
            value={issue.storyPoints ?? ''}
            onChange={(e) =>
              updateIssue(issue.id, {
                storyPoints: e.target.value ? Number(e.target.value) : null,
              })
            }
            title="Story point estimate"
            className="w-14 text-center font-mono text-[11px] font-bold bg-[#DFE1E6]/80 hover:bg-[#DFE1E6] text-[#172B4D] rounded-full px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-[#0C66E4] cursor-pointer"
          >
            <option value="">- SP</option>
            {STORY_POINT_OPTIONS.map((pts) => (
              <option key={pts} value={pts}>
                {pts} SP
              </option>
            ))}
          </select>

          {/* Priority Badge */}
          {getPriorityIcon(issue.priority)}

          {/* Status Lozenge */}
          <span
            className={`text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded-[3px] ${getStatusBadge(
              issue.status
            )}`}
          >
            {issue.status}
          </span>

          {/* Assignee Avatar */}
          {issue.assignee ? (
            <div
              className="w-6 h-6 rounded-full bg-[#0C66E4] text-white text-[10px] font-bold flex items-center justify-center"
              title={`Assignee: ${assigneeUser?.name || issue.assignee}`}
            >
              {assigneeUser?.avatarInitials ||
                issue.assignee.slice(0, 2).toUpperCase()}
            </div>
          ) : (
            <div
              className="w-6 h-6 rounded-full bg-[#F1F2F4] border border-dashed border-[#8590A2] text-[#626F86] text-[10px] flex items-center justify-center"
              title="Unassigned"
            >
              ?
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header & Top View Tabs Bar */}
      <div className="space-y-3 border-b border-[#DFE1E6] pb-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-[#626F86]">
              <span>Projects</span>
              <span>/</span>
              <span>{activeProject.name}</span>
              <span>/</span>
              <span className="font-mono text-[11px]">
                {activeProject.key}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#172B4D] mt-0.5">
              Backlog
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowEpicsPanel((prev) => !prev)}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-[4px] border flex items-center gap-1.5 transition-colors cursor-pointer ${
                showEpicsPanel
                  ? 'bg-[#F3F0FF] text-[#6E5DC6] border-[#6E5DC6]/40'
                  : 'bg-white text-[#44546F] border-[#DFE1E6] hover:bg-[#F7F8F9]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Epics ({epics.length})</span>
            </button>

            <button
              type="button"
              onClick={() => openCreateIssueModal({ type: 'Epic' })}
              className="px-2.5 py-1.5 text-xs font-semibold text-[#6E5DC6] bg-[#F3F0FF] hover:bg-[#E8E2FF] rounded-[4px] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>+ Create Epic</span>
            </button>

            <button
              type="button"
              onClick={() => openCreateIssueModal({ type: 'Story' })}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Create Issue</span>
            </button>

            {activeProject.template === 'scrum' && (
              <button
                type="button"
                onClick={handleCreateSprintClick}
                className="px-3 py-1.5 text-xs font-semibold text-[#172B4D] bg-[#F1F2F4] hover:bg-[#DFE1E6] rounded-[4px] transition-colors cursor-pointer"
              >
                Create sprint
              </button>
            )}
          </div>
        </div>

        {/* Horizontal View Switcher Tabs */}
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
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-[#0C66E4] text-[#0C66E4] font-semibold transition-colors cursor-pointer whitespace-nowrap"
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

      {/* Main Content Layout: Epics Panel + Sprints & Backlog Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Epics Panel */}
        {showEpicsPanel && (
          <div className="lg:col-span-3 bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] p-3 space-y-2.5">
            <div className="flex items-center justify-between border-b border-[#DFE1E6] pb-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]">
                <Zap className="w-3.5 h-3.5 text-[#6E5DC6]" />
                <span>Epics</span>
              </div>
              <button
                type="button"
                onClick={() => openCreateIssueModal({ type: 'Epic' })}
                className="text-[11px] font-semibold text-[#0C66E4] hover:underline cursor-pointer"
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
                    ? 'bg-[#E9F2FF] text-[#0C66E4]'
                    : 'text-[#44546F] hover:bg-[#F1F2F4]'
                }`}
              >
                <span>All issues</span>
                <span className="font-mono text-[11px]">
                  {projectIssues.filter((i) => i.type !== 'Epic').length}
                </span>
              </button>

              {epics.length === 0 ? (
                <div className="p-3 bg-white rounded-[4px] border border-dashed border-[#DFE1E6] text-[11px] text-[#626F86] text-center space-y-1.5">
                  <p>No Epics created yet.</p>
                  <button
                    type="button"
                    onClick={() => openCreateIssueModal({ type: 'Epic' })}
                    className="text-[#6E5DC6] font-semibold hover:underline cursor-pointer"
                  >
                    + Create your first Epic
                  </button>
                </div>
              ) : (
                epics.map((epic) => {
                  const linkedCount = projectIssues.filter(
                    (i) => i.epicId === epic.id
                  ).length;
                  const isSelected = selectedEpicId === epic.id;

                  return (
                    <div
                      key={epic.id}
                      className={`p-2 rounded-[4px] border transition-colors ${
                        isSelected
                          ? 'bg-[#F3F0FF] border-[#6E5DC6]'
                          : 'bg-white border-[#DFE1E6] hover:bg-[#F7F8F9]'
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
                          <div className="flex items-center gap-1">
                            <span className="font-mono text-[10px] font-bold text-[#6E5DC6]">
                              {epic.key}
                            </span>
                            <span className="text-xs font-bold text-[#172B4D] truncate">
                              {epic.summary}
                            </span>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedIssueId(epic.id)}
                          className="text-[10px] text-[#0C66E4] hover:underline shrink-0 cursor-pointer"
                        >
                          Details
                        </button>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#626F86]">
                        <span>{linkedCount} linked issue(s)</span>
                        <button
                          type="button"
                          onClick={() =>
                            openCreateIssueModal({
                              type: 'Story',
                              epicId: epic.id,
                            })
                          }
                          className="text-[#6E5DC6] font-semibold hover:underline cursor-pointer"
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
          {/* Sprints Section (for Scrum projects) */}
          {activeProject.template === 'scrum' &&
            openSprints.map((sprint) => {
              const sprintIssues = nonEpicIssues
                .filter((i) => i.sprintId === sprint.id)
                .sort((a, b) => a.order - b.order);
              const totalPoints = sprintIssues.reduce(
                (sum, i) => sum + (i.storyPoints || 0),
                0
              );

              return (
                <div
                  key={sprint.id}
                  className="bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] overflow-hidden"
                >
                  {/* Sprint Header */}
                  <div className="px-3.5 py-2.5 bg-[#F1F2F4] border-b border-[#DFE1E6] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ChevronDown className="w-4 h-4 text-[#44546F]" />
                      <span className="text-xs font-bold text-[#172B4D]">
                        {sprint.name}
                      </span>
                      <span className="text-[11px] text-[#626F86]">
                        ({sprintIssues.length} issues)
                      </span>
                      {sprint.status === 'active' ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-[3px] bg-[#E9F2FF] text-[#0C66E4]">
                          ACTIVE
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-[3px] bg-[#DFE1E6] text-[#44546F]">
                          PLANNED
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-white border border-[#DFE1E6] text-[#172B4D]"
                        title="Total Story Points in Sprint"
                      >
                        {totalPoints} SP
                      </span>

                      {sprint.status === 'planned' ? (
                        <button
                          type="button"
                          disabled={sprintIssues.length === 0}
                          onClick={() => handleOpenStartSprintModal(sprint)}
                          className={`px-3 py-1 text-xs font-semibold rounded-[4px] flex items-center gap-1 transition-colors ${
                            sprintIssues.length === 0
                              ? 'bg-[#DFE1E6] text-[#8590A2] cursor-not-allowed'
                              : 'bg-[#0C66E4] hover:bg-[#0055CC] text-white cursor-pointer'
                          }`}
                        >
                          <Play className="w-3 h-3" />
                          <span>Start sprint</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveView('board')}
                          className="px-3 py-1 text-xs font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white rounded-[4px] transition-colors cursor-pointer"
                        >
                          Go to Active Board
                        </button>
                      )}
                    </div>
                  </div>

                  {sprint.goal && (
                    <div className="px-3.5 py-1.5 bg-[#E9F2FF]/50 border-b border-[#DFE1E6] text-[11px] text-[#172B4D]">
                      <span className="font-semibold">Sprint goal:</span>{' '}
                      {sprint.goal}
                    </div>
                  )}

                  {/* Sprint Issues List */}
                  <div className="divide-y divide-[#DFE1E6]">
                    {sprintIssues.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#626F86] border-2 border-dashed border-[#DFE1E6] m-2.5 rounded-[4px] bg-white">
                        Plan your sprint by moving stories or tasks from the{' '}
                        <span className="font-mono font-bold">Backlog</span> below, or create a new issue directly in this sprint.
                      </div>
                    ) : (
                      sprintIssues.map((issue, idx) =>
                        renderIssueRow(issue, idx, false)
                      )
                    )}
                  </div>

                  {/* Quick Add Issue to Sprint Footer */}
                  <div className="px-3 py-2 bg-white border-t border-[#DFE1E6]">
                    <button
                      type="button"
                      onClick={() =>
                        openCreateIssueModal({
                          type: 'Story',
                          sprintId: sprint.id,
                          epicId: selectedEpicId,
                        })
                      }
                      className="text-xs font-semibold text-[#44546F] hover:text-[#0C66E4] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>+ Create issue</span>
                    </button>
                  </div>
                </div>
              );
            })}

          {/* Product Backlog Container */}
          <div className="bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] overflow-hidden">
            <div className="px-3.5 py-2.5 bg-[#F1F2F4] border-b border-[#DFE1E6] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ChevronRight className="w-4 h-4 text-[#44546F] rotate-90" />
                <span className="text-xs font-bold text-[#172B4D]">
                  Backlog
                </span>
                <span className="text-[11px] text-[#626F86]">
                  ({backlogIssues.length} issues)
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-white border border-[#DFE1E6] text-[#172B4D]">
                  {backlogIssues.reduce(
                    (sum, i) => sum + (i.storyPoints || 0),
                    0
                  )}{' '}
                  SP
                </span>
              </div>
            </div>

            <div className="divide-y divide-[#DFE1E6]">
              {backlogIssues.length === 0 ? (
                <div className="p-6 text-center text-xs text-[#626F86] bg-white">
                  Your Backlog is currently empty. Click{' '}
                  <span className="font-bold text-[#0C66E4]">
                    + Create issue
                  </span>{' '}
                  to add user stories, tasks, or bugs.
                </div>
              ) : (
                backlogIssues.map((issue, idx) =>
                  renderIssueRow(issue, idx, true)
                )
              )}
            </div>

            <div className="px-3 py-2 bg-white border-t border-[#DFE1E6]">
              <button
                type="button"
                onClick={() =>
                  openCreateIssueModal({
                    type: 'Story',
                    sprintId: null,
                    epicId: selectedEpicId,
                  })
                }
                className="text-xs font-semibold text-[#44546F] hover:text-[#0C66E4] flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ Create issue</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Start Sprint Modal */}
      {sprintToStart && (
        <div className="fixed inset-0 z-50 bg-[#091E42]/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DFE1E6] rounded-[4px] shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-[#DFE1E6]">
              <h3 className="text-base font-bold text-[#172B4D]">
                Start sprint: {sprintToStart.name}
              </h3>
            </div>
            <form onSubmit={handleConfirmStartSprint} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#44546F] mb-1">
                  Sprint name <span className="text-[#C9372C]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={sprintNameInput}
                  onChange={(e) => setSprintNameInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] focus:outline-none focus:bg-white focus:border-[#0C66E4]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44546F] mb-1">
                  Duration
                </label>
                <select
                  value={sprintDurationWeeks}
                  onChange={(e) => setSprintDurationWeeks(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] focus:outline-none focus:border-[#0C66E4]"
                >
                  <option value={1}>1 week</option>
                  <option value={2}>2 weeks</option>
                  <option value={3}>3 weeks</option>
                  <option value={4}>4 weeks</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#44546F] mb-1">
                  Sprint goal
                </label>
                <textarea
                  rows={2}
                  value={sprintGoalInput}
                  onChange={(e) => setSprintGoalInput(e.target.value)}
                  placeholder="What do we want to achieve in this sprint?"
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] focus:outline-none focus:bg-white focus:border-[#0C66E4]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DFE1E6]">
                <button
                  type="button"
                  onClick={() => setSprintToStart(null)}
                  className="px-3 py-1.5 text-xs font-semibold text-[#44546F] hover:bg-[#F1F2F4] rounded-[4px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] cursor-pointer"
                >
                  Start
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
