import React, { useState, useEffect } from 'react';
import { JiraSprint } from '../../types/jira';
import { useJiraState } from '../../context/JiraStateContext';
import {
  SPRINT_DURATION_OPTIONS,
  calculateEndDateForDuration,
  summarizeSprintCompletion,
  toDateInputValue,
} from '../../utils/sprintHelpers';
import {
  X,
  Trophy,
  AlertTriangle,
  Calendar,
  Play,
  Pencil,
  Trash2,
  CheckCircle2,
  CircleDot,
} from 'lucide-react';

interface StartSprintModalProps {
  sprint: JiraSprint | null;
  workItemCount: number;
  onClose: () => void;
}

export const StartSprintModal: React.FC<StartSprintModalProps> = ({
  sprint,
  workItemCount,
  onClose,
}) => {
  const { startSprint, showToast } = useJiraState();

  const [name, setName] = useState('');
  const [duration, setDuration] = useState<string>('2 weeks');
  const [startDate, setStartDate] = useState<string>(toDateInputValue());
  const [endDate, setEndDate] = useState<string>(
    calculateEndDateForDuration(toDateInputValue(), '2 weeks')
  );
  const [goal, setGoal] = useState('');
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (!sprint) return;
    const initialDuration =
      sprint.duration &&
      (SPRINT_DURATION_OPTIONS as readonly string[]).includes(sprint.duration)
        ? sprint.duration
        : sprint.durationWeeks === 1
          ? '1 week'
          : sprint.durationWeeks === 3
            ? '3 weeks'
            : sprint.durationWeeks === 4
              ? '4 weeks'
              : '2 weeks';
    const initialStart = toDateInputValue(sprint.startDate);
    const initialEnd = sprint.endDate
      ? toDateInputValue(sprint.endDate)
      : calculateEndDateForDuration(initialStart, initialDuration);

    setName(sprint.name);
    setDuration(initialDuration);
    setStartDate(initialStart);
    setEndDate(initialEnd);
    setGoal(sprint.goal || '');
    setNameError(false);
  }, [sprint]);

  useEffect(() => {
    if (!sprint) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sprint, onClose]);

  if (!sprint) return null;

  const handleDurationChange = (nextDuration: string) => {
    setDuration(nextDuration);
    if (nextDuration !== 'Custom') {
      setEndDate(calculateEndDateForDuration(startDate, nextDuration));
    }
  };

  const handleStartDateChange = (nextStart: string) => {
    setStartDate(nextStart);
    if (duration !== 'Custom' && nextStart) {
      setEndDate(calculateEndDateForDuration(nextStart, duration));
    }
  };

  const handleEndDateChange = (nextEnd: string) => {
    setEndDate(nextEnd);
    setDuration('Custom');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setNameError(true);
      return;
    }

    startSprint(sprint.id, {
      name: cleanName,
      duration,
      startDate,
      endDate,
      goal: goal.trim(),
    });
    showToast({
      message: `Sprint "${cleanName}" started`,
      tone: 'success',
    });
    onClose();
  };

  return (
    <div
      data-jira-modal="true"
      data-testid="start-sprint-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="start-sprint-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[6px] shadow-2xl w-full max-w-lg overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Play className="w-4 h-4 text-[#0C66E4] dark:text-[#579DFF]" />
            <h3
              id="start-sprint-modal-title"
              className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]"
            >
              Start sprint
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close start sprint modal"
            className="p-1 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <p className="text-xs text-[#44546F] dark:text-[#9FADBC]">
            <span className="font-bold text-[#172B4D] dark:text-[#DEE4EA]">
              {workItemCount}
            </span>{' '}
            {workItemCount === 1 ? 'work item' : 'work items'} will be included
            in this sprint. Required fields are marked with an asterisk{' '}
            <span className="text-[#C9372C] dark:text-[#F87168]">*</span>.
          </p>

          <div>
            <label
              htmlFor="start-sprint-name"
              className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
            >
              Sprint name{' '}
              <span className="text-[#C9372C] dark:text-[#F87168]">*</span>
            </label>
            <input
              id="start-sprint-name"
              data-testid="start-sprint-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError && e.target.value.trim()) setNameError(false);
              }}
              className={`w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] ${
                nameError
                  ? 'border-[#C9372C] dark:border-[#F87168]'
                  : 'border-[#DFE1E6] dark:border-[#738496] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]'
              }`}
            />
            {nameError && (
              <p className="mt-1 text-[11px] text-[#C9372C] dark:text-[#F87168] font-medium">
                Sprint name is required.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="start-sprint-duration"
              className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
            >
              Duration
            </label>
            <select
              id="start-sprint-duration"
              data-testid="start-sprint-duration-select"
              value={duration}
              onChange={(e) => handleDurationChange(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF] cursor-pointer"
            >
              {SPRINT_DURATION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="start-sprint-start-date"
                className="flex items-center gap-1 text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                <Calendar className="w-3 h-3" />
                <span>Start date</span>
              </label>
              <input
                id="start-sprint-start-date"
                data-testid="start-sprint-start-date"
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              />
            </div>

            <div>
              <label
                htmlFor="start-sprint-end-date"
                className="flex items-center gap-1 text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                <Calendar className="w-3 h-3" />
                <span>End date</span>
              </label>
              <input
                id="start-sprint-end-date"
                data-testid="start-sprint-end-date"
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="start-sprint-goal"
              className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
            >
              Sprint goal
            </label>
            <textarea
              id="start-sprint-goal"
              data-testid="start-sprint-goal-input"
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What do we want to achieve in this sprint?"
              className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] rounded-[4px] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DFE1E6] dark:border-slate-600">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="start-sprint-submit-btn"
              className="px-4 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] cursor-pointer"
            >
              Start
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface CompleteSprintModalProps {
  sprint: JiraSprint | null;
  onClose: () => void;
}

export const CompleteSprintModal: React.FC<CompleteSprintModalProps> = ({
  sprint,
  onClose,
}) => {
  const { projectIssues, projectSprints, completeSprint, showToast } =
    useJiraState();
  const [destination, setDestination] = useState<string>('backlog');

  useEffect(() => {
    if (sprint) {
      setDestination('backlog');
    }
  }, [sprint]);

  useEffect(() => {
    if (!sprint) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sprint, onClose]);

  if (!sprint) return null;

  const { completedCount, openCount } = summarizeSprintCompletion(
    projectIssues,
    sprint.id
  );
  const plannedTargetSprints = projectSprints.filter(
    (s) => s.status === 'planned' && s.id !== sprint.id
  );

  const handleConfirmComplete = () => {
    const destLabel =
      destination === 'backlog'
        ? 'Backlog'
        : plannedTargetSprints.find((s) => s.id === destination)?.name ||
          'Backlog';

    completeSprint(sprint.id, destination);
    showToast({
      message:
        openCount > 0
          ? `Sprint "${sprint.name}" completed · ${completedCount} done, ${openCount} moved to ${destLabel}`
          : `Sprint "${sprint.name}" completed · All ${completedCount} work items done`,
      tone: 'success',
    });
    onClose();
  };

  return (
    <div
      data-jira-modal="true"
      data-testid="complete-sprint-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="complete-sprint-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[6px] shadow-2xl w-full max-w-md overflow-hidden">
        {/* Header Banner */}
        <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between bg-[#F7F8F9] dark:bg-[#1D2125]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#DCFFF1] dark:bg-[#1C3329] text-[#1F845A] dark:text-[#4BCE97] flex items-center justify-center shrink-0">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <h3
                id="complete-sprint-modal-title"
                className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]"
              >
                Complete {sprint.name}
              </h3>
              <p className="text-[11px] text-[#626F86] dark:text-[#9FADBC]">
                Review sprint outcome before closing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close complete sprint modal"
            className="p-1 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-xs text-[#172B4D] dark:text-[#DEE4EA]">
          <p className="text-[#44546F] dark:text-[#9FADBC] leading-relaxed">
            This sprint contains:
          </p>

          <div className="p-3.5 bg-[#F7F8F9] dark:bg-[#161A1D] rounded-[4px] border border-[#DFE1E6] dark:border-slate-600 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#44546F] dark:text-[#9FADBC] font-medium">
                <CheckCircle2 className="w-4 h-4 text-[#1F845A] dark:text-[#4BCE97]" />
                <span>Completed work items (Done)</span>
              </span>
              <span
                data-testid="complete-sprint-done-count"
                className="font-mono font-bold px-2 py-0.5 rounded-full bg-[#DCFFF1] dark:bg-[#1C3329] text-[#1F845A] dark:text-[#4BCE97]"
              >
                {completedCount}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#44546F] dark:text-[#9FADBC] font-medium">
                <CircleDot className="w-4 h-4 text-[#E56910] dark:text-[#FEA362]" />
                <span>Open work items (incomplete)</span>
              </span>
              <span
                data-testid="complete-sprint-open-count"
                className="font-mono font-bold px-2 py-0.5 rounded-full bg-[#FFF3EB] dark:bg-[#332E1B] text-[#E56910] dark:text-[#FEA362]"
              >
                {openCount}
              </span>
            </div>
          </div>

          {openCount > 0 ? (
            <div className="space-y-1.5">
              <label
                htmlFor="complete-sprint-destination"
                className="block font-bold text-[#44546F] dark:text-[#9FADBC]"
              >
                Move open work items to
              </label>
              <select
                id="complete-sprint-destination"
                data-testid="complete-sprint-destination-select"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="w-full px-3 py-2 bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] text-xs font-semibold focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF] cursor-pointer"
              >
                <option value="backlog">Backlog</option>
                {plannedTargetSprints.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-[#626F86] dark:text-[#8C9BAB]">
                Completed items remain archived under {sprint.name} for sprint
                reports.
              </p>
            </div>
          ) : (
            <div className="p-3 rounded-[4px] bg-[#DCFFF1]/60 dark:bg-[#1C3329]/50 border border-[#BAF3DB] dark:border-[#216E4E] text-[#1F845A] dark:text-[#4BCE97] text-[11px] font-medium">
              Great work! All work items in this sprint are Done.
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-[#F7F8F9] dark:bg-[#161A1D] border-t border-[#DFE1E6] dark:border-slate-600 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="complete-sprint-confirm-btn"
            onClick={handleConfirmComplete}
            className="px-4 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] cursor-pointer"
          >
            Complete sprint
          </button>
        </div>
      </div>
    </div>
  );
};

interface EditSprintModalProps {
  sprint: JiraSprint | null;
  onClose: () => void;
}

export const EditSprintModal: React.FC<EditSprintModalProps> = ({
  sprint,
  onClose,
}) => {
  const { updateSprint, showToast } = useJiraState();

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [goal, setGoal] = useState('');
  const [nameError, setNameError] = useState(false);

  useEffect(() => {
    if (!sprint) return;
    setName(sprint.name);
    setStartDate(sprint.startDate ? toDateInputValue(sprint.startDate) : '');
    setEndDate(sprint.endDate ? toDateInputValue(sprint.endDate) : '');
    setGoal(sprint.goal || '');
    setNameError(false);
  }, [sprint]);

  useEffect(() => {
    if (!sprint) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sprint, onClose]);

  if (!sprint) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setNameError(true);
      return;
    }

    updateSprint(sprint.id, {
      name: cleanName,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      goal: goal.trim(),
    });
    showToast({
      message: `Sprint "${cleanName}" updated`,
      tone: 'success',
    });
    onClose();
  };

  return (
    <div
      data-jira-modal="true"
      data-testid="edit-sprint-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-sprint-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[6px] shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-[#0C66E4] dark:text-[#579DFF]" />
            <h3
              id="edit-sprint-modal-title"
              className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]"
            >
              Edit sprint: {sprint.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit sprint modal"
            className="p-1 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label
              htmlFor="edit-sprint-name"
              className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
            >
              Sprint name{' '}
              <span className="text-[#C9372C] dark:text-[#F87168]">*</span>
            </label>
            <input
              id="edit-sprint-name"
              data-testid="edit-sprint-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError && e.target.value.trim()) setNameError(false);
              }}
              className={`w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] ${
                nameError
                  ? 'border-[#C9372C] dark:border-[#F87168]'
                  : 'border-[#DFE1E6] dark:border-[#738496] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]'
              }`}
            />
            {nameError && (
              <p className="mt-1 text-[11px] text-[#C9372C] dark:text-[#F87168] font-medium">
                Sprint name is required.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="edit-sprint-start-date"
                className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Start date
              </label>
              <input
                id="edit-sprint-start-date"
                data-testid="edit-sprint-start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              />
            </div>

            <div>
              <label
                htmlFor="edit-sprint-end-date"
                className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                End date
              </label>
              <input
                id="edit-sprint-end-date"
                data-testid="edit-sprint-end-date"
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] rounded-[4px] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-sprint-goal"
              className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
            >
              Sprint goal
            </label>
            <textarea
              id="edit-sprint-goal"
              data-testid="edit-sprint-goal-input"
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="What is the goal for this sprint?"
              className="w-full px-3 py-2 text-xs bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] rounded-[4px] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DFE1E6] dark:border-slate-600">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="edit-sprint-submit-btn"
              className="px-4 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] cursor-pointer"
            >
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface DeleteSprintModalProps {
  sprint: JiraSprint | null;
  workItemCount: number;
  onClose: () => void;
}

export const DeleteSprintModal: React.FC<DeleteSprintModalProps> = ({
  sprint,
  workItemCount,
  onClose,
}) => {
  const { deleteSprint, showToast } = useJiraState();

  useEffect(() => {
    if (!sprint) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sprint, onClose]);

  if (!sprint) return null;

  const handleConfirmDelete = () => {
    deleteSprint(sprint.id);
    showToast({
      message:
        workItemCount > 0
          ? `Sprint "${sprint.name}" deleted · ${workItemCount} work item(s) returned to Backlog`
          : `Sprint "${sprint.name}" deleted`,
      tone: 'info',
    });
    onClose();
  };

  return (
    <div
      data-jira-modal="true"
      data-testid="delete-sprint-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-sprint-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 flex items-center justify-center p-4"
    >
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[6px] shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#C9372C] dark:text-[#F87168]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <h3
              id="delete-sprint-modal-title"
              className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]"
            >
              Delete sprint
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delete sprint modal"
            className="p-1 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-xs text-[#44546F] dark:text-[#9FADBC] leading-relaxed">
          <p>
            Are you sure you want to delete{' '}
            <span className="font-bold text-[#172B4D] dark:text-[#DEE4EA]">
              {sprint.name}
            </span>
            ?
          </p>
          {workItemCount > 0 ? (
            <p className="p-2.5 rounded-[4px] bg-[#FFF3EB] dark:bg-[#332E1B] border border-[#F5CD47]/40 text-[#974F0C] dark:text-[#FEA362]">
              All <span className="font-bold">{workItemCount}</span> work{' '}
              {workItemCount === 1 ? 'item' : 'items'} in this sprint will be
              safely moved back to the <span className="font-bold">Backlog</span>.
            </p>
          ) : (
            <p>This sprint has no work items inside it.</p>
          )}
        </div>

        <div className="px-5 py-3 bg-[#F7F8F9] dark:bg-[#161A1D] border-t border-[#DFE1E6] dark:border-slate-600 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="delete-sprint-confirm-btn"
            onClick={handleConfirmDelete}
            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#C9372C] hover:bg-[#AE2E24] rounded-[4px] flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </div>
  );
};
