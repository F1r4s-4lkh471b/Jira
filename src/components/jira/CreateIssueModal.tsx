import React, { useState, useEffect, useRef } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  IssueStatus,
  IssueType,
  IssuePriority,
} from '../../types/jira';
import {
  X,
  Plus,
  Bookmark,
  CheckSquare,
  Bug,
  Zap,
  CornerDownRight,
  AlertCircle,
} from 'lucide-react';

const ISSUE_TYPES: {
  value: IssueType;
  labelEn: string;
}[] = [
  { value: 'Task', labelEn: 'Task' },
  { value: 'Story', labelEn: 'Story' },
  { value: 'Bug', labelEn: 'Bug' },
  { value: 'Epic', labelEn: 'Epic' },
  { value: 'Sub-task', labelEn: 'Sub-task' },
];

const STATUS_OPTIONS: IssueStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];

const PRIORITIES: { value: IssuePriority; labelEn: string; dotClass: string }[] = [
  { value: 'Highest', labelEn: 'Highest', dotClass: 'bg-[#C9372C] dark:bg-[#F87168]' },
  { value: 'High', labelEn: 'High', dotClass: 'bg-[#E2483D] dark:bg-[#F87168]' },
  { value: 'Medium', labelEn: 'Medium', dotClass: 'bg-[#E56910] dark:bg-[#FEA362]' },
  { value: 'Low', labelEn: 'Low', dotClass: 'bg-[#0C66E4] dark:bg-[#579DFF]' },
  { value: 'Lowest', labelEn: 'Lowest', dotClass: 'bg-[#626F86] dark:text-[#8C9BAB]' },
];

const STORY_POINT_PRESETS = [1, 2, 3, 5, 8, 13];
const DEFAULT_COMPONENTS = ['Frontend', 'Backend', 'Database', 'UI/UX', 'API'];

