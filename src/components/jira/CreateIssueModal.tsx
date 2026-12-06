import React, { useState, useEffect } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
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
} from 'lucide-react';

const ISSUE_TYPES: {
  value: IssueType;
  labelEn: string;
}[] = [
  { value: 'Epic', labelEn: 'Epic' },
  { value: 'Story', labelEn: 'Story' },
  { value: 'Task', labelEn: 'Task' },
  { value: 'Bug', labelEn: 'Bug' },
  { value: 'Sub-task', labelEn: 'Sub-task' },
];

const PRIORITIES: { value: IssuePriority; labelEn: string }[] = [
  { value: 'Highest', labelEn: 'Highest' },
  { value: 'High', labelEn: 'High' },
  { value: 'Medium', labelEn: 'Medium' },
  { value: 'Low', labelEn: 'Low' },
  { value: 'Lowest', labelEn: 'Lowest' },
];

const STORY_POINT_OPTIONS = [1, 2, 3, 5, 8, 13];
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

  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [issueType, setIssueType] = useState<IssueType>('Story');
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
  const [error, setError] = useState('');

  useEffect(() => {
    if (isCreateIssueModalOpen) {
      const defaultProjId =
        activeProject?.id || state.projects[0]?.id || '';
      setSelectedProjectId(defaultProjId);
      setIssueType(createIssueDefaults?.type || 'Story');
      setEpicId(createIssueDefaults?.epicId || '');
      setParentId(createIssueDefaults?.parentId || '');
      setSprintId(createIssueDefaults?.sprintId || '');
      setSummary('');
      setDescription('');
      setPriority('Medium');
      setAssignee('');
      setStoryPoints('');
      setLabelsInput('');
      setSelectedComponents([]);
      setCustomFieldValues({});
      setInitialSubtaskSummary('');
      setError('');
    }
  }, [
    isCreateIssueModalOpen,
    createIssueDefaults,
    activeProject?.id,
    state.projects,
  ]);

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
    if (!selectedProjectId) {
      setError('Please create or select a project first.');
      return;
    }
    if (!summary.trim()) {
      setError('Summary is required.');
      return;
    }

    const parsedLabels = labelsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = createIssue({
      projectId: selectedProjectId,
      type: issueType,
      summary: summary.trim(),
      description: description.trim(),
      priority,
      assignee: assignee || null,
      epicId: issueType !== 'Epic' && epicId ? epicId : null,
      parentId: issueType === 'Sub-task' && parentId ? parentId : null,
      sprintId: issueType !== 'Epic' && sprintId ? sprintId : null,
      storyPoints: storyPoints ? Number(storyPoints) : null,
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
        parentId: created.id,
        sprintId: sprintId || null,
        priority: 'Medium',
      });
    }

    closeCreateIssueModal();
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

  return (
    <div
      dir="ltr"
      className="fixed inset-0 z-50 bg-[#091E42]/60 flex items-center justify-center p-4 overflow-y-auto text-left font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]"
    >
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] shadow-xl w-full max-w-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#DFE1E6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getTypeIcon(issueType)}
            <h2 className="text-base font-bold text-[#172B4D]">
              Create issue
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCreateIssueModal}
            className="p-1 text-[#44546F] hover:text-[#172B4D] rounded-[4px] hover:bg-[#F1F2F4] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-4 max-h-[80vh] overflow-y-auto"
        >
          {error && (
            <div className="p-2.5 rounded-[4px] bg-[#FFECEB] border border-[#C9372C]/30 text-[#C9372C] text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Row 1: Project & Issue Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#44546F] mb-1">
                Project <span className="text-[#C9372C]">*</span>
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
              >
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.key})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44546F] mb-1">
                Issue Type <span className="text-[#C9372C]">*</span>
              </label>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as IssueType)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] font-semibold focus:outline-none focus:border-[#0C66E4]"
              >
                {ISSUE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.labelEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Summary */}
          <div>
            <label className="block text-xs font-bold text-[#44546F] mb-1">
              Summary <span className="text-[#C9372C]">*</span>
            </label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What needs to be done?"
              className="w-full px-3 py-2 text-sm bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:bg-white focus:border-[#0C66E4]"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-[#44546F] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add acceptance criteria, user story details, or steps to reproduce..."
              className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:bg-white focus:border-[#0C66E4]"
            />
          </div>

          {/* Parent selector if Sub-task */}
          {issueType === 'Sub-task' && (
            <div>
              <label className="block text-xs font-bold text-[#44546F] mb-1">
                Parent issue (Story / Task)
              </label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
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
                <label className="block text-xs font-bold text-[#44546F] mb-1">
                  Epic Link
                </label>
                <select
                  value={epicId}
                  onChange={(e) => setEpicId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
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
                <label className="block text-xs font-bold text-[#44546F] mb-1">
                  Sprint
                </label>
                <select
                  value={sprintId}
                  onChange={(e) => setSprintId(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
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
              <label className="block text-xs font-bold text-[#44546F] mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as IssuePriority)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] font-semibold focus:outline-none focus:border-[#0C66E4]"
              >
                {PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.labelEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-[#44546F]">
                  Assignee
                </label>
                <button
                  type="button"
                  onClick={() => setAssignee(state.currentUser.id)}
                  className="text-[11px] font-semibold text-[#0C66E4] hover:underline cursor-pointer"
                >
                  Assign to me
                </button>
              </div>
              <select
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
              >
                <option value="">Unassigned</option>
                {state.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44546F] mb-1">
                Story point estimate
              </label>
              <select
                value={storyPoints}
                onChange={(e) => setStoryPoints(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
              >
                <option value="">Unestimated</option>
                {STORY_POINT_OPTIONS.map((pts) => (
                  <option key={pts} value={pts}>
                    {pts} Story Points
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Components & Labels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-bold text-[#44546F] mb-1">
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
                          ? 'bg-[#E9F2FF] border-[#0C66E4] text-[#0C66E4] font-bold'
                          : 'bg-[#F7F8F9] border-[#DFE1E6] text-[#44546F] hover:bg-[#F1F2F4]'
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
                  placeholder="Add component (e.g., Backend)"
                  className="flex-1 px-2.5 py-1 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] focus:outline-none focus:border-[#0C66E4]"
                />
                <button
                  type="button"
                  onClick={handleAddNewComponent}
                  className="px-2.5 py-1 text-xs font-semibold bg-[#F1F2F4] hover:bg-[#DFE1E6] text-[#172B4D] rounded-[4px] cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#44546F] mb-1">
                Labels
              </label>
              <input
                type="text"
                value={labelsInput}
                onChange={(e) => setLabelsInput(e.target.value)}
                placeholder="mobile, security, auth (comma-separated)"
                className="w-full px-3 py-1.5 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
              />
              <div className="flex flex-wrap items-center gap-1 mt-1.5">
                <span className="text-[10px] text-[#626F86]">Quick add:</span>
                {['mobile', 'security', 'frontend', 'checkout', 'v2.0'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleQuickLabel(tag)}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] hover:bg-[#DFE1E6] text-[#44546F] cursor-pointer"
                  >
                    + {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Quick Sub-task creator when creating a Story */}
          {(issueType === 'Story' || issueType === 'Task') && (
            <div className="p-3 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6]">
              <label className="block text-xs font-bold text-[#172B4D] mb-1">
                Create a Sub-task inside this Story (optional)
              </label>
              <input
                type="text"
                value={initialSubtaskSummary}
                onChange={(e) => setInitialSubtaskSummary(e.target.value)}
                placeholder="e.g., Build login form UI component"
                className="w-full px-3 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
              />
            </div>
          )}

          {/* Custom Fields if any exist */}
          {state.customFields.length > 0 && (
            <div className="p-3 rounded-[4px] bg-[#E9F2FF]/40 border border-[#0C66E4]/20 space-y-2.5">
              <div className="text-xs font-bold text-[#0C66E4]">
                Custom Fields
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {state.customFields.map((cf) => (
                  <div key={cf.id}>
                    <label className="block text-xs font-bold text-[#172B4D] mb-1">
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
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px]"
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
                        className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px]"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="pt-3 border-t border-[#DFE1E6] flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={closeCreateIssueModal}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#44546F] hover:text-[#172B4D] hover:bg-[#F1F2F4] rounded-[4px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
