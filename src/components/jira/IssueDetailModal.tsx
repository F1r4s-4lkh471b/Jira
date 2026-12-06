import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  IssueStatus,
  IssuePriority,
  IssueType,
  IssueLinkType,
} from '../../types/jira';
import {
  X,
  Eye,
  Link2,
  MessageSquare,
  GitBranch,
  Plus,
  Trash2,
  Bookmark,
  CheckSquare,
  Bug,
  Zap,
  CornerDownRight,
  Calendar,
  Tag,
  Layers,
} from 'lucide-react';

const STATUS_OPTIONS: {
  value: IssueStatus;
  labelEn: string;
  badgeClass: string;
}[] = [
  {
    value: 'To Do',
    labelEn: 'TO DO',
    badgeClass: 'bg-[#DFE1E6] text-[#44546F]',
  },
  {
    value: 'In Progress',
    labelEn: 'IN PROGRESS',
    badgeClass: 'bg-[#E9F2FF] text-[#0C66E4]',
  },
  {
    value: 'In Review',
    labelEn: 'IN REVIEW',
    badgeClass: 'bg-[#E9F2FF] text-[#0C66E4]',
  },
  {
    value: 'Done',
    labelEn: 'DONE',
    badgeClass: 'bg-[#DCFFF1] text-[#1F845A]',
  },
];

const LINK_TYPES: { value: IssueLinkType; labelEn: string }[] = [
  { value: 'is blocked by', labelEn: 'is blocked by' },
  { value: 'blocks', labelEn: 'blocks' },
  { value: 'relates to', labelEn: 'relates to' },
  { value: 'duplicates', labelEn: 'duplicates' },
];

const STORY_POINT_OPTIONS = [1, 2, 3, 5, 8, 13];
const DEFAULT_COMPONENTS = ['Frontend', 'Backend', 'Database', 'UI/UX', 'API'];

