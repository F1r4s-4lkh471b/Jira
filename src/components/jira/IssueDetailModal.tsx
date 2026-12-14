import React, { useState, useEffect, useRef } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  IssueStatus,
  IssuePriority,
  IssueType,
  IssueLinkType,
} from '../../types/jira';
import {
  formatJiraTimestamp,
  formatRelativeTime,
} from '../../utils/workItemHelpers';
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
  Copy,
  Check,
  Pencil,
} from 'lucide-react';

const STATUS_OPTIONS: {
  value: IssueStatus;
  labelEn: string;
  badgeClass: string;
}[] = [
  {
    value: 'To Do',
    labelEn: 'TO DO',
    badgeClass:
      'bg-[#DFE1E6] text-[#44546F] dark:bg-[#2C333A] dark:text-[#B6C2CF]',
  },
  {
    value: 'In Progress',
    labelEn: 'IN PROGRESS',
    badgeClass:
      'bg-[#E9F2FF] text-[#0C66E4] dark:bg-[#1C2B41] dark:text-[#579DFF]',
  },
  {
    value: 'In Review',
    labelEn: 'IN REVIEW',
    badgeClass:
      'bg-[#E9F2FF] text-[#0C66E4] dark:bg-[#1C2B41] dark:text-[#579DFF]',
  },
  {
    value: 'Done',
    labelEn: 'DONE',
    badgeClass:
      'bg-[#DCFFF1] text-[#1F845A] dark:bg-[#1C3329] dark:text-[#4BCE97]',
  },
];

const WORK_TYPES: IssueType[] = ['Task', 'Story', 'Bug', 'Epic', 'Sub-task'];

const PRIORITY_META: Record<IssuePriority, { label: string; dotClass: string }> = {
  Highest: { label: 'Highest', dotClass: 'bg-[#C9372C] dark:bg-[#F87168]' },
  High: { label: 'High', dotClass: 'bg-[#E2483D] dark:bg-[#F87168]' },
  Medium: { label: 'Medium', dotClass: 'bg-[#E56910] dark:bg-[#FEA362]' },
  Low: { label: 'Low', dotClass: 'bg-[#0C66E4] dark:bg-[#579DFF]' },
  Lowest: { label: 'Lowest', dotClass: 'bg-[#626F86] dark:bg-[#8C9BAB]' },
};

const LINK_TYPES: { value: IssueLinkType; labelEn: string }[] = [
  { value: 'is blocked by', labelEn: 'is blocked by' },
  { value: 'blocks', labelEn: 'blocks' },
  { value: 'relates to', labelEn: 'relates to' },
  { value: 'duplicates', labelEn: 'duplicates' },
];

const STORY_POINT_PRESETS = [1, 2, 3, 5, 8, 13];
const DEFAULT_COMPONENTS = ['Frontend', 'Backend', 'Database', 'UI/UX', 'API'];

