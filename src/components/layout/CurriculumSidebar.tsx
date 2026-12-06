import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Trophy,
  ChevronDown,
  ChevronLeft,
  FlaskConical,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { calculateUnitProgress } from '../../utils/progress';

interface CurriculumSidebarProps {
  isOpen?: boolean;
  onSelectModule?: (moduleId: string) => void;
}

/** Strips redundant "الوحدة X: " prefix so unit headers read cleanly alongside the unit number */
function stripUnitPrefix(title: string): string {
  return title.replace(/^الوحدة\s*\d+\s*[:：-]\s*/, '').trim();
}

export const CurriculumSidebar: React.FC<CurriculumSidebarProps> = ({
  isOpen = true,
  onSelectModule,
}) => {
  const {
    state,
    curriculum,
    validationByModule,
    activeLessonId,
    completedLessonIds,
    setActiveLessonId,
    setActiveModuleId,
  } = useJiraState();

  // Keep only the currently active Unit expanded by default
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>(() => ({
    [state.activeModuleId]: true,
  }));

  // Ensure the active unit is expanded whenever navigation moves to another unit
  useEffect(() => {
    if (state.activeModuleId && state.activeModuleId !== curriculum.capstone_project.id) {
      setExpandedUnits((prev) => ({
        ...prev,
        [state.activeModuleId]: true,
      }));
    }
  }, [state.activeModuleId, curriculum.capstone_project.id]);

  if (!isOpen) return null;

  const handleToggleUnitAccordion = (moduleId: string) => {
    setExpandedUnits((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  return (
    <aside
      aria-label="منهج الدورة التدريبية"
      className="w-[292px] bg-[#F8FAFC] dark:bg-[#0F172A] border-l border-slate-200/80 dark:border-slate-800/80 flex flex-col h-full shrink-0 select-none text-slate-700 dark:text-slate-300 transition-colors duration-150"
    >
      {/* Airy, Quiet Sidebar Header */}
      <div className="px-4 py-3.5 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center justify-between">
        <h2 className="text-xs font-semibold tracking-tight text-slate-700 dark:text-slate-200">
          فهرس المنهج
        </h2>
        <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
          11 وحدة
        </span>
      </div>

      {/* Minimalist Vertical Navigation Tree */}
      <nav
        aria-label="قائمة الوحدات والدروس"
        className="flex-1 overflow-y-auto px-2.5 pb-6 pt-2"
      >
        {curriculum.levels.map((level, levelIdx) => {
          const levelModules = curriculum.modules.filter((m) => m.level === level);
          const levelUnitsCompleted = levelModules.filter(
            (m) =>
              calculateUnitProgress(m, completedLessonIds, validationByModule[m.id])
                .isFullyCompleted
          ).length;

          return (
            <div
              key={level}
              className={
                levelIdx === 0
                  ? 'pt-1'
                  : 'pt-5 mt-2 border-t border-slate-200/70 dark:border-slate-800/50'
              }
            >
              {/* Understated Section Divider */}
              <div className="px-3 pb-2 flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                  المستوى {level}
                </span>
                <span
                  dir="ltr"
                  className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums"
                >
                  {levelUnitsCompleted}/{levelModules.length}
                </span>
              </div>

              {/* Clean Unit Accordions */}
              <div className="space-y-0.5">
                {levelModules.map((mod) => {
                  const isUnitActive = state.activeModuleId === mod.id;
                  const isExpanded = !!expandedUnits[mod.id];
                  const summary = validationByModule[mod.id];
                  const unitProgress = calculateUnitProgress(
                    mod,
                    completedLessonIds,
                    summary
                  );
                  const lessons = mod.lessons || [];
                  const conciseTitle = stripUnitPrefix(mod.title);

                  return (
                    <div key={mod.id} className="mb-0.5">
                      {/* Compact Unit Accordion Header */}
                      <button
                        type="button"
                        onClick={() => handleToggleUnitAccordion(mod.id)}
                        aria-expanded={isExpanded}
                        className={`group w-full text-right px-3 py-2 rounded-md transition-colors duration-150 cursor-pointer ${
                          isUnitActive
                            ? 'text-[#0F172A] dark:text-[#F8FAFC] bg-slate-200/60 dark:bg-slate-800/50'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/40 dark:hover:bg-slate-800/35 hover:text-[#0F172A] dark:hover:text-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-baseline gap-2 min-w-0 flex-1">
                            <span
                              dir="ltr"
                              className={`text-[11px] font-mono font-medium tabular-nums shrink-0 ${
                                isUnitActive
                                  ? 'text-[#0052CC] dark:text-[#60A5FA]'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {String(mod.order).padStart(2, '0')}
                            </span>
                            <span className="text-[13px] font-semibold leading-snug line-clamp-2">
                              {conciseTitle}
                            </span>
                          </div>

                          {/* Left side (RTL): Muted Progress Count + Subtle Chevron */}
                          <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                            <span
                              dir="ltr"
                              data-testid={`unit-progress-${mod.id}`}
                              className={`text-[11px] font-mono tabular-nums ${
                                unitProgress.isFullyCompleted
                                  ? 'text-[#0052CC] dark:text-[#60A5FA] font-medium'
                                  : 'text-slate-400 dark:text-slate-500'
                              }`}
                            >
                              {unitProgress.completedItems}/{unitProgress.totalItems}
                            </span>
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" strokeWidth={1.5} />
                            ) : (
                              <ChevronLeft className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 shrink-0" strokeWidth={1.5} />
                            )}
                          </div>
                        </div>

                        {/* Ultra-thin 1.5px progress line when progress > 0 */}
                        {unitProgress.completedItems > 0 && (
                          <div className="mt-2 h-[1.5px] w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-200 bg-[#0052CC]"
                              style={{ width: `${unitProgress.percentage}%` }}
                            />
                          </div>
                        )}
                      </button>

                      {/* Expanded Sub-Lessons + Practical Exercise List */}
                      {isExpanded && (
                        <div className="mt-1 mr-3 pr-2 border-r border-slate-200/80 dark:border-slate-800/80 space-y-0.5 pb-1.5">
                          {lessons.map((lesson) => {
                            const isLessonActive =
                              isUnitActive && activeLessonId === lesson.id;
                            const isCompleted = completedLessonIds.includes(lesson.id);

                            return (
                              <button
                                key={lesson.id}
                                type="button"
                                data-testid={`sidebar-lesson-${lesson.id}`}
                                data-completed={isCompleted ? 'true' : 'false'}
                                onClick={() => {
                                  if (state.activeModuleId !== mod.id) {
                                    setActiveModuleId(mod.id, lesson.id);
                                  } else {
                                    setActiveLessonId(lesson.id);
                                  }
                                  onSelectModule?.(mod.id);
                                }}
                                className={`relative w-full text-right py-1.5 px-2.5 rounded-md flex items-start gap-2.5 text-[13px] leading-snug transition-colors duration-150 cursor-pointer ${
                                  isLessonActive
                                    ? 'bg-[#0052CC]/8 dark:bg-[#0052CC]/15 text-[#0052CC] dark:text-white font-semibold before:content-[""] before:absolute before:right-0 before:top-1.5 before:bottom-1.5 before:w-[2.5px] before:rounded-l-full before:bg-[#0052CC]'
                                    : isCompleted
                                    ? 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/40 hover:text-[#0F172A] dark:hover:text-white'
                                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/40 hover:text-[#0F172A] dark:hover:text-slate-100'
                                }`}
                              >
                                <span className="mt-0.5 shrink-0">
                                  {isCompleted ? (
                                    <CheckCircle2
                                      className="w-4 h-4 text-[#0052CC] dark:text-[#60A5FA]"
                                      strokeWidth={1.75}
                                      aria-label="مكتمل"
                                    />
                                  ) : (
                                    <Circle
                                      className={`w-4 h-4 ${
                                        isLessonActive
                                          ? 'text-[#0052CC] dark:text-[#60A5FA]'
                                          : 'text-slate-300 dark:text-slate-600'
                                      }`}
                                      strokeWidth={1.5}
                                      aria-label="غير مكتمل"
                                    />
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span
                                    dir="ltr"
                                    className={`font-mono text-[11px] ml-1.5 tabular-nums ${
                                      isLessonActive
                                        ? 'text-[#0052CC] dark:text-[#93C5FD]'
                                        : 'text-slate-400 dark:text-slate-500'
                                    }`}
                                  >
                                    {lesson.number}
                                  </span>
                                  <span>{lesson.title}</span>
                                </span>
                              </button>
                            );
                          })}

                          {/* Unit Practical Exercise Item */}
                          <button
                            type="button"
                            data-testid={`sidebar-exercise-${mod.id}`}
                            onClick={() => {
                              if (state.activeModuleId !== mod.id) {
                                setActiveModuleId(mod.id, 'exercise');
                              } else {
                                setActiveLessonId('exercise');
                              }
                              onSelectModule?.(mod.id);
                            }}
                            className={`relative w-full text-right py-1.5 px-2.5 rounded-md flex items-center justify-between gap-2 text-[13px] transition-colors duration-150 cursor-pointer mt-0.5 ${
                              isUnitActive && activeLessonId === 'exercise'
                                ? 'bg-[#0052CC]/8 dark:bg-[#0052CC]/15 text-[#0052CC] dark:text-white font-semibold before:content-[""] before:absolute before:right-0 before:top-1.5 before:bottom-1.5 before:w-[2.5px] before:rounded-l-full before:bg-[#0052CC]'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/40 hover:text-[#0F172A] dark:hover:text-white'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <FlaskConical
                                strokeWidth={1.5}
                                className={`w-4 h-4 shrink-0 ${
                                  isUnitActive && activeLessonId === 'exercise'
                                    ? 'text-[#0052CC] dark:text-[#60A5FA]'
                                    : 'text-slate-400 dark:text-slate-500'
                                }`}
                              />
                              <span className="truncate font-medium">
                                التمرين العملي للوحدة
                              </span>
                            </div>

                            {unitProgress.hasGradedExercise ? (
                              unitProgress.exercisePassed ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0052CC] dark:text-[#60A5FA] shrink-0">
                                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                                  <span>مكتمل</span>
                                </span>
                              ) : (
                                <span
                                  dir="ltr"
                                  className="text-[11px] font-mono text-slate-400 dark:text-slate-500 tabular-nums shrink-0"
                                >
                                  {summary?.passedCount ?? 0}/{summary?.totalCount ?? 0}
                                </span>
                              )
                            ) : (
                              <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                                استكشاف
                              </span>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Cleanly Separated Capstone Section at Bottom */}
        <div className="mt-6 pt-5 border-t border-slate-200/70 dark:border-slate-800/70">
          <div className="px-3 pb-2 flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              المشروع الختامي
            </span>
            <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500" dir="ltr">
              v2.0
            </span>
          </div>

          {(() => {
            const cap = curriculum.capstone_project;
            const isSelected = state.activeModuleId === cap.id;
            const summary = validationByModule[cap.id];
            const isDone = Boolean(summary?.allPassed);

            return (
              <button
                type="button"
                onClick={() => {
                  setActiveModuleId(cap.id, 'exercise');
                  onSelectModule?.(cap.id);
                }}
                className={`relative w-full text-right py-2 px-3 rounded-md flex items-start justify-between gap-2.5 transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#0052CC]/8 dark:bg-[#0052CC]/15 text-[#0052CC] dark:text-white font-semibold before:content-[""] before:absolute before:right-0 before:top-2 before:bottom-2 before:w-[2.5px] before:rounded-l-full before:bg-[#0052CC]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/50 dark:hover:bg-slate-800/40 hover:text-[#0F172A] dark:hover:text-white'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-[#0052CC] dark:text-[#60A5FA]" strokeWidth={1.75} />
                    ) : (
                      <Trophy className="w-4 h-4 text-slate-400 dark:text-slate-500" strokeWidth={1.5} />
                    )}
                  </span>
                  <span className="text-[13px] font-semibold leading-snug">
                    {cap.title}
                  </span>
                </div>

                <span
                  dir="ltr"
                  className={`text-[11px] font-mono tabular-nums shrink-0 pt-0.5 ${
                    isDone
                      ? 'text-[#0052CC] dark:text-[#60A5FA] font-medium'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {summary?.passedCount ?? 0}/{summary?.totalCount ?? 0}
                </span>
              </button>
            );
          })()}
        </div>
      </nav>
    </aside>
  );
};
