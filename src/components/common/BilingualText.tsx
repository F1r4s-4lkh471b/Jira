import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react';
import { createPortal } from 'react-dom';
import {
  lookupJiraTermDefinition,
  JiraTermTooltipEntry,
} from '../../data/jiraTermTooltips';

/**
 * Enables interactive Jira terminology tooltips inside lesson reading surfaces
 * without introducing nested interactive elements inside buttons or sidebar links.
 */
interface BilingualTooltipContextValue {
  enabled: boolean;
  onOpenGlossaryTerm?: (term: string) => void;
}

const BilingualTooltipContext = createContext<BilingualTooltipContextValue>({
  enabled: false,
});

export const BilingualTooltipProvider: React.FC<{
  enabled?: boolean;
  onOpenGlossaryTerm?: (term: string) => void;
  children: React.ReactNode;
}> = ({ enabled = true, onOpenGlossaryTerm, children }) => (
  <BilingualTooltipContext.Provider value={{ enabled, onOpenGlossaryTerm }}>
    {children}
  </BilingualTooltipContext.Provider>
);

/**
 * Splits mixed Arabic + English strings so English segments render cleanly with `dir="ltr"`
 * inside RTL Arabic sentences.
 *
 * CRITICAL EDITORIAL RULE:
 * - Normal inline English terms (Jira, Scrum, Sprint, Backlog, Epic, Story, parenthetical
 *   translations, etc.) flow naturally inline with `font-medium` and NO gray pill box.
 * - Monospace code badges (`font-mono text-[12.5px] px-1.5 py-0.5 rounded-md bg-slate-100/90`)
 *   are reserved STRICTLY for Jira UI elements, JQL queries, URLs, Git branches, and Issue Keys.
 * - Inside lesson reading areas, recognized Jira terms reveal an interactive Arabic micro-definition
 *   popover on hover, focus, or click/tap.
 */
