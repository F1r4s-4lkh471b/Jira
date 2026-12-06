import React from 'react';
import { IssuePriority, IssueStatus, IssueType } from '../../types/jira';

/**
 * Authentic Atlassian Jira Cloud SVG Issue Type Icons:
 * - Epic: Purple (#6554C0) square with white lightning bolt
 * - Story: Green (#22A06B) square with white bookmark ribbon
 * - Task: Blue (#0C66E4) square with white checkmark
 * - Bug: Red (#E2483D) square with white circle-dot target
 * - Sub-task: Light-Blue (#00B8D9) square with white dual-squares hierarchy
 */
export const IssueTypeIcon: React.FC<{ type: IssueType; className?: string }> = ({
  type,
  className = 'w-4 h-4',
}) => {
  switch (type) {
    case 'Epic':
      return (
        <span
          className={`inline-flex items-center justify-center rounded-[3px] bg-[#6554C0] text-white shrink-0 ${className}`}
          title="Epic"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
            <path
              d="M9.2 2L4 9.1H7.7L6.8 14L12 6.9H8.3L9.2 2Z"
              fill="currentColor"
            />
          </svg>
        </span>
      );
    case 'Story':
      return (
        <span
          className={`inline-flex items-center justify-center rounded-[3px] bg-[#22A06B] text-white shrink-0 ${className}`}
          title="Story"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
            <path
              d="M4.5 2.5C4.5 1.94772 4.94772 1.5 5.5 1.5H10.5C11.0523 1.5 11.5 1.94772 11.5 2.5V13.8C11.5 14.212 11.0315 14.449 10.7 14.2L8 12.175L5.3 14.2C4.96854 14.449 4.5 14.212 4.5 13.8V2.5Z"
              fill="currentColor"
            />
          </svg>
        </span>
      );
    case 'Task':
      return (
        <span
          className={`inline-flex items-center justify-center rounded-[3px] bg-[#0C66E4] text-white shrink-0 ${className}`}
          title="Task"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
            <path
              d="M6.6 11.6L3.4 8.4L4.6 7.2L6.6 9.2L11.4 4.4L12.6 5.6L6.6 11.6Z"
              fill="currentColor"
            />
          </svg>
        </span>
      );
    case 'Bug':
      return (
        <span
          className={`inline-flex items-center justify-center rounded-[3px] bg-[#E2483D] text-white shrink-0 ${className}`}
          title="Bug"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
            <circle cx="8" cy="8" r="4.5" fill="currentColor" />
            <circle cx="8" cy="8" r="2" fill="#E2483D" />
          </svg>
        </span>
      );
    case 'Sub-task':
      return (
        <span
          className={`inline-flex items-center justify-center rounded-[3px] bg-[#00B8D9] text-white shrink-0 ${className}`}
          title="Sub-task"
        >
          <svg viewBox="0 0 16 16" fill="none" className="w-3 h-3">
            <rect
              x="2.5"
              y="2.5"
              width="5.5"
              height="5.5"
              rx="1"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <rect
              x="7.5"
              y="7.5"
              width="6"
              height="6"
              rx="1"
              fill="currentColor"
            />
          </svg>
        </span>
      );
    default:
      return null;
  }
};

/**
 * Authentic Atlassian Jira Priority SVG Icons:
 * - Highest / High: Red (#E2483D) up chevron(s)
 * - Medium: Orange (#E56910) dual parallel bars
 * - Low / Lowest: Blue (#0C66E4) down chevron(s)
 */
export const PriorityBadge: React.FC<{
  priority: IssuePriority;
  showLabel?: boolean;
}> = ({ priority, showLabel = true }) => {
  const renderIcon = () => {
    switch (priority) {
      case 'Highest':
        return (
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-[#E2483D] shrink-0">
            <path
              d="M3.5 7.5L8 3L12.5 7.5M3.5 12L8 7.5L12.5 12"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'High':
        return (
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-[#E2483D] shrink-0">
            <path
              d="M3.5 10.5L8 6L12.5 10.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'Medium':
        return (
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-[#E56910] shrink-0">
            <path
              d="M3.5 6.2H12.5M3.5 9.8H12.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        );
      case 'Low':
        return (
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-[#0C66E4] shrink-0">
            <path
              d="M3.5 5.5L8 10L12.5 5.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
      case 'Lowest':
        return (
          <svg viewBox="0 0 16 16" fill="none" className="w-4 h-4 text-[#0C66E4] shrink-0">
            <path
              d="M3.5 4L8 8.5L12.5 4M3.5 8.5L8 13L12.5 8.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        );
    }
  };

  const colorMap: Record<IssuePriority, string> = {
    Highest: 'text-[#C9372C]',
    High: 'text-[#C9372C]',
    Medium: 'text-[#A54800]',
    Low: 'text-[#0055CC]',
    Lowest: 'text-[#0C66E4]',
  };

  return (
    <span
      dir="ltr"
      className="inline-flex items-center gap-1 text-xs font-mono font-medium whitespace-nowrap shrink-0"
      title={`Priority: ${priority}`}
    >
      {renderIcon()}
      {showLabel && <span className={colorMap[priority]}>{priority}</span>}
    </span>
  );
};

export const StatusLozenge: React.FC<{ status: IssueStatus }> = ({ status }) => {
  const styles: Record<IssueStatus, string> = {
    'To Do': 'bg-[#DFE1E6] text-[#44546F]',
    'In Progress': 'bg-[#E9F2FF] text-[#0055CC]',
    'In Review': 'bg-[#E9F2FF] text-[#0055CC]',
    Done: 'bg-[#DCFFF1] text-[#216E4E]',
  };

  return (
    <span
      dir="ltr"
      className={`inline-flex items-center px-1.5 py-0.5 rounded-[3px] text-[11px] font-mono font-bold uppercase tracking-tight whitespace-nowrap shrink-0 ${
        styles[status] || styles['To Do']
      }`}
    >
      {status}
    </span>
  );
};

export const EpicLozenge: React.FC<{ summary: string; className?: string }> = ({
  summary,
  className = '',
}) => (
  <span
    className={`inline-flex items-center px-1.5 py-0.5 rounded-[3px] bg-[#DFD8FD] text-[#5E4DB2] text-[11px] font-bold leading-tight truncate max-w-full ${className}`}
    title={`Epic: ${summary}`}
  >
    {summary}
  </span>
);
