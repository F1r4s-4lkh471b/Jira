import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  HelpCircle,
  Keyboard,
  ListChecks,
  MessageSquare,
  Moon,
  Play,
  PlusCircle,
  RotateCcw,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { JiraActivityItem } from '../../types/jira';
import { formatRelativeTime } from '../../utils/workItemHelpers';

const NOTIF_READ_TS_KEY = 'jira_academy_notif_read_ts_v1';

const getActivityIcon = (action: JiraActivityItem['action']) => {
  switch (action) {
    case 'created':
      return <PlusCircle className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF] shrink-0" />;
    case 'commented':
      return <MessageSquare className="w-3.5 h-3.5 text-[#6E5DC6] dark:text-[#9F8FEF] shrink-0" />;
    case 'deleted':
      return <Trash2 className="w-3.5 h-3.5 text-[#C9372C] dark:text-[#F87168] shrink-0" />;
    case 'sprint_started':
      return <Play className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF] shrink-0" />;
    case 'sprint_completed':
      return <CheckCircle2 className="w-3.5 h-3.5 text-[#1F845A] dark:text-[#4BCE97] shrink-0" />;
    default:
      return <ListChecks className="w-3.5 h-3.5 text-[#1F845A] dark:text-[#4BCE97] shrink-0" />;
  }
};

