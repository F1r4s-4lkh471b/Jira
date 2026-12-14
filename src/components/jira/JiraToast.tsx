import React from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import { CheckCircle2, Info, AlertTriangle, X, ExternalLink } from 'lucide-react';

export const JiraToast: React.FC = () => {
  const { toast, dismissToast, openWorkItem } = useJiraState();

  if (!toast) return null;

  const Icon =
    toast.tone === 'warning'
      ? AlertTriangle
      : toast.tone === 'info'
        ? Info
        : CheckCircle2;

  const iconColor =
    toast.tone === 'warning'
      ? 'text-[#E56910] dark:text-[#FEA362]'
      : toast.tone === 'info'
        ? 'text-[#0C66E4] dark:text-[#579DFF]'
        : 'text-[#1F845A] dark:text-[#4BCE97]';

  return (
    <div
      dir="ltr"
      role="status"
      aria-live="polite"
      data-testid="jira-simulator-toast"
      className="fixed bottom-5 left-5 z-[60] max-w-sm bg-white dark:bg-[#282E33] border border-[#DFE1E6] dark:border-slate-500 rounded-[6px] shadow-[0_8px_24px_rgba(9,30,66,0.22)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.6)] px-3.5 py-3 flex items-start gap-2.5 text-left font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]"
    >
      <Icon className={`w-4 h-4 shrink-0 mt-0.5 ${iconColor}`} />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] leading-snug">
          {toast.message}
        </p>
        {toast.issueId && (
          <button
            type="button"
            onClick={() => {
              const targetId = toast.issueId;
              dismissToast();
              if (targetId) openWorkItem(targetId);
            }}
            data-testid="jira-toast-view-item"
            className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#0C66E4] dark:text-[#579DFF] hover:underline cursor-pointer"
          >
            <span>{toast.actionLabel || 'View item'}</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="p-0.5 text-[#626F86] dark:text-[#8C9BAB] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#38414A] rounded-[4px] transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
