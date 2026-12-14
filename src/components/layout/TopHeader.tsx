import React, { useState, useRef, useEffect } from 'react';
import {
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  FlaskConical,
  BookMarked,
  BookOpen,
  Sun,
  Moon,
  Trash2,
  MoreHorizontal,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { calculateOverallCourseProgress } from '../../utils/progress';
import { ResetActionType } from '../common/SmartResetModal';

interface TopHeaderProps {
  activeMode?: 'lesson' | 'glossary' | 'simulator';
  isSidebarOpen?: boolean;
  onToggleSidebar?: () => void;
  onOpenLessons?: () => void;
  onOpenSandbox?: () => void;
  onOpenGlossary?: () => void;
  onRequestReset?: (mode: ResetActionType) => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeMode = 'lesson',
  isSidebarOpen = true,
  onToggleSidebar,
  onOpenLessons,
  onOpenSandbox,
  onOpenGlossary,
  onRequestReset,
}) => {
  const {
    curriculum,
    completedLessonIds,
    validationByModule,
    setActiveView,
    lessonTheme,
    toggleLessonTheme,
  } = useJiraState();

  const [isResetMenuOpen, setIsResetMenuOpen] = useState(false);
  const resetMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (resetMenuRef.current && !resetMenuRef.current.contains(e.target as Node)) {
        setIsResetMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const {
    completedItems: completedModulesCount,
    totalItems: totalModulesCount,
    percentage: progressPercentage,
  } = calculateOverallCourseProgress(
    curriculum,
    completedLessonIds,
    validationByModule
  );

  return (
    <header className="h-14 flex items-center justify-between gap-3 sm:gap-4 px-3.5 sm:px-5 bg-white/85 dark:bg-[#0B0F19]/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-700 text-[#0F172A] dark:text-[#F8FAFC] shrink-0 select-none transition-colors duration-150 z-30">
      {/* Right side (RTL): Clean Minimalist Brand Mark + Course Title + Sidebar Toggle */}
      <div className="flex items-center gap-2.5 min-w-0">
        {onToggleSidebar && activeMode === 'lesson' && (
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={isSidebarOpen ? 'إخفاء فهرس الدورة' : 'إظهار فهرس الدورة'}
            aria-expanded={isSidebarOpen}
            title={isSidebarOpen ? 'إخفاء فهرس المنهج' : 'إظهار فهرس المنهج'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40 transition-colors duration-150 cursor-pointer shrink-0"
          >
            {isSidebarOpen ? (
              <PanelRightClose className="w-4 h-4" strokeWidth={1.5} />
            ) : (
              <PanelRightOpen className="w-4 h-4" strokeWidth={1.5} />
            )}
          </button>
        )}

        <a
          href="#workspace"
          onClick={(e) => {
            e.preventDefault();
            if (onOpenLessons) {
              onOpenLessons();
            } else {
              setActiveView('backlog');
            }
          }}
          className="inline-flex items-center gap-2.5 text-[14.5px] font-semibold tracking-tight text-[#0F172A] dark:text-[#F8FAFC] hover:text-[#0052CC] dark:hover:text-[#79B8FF] transition-colors duration-150 whitespace-nowrap shrink-0"
        >
          <span className="w-6 h-6 rounded-md bg-[#0052CC] text-white flex items-center justify-center shrink-0">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84a.84.84 0 0 0-.84-.84H11.53ZM6.77 6.8a4.36 4.36 0 0 0 4.34 4.34h1.8v1.72a4.36 4.36 0 0 0 4.34 4.34V7.63a.84.84 0 0 0-.83-.83H6.77ZM2 11.6c0 2.4 1.95 4.34 4.35 4.35h1.78v1.72c.01 2.39 1.95 4.34 4.34 4.34v-9.57a.84.84 0 0 0-.84-.84H2Z" />
            </svg>
          </span>
          <span dir="ltr" className="font-latin font-bold tracking-tight">Jira Lab</span>
        </a>
      </div>

      {/* Center: Quiet, Understated Course Progress Indicator */}
      <div
        className="hidden lg:flex items-center gap-3 max-w-[260px] w-full"
        aria-label="تقدم الدورة التدريبية"
      >
        <span className="text-[12px] text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
          التقدم
        </span>
        <div className="flex-1 h-1.5 bg-slate-200/85 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0052CC] dark:bg-[#579DFF] transition-all duration-200 rounded-full"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
        <div
          className="flex items-center gap-1.5 text-[11.5px] font-mono text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0"
          dir="ltr"
        >
          <span className="text-slate-800 dark:text-slate-200 font-semibold">
            {progressPercentage}%
          </span>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <span>
            {completedModulesCount}/{totalModulesCount}
          </span>
        </div>
      </div>

      {/* Left side (RTL): Unified Main Navigation & Utility Controls */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Lessons Navigation Button */}
        {onOpenLessons && (
          <button
            type="button"
            onClick={onOpenLessons}
            data-testid="nav-lessons-btn"
            aria-current={activeMode === 'lesson' ? 'page' : undefined}
            title="الدروس والمنهج التدريبي"
            aria-label="الدروس"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] border rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40 ${
              activeMode === 'lesson'
                ? 'bg-[#0052CC]/[0.1] dark:bg-[#579DFF]/[0.16] text-[#0052CC] dark:text-[#79B8FF] border-[#0052CC]/25 dark:border-[#579DFF]/35 font-semibold'
                : 'font-medium text-slate-600 dark:text-slate-300 border-transparent hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100/85 dark:hover:bg-slate-800/60'
            }`}
          >
            <BookOpen
              className={`w-3.5 h-3.5 shrink-0 ${
                activeMode === 'lesson'
                  ? 'text-[#0052CC] dark:text-[#79B8FF]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              strokeWidth={1.6}
            />
            <span className="hidden sm:inline">الدروس</span>
          </button>
        )}

        {/* Standalone Glossary Page Trigger */}
        {onOpenGlossary && (
          <button
            type="button"
            onClick={onOpenGlossary}
            data-testid="open-glossary-drawer-btn"
            aria-current={activeMode === 'glossary' ? 'page' : undefined}
            title="قاموس مصطلحات Jira"
            aria-label="القاموس"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] border rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40 ${
              activeMode === 'glossary'
                ? 'bg-[#0052CC]/[0.1] dark:bg-[#579DFF]/[0.16] text-[#0052CC] dark:text-[#79B8FF] border-[#0052CC]/25 dark:border-[#579DFF]/35 font-semibold'
                : 'font-medium text-slate-600 dark:text-slate-300 border-transparent hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100/85 dark:hover:bg-slate-800/60'
            }`}
          >
            <BookMarked
              className={`w-3.5 h-3.5 shrink-0 ${
                activeMode === 'glossary'
                  ? 'text-[#0052CC] dark:text-[#79B8FF]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              strokeWidth={1.6}
            />
            <span className="hidden sm:inline">القاموس</span>
          </button>
        )}

        {/* Interactive Jira Simulator Trigger */}
        {onOpenSandbox && (
          <button
            type="button"
            onClick={onOpenSandbox}
            data-testid="open-sandbox-mode-btn"
            aria-current={activeMode === 'simulator' ? 'page' : undefined}
            title="محاكي Jira التفاعلي — طبّق ما تعلمته مباشرةً"
            aria-label="محاكي Jira"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[12.5px] border rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40 ${
              activeMode === 'simulator'
                ? 'bg-[#0052CC]/[0.1] dark:bg-[#579DFF]/[0.16] text-[#0052CC] dark:text-[#79B8FF] border-[#0052CC]/25 dark:border-[#579DFF]/35 font-semibold'
                : 'font-medium text-slate-600 dark:text-slate-300 border-transparent hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100/85 dark:hover:bg-slate-800/60'
            }`}
          >
            <FlaskConical
              className={`w-3.5 h-3.5 shrink-0 ${
                activeMode === 'simulator'
                  ? 'text-[#0052CC] dark:text-[#79B8FF]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
              strokeWidth={1.6}
            />
            <span className="hidden sm:inline whitespace-nowrap">
              محاكي <span dir="ltr" className="inline-block">Jira</span>
            </span>
          </button>
        )}

        <div className="h-4 w-[1px] bg-slate-200/80 dark:bg-slate-700 mx-1" />

        {/* Sun / Moon Theme Toggle for Lesson Reader */}
        <button
          type="button"
          onClick={toggleLessonTheme}
          data-testid="lesson-theme-toggle-btn"
          aria-label={
            lessonTheme === 'dark'
              ? 'التبديل إلى الوضع النهاري لصفحة الدروس'
              : 'التبديل إلى الوضع الليلي لصفحة الدروس'
          }
          title={
            lessonTheme === 'dark'
              ? 'الوضع النهاري'
              : 'الوضع الليلي'
          }
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40 transition-colors duration-150 shrink-0 cursor-pointer"
        >
          {lessonTheme === 'dark' ? (
            <Sun className="w-4 h-4" strokeWidth={1.5} />
          ) : (
            <Moon className="w-4 h-4" strokeWidth={1.5} />
          )}
        </button>

        {/* Compact Settings / Smart Reset Menu Icon */}
        <div className="relative" ref={resetMenuRef}>
          <button
            type="button"
            data-testid="smart-reset-menu-btn"
            aria-label="خيارات إعادة التهيئة والتصفير"
            aria-expanded={isResetMenuOpen}
            title="خيارات إعادة الضبط"
            onClick={() => setIsResetMenuOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 dark:text-slate-400 hover:text-[#0F172A] dark:hover:text-white hover:bg-slate-100/80 dark:hover:bg-slate-800/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40 transition-colors duration-150 shrink-0 cursor-pointer"
          >
            <MoreHorizontal className="w-4 h-4" strokeWidth={1.5} />
          </button>

          {isResetMenuOpen && (
            <div
              data-testid="smart-reset-dropdown"
              className="absolute left-0 mt-1.5 w-64 rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-600 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.16)] dark:shadow-[0_14px_36px_-8px_rgba(0,0,0,0.65)] py-1.5 z-50 text-right"
            >
              <button
                type="button"
                data-testid="reset-current-exercise-option"
                onClick={() => {
                  setIsResetMenuOpen(false);
                  onRequestReset?.('exercise');
                }}
                className="w-full px-3.5 py-2.5 text-right text-xs hover:bg-slate-50 dark:hover:bg-slate-800/70 flex items-start gap-2.5 transition-colors duration-150 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <div className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    إعادة تهيئة التمرين الحالي
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    يُعيد ضبط بيانات تمرين الوحدة النشطة فقط
                  </div>
                </div>
              </button>

              <div className="my-1 border-t border-slate-200/80 dark:border-slate-700" />

              <button
                type="button"
                data-testid="reset-entire-platform-option"
                onClick={() => {
                  setIsResetMenuOpen(false);
                  onRequestReset?.('platform');
                }}
                className="w-full px-3.5 py-2.5 text-right text-xs hover:bg-rose-50/70 dark:hover:bg-rose-950/30 flex items-start gap-2.5 transition-colors duration-150 cursor-pointer"
              >
                <Trash2 className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" strokeWidth={1.5} />
                <div>
                  <div className="font-semibold text-rose-600 dark:text-rose-400">
                    تصفير المنصة بالكامل
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    يمسح كل التقدم والمشاريع ويعيد ضبط المصنع
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