export const IssueDetailModal: React.FC = () => {
  const {
    state,
    selectedIssueId,
    openWorkItem,
    closeWorkItem,
    updateIssue,
    deleteIssue,
    addSubtask,
    toggleSubtask,
    addIssueComment,
    toggleIssueWatcher,
    addIssueLink,
    removeIssueLink,
    showToast,
  } = useJiraState();

  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [summaryDraft, setSummaryDraft] = useState('');
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState('');
  const [copiedKey, setCopiedKey] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const [subtaskTitle, setSubtaskTitle] = useState('');
  const [linkType, setLinkType] = useState<IssueLinkType>('is blocked by');
  const [targetIssueId, setTargetIssueId] = useState('');
  const [commentInput, setCommentInput] = useState('');
  const [newLabelInput, setNewLabelInput] = useState('');
  const [newComponentInput, setNewComponentInput] = useState('');

  const summaryInputRef = useRef<HTMLInputElement | null>(null);
  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);

  const issue = selectedIssueId
    ? state.issues.find((i) => i.id === selectedIssueId) || null
    : null;

  useEffect(() => {
    setIsEditingSummary(false);
    setIsEditingDescription(false);
    setConfirmingDelete(false);
    setCopiedKey(false);
    setSubtaskTitle('');
    setTargetIssueId('');
    setCommentInput('');
    setNewLabelInput('');
    setNewComponentInput('');
  }, [selectedIssueId]);

  useEffect(() => {
    if (isEditingSummary) {
      summaryInputRef.current?.focus();
      summaryInputRef.current?.select();
    }
  }, [isEditingSummary]);

  useEffect(() => {
    if (isEditingDescription) {
      descriptionRef.current?.focus();
    }
  }, [isEditingDescription]);

  useEffect(() => {
    if (!issue) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isEditingSummary) {
          e.stopPropagation();
          setIsEditingSummary(false);
          setSummaryDraft(issue.summary);
          return;
        }
        if (isEditingDescription) {
          e.stopPropagation();
          setIsEditingDescription(false);
          setDescriptionDraft(issue.description);
          return;
        }
        if (confirmingDelete) {
          e.stopPropagation();
          setConfirmingDelete(false);
          return;
        }
        e.stopPropagation();
        closeWorkItem();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [issue, isEditingSummary, isEditingDescription, confirmingDelete, closeWorkItem]);

  if (!issue) return null;

  const project = state.projects.find((p) => p.id === issue.projectId) || null;
  const parentIssue = issue.parentId
    ? state.issues.find((i) => i.id === issue.parentId) || null
    : null;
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

  const assigneeUser =
    state.users.find((u) => u.id === issue.assignee) || null;
  const reporterUser =
    state.users.find((u) => u.id === issue.reporter) ||
    state.users.find((u) => u.name === issue.reporter) ||
    null;

  const handleCopyKey = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(issue.key);
      }
    } catch {
      // Clipboard may be restricted in sandboxed iframe; still show feedback
    }
    setCopiedKey(true);
    window.setTimeout(() => setCopiedKey(false), 1800);
  };

  const handleSaveSummary = () => {
    const trimmed = summaryDraft.trim();
    if (trimmed && trimmed !== issue.summary) {
      updateIssue(issue.id, { summary: trimmed });
    }
    setIsEditingSummary(false);
  };

  const handleSaveDescription = () => {
    const cleaned = descriptionDraft.trim();
    if (cleaned !== issue.description) {
      updateIssue(issue.id, { description: cleaned });
    }
    setIsEditingDescription(false);
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subtaskTitle.trim()) return;
    addSubtask(issue.id, subtaskTitle.trim());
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

  const handleConfirmDelete = () => {
    const deletedKey = issue.key;
    deleteIssue(issue.id);
    closeWorkItem();
    showToast({
      message: `Work item ${deletedKey} deleted`,
      tone: 'info',
    });
  };

  const getTypeIcon = (t: IssueType) => {
    switch (t) {
      case 'Epic':
        return <Zap className="w-4 h-4 text-[#6E5DC6] dark:text-[#9F8FEF]" />;
      case 'Story':
        return <Bookmark className="w-4 h-4 text-[#1F845A] dark:text-[#4BCE97]" />;
      case 'Task':
        return <CheckSquare className="w-4 h-4 text-[#0C66E4] dark:text-[#579DFF]" />;
      case 'Bug':
        return <Bug className="w-4 h-4 text-[#C9372C] dark:text-[#F87168]" />;
      case 'Sub-task':
        return <CornerDownRight className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC]" />;
    }
  };

  const currentStatusMeta =
    STATUS_OPTIONS.find((s) => s.value === issue.status) || STATUS_OPTIONS[0];
  const currentPriorityMeta =
    PRIORITY_META[issue.priority] || PRIORITY_META.Medium;

  return (
    <div
      dir="ltr"
      role="dialog"
      aria-modal="true"
      aria-label={`Work item ${issue.key}: ${issue.summary}`}
      data-jira-modal="true"
      data-testid="jira-work-item-detail-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeWorkItem();
        }
      }}
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 flex items-center justify-center p-3 sm:p-5 overflow-y-auto text-left font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]"
    >
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-2xl w-full max-w-4xl overflow-hidden my-auto">
        {/* Top Bar: Breadcrumb, Copy Key, Watchers, Confirmable Delete, Close */}
        <div className="px-5 py-3 border-b border-[#DFE1E6] dark:border-slate-600 bg-[#F7F8F9] dark:bg-[#161A1D] flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {project && (
              <>
                <span className="font-semibold text-[#626F86] dark:text-[#9FADBC]">
                  {project.key}
                </span>
                <span className="text-[#8590A2] dark:text-[#738496]">/</span>
              </>
            )}
            {parentIssue && (
              <>
                <button
                  type="button"
                  onClick={() => openWorkItem(parentIssue.id)}
                  className="inline-flex items-center gap-1 font-mono font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
                >
                  {getTypeIcon(parentIssue.type)}
                  <span>{parentIssue.key}</span>
                </button>
                <span className="text-[#8590A2] dark:text-[#738496]">/</span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5">
              {getTypeIcon(issue.type)}
              <span
                data-testid="detail-modal-key"
                className="font-mono text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]"
              >
                {issue.key}
              </span>
            </span>
            <button
              type="button"
              onClick={handleCopyKey}
              aria-label={`Copy key ${issue.key}`}
              className="ml-1 inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[11px] font-semibold bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-pointer"
            >
              {copiedKey ? (
                <>
                  <Check className="w-3 h-3 text-[#1F845A] dark:text-[#4BCE97]" />
                  <span className="text-[#1F845A] dark:text-[#4BCE97]">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy key</span>
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Watch Toggle Button */}
            <button
              type="button"
              onClick={() => toggleIssueWatcher(issue.id)}
              className={`px-2.5 py-1 rounded-[4px] text-xs font-semibold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                isWatching
                  ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF]'
                  : 'bg-white dark:bg-[#22272B] border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A]'
              }`}
              title="Watch / Unwatch work item"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{isWatching ? 'Watching' : 'Watch'}</span>
              <span className="font-mono text-[11px] px-1 rounded bg-black/5 dark:bg-white/10">
                {issue.watchers.length}
              </span>
            </button>

            {/* Two-step Delete Confirmation */}
            {confirmingDelete ? (
              <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[4px] bg-[#FFECEB] dark:bg-[#42221F] border border-[#C9372C]/40 dark:border-[#F87168]/40 text-xs">
                <span className="font-semibold text-[#C9372C] dark:text-[#F87168]">
                  Delete {issue.key}?
                </span>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="px-2 py-0.5 rounded-[3px] bg-[#C9372C] hover:bg-[#AE2E24] text-white font-semibold cursor-pointer"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="px-1.5 py-0.5 rounded-[3px] text-[#44546F] dark:text-[#B6C2CF] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="p-1.5 text-[#44546F] dark:text-[#9FADBC] hover:text-[#C9372C] dark:hover:text-[#F87168] rounded-[4px] hover:bg-[#FFECEB] dark:hover:bg-[#42221F] transition-colors cursor-pointer"
                aria-label={`Delete ${issue.key}`}
                title="Delete work item"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={closeWorkItem}
              className="p-1.5 text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] rounded-[4px] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
              aria-label="Close work item detail"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 max-h-[78vh] overflow-y-auto lg:overflow-hidden">
          {/* Left Column (7 cols): Click-to-edit Summary, Description, Subtasks, Links, Comments */}
          <div className="lg:col-span-7 p-5 space-y-5 border-b lg:border-b-0 lg:border-r border-[#DFE1E6] dark:border-slate-600 lg:overflow-y-auto lg:max-h-[78vh]">
            {/* Click-to-Edit Summary */}
            <div>
              {isEditingSummary ? (
                <div className="space-y-1.5">
                  <input
                    ref={summaryInputRef}
                    type="text"
                    aria-label="Edit work item summary"
                    value={summaryDraft}
                    onChange={(e) => setSummaryDraft(e.target.value)}
                    onBlur={handleSaveSummary}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveSummary();
                      } else if (e.key === 'Escape') {
                        e.stopPropagation();
                        setSummaryDraft(issue.summary);
                        setIsEditingSummary(false);
                      }
                    }}
                    className="w-full text-lg font-bold text-[#172B4D] dark:text-[#DEE4EA] bg-white dark:bg-[#1D2125] px-2.5 py-1.5 rounded-[4px] border-2 border-[#0C66E4] dark:border-[#85B8FF] focus:outline-none"
                  />
                  <span className="text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
                    Press Enter to save, Esc to cancel
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSummaryDraft(issue.summary);
                    setIsEditingSummary(true);
                  }}
                  aria-label="Click to edit summary"
                  className="group w-full text-left flex items-start justify-between gap-2 px-2 py-1.5 -mx-2 rounded-[4px] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-text"
                >
                  <h2 className="text-lg font-bold text-[#172B4D] dark:text-[#DEE4EA] leading-snug">
                    {issue.summary}
                  </h2>
                  <Pencil className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB] opacity-0 group-hover:opacity-100 shrink-0 mt-1 transition-opacity" />
                </button>
              )}
            </div>

            {/* Click-to-Edit Description with explicit Save / Cancel */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                  Description
                </span>
                {!isEditingDescription && (
                  <button
                    type="button"
                    onClick={() => {
                      setDescriptionDraft(issue.description || '');
                      setIsEditingDescription(true);
                    }}
                    className="text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
                  >
                    Edit
                  </button>
                )}
              </div>

              {isEditingDescription ? (
                <div className="space-y-2">
                  <textarea
                    ref={descriptionRef}
                    rows={4}
                    aria-label="Edit work item description"
                    value={descriptionDraft}
                    onChange={(e) => setDescriptionDraft(e.target.value)}
                    placeholder="Add a detailed description, acceptance criteria, or technical notes..."
                    className="w-full px-3 py-2 text-xs bg-white dark:bg-[#1D2125] border-2 border-[#0C66E4] dark:border-[#85B8FF] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSaveDescription}
                      className="px-3 py-1 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] cursor-pointer"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDescriptionDraft(issue.description || '');
                        setIsEditingDescription(false);
                      }}
                      className="px-3 py-1 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDescriptionDraft(issue.description || '');
                    setIsEditingDescription(true);
                  }}
                  aria-label="Click to edit description"
                  className="w-full text-left px-3 py-2.5 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] hover:bg-[#F1F2F4] dark:hover:bg-[#282E33] border border-transparent hover:border-[#DFE1E6] dark:hover:border-slate-500 text-xs leading-relaxed transition-colors cursor-text min-h-[64px]"
                >
                  {issue.description ? (
                    <span className="text-[#172B4D] dark:text-[#B6C2CF] whitespace-pre-wrap">
                      {issue.description}
                    </span>
                  ) : (
                    <span className="text-[#626F86] dark:text-[#8C9BAB]">
                      Add a description...
                    </span>
                  )}
                </button>
              )}
            </div>

            {/* Child items / Subtasks Section */}
            {issue.type !== 'Sub-task' && issue.type !== 'Epic' && (
              <div className="space-y-2.5 pt-2 border-t border-[#DFE1E6] dark:border-slate-600">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    <CornerDownRight className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF]" />
                    <span>Child work items (Subtasks)</span>
                  </div>
                  {subtasks.length > 0 && (
                    <span
                      data-testid="detail-subtask-progress"
                      className="text-[11px] font-mono font-bold text-[#1F845A] dark:text-[#4BCE97]"
                    >
                      {subtaskProgress}% Done ({completedSubtasks}/{subtasks.length})
                    </span>
                  )}
                </div>

                {subtasks.length > 0 && (
                  <div className="w-full h-1.5 bg-[#DFE1E6] dark:bg-[#2C333A] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#1F845A] dark:bg-[#4BCE97] transition-all duration-200"
                      style={{ width: `${subtaskProgress}%` }}
                    />
                  </div>
                )}

                {subtasks.length > 0 && (
                  <div className="space-y-1.5">
                    {subtasks.map((st) => {
                      const isDone = st.status === 'Done';
                      return (
                        <div
                          key={st.id}
                          className="flex items-center justify-between gap-2 p-2 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <input
                              type="checkbox"
                              checked={isDone}
                              onChange={() => toggleSubtask(issue.id, st.id)}
                              aria-label={`Toggle subtask ${st.summary}`}
                              className="w-3.5 h-3.5 rounded-[3px] border-[#DFE1E6] dark:border-[#738496] text-[#1F845A] focus:ring-[#0C66E4] cursor-pointer shrink-0"
                            />
                            <button
                              type="button"
                              onClick={() => openWorkItem(st.id)}
                              className="flex items-center gap-1.5 min-w-0 text-left hover:underline cursor-pointer"
                            >
                              <span className="font-mono text-[11px] font-bold text-[#0C66E4] dark:text-[#579DFF] shrink-0">
                                {st.key}
                              </span>
                              <span
                                className={`truncate ${
                                  isDone
                                    ? 'line-through text-[#626F86] dark:text-[#8C9BAB]'
                                    : 'text-[#172B4D] dark:text-[#DEE4EA]'
                                }`}
                              >
                                {st.summary}
                              </span>
                            </button>
                          </div>
                          <select
                            aria-label={`Change status for ${st.key}`}
                            value={st.status}
                            onChange={(e) =>
                              updateIssue(st.id, {
                                status: e.target.value as IssueStatus,
                              })
                            }
                            className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-[3px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA]"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.value}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Quick Add Subtask Form */}
                <form onSubmit={handleAddSubtask} className="flex gap-1.5">
                  <input
                    type="text"
                    value={subtaskTitle}
                    onChange={(e) => setSubtaskTitle(e.target.value)}
                    placeholder="What needs to be done? (+ Add child item)"
                    aria-label="New subtask title"
                    className="flex-1 px-2.5 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] rounded-[4px] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add child item</span>
                  </button>
                </form>
              </div>
            )}

            {/* Linked Work Items Section */}
            <div className="space-y-2.5 pt-2 border-t border-[#DFE1E6] dark:border-slate-600">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                <Link2 className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF]" />
                <span>Linked work items</span>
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
                        className="flex items-center justify-between gap-2 p-2 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => openWorkItem(otherIssue.id)}
                          className="flex items-center gap-2 min-w-0 text-left hover:underline cursor-pointer"
                        >
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#FFECEB] dark:bg-[#42221F] text-[#C9372C] dark:text-[#F87168] shrink-0">
                            {lnk.type}
                          </span>
                          <span className="font-mono font-bold text-[#0C66E4] dark:text-[#579DFF] shrink-0">
                            {otherIssue.key}
                          </span>
                          <span className="text-[#172B4D] dark:text-[#DEE4EA] truncate">
                            {otherIssue.summary}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => removeIssueLink(lnk.id)}
                          className="text-[#626F86] dark:text-[#9FADBC] hover:text-[#C9372C] dark:hover:text-[#F87168] p-1 cursor-pointer"
                          aria-label={`Remove link to ${otherIssue.key}`}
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
                  className="sm:col-span-5 px-2.5 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]"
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
                  className="sm:col-span-5 px-2.5 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  <option value="">-- Select work item --</option>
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
                  className="sm:col-span-2 px-2.5 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] cursor-pointer"
                >
                  Link
                </button>
              </form>
            </div>

            {/* Activity & Comments with @mentions */}
            <div className="space-y-3 pt-2 border-t border-[#DFE1E6] dark:border-slate-600">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                  <MessageSquare className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF]" />
                  <span>Comments ({issue.comments.length})</span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span className="text-[10px] text-[#626F86] dark:text-[#9FADBC]">
                    Quick @mention:
                  </span>
                  {state.users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() =>
                        handleInsertMention(u.id === 'qa_lead' ? 'qa_lead' : u.name)
                      }
                      className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[3px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#CCE0FF] dark:hover:bg-[#2C3E5D] cursor-pointer"
                    >
                      @{u.id === 'qa_lead' ? 'qa_lead' : u.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <form onSubmit={handleAddComment} className="space-y-2">
                <textarea
                  rows={2}
                  aria-label="Add a comment"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add a comment... Use @Name to mention a teammate"
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
                />
                <div className="flex items-center justify-end gap-2">
                  {commentInput.trim().length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCommentInput('')}
                      className="px-3 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!commentInput.trim()}
                    className="px-3.5 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] disabled:opacity-50 disabled:cursor-not-allowed rounded-[4px] cursor-pointer"
                  >
                    Save Comment
                  </button>
                </div>
              </form>

              {issue.comments.length > 0 && (
                <div className="space-y-2">
                  {issue.comments.map((c) => {
                    const authorUser = state.users.find((u) => u.id === c.authorId);
                    const initials =
                      authorUser?.avatarInitials ||
                      c.authorName
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                    return (
                      <div
                        key={c.id}
                        className="p-2.5 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600 text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-[#0C66E4] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                              {initials}
                            </span>
                            <span className="font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                              {c.authorName}
                            </span>
                          </div>
                          <span
                            title={formatJiraTimestamp(c.createdAt)}
                            className="text-[10px] text-[#626F86] dark:text-[#8C9BAB]"
                          >
                            {formatRelativeTime(c.createdAt)}
                          </span>
                        </div>
                        <p className="text-[#172B4D] dark:text-[#B6C2CF] leading-relaxed pl-7 whitespace-pre-wrap">
                          {c.text}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column (5 cols): Status, Details Card (Assignee, Priority, Work Type, Sprint, Points, Reporter, Dates, etc.) */}
          <div className="lg:col-span-5 p-5 bg-[#F7F8F9]/60 dark:bg-[#161A1D] space-y-4 lg:overflow-y-auto lg:max-h-[78vh]">
            {/* Status Lozenge Dropdown */}
            <div>
              <label
                htmlFor="detail-issue-status"
                className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1"
              >
                Status
              </label>
              <select
                id="detail-issue-status"
                aria-label="Issue status"
                value={issue.status}
                onChange={(e) =>
                  updateIssue(issue.id, {
                    status: e.target.value as IssueStatus,
                  })
                }
                className={`w-full px-3 py-2 text-xs font-bold rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF] cursor-pointer ${currentStatusMeta.badgeClass}`}
              >
                {STATUS_OPTIONS.map((st) => (
                  <option
                    key={st.value}
                    value={st.value}
                    className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                  >
                    {st.labelEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Details Box */}
            <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 rounded-[4px] p-3.5 space-y-3">
              <div className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] border-b border-[#DFE1E6] dark:border-slate-600 pb-2">
                Details
              </div>

              {/* Assignee */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="detail-issue-assignee"
                    className="text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC]"
                  >
                    Assignee
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateIssue(issue.id, {
                        assignee: state.currentUser.id,
                      })
                    }
                    className="text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
                  >
                    Assign to me
                  </button>
                </div>
                <div className="relative flex items-center">
                  {assigneeUser && (
                    <span className="pointer-events-none absolute left-2 w-4 h-4 rounded-full bg-[#0C66E4] text-white text-[9px] font-bold flex items-center justify-center">
                      {assigneeUser.avatarInitials}
                    </span>
                  )}
                  <select
                    id="detail-issue-assignee"
                    aria-label="Issue assignee"
                    value={issue.assignee || ''}
                    onChange={(e) =>
                      updateIssue(issue.id, {
                        assignee: e.target.value || null,
                      })
                    }
                    className={`w-full ${assigneeUser ? 'pl-7' : 'px-2.5'} pr-2.5 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA]`}
                  >
                    <option value="">Unassigned</option>
                    {state.users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Work Type */}
              <div>
                <label
                  htmlFor="detail-issue-type"
                  className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1"
                >
                  Work type
                </label>
                <div className="relative flex items-center">
                  <span className="pointer-events-none absolute left-2.5 flex items-center">
                    {getTypeIcon(issue.type)}
                  </span>
                  <select
                    id="detail-issue-type"
                    aria-label="Work type"
                    value={issue.type}
                    onChange={(e) =>
                      updateIssue(issue.id, {
                        type: e.target.value as IssueType,
                      })
                    }
                    className="w-full pl-8 pr-2.5 py-1.5 text-xs font-semibold bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA]"
                  >
                    {WORK_TYPES.map((wt) => (
                      <option key={wt} value={wt}>
                        {wt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Priority */}
              <div>
                <label
                  htmlFor="detail-issue-priority"
                  className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1"
                >
                  Priority
                </label>
                <div className="relative flex items-center">
                  <span
                    className={`pointer-events-none absolute left-2.5 w-2 h-2 rounded-full ${currentPriorityMeta.dotClass}`}
                  />
                  <select
                    id="detail-issue-priority"
                    aria-label="Issue priority"
                    value={issue.priority}
                    onChange={(e) =>
                      updateIssue(issue.id, {
                        priority: e.target.value as IssuePriority,
                      })
                    }
                    className="w-full pl-7 pr-2.5 py-1.5 text-xs font-semibold bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA]"
                  >
                    <option value="Highest">Highest</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                    <option value="Lowest">Lowest</option>
                  </select>
                </div>
              </div>

              {/* Story Points */}
              <div>
                <label
                  htmlFor="detail-issue-points"
                  className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1"
                >
                  Story point estimate
                </label>
                <input
                  id="detail-issue-points"
                  aria-label="Story point estimate"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={issue.storyPoints ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateIssue(issue.id, {
                      storyPoints:
                        val !== '' && Number.isFinite(Number(val)) && Number(val) >= 0
                          ? Number(val)
                          : null,
                    });
                  }}
                  placeholder="Unestimated"
                  className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA]"
                />
                <div className="flex flex-wrap gap-1 mt-1">
                  {STORY_POINT_PRESETS.map((pts) => (
                    <button
                      key={pts}
                      type="button"
                      onClick={() => updateIssue(issue.id, { storyPoints: pts })}
                      className={`px-1.5 py-0.5 text-[10px] font-mono rounded-[3px] border cursor-pointer ${
                        issue.storyPoints === pts
                          ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF] font-bold'
                          : 'bg-[#F1F2F4] dark:bg-[#2C333A] border-transparent text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A]'
                      }`}
                    >
                      {pts}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sprint */}
              {issue.type !== 'Epic' && (
                <div>
                  <label
                    htmlFor="detail-issue-sprint"
                    className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1"
                  >
                    Sprint
                  </label>
                  <select
                    id="detail-issue-sprint"
                    aria-label="Sprint"
                    value={issue.sprintId || ''}
                    onChange={(e) =>
                      updateIssue(issue.id, {
                        sprintId: e.target.value || null,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA]"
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

              {/* Reporter (Resolved Name & Avatar) */}
              <div className="flex items-center justify-between text-xs pt-0.5">
                <span className="text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC]">
                  Reporter
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-full bg-[#44546F] dark:bg-[#38414A] text-white text-[9px] font-bold flex items-center justify-center">
                    {reporterUser?.avatarInitials || 'U'}
                  </span>
                  <span className="font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                    {reporterUser ? reporterUser.name : issue.reporter}
                  </span>
                </div>
              </div>

              {/* Start Date & Due Date */}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1">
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
                    className="w-full px-2 py-1 text-xs font-mono bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1">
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
                    className="w-full px-2 py-1 text-xs font-mono bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
                  />
                </div>
              </div>

              {/* Epic Link */}
              {issue.type !== 'Epic' && (
                <div>
                  <label className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1">
                    Epic Link
                  </label>
                  <select
                    aria-label="Epic Link"
                    value={issue.epicId || ''}
                    onChange={(e) =>
                      updateIssue(issue.id, { epicId: e.target.value || null })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA]"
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
                <label className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1">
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
                  className="w-full px-2.5 py-1.5 text-xs font-mono bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA]"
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
                <label className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1">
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
                            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF] font-bold'
                            : 'bg-[#F7F8F9] dark:bg-[#1D2125] border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC]'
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCreateComponent();
                      }
                    }}
                    placeholder="Add component..."
                    className="flex-1 px-2 py-1 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
                  />
                  <button
                    type="button"
                    onClick={handleCreateComponent}
                    className="px-2 py-1 text-xs font-semibold bg-[#F1F2F4] dark:bg-[#2C333A] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Labels */}
              <div>
                <label className="block text-[11px] font-bold text-[#626F86] dark:text-[#9FADBC] mb-1">
                  Labels
                </label>
                <div className="flex flex-wrap gap-1 mb-1.5">
                  {issue.labels.map((lbl) => (
                    <span
                      key={lbl}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[10px] font-mono bg-[#F1F2F4] dark:bg-[#2C333A] text-[#172B4D] dark:text-[#DEE4EA]"
                    >
                      {lbl}
                      <button
                        type="button"
                        onClick={() => handleRemoveLabel(lbl)}
                        aria-label={`Remove label ${lbl}`}
                        className="text-[#626F86] dark:text-[#9FADBC] hover:text-[#C9372C] dark:hover:text-[#F87168] cursor-pointer"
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
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddLabel();
                      }
                    }}
                    placeholder="Add label (e.g., mobile, security)"
                    className="flex-1 px-2 py-1 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
                  />
                  <button
                    type="button"
                    onClick={handleAddLabel}
                    className="px-2 py-1 text-xs font-semibold bg-[#F1F2F4] dark:bg-[#2C333A] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Custom Fields */}
              {state.customFields.map((cf) => (
                <div key={cf.id}>
                  <label className="block text-[11px] font-bold text-[#0C66E4] dark:text-[#579DFF] mb-1">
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
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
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
                      className="w-full px-2.5 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
                    />
                  )}
                </div>
              ))}

              {/* Development / Git Info */}
              {issue.gitBranches.length > 0 && (
                <div className="pt-2 border-t border-[#DFE1E6] dark:border-slate-600 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    <GitBranch className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF]" />
                    <span>Development (Git)</span>
                  </div>
                  {issue.gitBranches.map((br) => (
                    <div
                      key={br}
                      className="text-[11px] font-mono px-2 py-1 rounded bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]"
                    >
                      branch: {br}
                    </div>
                  ))}
                </div>
              )}

              {/* Created / Updated Timestamps */}
              <div className="pt-2.5 border-t border-[#DFE1E6] dark:border-slate-600 space-y-1 text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
                <div className="flex items-center justify-between gap-2">
                  <span>Created</span>
                  <span className="font-mono text-[10px]">
                    {formatJiraTimestamp(issue.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>Updated</span>
                  <span className="font-mono text-[10px]">
                    {formatJiraTimestamp(issue.updatedAt || issue.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-[#F7F8F9] dark:bg-[#161A1D] border-t border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between text-xs text-[#626F86] dark:text-[#9FADBC]">
          <span>Changes are saved automatically to the workspace</span>
          <button
            type="button"
            onClick={closeWorkItem}
            className="px-4 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