export const IssueDetailModal: React.FC = () => {
  const {
    state,
    selectedIssueId,
    setSelectedIssueId,
    updateIssue,
    createIssue,
    deleteIssue,
    addIssueComment,
    toggleIssueWatcher,
    addIssueLink,
    removeIssueLink,
  } = useJiraState();

  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [linkType, setLinkType] = useState<IssueLinkType>('is blocked by');
  const [targetIssueId, setTargetIssueId] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [newLabelInput, setNewLabelInput] = useState('');
  const [newComponentInput, setNewComponentInput] = useState('');

  if (!selectedIssueId) return null;

  const issue = state.issues.find((i) => i.id === selectedIssueId);
  if (!issue) return null;

  const projectIssues = state.issues.filter(
    (i) => i.projectId === issue.projectId
  );
  const subtasks = projectIssues.filter((i) => i.parentId === issue.id);
  const completedSubtasks = subtasks.filter((s) => s.status === 'Done').length;
  const subtaskProgress =
    subtasks.length > 0
      ? Math.round((completedSubtasks / subtasks.length) * 100)
      : 0;

  const projectEpics = projectIssues.filter(
    (i) => i.type === 'Epic' && i.id !== issue.id
  );
  const projectSprints = state.sprints.filter(
    (s) => s.projectId === issue.projectId
  );
  const projectReleases = state.releases.filter(
    (r) => r.projectId === issue.projectId
  );

  const relatedLinks = state.links.filter(
    (l) => l.sourceIssueId === issue.id || l.targetIssueId === issue.id
  );

  const isWatching =
    issue.watchers.includes(state.currentUser.id) ||
    issue.watchers.includes(state.currentUser.name);

  const allComponents = Array.from(
    new Set([...DEFAULT_COMPONENTS, ...issue.components])
  );

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subtaskTitle.trim()) return;
    createIssue({
      projectId: issue.projectId,
      type: 'Sub-task',
      summary: subtaskTitle.trim(),
      parentId: issue.id,
      sprintId: issue.sprintId,
      priority: 'Medium',
    });
    setSubtaskTitle('');
  };

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetIssueId) return;
    addIssueLink(issue.id, targetIssueId, linkType);
    setTargetIssueId('');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addIssueComment(issue.id, commentInput.trim());
    setCommentInput('');
  };

  const handleInsertMention = (userName: string) => {
    setCommentInput((prev) =>
      prev ? `${prev} @${userName} ` : `@${userName} `
    );
  };

  const handleAddLabel = () => {
    const trimmed = newLabelInput.trim();
    if (!trimmed) return;
    if (!issue.labels.includes(trimmed)) {
      updateIssue(issue.id, { labels: [...issue.labels, trimmed] });
    }
    setNewLabelInput('');
  };

  const handleRemoveLabel = (lbl: string) => {
    updateIssue(issue.id, {
      labels: issue.labels.filter((item) => item !== lbl),
    });
  };

  const handleToggleComponent = (comp: string) => {
    const exists = issue.components.includes(comp);
    const updated = exists
      ? issue.components.filter((c) => c !== comp)
      : [...issue.components, comp];
    updateIssue(issue.id, { components: updated });
  };

  const handleCreateComponent = () => {
    const trimmed = newComponentInput.trim();
    if (!trimmed) return;
    if (!issue.components.includes(trimmed)) {
      updateIssue(issue.id, { components: [...issue.components, trimmed] });
    }
    setNewComponentInput('');
  };

  const getTypeIcon = (t: IssueType) => {
    switch (t) {
      case 'Epic':
        return <Zap className="w-4 h-4 text-[#6E5DC6]" />;
      case 'Story':
        return <Bookmark className="w-4 h-4 text-[#1F845A]" />;
      case 'Task':
        return <CheckSquare className="w-4 h-4 text-[#0C66E4]" />;
      case 'Bug':
        return <Bug className="w-4 h-4 text-[#C9372C]" />;
      case 'Sub-task':
        return <CornerDownRight className="w-4 h-4 text-[#44546F]" />;
    }
  };

  const currentStatusMeta =
    STATUS_OPTIONS.find((s) => s.value === issue.status) || STATUS_OPTIONS[0];

  return (
    <div
      dir="ltr"
      className="fixed inset-0 z-50 bg-[#091E42]/60 flex items-center justify-center p-3 sm:p-5 overflow-y-auto text-left font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]"
    >
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] shadow-2xl w-full max-w-4xl overflow-hidden my-auto">
        {/* Top Bar: Issue Key, Type, Watchers, Delete, Close */}
        <div className="px-5 py-3 border-b border-[#DFE1E6] bg-[#F7F8F9] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {getTypeIcon(issue.type)}
            <span className="font-mono text-xs font-bold text-[#44546F]">
              {issue.key}
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-[3px] bg-white border border-[#DFE1E6] text-[#172B4D] font-mono">
              {issue.type}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Watch Toggle Button */}
            <button
              type="button"
              onClick={() => toggleIssueWatcher(issue.id)}
              className={`px-2.5 py-1 rounded-[4px] text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                isWatching
                  ? 'bg-[#E9F2FF] border-[#0C66E4] text-[#0C66E4]'
                  : 'bg-white border-[#DFE1E6] text-[#44546F] hover:bg-[#F1F2F4]'
              }`}
              title="Watch / Unwatch issue"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isWatching ? 'Watching' : 'Watch'}</span>
              <span className="font-mono text-[11px] px-1 rounded bg-black/5">
                {issue.watchers.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                deleteIssue(issue.id);
                setSelectedIssueId(null);
              }}
              className="p-1.5 text-[#44546F] hover:text-[#C9372C] rounded-[4px] hover:bg-[#FFECEB] transition-colors cursor-pointer"
              title="Delete issue"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setSelectedIssueId(null)}
              className="p-1.5 text-[#44546F] hover:text-[#172B4D] rounded-[4px] hover:bg-[#F1F2F4] cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[82vh] overflow-y-auto">
          {/* Left Column (7 cols): Summary, Description, Sub-tasks, Issue Links, Comments */}
          <div className="lg:col-span-7 p-5 space-y-5 border-b lg:border-b-0 lg:border-r border-[#DFE1E6]">
            {/* Editable Summary */}
            <div>
              <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                Summary
              </label>
              <input
                type="text"
                value={issue.summary}
                onChange={(e) =>
                  updateIssue(issue.id, { summary: e.target.value })
                }
                className="w-full text-base font-bold text-[#172B4D] bg-transparent hover:bg-[#F7F8F9] focus:bg-white px-2.5 py-1.5 rounded-[4px] border border-transparent hover:border-[#DFE1E6] focus:border-[#0C66E4] focus:outline-none"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={issue.description}
                onChange={(e) =>
                  updateIssue(issue.id, { description: e.target.value })
                }
                placeholder="Add a detailed description, acceptance criteria, or technical notes..."
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:bg-white focus:border-[#0C66E4]"
              />
            </div>

            {/* Sub-tasks Section (for Stories / Tasks / Bugs) */}
            {issue.type !== 'Sub-task' && issue.type !== 'Epic' && (
              <div className="space-y-2.5 pt-2 border-t border-[#DFE1E6]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]">
                    <CornerDownRight className="w-3.5 h-3.5 text-[#0C66E4]" />
                    <span>Sub-tasks</span>
                  </div>
                  {subtasks.length > 0 && (
                    <span className="text-[11px] font-mono font-bold text-[#1F845A]">
                      {subtaskProgress}% Done ({completedSubtasks}/
                      {subtasks.length})
                    </span>
                  )}
                </div>

                {subtasks.length > 0 && (
                  <div className="w-full h-1.5 bg-[#DFE1E6] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1F845A] transition-all"
                      style={{ width: `${subtaskProgress}%` }}
                    />
                  </div>
                )}

                {/* Existing Subtasks List */}
                {subtasks.length > 0 && (
                  <div className="space-y-1.5">
                    {subtasks.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <CornerDownRight className="w-3.5 h-3.5 text-[#44546F] shrink-0" />
                          <span className="font-mono text-[11px] font-bold text-[#44546F]">
                            {st.key}
                          </span>
                          <span className="text-[#172B4D] truncate">
                            {st.summary}
                          </span>
                        </div>
                        <select
                          aria-label={`Change status for ${st.key}`}
                          value={st.status}
                          onChange={(e) =>
                            updateIssue(st.id, {
                              status: e.target.value as IssueStatus,
                            })
                          }
                          className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-[3px] bg-white border border-[#DFE1E6] text-[#172B4D]"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.value}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quick Add Subtask Form */}
                <form onSubmit={handleAddSubtask} className="flex gap-1.5">
                  <input
                    type="text"
                    value={subtaskTitle}
                    onChange={(e) => setSubtaskTitle(e.target.value)}
                    placeholder="Add a sub-task..."
                    className="flex-1 px-2.5 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] focus:outline-none focus:bg-white focus:border-[#0C66E4]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add sub-task</span>
                  </button>
                </form>
              </div>
            )}

            {/* Linked Issues Section */}
            <div className="space-y-2.5 pt-2 border-t border-[#DFE1E6]">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]">
                <Link2 className="w-3.5 h-3.5 text-[#0C66E4]" />
                <span>Linked issues</span>
              </div>

              {relatedLinks.length > 0 && (
                <div className="space-y-1.5">
                  {relatedLinks.map((lnk) => {
                    const isSource = lnk.sourceIssueId === issue.id;
                    const otherIssueId = isSource
                      ? lnk.targetIssueId
                      : lnk.sourceIssueId;
                    const otherIssue = state.issues.find(
                      (i) => i.id === otherIssueId
                    );
                    if (!otherIssue) return null;

                    return (
                      <div
                        key={lnk.id}
                        className="flex items-center justify-between gap-2 p-2 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#FFECEB] text-[#C9372C]">
                            {lnk.type}
                          </span>
                          <span className="font-mono font-bold text-[#0C66E4]">
                            {otherIssue.key}
                          </span>
                          <span className="text-[#172B4D] truncate">
                            {otherIssue.summary}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeIssueLink(lnk.id)}
                          className="text-[#626F86] hover:text-[#C9372C] p-1 cursor-pointer"
                          title="Remove link"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <form
                onSubmit={handleAddLink}
                className="grid grid-cols-1 sm:grid-cols-12 gap-1.5"
              >
                <select
                  aria-label="Issue link relationship type"
                  value={linkType}
                  onChange={(e) => setLinkType(e.target.value as IssueLinkType)}
                  className="sm:col-span-5 px-2.5 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] font-semibold text-[#172B4D]"
                >
                  {LINK_TYPES.map((lt) => (
                    <option key={lt.value} value={lt.value}>
                      {lt.labelEn}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Select target issue to link"
                  value={targetIssueId}
                  onChange={(e) => setTargetIssueId(e.target.value)}
                  className="sm:col-span-5 px-2.5 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D]"
                >
                  <option value="">-- Select issue --</option>
                  {projectIssues
                    .filter((i) => i.id !== issue.id)
                    .map((other) => (
                      <option key={other.id} value={other.id}>
                        {other.key} — {other.summary}
                      </option>
                    ))}
                </select>

                <button
                  type="submit"
                  className="sm:col-span-2 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] cursor-pointer"
                >
                  Link
                </button>
              </form>
            </div>

            {/* Activity & Comments with @mentions */}
            <div className="space-y-3 pt-2 border-t border-[#DFE1E6]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D]">
                  <MessageSquare className="w-3.5 h-3.5 text-[#0C66E4]" />
                  <span>Comments ({issue.comments.length})</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-[#626F86]">
                    Quick @mention:
                  </span>
                  {state.users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleInsertMention(u.name)}
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px] bg-[#E9F2FF] text-[#0C66E4] hover:bg-[#CCE0FF] cursor-pointer"
                    >
                      @{u.name}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAddComment} className="space-y-2">
                <textarea
                  rows={2}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add a comment... Use @Name to mention a teammate"
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:bg-white focus:border-[#0C66E4]"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </form>

              {issue.comments.length > 0 && (
                <div className="space-y-2">
                  {issue.comments.map((c) => (
                    <div
                      key={c.id}
                      className="p-2.5 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#172B4D]">
                          {c.authorName}
                        </span>
                        <span className="text-[10px] text-[#626F86]">
                          Just now
                        </span>
                      </div>
                      <p className="text-[#172B4D] leading-relaxed">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column (5 cols): Status Lozenge, Assignee, Priority, Story Points, Dates, Fix Version, Git */}
          <div className="lg:col-span-5 p-5 bg-[#F7F8F9]/60 space-y-4">
            {/* Status Lozenge Dropdown */}
            <div>
              <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                Status
              </label>
              <select
                aria-label="Issue status"
                value={issue.status}
                onChange={(e) =>
                  updateIssue(issue.id, {
                    status: e.target.value as IssueStatus,
                  })
                }
                className={`w-full px-3 py-2 text-xs font-bold rounded-[4px] border border-[#DFE1E6] focus:outline-none focus:border-[#0C66E4] cursor-pointer ${currentStatusMeta.badgeClass}`}
              >
                {STATUS_OPTIONS.map((st) => (
                  <option
                    key={st.value}
                    value={st.value}
                    className="bg-white text-[#172B4D]"
                  >
                    {st.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Details Box */}
            <div className="bg-white border border-[#DFE1E6] rounded-[4px] p-3.5 space-y-3">
              <div className="text-xs font-bold text-[#172B4D] border-b border-[#DFE1E6] pb-2">
                Details
              </div>

              {/* Assignee */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-bold text-[#626F86]">
                    Assignee
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateIssue(issue.id, {
                        assignee: state.currentUser.id,
                      })
                    }
                    className="text-[11px] font-semibold text-[#0C66E4] hover:underline cursor-pointer"
                  >
                    Assign to me
                  </button>
                </div>
                <select
                  aria-label="Issue assignee"
                  value={issue.assignee || ''}
                  onChange={(e) =>
                    updateIssue(issue.id, {
                      assignee: e.target.value || null,
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D]"
                >
                  <option value="">Unassigned</option>
                  {state.users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.role})
                    </option>
                  ))}
                </select>
              </div>

              {/* Reporter */}
              <div className="flex items-center justify-between text-xs">
                <span className="text-[11px] font-bold text-[#626F86]">
                  Reporter
                </span>
                <span className="font-semibold text-[#172B4D]">
                  {issue.reporter}
                </span>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                  Priority
                </label>
                <select
                  aria-label="Issue priority"
                  value={issue.priority}
                  onChange={(e) =>
                    updateIssue(issue.id, {
                      priority: e.target.value as IssuePriority,
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-semibold bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D]"
                >
                  <option value="Highest">Highest</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                  <option value="Lowest">Lowest</option>
                </select>
              </div>

              {/* Story Points */}
              <div>
                <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                  Story point estimate
                </label>
                <select
                  aria-label="Story point estimate"
                  value={issue.storyPoints ?? ''}
                  onChange={(e) =>
                    updateIssue(issue.id, {
                      storyPoints: e.target.value
                        ? Number(e.target.value)
                        : null,
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D]"
                >
                  <option value="">Unestimated</option>
                  {STORY_POINT_OPTIONS.map((pts) => (
                    <option key={pts} value={pts}>
                      {pts} Story Points
                    </option>
                  ))}
                </select>
              </div>

              {/* Sprint */}
              {issue.type !== 'Epic' && (
                <div>
                  <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                    Sprint
                  </label>
                  <select
                    aria-label="Sprint"
                    value={issue.sprintId || ''}
                    onChange={(e) =>
                      updateIssue(issue.id, {
                        sprintId: e.target.value || null,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D]"
                  >
                    <option value="">Backlog</option>
                    {projectSprints.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Start Date & Due Date */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    Start date
                  </label>
                  <input
                    type="date"
                    value={issue.startDate || ''}
                    onChange={(e) =>
                      updateIssue(issue.id, {
                        startDate: e.target.value || null,
                      })
                    }
                    className="w-full px-2 py-1 text-xs font-mono bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                    <Calendar className="w-3 h-3 inline mr-1" />
                    Due date
                  </label>
                  <input
                    type="date"
                    value={issue.dueDate || ''}
                    onChange={(e) =>
                      updateIssue(issue.id, {
                        dueDate: e.target.value || null,
                      })
                    }
                    className="w-full px-2 py-1 text-xs font-mono bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px]"
                  />
                </div>
              </div>

              {/* Epic Link */}
              {issue.type !== 'Epic' && (
                <div>
                  <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                    Epic Link
                  </label>
                  <select
                    aria-label="Epic Link"
                    value={issue.epicId || ''}
                    onChange={(e) =>
                      updateIssue(issue.id, { epicId: e.target.value || null })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D]"
                  >
                    <option value="">None</option>
                    {projectEpics.map((ep) => (
                      <option key={ep.id} value={ep.id}>
                        {ep.key} — {ep.summary}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Fix Version / Release */}
              <div>
                <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                  <Tag className="w-3 h-3 inline mr-1" />
                  Fix versions
                </label>
                <select
                  aria-label="Fix versions"
                  value={issue.fixVersion || ''}
                  onChange={(e) =>
                    updateIssue(issue.id, {
                      fixVersion: e.target.value || null,
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D]"
                >
                  <option value="">None</option>
                  {projectReleases.map((rel) => (
                    <option key={rel.id} value={rel.name}>
                      {rel.name} ({rel.status})
                    </option>
                  ))}
                  {!projectReleases.some((r) => r.name === 'v1.0') && (
                    <option value="v1.0">v1.0</option>
                  )}
                  {!projectReleases.some((r) => r.name === 'v2.0') && (
                    <option value="v2.0">v2.0</option>
                  )}
                </select>
              </div>

              {/* Components */}
              <div>
                <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                  <Layers className="w-3 h-3 inline mr-1" />
                  Components
                </label>
                <div className="flex flex-wrap gap-1 mb-1.5">
                  {allComponents.map((comp) => {
                    const active = issue.components.includes(comp);
                    return (
                      <button
                        key={comp}
                        type="button"
                        onClick={() => handleToggleComponent(comp)}
                        className={`px-2 py-0.5 rounded-[3px] text-[10px] font-mono border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#E9F2FF] border-[#0C66E4] text-[#0C66E4] font-bold'
                            : 'bg-[#F7F8F9] border-[#DFE1E6] text-[#44546F]'
                        }`}
                      >
                        {comp}
                      </button>
                    );
                  })}
                </div>
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={newComponentInput}
                    onChange={(e) => setNewComponentInput(e.target.value)}
                    placeholder="Add component..."
                    className="flex-1 px-2 py-1 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px]"
                  />
                  <button
                    type="button"
                    onClick={handleCreateComponent}
                    className="px-2 py-1 text-xs font-semibold bg-[#F1F2F4] hover:bg-[#DFE1E6] rounded-[4px] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Labels */}
              <div>
                <label className="block text-[11px] font-bold text-[#626F86] mb-1">
                  Labels
                </label>
                <div className="flex flex-wrap gap-1 mb-1.5">
                  {issue.labels.map((lbl) => (
                    <span
                      key={lbl}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[10px] font-mono bg-[#F1F2F4] text-[#172B4D]"
                    >
                      {lbl}
                      <button
                        type="button"
                        onClick={() => handleRemoveLabel(lbl)}
                        className="text-[#626F86] hover:text-[#C9372C] cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-1">
                  <input
                    type="text"
                    value={newLabelInput}
                    onChange={(e) => setNewLabelInput(e.target.value)}
                    placeholder="Add label (e.g., mobile, security)"
                    className="flex-1 px-2 py-1 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px]"
                  />
                  <button
                    type="button"
                    onClick={handleAddLabel}
                    className="px-2 py-1 text-xs font-semibold bg-[#F1F2F4] hover:bg-[#DFE1E6] rounded-[4px] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Custom Fields */}
              {state.customFields.map((cf) => (
                <div key={cf.id}>
                  <label className="block text-[11px] font-bold text-[#0C66E4] mb-1">
                    {cf.name}
                  </label>
                  {cf.options.length > 0 ? (
                    <select
                      aria-label={cf.name}
                      value={
                        issue.customFieldValues[cf.name] ||
                        issue.customFieldValues[cf.id] ||
                        ''
                      }
                      onChange={(e) =>
                        updateIssue(issue.id, {
                          customFieldValues: {
                            ...issue.customFieldValues,
                            [cf.name]: e.target.value,
                            [cf.id]: e.target.value,
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px]"
                    >
                      <option value="">-- Select option --</option>
                      {cf.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={
                        issue.customFieldValues[cf.name] ||
                        issue.customFieldValues[cf.id] ||
                        ''
                      }
                      onChange={(e) =>
                        updateIssue(issue.id, {
                          customFieldValues: {
                            ...issue.customFieldValues,
                            [cf.name]: e.target.value,
                            [cf.id]: e.target.value,
                          },
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px]"
                    />
                  )}
                </div>
              ))}

              {/* Development / Git Info */}
              {issue.gitBranches.length > 0 && (
                <div className="pt-2 border-t border-[#DFE1E6] space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#172B4D]">
                    <GitBranch className="w-3.5 h-3.5 text-[#0C66E4]" />
                    <span>Development (Git)</span>
                  </div>
                  {issue.gitBranches.map((br) => (
                    <div
                      key={br}
                      className="text-[11px] font-mono px-2 py-1 rounded bg-[#E9F2FF] text-[#0C66E4]"
                    >
                      branch: {br}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-[#F7F8F9] border-t border-[#DFE1E6] flex items-center justify-between text-xs text-[#626F86]">
          <span>Changes are saved automatically to the workspace</span>
          <button
            type="button"
            onClick={() => setSelectedIssueId(null)}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
