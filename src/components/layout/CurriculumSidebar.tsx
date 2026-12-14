import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Trophy,
  ChevronLeft,
  ChevronDown,
  FlaskConical,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { calculateUnitProgress } from '../../utils/progress';
import { BilingualText } from '../common/BilingualText';

interface CurriculumSidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSelectModule?: (moduleId: string) => void;
}

type TierId = 'beginner' | 'intermediate' | 'advanced';

interface SidebarTier {
  id: TierId;
  title: string;
  englishLabel?: string;
}

const DEFAULT_TIERS: SidebarTier[] = [
  {
    id: 'beginner',
    title: 'المستوى المبتدئ',
    englishLabel: 'Beginner',
  },
  {
    id: 'intermediate',
    title: 'المستوى المتوسط',
    englishLabel: 'Intermediate',
  },
  {
    id: 'advanced',
    title: 'المستوى المتقدم',
    englishLabel: 'Advanced',
  },
];

const TIER_VISUALS: Record<
  TierId,
  {
    dot: string;
    badge: string;
    chevron: string;
  }
> = {
  beginner: {
    dot: 'bg-emerald-500 dark:bg-emerald-400',
    badge:
      'text-emerald-700 dark:text-emerald-300 bg-emerald-500/[0.08] dark:bg-emerald-400/[0.12] border-emerald-500/20 dark:border-emerald-400/20',
    chevron: 'text-emerald-600 dark:text-emerald-400',
  },
  intermediate: {
    dot: 'bg-[#0052CC] dark:bg-[#579DFF]',
    badge:
      'text-[#0052CC] dark:text-[#79B8FF] bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.12] border-[#0052CC]/20 dark:border-[#579DFF]/20',
    chevron: 'text-[#0052CC] dark:text-[#579DFF]',
  },
  advanced: {
    dot: 'bg-indigo-500 dark:bg-indigo-400',
    badge:
      'text-indigo-700 dark:text-indigo-300 bg-indigo-500/[0.08] dark:bg-indigo-400/[0.12] border-indigo-500/20 dark:border-indigo-400/20',
    chevron: 'text-indigo-600 dark:text-indigo-400',
  },
};

/** Strips redundant "الوحدة X: " prefix so unit headers read cleanly alongside the unit number */
function stripUnitPrefix(title: string): string {
  return title.replace(/^الوحدة\s*\d+\s*[:：-]\s*/, '').trim();
}