interface NotificationsBellPopoverProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const NotificationsBellPopover: React.FC<NotificationsBellPopoverProps> = ({
  isOpen,
  onToggle,
  onClose,
}) => {
  const {
    state,
    recentActivity,
    activeProject,
    selectProject,
    openWorkItem,
    showToast,
  } = useJiraState();

  const containerRef = useRef<HTMLDivElement>(null);

  const [lastReadMs, setLastReadMs] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(NOTIF_READ_TS_KEY);
      if (saved) {
        const parsed = Number.parseInt(saved, 10);
        if (Number.isFinite(parsed)) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return 0;
  });

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen, onClose]);

  const displayedActivity = useMemo(
    () => recentActivity.slice(0, 12),
    [recentActivity]
  );

  const unreadCount = useMemo(() => {
    return displayedActivity.filter((act) => {
      const ts = Date.parse(act.timestamp || '') || 0;
      return ts > lastReadMs;
    }).length;
  }, [displayedActivity, lastReadMs]);

  const handleMarkAllRead = () => {
    const newestMs = Math.max(
      Date.now(),
      ...displayedActivity.map((act) => Date.parse(act.timestamp || '') || 0)
    );
    setLastReadMs(newestMs);
    try {
      localStorage.setItem(NOTIF_READ_TS_KEY, String(newestMs));
    } catch {
      // Ignore storage errors
    }
    showToast({
      message: 'All notifications marked as read',
      tone: 'info',
    });
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        data-testid="jira-topbar-notifications-btn"
        aria-label="Notifications"
        aria-expanded={isOpen}
        title="Notifications"
        onClick={onToggle}
        className={`relative w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          isOpen
            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
            : 'text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B]'
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span
            data-testid="jira-notifications-unread-badge"
            className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[#C9372C] text-white text-[9px] font-bold flex items-center justify-center leading-none"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          data-testid="jira-notifications-popover"
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 mt-1.5 w-[356px] max-w-[92vw] rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 shadow-2xl overflow-hidden z-50 text-left"
        >
          <div className="px-3.5 py-2.5 border-b border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]">
                  {unreadCount} new
                </span>
              )}
            </div>
            <button
              type="button"
              data-testid="notifications-mark-all-read-btn"
              onClick={handleMarkAllRead}
              disabled={unreadCount === 0}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-1 rounded-[4px] transition-colors ${
                unreadCount === 0
                  ? 'text-[#8590A2] dark:text-[#738496] cursor-default'
                  : 'text-[#0C66E4] dark:text-[#579DFF] hover:bg-[#E9F2FF] dark:hover:bg-[#1C2B41] cursor-pointer'
              }`}
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all as read</span>
            </button>
          </div>

          <div className="max-h-[320px] overflow-y-auto divide-y divide-[#EBECF0] dark:divide-slate-700">
            {displayedActivity.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-[#626F86] dark:text-[#9FADBC]">
                No notifications yet. Create or update a work item to see live activity here.
              </div>
            ) : (
              displayedActivity.map((act) => {
                const isUnread = (Date.parse(act.timestamp || '') || 0) > lastReadMs;
                const linkedIssueExists = Boolean(
                  act.issueId && state.issues.some((i) => i.id === act.issueId)
                );

                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      if (linkedIssueExists && act.issueId) {
                        if (activeProject?.id !== act.projectId) {
                          selectProject(act.projectId);
                        }
                        openWorkItem(act.issueId);
                        onClose();
                      }
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-start gap-2.5 text-left transition-colors ${
                      linkedIssueExists
                        ? 'hover:bg-[#F7F8F9] dark:hover:bg-[#2C333A] cursor-pointer'
                        : 'cursor-default'
                    } ${
                      isUnread
                        ? 'bg-[#F0F6FF]/70 dark:bg-[#1C2B41]/35'
                        : 'bg-transparent'
                    }`}
                  >
                    <span className="mt-0.5 w-6 h-6 rounded-full bg-[#F1F2F4] dark:bg-[#2C333A] flex items-center justify-center shrink-0">
                      {getActivityIcon(act.action)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                          {act.issueKey ? (
                            <span className="font-mono text-[#0C66E4] dark:text-[#579DFF] mr-1.5">
                              {act.issueKey}
                            </span>
                          ) : null}
                          {act.summary}
                        </span>
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-[#0C66E4] dark:bg-[#579DFF] shrink-0" />
                        )}
                      </div>
                      <div className="text-[11px] text-[#44546F] dark:text-[#9FADBC] truncate mt-0.5">
                        {act.detail || act.action}
                      </div>
                      <div className="text-[10px] text-[#626F86] dark:text-[#8C9BAB] mt-1">
                        {act.actorName} · {formatRelativeTime(act.timestamp)}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface TopBarHelpPopoverProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export const TopBarHelpPopover: React.FC<TopBarHelpPopoverProps> = ({
  isOpen,
  onToggle,
  onClose,
}) => {
  const {
    isSandboxMode,
    resetSandboxState,
    resetCurrentExercise,
    showToast,
  } = useJiraState();

  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsConfirmingReset(false);
      return;
    }
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen, onClose]);

  const handleConfirmResetDemo = () => {
    if (isSandboxMode) {
      resetSandboxState();
    } else {
      resetCurrentExercise();
    }
    setIsConfirmingReset(false);
    onClose();
    showToast({
      message: 'Demo workspace data restored (lesson progress preserved)',
      tone: 'success',
    });
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        data-testid="jira-topbar-help-btn"
        aria-label="Simulator Help and Tips"
        aria-expanded={isOpen}
        title="Help & quick tips"
        onClick={onToggle}
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          isOpen
            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
            : 'text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B]'
        }`}
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      {isOpen && (
        <div
          data-testid="jira-topbar-help-popover"
          role="dialog"
          aria-label="Simulator Help and Tips"
          className="absolute right-0 mt-1.5 w-[332px] max-w-[92vw] rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 shadow-2xl p-3.5 z-50 text-left space-y-3"
        >
          <div className="flex items-center justify-between border-b border-[#DFE1E6] dark:border-slate-600 pb-2">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
              <Keyboard className="w-4 h-4 text-[#0C66E4] dark:text-[#579DFF]" />
              <span>Jira Simulator Quick Guide</span>
            </div>
            <button
              type="button"
              aria-label="Close Help popover"
              onClick={onClose}
              className="w-6 h-6 rounded-[4px] text-[#626F86] dark:text-[#9FADBC] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <ul className="space-y-2 text-[12px] text-[#44546F] dark:text-[#B6C2CF]">
            <li className="flex items-start gap-2">
              <span className="text-[#0C66E4] dark:text-[#579DFF] font-bold">•</span>
              <span>Click any card or row to edit details, subtasks, and comments.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#0C66E4] dark:text-[#579DFF] font-bold">•</span>
              <span>Drag cards across Board columns or Backlog/Sprint containers.</span>
            </li>
          </ul>

          {/* Keyboard shortcuts mini-section */}
          <div
            data-testid="topbar-help-keyboard-shortcuts"
            className="border-t border-[#DFE1E6] dark:border-slate-700 pt-2.5 space-y-2"
          >
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#8C9BAB]">
              Keyboard shortcuts
            </div>
            <div className="space-y-1.5 text-[12px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#44546F] dark:text-[#B6C2CF]">Create work item</span>
                <kbd className="font-mono text-[11px] font-semibold min-w-[24px] text-center px-1.5 py-0.5 rounded bg-[#F1F2F4] dark:bg-[#2C333A] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 shadow-2xs">
                  C
                </kbd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#44546F] dark:text-[#B6C2CF]">Quick search</span>
                <kbd className="font-mono text-[11px] font-semibold min-w-[24px] text-center px-1.5 py-0.5 rounded bg-[#F1F2F4] dark:bg-[#2C333A] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 shadow-2xs">
                  /
                </kbd>
              </div>
            </div>
          </div>

          <div className="border-t border-[#DFE1E6] dark:border-slate-600 pt-2.5">
            {!isConfirmingReset ? (
              <button
                type="button"
                data-testid="topbar-help-reset-demo-btn"
                onClick={() => setIsConfirmingReset(true)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-[4px] text-xs font-semibold text-[#AE2E24] dark:text-[#F87168] bg-[#FFECEB] dark:bg-[#42221F] hover:bg-[#FFD5D2] dark:hover:bg-[#5D1F1A] border border-[#FFD5D2] dark:border-[#AE2E24]/40 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>
            ) : (
              <div
                data-testid="topbar-help-reset-confirm-box"
                className="p-2.5 rounded-[6px] bg-[#FFF7D6] dark:bg-[#332E1B] border border-[#F5CD47]/70 dark:border-[#E2B203]/40 space-y-2"
              >
                <p className="text-[11px] font-medium text-[#172B4D] dark:text-[#DEE4EA] leading-snug">
                  Restore default workspace seed data? Your Arabic lesson progress will remain safely intact.
                </p>
                <div className="flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    data-testid="topbar-help-reset-cancel-btn"
                    onClick={() => setIsConfirmingReset(false)}
                    className="px-2.5 py-1 rounded-[4px] text-[11px] font-semibold text-[#44546F] dark:text-[#B6C2CF] hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    data-testid="topbar-help-reset-confirm-btn"
                    onClick={handleConfirmResetDemo}
                    className="px-2.5 py-1 rounded-[4px] text-[11px] font-semibold text-white bg-[#C9372C] hover:bg-[#AE2E24] cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface TopBarProfilePopoverProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onOpenMyIssues: () => void;
}

export const TopBarProfilePopover: React.FC<TopBarProfilePopoverProps> = ({
  isOpen,
  onToggle,
  onClose,
  onOpenMyIssues,
}) => {
  const {
    state,
    activeProject,
    lessonTheme,
    toggleLessonTheme,
  } = useJiraState();

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isOpen, onClose]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        data-testid="jira-topbar-profile-btn"
        aria-label={`Account profile: ${state.currentUser.name}`}
        aria-expanded={isOpen}
        title={`Current user: ${state.currentUser.name}`}
        onClick={onToggle}
        className={`w-7 h-7 rounded-full bg-[#0C66E4] dark:bg-[#1C2B41] text-white dark:text-[#85B8FF] border text-[11px] font-bold flex items-center justify-center shrink-0 select-none ml-0.5 cursor-pointer transition-all ${
          isOpen
            ? 'border-[#0C66E4] ring-2 ring-[#0C66E4]/35 dark:border-[#85B8FF]'
            : 'border-transparent dark:border-[#579DFF]/40 hover:ring-2 hover:ring-[#0C66E4]/25'
        }`}
      >
        {state.currentUser.avatarInitials}
      </button>

      {isOpen && (
        <div
          data-testid="jira-topbar-profile-popover"
          role="dialog"
          aria-label="Account menu"
          className="absolute right-0 mt-1.5 w-64 rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 shadow-2xl p-3 z-50 text-left space-y-2.5"
        >
          <div className="flex items-center gap-2.5 pb-2 border-b border-[#DFE1E6] dark:border-slate-600">
            <span className="w-9 h-9 rounded-full bg-[#0C66E4] dark:bg-[#1C2B41] text-white dark:text-[#85B8FF] text-xs font-bold flex items-center justify-center shrink-0">
              {state.currentUser.avatarInitials}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                {state.currentUser.name}
              </div>
              <div className="text-[11px] text-[#626F86] dark:text-[#9FADBC] truncate">
                {state.currentUser.role}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                toggleLessonTheme();
                onClose();
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[6px] text-xs font-medium text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                {lessonTheme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[#0C66E4]" />
                )}
                <span>Switch to {lessonTheme === 'dark' ? 'Light' : 'Dark'} theme</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenMyIssues();
                onClose();
              }}
              className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-[6px] text-xs font-medium text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
            >
              <span>Browse {activeProject ? `${activeProject.key} issues` : 'all issues'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