const BILINGUAL_TOKEN_REGEX =
  /(\+\s*Create|\([A-Za-z0-9\s/&.,_+-]+\)|'[^']*[A-Za-z0-9_/-]+[^']*'|[A-Za-z0-9_./:-]+(?:\s+(?:=|!=|IN|AND|OR|ORDER\s+BY)\s+[A-Za-z0-9_'(),\s-]+)+|[A-Za-z](?:[A-Za-z0-9_./:-]*[A-Za-z0-9_/-])?(?:\s+[A-Za-z](?:[A-Za-z0-9_./:-]*[A-Za-z0-9_/-])?)*)/g;

const EXACT_JIRA_UI_ELEMENTS = new Set([
  '+ Create',
  'Board',
  'Backlog',
  'Summary',
  'Timeline',
  'List',
  'Recent',
  'Starred',
  'Your work',
  'Projects',
  'Apps',
  'Roadmaps',
  'Plans',
  'Filters',
  'Issues',
  'Dashboards',
  'Operations',
  'Assets',
  'Teams',
  'Customize sidebar',
  'Invite people',
  'Chat',
  'Search',
  'Basic Search',
  'Quick Search',
  'To Do',
  'In Progress',
  'In Review',
  'Done',
  'Start Sprint',
  'Complete Sprint',
  'Fix Version',
  'Epic Link',
  'Work Items',
  'Work Item',
]);

function isStrictCodeToken(rawToken: string): boolean {
  const token = rawToken.trim();

  if (EXACT_JIRA_UI_ELEMENTS.has(token)) {
    return true;
  }

  if (/^\[?[A-Z]{2,10}-\d+\]?$/.test(token)) {
    return true;
  }

  if (
    /^(https?:\/\/|www\.)/i.test(token) ||
    /[a-z0-9-]+\.(atlassian\.net|com|org|io)(\/\S*)?$/i.test(token)
  ) {
    return true;
  }

  if (
    /^(feature|bugfix|hotfix|chore|release|fix|main|master)\/[A-Za-z0-9_.-]+$/i.test(
      token
    ) ||
    /^git\s+/i.test(token)
  ) {
    return true;
  }

  if (
    /(=|!=|\bORDER\s+BY\b|\bfixVersion\b|\bproject\s*=|\bstatus\s*=|\btype\s*=|\bpriority\s*=)/i.test(
      token
    ) ||
    (/^'[^']+'$/.test(token) && /[A-Za-z0-9]/.test(token))
  ) {
    return true;
  }

  return false;
}

interface TermTooltipPopoverProps {
  token: string;
  entry: JiraTermTooltipEntry;
  isCode: boolean;
  onOpenGlossaryTerm?: (term: string) => void;
}

const InteractiveTermToken: React.FC<TermTooltipPopoverProps> = ({
  token,
  entry,
  isCode,
  onOpenGlossaryTerm,
}) => {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    placement: 'top' | 'bottom';
  } | null>(null);
  const triggerRef = useRef<HTMLSpanElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const computeCoords = useCallback(() => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();

    // Auto-close if trigger scrolls behind the TopHeader (56px) or off-screen
    if (rect.bottom < 60 || rect.top > window.innerHeight - 16) {
      setPinned(false);
      setOpen(false);
      return;
    }

    const popoverWidth = Math.min(288, window.innerWidth - 24);
    const estimatedHeight = 136;

    const spaceAbove = rect.top - 60;
    const placement: 'top' | 'bottom' =
      spaceAbove > estimatedHeight + 12 ? 'top' : 'bottom';

    const centerX = rect.left + rect.width / 2;
    const clampedLeft = Math.max(
      12,
      Math.min(window.innerWidth - popoverWidth - 12, centerX - popoverWidth / 2)
    );
    const top = placement === 'top' ? rect.top - 8 : rect.bottom + 8;

    setCoords({ top, left: clampedLeft, placement });
  }, []);

  const clearCloseTimer = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleOpen = useCallback(() => {
    clearCloseTimer();
    computeCoords();
    setOpen(true);
  }, [computeCoords]);

  const handleDelayedClose = useCallback(() => {
    if (pinned) return;
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
    }, 110);
  }, [pinned]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPinned(false);
        setOpen(false);
      }
    };

    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setPinned(false);
      setOpen(false);
    };

    const handleScrollOrResize = () => {
      computeCoords();
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [open, computeCoords]);

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  const handleTogglePin = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (open && pinned) {
      setPinned(false);
      setOpen(false);
    } else {
      computeCoords();
      setPinned(true);
      setOpen(true);
    }
  };

  const triggerClasses = isCode
    ? 'font-mono text-[12.5px] px-1.5 py-0.5 rounded-md bg-slate-100/95 dark:bg-slate-800/95 border border-slate-200/85 dark:border-slate-600 hover:border-[#0052CC]/60 dark:hover:border-[#579DFF]/75 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5 leading-snug font-medium cursor-help transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40'
    : 'font-latin font-medium text-current inline mx-[1px] underline decoration-dotted decoration-[#0052CC]/55 dark:decoration-[#79B8FF]/65 underline-offset-[4px] hover:text-[#0052CC] dark:hover:text-[#79B8FF] hover:decoration-[#0052CC] dark:hover:decoration-[#79B8FF] cursor-help transition-colors duration-150 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40';

  return (
    <>
      <span
        ref={triggerRef}
        dir="ltr"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-label={`تعريف مصطلح ${entry.term}`}
        data-testid="jira-term-tooltip-trigger"
        data-term={entry.term}
        onMouseEnter={handleOpen}
        onMouseLeave={handleDelayedClose}
        onFocus={handleOpen}
        onBlur={handleDelayedClose}
        onClick={handleTogglePin}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleTogglePin(e);
          }
        }}
        className={triggerClasses}
      >
        {token}
      </span>

      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={popoverRef}
            role="tooltip"
            dir="rtl"
            data-testid="jira-term-tooltip-popover"
            onMouseEnter={clearCloseTimer}
            onMouseLeave={handleDelayedClose}
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              width: 'min(288px, calc(100vw - 24px))',
              transform:
                coords.placement === 'top' ? 'translateY(-100%)' : 'none',
            }}
            className="z-[70] rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-[#111827] ring-1 ring-slate-900/[0.04] dark:ring-white/[0.08] shadow-[0_12px_32px_-8px_rgba(15,23,42,0.18)] dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.72)] p-3.5 text-right animate-tooltip-pop"
          >
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-slate-700">
              <span
                dir="ltr"
                className="font-mono text-[12px] font-bold text-[#0052CC] dark:text-[#79B8FF]"
              >
                {entry.term}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10.5px] font-semibold bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.14] text-[#0052CC] dark:text-[#79B8FF]">
                {entry.category}
              </span>
            </div>
            <p className="text-[12.5px] font-bold text-slate-900 dark:text-white mb-1">
              {entry.arabicTitle}
            </p>
            <p className="text-[12.5px] text-slate-600 dark:text-slate-300 leading-[1.7]">
              {entry.definition}
            </p>
            {onOpenGlossaryTerm && (
              <div className="pt-2.5 mt-2.5 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                <button
                  type="button"
                  data-testid="tooltip-open-glossary-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPinned(false);
                    setOpen(false);
                    onOpenGlossaryTerm(entry.term);
                  }}
                  className="text-[11.5px] font-semibold text-[#0052CC] dark:text-[#79B8FF] hover:underline cursor-pointer"
                >
                  عرض في القاموس ←
                </button>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
};

export const BilingualText: React.FC<{
  text: string;
  badgeClassName?: string;
  disableTooltips?: boolean;
  plain?: boolean;
}> = ({ text, disableTooltips = false, plain = false }) => {
  const { enabled: tooltipsEnabledByContext, onOpenGlossaryTerm } = useContext(
    BilingualTooltipContext
  );
  const enableTooltips = tooltipsEnabledByContext && !disableTooltips && !plain;

  if (!text) return null;

  const parts = text.split(BILINGUAL_TOKEN_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        const isEnglishToken =
          /^[(\s'+A-Za-z0-9]/.test(part) && /[A-Za-z]/.test(part);

        if (!isEnglishToken) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }

        const isCode = !plain && isStrictCodeToken(part);
        const isShortParenthetical =
          part.startsWith('(') && part.endsWith(')') && part.length <= 24;

        if (enableTooltips) {
          const entry = lookupJiraTermDefinition(part);
          if (entry) {
            return (
              <InteractiveTermToken
                key={idx}
                token={part}
                entry={entry}
                isCode={isCode}
                onOpenGlossaryTerm={onOpenGlossaryTerm}
              />
            );
          }
        }

        if (isCode) {
          return (
            <code
              key={idx}
              dir="ltr"
              className="font-mono text-[12.5px] px-1.5 py-0.5 rounded-md bg-slate-100/90 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-600 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5 leading-snug font-medium"
            >
              {part}
            </code>
          );
        }

        return (
          <span
            key={idx}
            dir="ltr"
            className={`font-latin font-medium text-current ${
              isShortParenthetical ? 'inline-block whitespace-nowrap' : 'inline'
            }`}
          >
            {part}
          </span>
        );
      })}
    </>
  );
};