export const CurriculumSidebar: React.FC<CurriculumSidebarProps> = ({
  isOpen = true,
  onClose,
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

  // Keep all 3 levels expanded by default, collapsible on demand
  const [expandedTiers, setExpandedTiers] = useState<Record<string, boolean>>({
    beginner: true,
    intermediate: true,
    advanced: true,
  });

  // Keep only the currently active Unit expanded by default for a calm, uncluttered sidebar
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>(() => ({
    [state.activeModuleId]: true,
  }));

  // Ensure the active unit and its parent level are expanded whenever navigation moves
  useEffect(() => {
    if (!state.activeModuleId) return;
    if (state.activeModuleId === curriculum.capstone_project.id) {
      setExpandedTiers((prev) => ({ ...prev, advanced: true }));
      return;
    }
    const activeMod = curriculum.modules.find((m) => m.id === state.activeModuleId) as
      | { id: string; tier?: string }
      | undefined;
    const targetTier: TierId =
      activeMod?.tier === 'beginner' ||
      activeMod?.tier === 'intermediate' ||
      activeMod?.tier === 'advanced'
        ? activeMod.tier
        : 'beginner';

    setExpandedTiers((prev) => ({ ...prev, [targetTier]: true }));
    setExpandedUnits((prev) => ({
      ...prev,
      [state.activeModuleId]: true,
    }));
  }, [state.activeModuleId, curriculum.capstone_project.id, curriculum.modules]);

  if (!isOpen) return null;

  const tiers: SidebarTier[] =
    ((curriculum as { tiers?: SidebarTier[] }).tiers?.length ?? 0) > 0
      ? ((curriculum as { tiers?: SidebarTier[] }).tiers as SidebarTier[])
      : DEFAULT_TIERS;

  const handleToggleTier = (tierId: string) => {
    setExpandedTiers((prev) => ({
      ...prev,
      [tierId]: !prev[tierId],
    }));
  };

  const handleToggleUnitAccordion = (moduleId: string) => {
    setExpandedUnits((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const handleMobileAutoClose = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      onClose?.();
    }
  };

  return (
    <>
      {/* Mobile / Tablet Tap-to-Close Backdrop */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-x-0 top-14 bottom-0 z-30 bg-slate-950/40 backdrop-blur-[1px] lg:hidden"
      />

      <aside
        data-testid="curriculum-sidebar"
        aria-label="منهج الدورة التدريبية"
        className="fixed top-14 bottom-0 right-0 z-40 lg:static lg:top-auto lg:bottom-auto lg:z-auto w-[308px] max-w-[86vw] bg-[#FAFAFC] dark:bg-[#0D121F] border-l border-slate-200/85 dark:border-slate-700 shadow-2xl lg:shadow-none flex flex-col lg:h-full shrink-0 select-none text-slate-700 dark:text-slate-300 transition-colors duration-150"
      >
        {/* Clean Minimal Sidebar Header */}
        <div className="px-4 py-3.5 border-b border-slate-200/75 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-[12.5px] font-semibold tracking-tight text-slate-800 dark:text-slate-100">
            فهرس المنهج التدريبي
          </h2>
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            {curriculum.modules.length} وحدة
          </span>
        </div>

      {/* 3-Level Collapsible Curriculum Tree (Linear / Stripe Docs Minimalist Hierarchy) */}
      <nav
        aria-label="قائمة المستويات والوحدات والدروس"
        className="flex-1 overflow-y-auto px-3 pb-10 pt-3"
      >
        {tiers.map((tier, tierIdx) => {
          const tierModules = curriculum.modules.filter((m) => {
            const modTier = (m as { tier?: string }).tier || 'beginner';
            return modTier === tier.id;
          });
          const tierUnitsCompleted = tierModules.filter(
            (m) =>
              calculateUnitProgress(m, completedLessonIds, validationByModule[m.id])
                .isFullyCompleted
          ).length;
          const isTierExpanded = expandedTiers[tier.id] !== false;
          const visual = TIER_VISUALS[tier.id] || TIER_VISUALS.beginner;

          return (
            <section
              key={tier.id}
              data-testid={`sidebar-tier-${tier.id}`}
              className={
                tierIdx === 0
                  ? 'pt-0.5'
                  : 'pt-4 mt-4 border-t border-slate-200/75 dark:border-slate-700'
              }
            >
              {/* Explicit Collapsible 3-Level Heading */}
              <button
                type="button"
                onClick={() => handleToggleTier(tier.id)}
                aria-expanded={isTierExpanded}
                data-testid={`sidebar-tier-toggle-${tier.id}`}
                className="w-full px-2 py-1.5 mb-2 rounded-lg flex items-center justify-between gap-2 text-right hover:bg-slate-200/45 dark:hover:bg-slate-800/45 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/35 cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ChevronDown
                    className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${visual.chevron} ${
                      isTierExpanded ? '' : 'rotate-90'
                    }`}
                    strokeWidth={1.8}
                  />
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[11px] font-bold tracking-tight whitespace-nowrap ${visual.badge}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${visual.dot}`} />
                    <span>{tier.title}</span>
                  </span>
                  {tier.englishLabel && (
                    <span
                      dir="ltr"
                      className="text-[10.5px] font-mono text-slate-500 dark:text-slate-400 truncate"
                    >
                      {tier.englishLabel}
                    </span>
                  )}
                </div>

                <span
                  dir="ltr"
                  className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0"
                >
                  {tierUnitsCompleted}/{tierModules.length}
                </span>
              </button>

              {/* Units inside this Level */}
              {isTierExpanded && (
                <div className="space-y-1.5">
                  {tierModules.map((mod) => {
                    const isUnitActive = state.activeModuleId === mod.id;
                    const isExpanded = !!expandedUnits[mod.id];
                    const summary = validationByModule[mod.id];
                    const unitProgress = calculateUnitProgress(
                      mod,
                      completedLessonIds,
                      summary
                    );
                    const lessons = (mod.lessons || []) as Array<{
                      id: string;
                      number: string;
                      title: string;
                      sidebarTitle?: string;
                    }>;
                    const conciseTitle =
                      (mod as { sidebarTitle?: string }).sidebarTitle ||
                      stripUnitPrefix(mod.title);

                    return (
                      <div
                        key={mod.id}
                        data-testid={`sidebar-unit-${mod.id}`}
                        className={`rounded-xl transition-colors duration-150 ${
                          isUnitActive
                            ? 'bg-white/90 dark:bg-slate-900/65 border border-slate-200/85 dark:border-slate-700 shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
                            : 'border border-transparent'
                        }`}
                      >
                        {/* Crisp Unit Accordion Header */}
                        <button
                          type="button"
                          onClick={() => handleToggleUnitAccordion(mod.id)}
                          aria-expanded={isExpanded}
                          className={`group w-full text-right px-2.5 py-2.5 rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/35 cursor-pointer ${
                            isUnitActive
                              ? 'text-[#0F172A] dark:text-[#F8FAFC]'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/40 dark:hover:bg-slate-800/40 hover:text-[#0F172A] dark:hover:text-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-baseline gap-2 min-w-0 flex-1">
                              <span
                                dir="ltr"
                                className={`text-[11px] font-mono font-semibold tabular-nums shrink-0 ${
                                  isUnitActive
                                    ? 'text-[#0052CC] dark:text-[#579DFF]'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {String(mod.order).padStart(2, '0')}
                              </span>
                              <span className="text-[13px] font-semibold leading-snug line-clamp-2">
                                <BilingualText text={conciseTitle} disableTooltips plain />
                              </span>
                            </div>

                            {/* Left side (RTL): Muted Progress Count + Smooth Chevron */}
                            <div className="flex items-center gap-1.5 shrink-0 pt-0.5">
                              <span
                                dir="ltr"
                                data-testid={`unit-progress-${mod.id}`}
                                className={`text-[11px] font-mono tabular-nums ${
                                  unitProgress.isFullyCompleted
                                    ? 'text-[#0052CC] dark:text-[#579DFF] font-semibold'
                                    : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {unitProgress.completedItems}/{unitProgress.totalItems}
                              </span>
                              <ChevronLeft
                                className={`w-3.5 h-3.5 text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                                  isExpanded ? '-rotate-90' : ''
                                }`}
                                strokeWidth={1.6}
                              />
                            </div>
                          </div>

                          {/* Ultra-thin 1.5px progress line when progress > 0 */}
                          {unitProgress.completedItems > 0 && (
                            <div className="mt-2.5 h-[2px] w-full bg-slate-200/75 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-200 bg-[#0052CC] dark:bg-[#579DFF]"
                                style={{ width: `${unitProgress.percentage}%` }}
                              />
                            </div>
                          )}
                        </button>

                        {/* Expanded Sub-Lessons + Practical Exercise List */}
                        {isExpanded && (
                          <div className="px-2 pb-2.5 pt-0.5">
                            <div className="mr-2 pr-2.5 border-r border-slate-200/80 dark:border-slate-700 space-y-1">
                              {lessons.map((lesson) => {
                                const isLessonActive =
                                  isUnitActive && activeLessonId === lesson.id;
                                const isCompleted = completedLessonIds.includes(lesson.id);
                                const displayTitle = lesson.sidebarTitle || lesson.title;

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
                                      handleMobileAutoClose();
                                    }}
                                    className={`relative w-full text-right py-2 px-2.5 rounded-lg flex items-start gap-2.5 text-[12.5px] leading-snug transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/35 cursor-pointer ${
                                      isLessonActive
                                        ? 'bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.14] text-[#0052CC] dark:text-[#85B8FF] font-semibold'
                                        : isCompleted
                                        ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/90 dark:hover:bg-slate-800/50 hover:text-[#0F172A] dark:hover:text-white'
                                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/90 dark:hover:bg-slate-800/50 hover:text-[#0F172A] dark:hover:text-slate-100'
                                    }`}
                                  >
                                    {/* Crisp RTL Right-Edge Active Indicator */}
                                    {isLessonActive && (
                                      <span
                                        aria-hidden="true"
                                        className="absolute right-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-[#0052CC] dark:bg-[#579DFF]"
                                      />
                                    )}

                                    <span className="mt-0.5 shrink-0">
                                      {isCompleted ? (
                                        <CheckCircle2
                                          className="w-3.5 h-3.5 text-[#0052CC] dark:text-[#579DFF]"
                                          strokeWidth={1.9}
                                          aria-label="مكتمل"
                                        />
                                      ) : (
                                        <Circle
                                          className={`w-3.5 h-3.5 ${
                                            isLessonActive
                                              ? 'text-[#0052CC] dark:text-[#579DFF]'
                                              : 'text-slate-300 dark:text-slate-600'
                                          }`}
                                          strokeWidth={1.6}
                                          aria-label="غير مكتمل"
                                        />
                                      )}
                                    </span>

                                    <span className="min-w-0 flex-1">
                                      <span
                                        dir="ltr"
                                        className={`font-mono text-[11px] ml-1.5 tabular-nums ${
                                          isLessonActive
                                            ? 'text-[#0052CC] dark:text-[#85B8FF]'
                                            : 'text-slate-500 dark:text-slate-400'
                                        }`}
                                      >
                                        {lesson.number}
                                      </span>
                                      <BilingualText text={displayTitle} disableTooltips plain />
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
                                  handleMobileAutoClose();
                                }}
                                className={`relative w-full text-right py-2 px-2.5 rounded-lg flex items-center justify-between gap-2 text-[12.5px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/35 cursor-pointer mt-1.5 ${
                                  isUnitActive && activeLessonId === 'exercise'
                                    ? 'bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.14] text-[#0052CC] dark:text-[#85B8FF] font-semibold'
                                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100/90 dark:hover:bg-slate-800/50 hover:text-[#0F172A] dark:hover:text-white'
                                }`}
                              >
                                {isUnitActive && activeLessonId === 'exercise' && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute right-0 top-1.5 bottom-1.5 w-[2.5px] rounded-full bg-[#0052CC] dark:bg-[#579DFF]"
                                  />
                                )}
                                <div className="flex items-center gap-2 min-w-0">
                                  <FlaskConical
                                    strokeWidth={1.6}
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isUnitActive && activeLessonId === 'exercise'
                                        ? 'text-[#0052CC] dark:text-[#579DFF]'
                                        : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                  />
                                  <span className="truncate font-medium">
                                    التمرين العملي للوحدة
                                  </span>
                                </div>

                                {unitProgress.hasGradedExercise ? (
                                  unitProgress.exercisePassed ? (
                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0052CC] dark:text-[#579DFF] shrink-0">
                                      <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                                      <span>مكتمل</span>
                                    </span>
                                  ) : (
                                    <span
                                      dir="ltr"
                                      className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums shrink-0"
                                    >
                                      {summary?.passedCount ?? 0}/{summary?.totalCount ?? 0}
                                    </span>
                                  )
                                ) : (
                                  <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                                    تطبيق حر
                                  </span>
                                )}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Cleanly Separated Capstone Project at the End of Advanced Level */}
                  {tier.id === 'advanced' && (
                    <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-700">
                      <div className="px-2.5 pb-2 flex items-center justify-between">
                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                          المشروع الختامي
                        </span>
                        <span
                          className="text-[11px] font-mono text-slate-400 dark:text-slate-500"
                          dir="ltr"
                        >
                          Capstone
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
                            data-testid="sidebar-capstone"
                            onClick={() => {
                              setActiveModuleId(cap.id, 'exercise');
                              onSelectModule?.(cap.id);
                              handleMobileAutoClose();
                            }}
                            className={`relative w-full text-right py-2.5 px-3 rounded-xl flex items-start justify-between gap-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/35 cursor-pointer ${
                              isSelected
                                ? 'bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.14] text-[#0052CC] dark:text-[#85B8FF] font-semibold border border-[#0052CC]/20 dark:border-[#579DFF]/25'
                                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/45 dark:hover:bg-slate-800/45 hover:text-[#0F172A] dark:hover:text-white border border-transparent'
                            }`}
                          >
                            {isSelected && (
                              <span
                                aria-hidden="true"
                                className="absolute right-0 top-2 bottom-2 w-[2.5px] rounded-full bg-[#0052CC] dark:bg-[#579DFF]"
                              />
                            )}
                            <div className="flex items-start gap-2 min-w-0 flex-1">
                              <span className="mt-0.5 shrink-0">
                                {isDone ? (
                                  <CheckCircle2
                                    className="w-4 h-4 text-[#0052CC] dark:text-[#579DFF]"
                                    strokeWidth={1.8}
                                  />
                                ) : (
                                  <Trophy
                                    className="w-4 h-4 text-indigo-500/80 dark:text-indigo-400/80"
                                    strokeWidth={1.6}
                                  />
                                )}
                              </span>
                              <span className="text-[13px] font-semibold leading-snug">
                                <BilingualText text={cap.title} disableTooltips plain />
                              </span>
                            </div>

                            <span
                              dir="ltr"
                              className={`text-[11px] font-mono tabular-nums shrink-0 pt-0.5 ${
                                isDone
                                  ? 'text-[#0052CC] dark:text-[#579DFF] font-medium'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {summary?.passedCount ?? 0}/{summary?.totalCount ?? 0}
                            </span>
                          </button>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </nav>
    </aside>
    </>
  );
};