export const CreateIssueModal: React.FC = () => {
  const {
    state,
    activeProject,
    isCreateIssueModalOpen,
    createIssueDefaults,
    createIssue,
    closeCreateIssueModal,
  } = useJiraState();

  const summaryInputRef = useRef<HTMLInputElement | null>(null);

  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [issueType, setIssueType] = useState<IssueType>('Story');
  const [status, setStatus] = useState<IssueStatus>('To Do');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<IssuePriority>('Medium');
  const [assignee, setAssignee] = useState<string>('');
  const [epicId, setEpicId] = useState<string>('');
  const [parentId, setParentId] = useState<string>('');
  const [sprintId, setSprintId] = useState<string>('');
  const [storyPoints, setStoryPoints] = useState<string>('');
  const [labelsInput, setLabelsInput] = useState('');
  const [availableComponents, setAvailableComponents] =
    useState<string[]>(DEFAULT_COMPONENTS);
  const [selectedComponents, setSelectedComponents] = useState<string[]>([]);
  const [newComponentInput, setNewComponentInput] = useState('');
  const [customFieldValues, setCustomFieldValues] = useState<
    Record<string, string>
  >({});
  const [initialSubtaskSummary, setInitialSubtaskSummary] = useState('');
  const [createAnother, setCreateAnother] = useState(false);
  const [summaryError, setSummaryError] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (isCreateIssueModalOpen) {
      const defaultProjId =
        createIssueDefaults?.projectId || activeProject?.id || state.projects[0]?.id || '';
      setSelectedProjectId(defaultProjId);
      setIssueType(createIssueDefaults?.type || 'Story');
      setStatus(createIssueDefaults?.status || 'To Do');
      setEpicId(createIssueDefaults?.epicId || '');
      setParentId(createIssueDefaults?.parentId || '');
      setSprintId(createIssueDefaults?.sprintId || '');
      setSummary('');
      setDescription('');
      setPriority(createIssueDefaults?.priority || 'Medium');
      setAssignee(createIssueDefaults?.assignee || '');
      setStoryPoints(
        createIssueDefaults?.storyPoints !== undefined && createIssueDefaults?.storyPoints !== null
          ? String(createIssueDefaults.storyPoints)
          : ''
      );
      setLabelsInput('');
      setSelectedComponents([]);
      setCustomFieldValues({});
      setInitialSubtaskSummary('');
      setCreateAnother(false);
      setSummaryError('');
      setFormError('');
      window.setTimeout(() => summaryInputRef.current?.focus(), 40);
    }
  }, [
    isCreateIssueModalOpen,
    createIssueDefaults,
    activeProject?.id,
    state.projects,
  ]);

  useEffect(() => {
    if (!isCreateIssueModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        closeCreateIssueModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCreateIssueModalOpen, closeCreateIssueModal]);

  if (!isCreateIssueModalOpen) return null;

  const projectEpics = state.issues.filter(
    (i) => i.projectId === selectedProjectId && i.type === 'Epic'
  );
  const projectStoriesAndTasks = state.issues.filter(
    (i) =>
      i.projectId === selectedProjectId &&
      (i.type === 'Story' || i.type === 'Task')
  );
  const projectSprints = state.sprints.filter(
    (s) => s.projectId === selectedProjectId && s.status !== 'completed'
  );

  const selectedPriorityMeta =
    PRIORITIES.find((p) => p.value === priority) || PRIORITIES[2];
  const selectedAssigneeUser = state.users.find((u) => u.id === assignee) || null;

  const handleToggleComponent = (comp: string) => {
    setSelectedComponents((prev) =>
      prev.includes(comp) ? prev.filter((c) => c !== comp) : [...prev, comp]
    );
  };

  const handleAddNewComponent = () => {
    const trimmed = newComponentInput.trim();
    if (!trimmed) return;
    if (!availableComponents.includes(trimmed)) {
      setAvailableComponents((prev) => [...prev, trimmed]);
    }
    if (!selectedComponents.includes(trimmed)) {
      setSelectedComponents((prev) => [...prev, trimmed]);
    }
    setNewComponentInput('');
  };

  const handleQuickLabel = (lbl: string) => {
    const current = labelsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!current.includes(lbl)) {
      setLabelsInput([...current, lbl].join(', '));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSummaryError('');

    if (!selectedProjectId) {
      setFormError('Please create or select a project first.');
      return;
    }
    if (!summary.trim()) {
      setSummaryError('Summary is required');
      summaryInputRef.current?.focus();
      return;
    }

    const parsedLabels = labelsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const parsedPoints =
      storyPoints.trim() !== '' && Number.isFinite(Number(storyPoints)) && Number(storyPoints) >= 0
        ? Number(storyPoints)
        : null;

    const created = createIssue({
      projectId: selectedProjectId,
      type: issueType,
      summary: summary.trim(),
      description: description.trim(),
      status,
      priority,
      assignee: assignee || null,
      epicId: issueType !== 'Epic' && epicId ? epicId : null,
      parentId: issueType === 'Sub-task' && parentId ? parentId : null,
      sprintId: issueType !== 'Epic' && sprintId ? sprintId : null,
      storyPoints: parsedPoints,
      labels: parsedLabels,
      components: selectedComponents,
      customFieldValues,
    });

    if (
      created &&
      (issueType === 'Story' || issueType === 'Task') &&
      initialSubtaskSummary.trim()
    ) {
      createIssue({
        projectId: selectedProjectId,
        type: 'Sub-task',
        summary: initialSubtaskSummary.trim(),
        status: 'To Do',
        parentId: created.id,
        sprintId: sprintId || null,
        priority: 'Medium',
        suppressToast: true,
      });
    }

    if (createAnother) {
      setSummary('');
      setDescription('');
      setLabelsInput('');
      setInitialSubtaskSummary('');
      setSummaryError('');
      setFormError('');
      window.setTimeout(() => summaryInputRef.current?.focus(), 30);
    } else {
      closeCreateIssueModal();
    }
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

  const getStatusBadgeClasses = (s: IssueStatus) => {
    if (s === 'Done') {
      return 'bg-[#DCFFF1] dark:bg-[#1C3329] text-[#216E4E] dark:text-[#4BCE97] border-[#4BCE97]/40';
    }
    if (s === 'In Progress' || s === 'In Review') {
      return 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0055CC] dark:text-[#579DFF] border-[#579DFF]/40';
    }
    return 'bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF] border-[#DFE1E6] dark:border-slate-600';
  };

  return (
    <div
      dir="ltr"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-work-item-title"
      data-jira-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closeCreateIssueModal();
        }
      }}
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 flex items-center justify-center p-4 overflow-y-auto text-left font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]"
    >
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              {getTypeIcon(issueType)}
              <h2
                id="create-work-item-title"
                className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]"
              >
                Create Work Item
              </h2>
            </div>
            <p className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
              Required fields are marked with an asterisk{' '}
              <span className="text-[#C9372C] dark:text-[#F87168] font-bold">*</span>
            </p>
          </div>
          <button
            type="button"
            onClick={closeCreateIssueModal}
            className="p-1 text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] rounded-[4px] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
            aria-label="Close create dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {formError && (
            <div className="p-2.5 rounded-[4px] bg-[#FFECEB] dark:bg-[#42221F] border border-[#C9372C]/30 dark:border-[#F87168]/40 text-[#C9372C] dark:text-[#F87168] text-xs font-semibold flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Row 1: Project & Work Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="create-item-project"
                className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Project <span className="text-[#C9372C] dark:text-[#F87168]">*</span>
              </label>
              <select
                id="create-item-project"
                value={selectedProjectId}
                onChange={(e) => {
                  setSelectedProjectId(e.target.value);
                  setSprintId('');
                  setEpicId('');
                  setParentId('');
                }}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              >
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.key})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="create-item-type"
                className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Work type <span className="text-[#C9372C] dark:text-[#F87168]">*</span>
              </label>
              <div className="relative flex items-center">
                <span className="pointer-events-none absolute left-2.5 flex items-center">
                  {getTypeIcon(issueType)}
                </span>
                <select
                  id="create-item-type"
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value as IssueType)}
                  className="w-full pl-8 pr-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] font-semibold focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
                >
                  {ISSUE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Status */}
          <div className="border-t border-[#DFE1E6] dark:border-slate-600 pt-3">
            <label
              htmlFor="create-item-status"
              className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
            >
              Status
            </label>
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                id="create-item-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as IssueStatus)}
                className={`px-3 py-1.5 text-xs font-bold rounded-[4px] border focus:outline-none focus:ring-2 focus:ring-[#0C66E4]/30 cursor-pointer ${getStatusBadgeClasses(status)}`}
              >
                {STATUS_OPTIONS.map((st) => (
                  <option
                    key={st}
                    value={st}
                    className="bg-white dark:bg-[#22272B] text-[#172B4D] dark:text-[#DEE4EA]"
                  >
                    {st}
                  </option>
                ))}
              </select>
              <span className="text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
                This is the initial status upon creation
              </span>
            </div>
          </div>

          {/* Summary */}
          <div>
            <label
              htmlFor="create-item-summary"
              className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
            >
              Summary <span className="text-[#C9372C] dark:text-[#F87168]">*</span>
            </label>
            <input
              ref={summaryInputRef}
              id="create-item-summary"
              type="text"
              value={summary}
              onChange={(e) => {
                setSummary(e.target.value);
                if (summaryError && e.target.value.trim()) {
                  setSummaryError('');
                }
              }}
              aria-invalid={Boolean(summaryError)}
              aria-describedby={summaryError ? 'create-summary-error' : undefined}
              placeholder="What needs to be done?"
              className={`w-full px-3 py-2 text-sm bg-[#F7F8F9] dark:bg-[#1D2125] border rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] ${
                summaryError
                  ? 'border-[#C9372C] dark:border-[#F87168] focus:border-[#C9372C] dark:focus:border-[#F87168]'
                  : 'border-[#DFE1E6] dark:border-[#738496] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]'
              }`}
            />
            {summaryError && (
              <p
                id="create-summary-error"
                role="alert"
                className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-[#C9372C] dark:text-[#F87168]"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{summaryError}</span>
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="create-item-description"
              className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
            >
              Description
            </label>
            <textarea
              id="create-item-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add acceptance criteria, user story details, or steps to reproduce..."
              className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
            />
          </div>

          {/* Parent selector if Sub-task */}
          {issueType === 'Sub-task' && (
            <div>
              <label
                htmlFor="create-item-parent"
                className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Parent issue (Story / Task)
              </label>
              <select
                id="create-item-parent"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              >
                <option value="">-- Select parent Story or Task --</option>
                {projectStoriesAndTasks.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.key} — {st.summary}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Epic Link & Sprint */}
          {issueType !== 'Epic' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="create-item-epic"
                  className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
                >
                  Epic Link
                </label>
                <select
                  id="create-item-epic"
                  value={epicId}
                  onChange={(e) => setEpicId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
                >
                  <option value="">None</option>
                  {projectEpics.map((ep) => (
                    <option key={ep.id} value={ep.id}>
                      {ep.key} — {ep.summary}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="create-item-sprint"
                  className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
                >
                  Sprint
                </label>
                <select
                  id="create-item-sprint"
                  value={sprintId}
                  onChange={(e) => setSprintId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
                >
                  <option value="">Backlog</option>
                  {projectSprints.map((sp) => (
                    <option key={sp.id} value={sp.id}>
                      {sp.name} ({sp.status === 'active' ? 'Active' : 'Planned'})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Priority, Assignee, Story Points */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="create-item-priority"
                className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Priority
              </label>
              <div className="relative flex items-center">
                <span
                  className={`pointer-events-none absolute left-2.5 w-2 h-2 rounded-full ${selectedPriorityMeta.dotClass}`}
                />
                <select
                  id="create-item-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as IssuePriority)}
                  className="w-full pl-7 pr-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] font-semibold focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.labelEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="create-item-assignee"
                  className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC]"
                >
                  Assignee
                </label>
                <button
                  type="button"
                  onClick={() => setAssignee(state.currentUser.id)}
                  className="text-[11px] font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
                >
                  Assign to me
                </button>
              </div>
              <div className="relative flex items-center">
                {selectedAssigneeUser && (
                  <span className="pointer-events-none absolute left-2 w-4 h-4 rounded-full bg-[#0C66E4] text-white text-[9px] font-bold flex items-center justify-center">
                    {selectedAssigneeUser.avatarInitials}
                  </span>
                )}
                <select
                  id="create-item-assignee"
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className={`w-full ${selectedAssigneeUser ? 'pl-7' : 'px-3'} pr-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]`}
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

            <div>
              <label
                htmlFor="create-item-points"
                className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Story Points
              </label>
              <input
                id="create-item-points"
                type="number"
                min={0}
                max={100}
                step={1}
                value={storyPoints}
                onChange={(e) => setStoryPoints(e.target.value)}
                placeholder="e.g. 5"
                className="w-full px-3 py-2 text-xs font-mono bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              />
              <div className="flex flex-wrap gap-1 mt-1">
                {STORY_POINT_PRESETS.map((pts) => (
                  <button
                    key={pts}
                    type="button"
                    onClick={() => setStoryPoints(String(pts))}
                    className={`px-1.5 py-0.5 text-[10px] font-mono rounded-[3px] border cursor-pointer transition-colors ${
                      storyPoints === String(pts)
                        ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF] font-bold'
                        : 'bg-[#F1F2F4] dark:bg-[#2C333A] border-transparent text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A]'
                    }`}
                  >
                    {pts}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Components & Labels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1">
                Components
              </label>
              <div className="flex flex-wrap gap-1.5 mb-1.5">
                {availableComponents.map((comp) => {
                  const active = selectedComponents.includes(comp);
                  return (
                    <button
                      key={comp}
                      type="button"
                      onClick={() => handleToggleComponent(comp)}
                      className={`px-2 py-0.5 rounded-[3px] text-[11px] font-mono border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF] font-bold'
                          : 'bg-[#F7F8F9] dark:bg-[#1D2125] border-[#DFE1E6] dark:border-slate-600 text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A]'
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
                      handleAddNewComponent();
                    }
                  }}
                  placeholder="Add component (e.g., Backend)"
                  className="flex-1 px-2.5 py-1 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
                />
                <button
                  type="button"
                  onClick={handleAddNewComponent}
                  className="px-2.5 py-1 text-xs font-semibold bg-[#F1F2F4] dark:bg-[#2C333A] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="create-item-labels"
                className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Labels
              </label>
              <input
                id="create-item-labels"
                type="text"
                value={labelsInput}
                onChange={(e) => setLabelsInput(e.target.value)}
                placeholder="mobile, security, auth (comma-separated)"
                className="w-full px-3 py-1.5 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              />
              <div className="flex flex-wrap items-center gap-1 mt-1.5">
                <span className="text-[10px] text-[#626F86] dark:text-[#8C9BAB]">Quick add:</span>
                {['mobile', 'security', 'frontend', 'checkout', 'v2.0'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleQuickLabel(tag)}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] dark:bg-[#2C333A] hover:bg-[#DFE1E6] dark:hover:bg-[#38414A] text-[#44546F] dark:text-[#9FADBC] cursor-pointer"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Quick Sub-task creator when creating a Story */}
          {(issueType === 'Story' || issueType === 'Task') && (
            <div className="p-3 rounded-[4px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-600">
              <label
                htmlFor="create-item-subtask"
                className="block text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] mb-1"
              >
                Create a Sub-task inside this {issueType} (optional)
              </label>
              <input
                id="create-item-subtask"
                type="text"
                value={initialSubtaskSummary}
                onChange={(e) => setInitialSubtaskSummary(e.target.value)}
                placeholder="e.g., Build login form UI component"
                className="w-full px-3 py-1.5 text-xs bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              />
            </div>
          )}

          {/* Custom Fields if any exist */}
          {state.customFields.length > 0 && (
            <div className="p-3 rounded-[4px] bg-[#E9F2FF]/40 dark:bg-[#1C2B41]/40 border border-[#0C66E4]/20 dark:border-[#579DFF]/30 space-y-2.5">
              <div className="text-xs font-bold text-[#0C66E4] dark:text-[#579DFF]">
                Custom Fields
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {state.customFields.map((cf) => (
                  <div key={cf.id}>
                    <label className="block text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] mb-1">
                      {cf.name}
                    </label>
                    {cf.options.length > 0 ? (
                      <select
                        value={customFieldValues[cf.name] || ''}
                        onChange={(e) =>
                          setCustomFieldValues((prev) => ({
                            ...prev,
                            [cf.name]: e.target.value,
                            [cf.id]: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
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
                        value={customFieldValues[cf.name] || ''}
                        onChange={(e) =>
                          setCustomFieldValues((prev) => ({
                            ...prev,
                            [cf.name]: e.target.value,
                            [cf.id]: e.target.value,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          </div>

          {/* Pinned Footer with "Create another" checkbox */}
          <div className="px-5 py-3 border-t border-[#DFE1E6] dark:border-slate-600 bg-[#F7F8F9] dark:bg-[#161A1D] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <label className="inline-flex items-center gap-2 text-xs text-[#44546F] dark:text-[#9FADBC] select-none cursor-pointer">
              <input
                type="checkbox"
                checked={createAnother}
                onChange={(e) => setCreateAnother(e.target.checked)}
                className="w-3.5 h-3.5 rounded-[3px] border-[#DFE1E6] dark:border-[#738496] text-[#0C66E4] focus:ring-[#0C66E4] cursor-pointer"
              />
              <span>Create another</span>
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={closeCreateIssueModal}
                className="px-3.5 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
