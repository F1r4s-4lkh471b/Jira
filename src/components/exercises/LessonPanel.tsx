import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  PlayCircle,
  CheckCircle2,
  Circle,
  ArrowLeft,
  ArrowRight,
  Lightbulb,
  AlertTriangle,
  Briefcase,
  Globe,
  Monitor,
  Terminal,
  Layers,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  BilingualText,
  BilingualTooltipProvider,
} from '../common/BilingualText';
import { LessonDiagrams } from '../lessons/LessonDiagrams.jsx';
import { LessonOneWhatIsJira } from '../lessons/LessonOneWhatIsJira';
import {
  InteractiveTakeawaysCard,
  InteractiveComparisonBlock,
  CollapsibleInsightCard,
} from '../lessons/LessonInteractiveBlocks';
import { CapstoneRealWorldGuide } from './CapstoneRealWorldGuide';
import { getAdjacentCurriculumSteps } from '../../utils/navigation';
import { EducationalFooter } from '../layout/EducationalFooter';

interface RealWorldScenario {
  title: string;
  description: string;
}

interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

interface VisualGuide {
  image: string;
  alt: string;
  badge?: string;
  headerTitle?: string;
  title: string;
  caption: string;
  layout?: 'inline' | 'expanded';
  breakdown?: string[];
  simulator_connection?: string;
}

interface SubLesson {
  id: string;
  number: string;
  title: string;
  sidebarTitle?: string;
  interactive_widgets?: string[];
  intro?: string;
  why_it_matters?: string;
  visual_guides?: VisualGuide[];
  explanation: string | string[];
  practical_steps: string[];
  real_world_scenario?: RealWorldScenario;
  diagram_id?: string;
  comparison_table?: ComparisonTable;
  common_mistakes?: string[];
  pro_tips?: string[];
  keyTakeaways?: string[];
  simulatorLink?: string;
}

interface CurriculumUnit {
  id: string;
  order: number;
  tier?: 'beginner' | 'intermediate' | 'advanced';
  level: string;
  title: string;
  sidebarTitle?: string;
  summary: string;
  lessons: SubLesson[];
  exercise: {
    title: string;
    instructions: string;
    validation_rules: Record<string, unknown>;
  };
}

interface LessonPanelProps {
  onLaunchSimulator?: () => void;
  onOpenGlossaryTerm?: (term: string) => void;
}

export const LessonPanel: React.FC<LessonPanelProps> = ({
  onLaunchSimulator,
  onOpenGlossaryTerm,
}) => {
  const {
    state,
    curriculum,
    activeProject,
    currentModuleValidation,
    activeLessonId,
    completedLessonIds,
    setActiveLessonId,
    toggleLessonCompleted,
    setActiveModuleId,
    prepareModulePrerequisites,
  } = useJiraState();

  const containerRef = useRef<HTMLElement | null>(null);
  const [readingProgress, setReadingProgress] = useState(0);

  const updateReadingProgress = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setReadingProgress(0);
      return;
    }
    const ratio = Math.min(1, Math.max(0, el.scrollTop / maxScroll));
    setReadingProgress(ratio);
  }, []);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo(0, 0);
    }
    setReadingProgress(0);
  }, [state.activeModuleId, activeLessonId]);

  useEffect(() => {
    window.addEventListener('resize', updateReadingProgress);
    return () => window.removeEventListener('resize', updateReadingProgress);
  }, [updateReadingProgress]);

  const currentModule = curriculum.modules.find(
    (m) => m.id === state.activeModuleId
  ) as CurriculumUnit | undefined;

  const isCapstone = state.activeModuleId === curriculum.capstone_project.id;
  const isFoundationalModule =
    state.activeModuleId === 'module-0' || state.activeModuleId === 'module-0b';
  const [capstoneMode, setCapstoneMode] = useState<'simulator' | 'realworld'>('simulator');

  const activeTier: 'beginner' | 'intermediate' | 'advanced' = isCapstone
    ? 'advanced'
    : currentModule?.tier || 'beginner';

  const activeTierLabel =
    activeTier === 'beginner'
      ? 'المستوى المبتدئ'
      : activeTier === 'intermediate'
      ? 'المستوى المتوسط'
      : 'المستوى المتقدم';

  const activeTierBadgeClass =
    activeTier === 'beginner'
      ? 'bg-emerald-500/[0.08] dark:bg-emerald-400/[0.12] text-emerald-700 dark:text-emerald-300 border-emerald-500/20 dark:border-emerald-400/25'
      : activeTier === 'intermediate'
      ? 'bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.14] text-[#0052CC] dark:text-[#79B8FF] border-[#0052CC]/20 dark:border-[#579DFF]/25'
      : 'bg-indigo-500/[0.08] dark:bg-indigo-400/[0.14] text-indigo-700 dark:text-indigo-300 border-indigo-500/20 dark:border-indigo-400/25';

  const lessons: SubLesson[] = currentModule?.lessons || [];
  const isExerciseView = !isCapstone && activeLessonId === 'exercise';
  const activeLessonIndex = lessons.findIndex((l) => l.id === activeLessonId);
  const activeLesson: SubLesson | undefined =
    !isCapstone && !isExerciseView
      ? lessons[activeLessonIndex >= 0 ? activeLessonIndex : 0]
      : undefined;

  const isFinalSubLesson =
    Boolean(activeLesson) &&
    lessons.length > 0 &&
    (activeLessonIndex === lessons.length - 1 ||
      activeLesson?.id === lessons[lessons.length - 1]?.id);

  const { passedCount, totalCount, allPassed, rules } = currentModuleValidation;

  // Determine previous and next modules & unified curriculum navigation steps
  const currentModuleIdx = curriculum.modules.findIndex(
    (m) => m.id === state.activeModuleId
  );
  const nextModule =
    currentModuleIdx >= 0 && currentModuleIdx < curriculum.modules.length - 1
      ? curriculum.modules[currentModuleIdx + 1]
      : null;
  const nextModuleId = nextModule
    ? nextModule.id
    : currentModuleIdx === curriculum.modules.length - 1
    ? curriculum.capstone_project.id
    : null;

  const { prevStep, nextStep } = getAdjacentCurriculumSteps(
    curriculum,
    state.activeModuleId,
    isCapstone ? 'exercise' : activeLessonId
  );

  const canPreparePrerequisites = [
    'module-2',
    'module-3',
    'module-4',
    'module-5',
    'module-6',
    'module-7',
    'module-8',
    'module-9',
    'module-10',
    'capstone-final',
  ].includes(state.activeModuleId);

  const needsPrerequisiteBanner =
    (state.activeModuleId === 'module-2' && !activeProject) ||
    (state.activeModuleId === 'module-3' && state.issues.length < 3) ||
    (state.activeModuleId === 'module-4' &&
      !state.sprints.some((s) => s.status === 'active' || s.status === 'completed')) ||
    ([
      'module-5',
      'module-6',
      'module-7',
      'module-9',
      'module-10',
      'capstone-final',
    ].includes(state.activeModuleId) &&
      (!activeProject || !state.issues.some((i) => i.type === 'Bug' && i.status === 'Done'))) ||
    (state.activeModuleId === 'module-8' &&
      (!activeProject || !state.filters.some((f) => f.name.trim() === 'الأخطاء المحلولة')));

  const handleLaunchWithOptionalSeed = () => {
    if (onLaunchSimulator) {
      onLaunchSimulator();
    }
  };

  // Previous / Next Sub-Lesson Handlers (strictly navigation — never auto-completes)
  const handlePrevSubLesson = () => {
    if (!prevStep) return;
    if (prevStep.moduleId === state.activeModuleId) {
      setActiveLessonId(prevStep.lessonId);
    } else {
      setActiveModuleId(prevStep.moduleId, prevStep.lessonId);
    }
  };

  const handleNextSubLesson = () => {
    if (!nextStep) return;
    if (nextStep.moduleId === state.activeModuleId) {
      setActiveLessonId(nextStep.lessonId);
    } else {
      setActiveModuleId(nextStep.moduleId, nextStep.lessonId);
    }
  };

  const isCurrentLessonCompleted = Boolean(
    activeLesson && completedLessonIds.includes(activeLesson.id)
  );

  const canGoPrev = Boolean(prevStep);

  const lessonRenderKey = `${state.activeModuleId}-${
    isCapstone ? 'capstone' : activeLessonId
  }`;
  const isIntroLesson = activeLesson?.id === 'intro-what-is-jira';

  const showDetailedExerciseCta =
    isFinalSubLesson || isExerciseView || (isCapstone && capstoneMode === 'simulator');
  const showSimulatorCta = !(isCapstone && capstoneMode === 'realworld');

  const leadInText = isCapstone
    ? (curriculum.capstone_project as { intro?: string; scenario: string }).intro ||
      curriculum.capstone_project.scenario
    : isExerciseView
    ? currentModule?.summary || ''
    : activeLesson?.intro || activeLesson?.why_it_matters || '';

  return (
    <section
      ref={containerRef}
      onScroll={updateReadingProgress}
      aria-label="صفحة قراءة الدرس والتمرين العملي"
      className="relative h-full flex-1 overflow-y-auto overflow-x-hidden bg-white dark:bg-[#0B0F19] text-[#0F172A] dark:text-[#F1F5F9] transition-colors duration-150"
    >
      {/* Crisp 3px Live Sticky Reading Progress Bar (z-10 stays cleanly beneath TopHeader dropdowns & mobile drawer) */}
      <div
        role="progressbar"
        aria-label="تقدم قراءة الدرس"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(readingProgress * 100)}
        data-testid="lesson-reading-progress-bar"
        className="sticky top-0 z-10 h-[3px] w-full bg-slate-200/50 dark:bg-slate-800/60 pointer-events-none select-none"
      >
        <div
          className="h-full w-full bg-gradient-to-l from-[#0052CC] via-[#2684FF] to-[#0052CC] dark:from-[#579DFF] dark:via-[#85B8FF] dark:to-[#579DFF] origin-right transition-transform duration-100 ease-out motion-reduce:transition-none"
          style={{ transform: `scaleX(${readingProgress})` }}
        />
      </div>

      {/* Calm, Distraction-Free Editorial Reading Canvas (max-w-[740px]) */}
      <BilingualTooltipProvider enabled onOpenGlossaryTerm={onOpenGlossaryTerm}>
      <article
        key={lessonRenderKey}
        className="max-w-[740px] mx-auto px-5 sm:px-8 pt-9 sm:pt-11 pb-16 space-y-8 animate-lesson-reveal"
      >
        {/* 1. Coursera-Style Academic Lesson Header & Metadata Strip */}
        <header
          data-testid="editorial-lesson-header"
          className="border-b border-slate-200/70 dark:border-slate-700 pb-7 space-y-4"
        >
          {/* Lesson Header Metadata Strip: Level Badge, Module Title & Completion Status */}
          <nav
            aria-label="مسار الدرس والبيانات الوصفية"
            data-testid="lesson-breadcrumb"
            className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-y-2 gap-x-3 text-[12.5px] text-slate-500 dark:text-slate-400"
          >
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 min-w-0">
              {/* Crisp 3-Level Tier Badge */}
              <span
                data-testid="lesson-tier-badge"
                className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11.5px] font-semibold border shrink-0 whitespace-nowrap ${activeTierBadgeClass}`}
              >
                {activeTierLabel}
              </span>

              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 shrink-0">
                /
              </span>

              {/* Module Title & Lesson Position */}
              <span className="font-semibold text-slate-800 dark:text-slate-200 shrink-0 whitespace-nowrap">
                {isCapstone
                  ? 'المشروع الختامي'
                  : `الوحدة ${currentModule?.order}`}
              </span>

              {!isCapstone && currentModule?.title && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 hidden md:inline shrink-0">
                    ·
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 hidden md:inline truncate max-w-[220px]">
                    <BilingualText
                      text={currentModule.title.replace(/^الوحدة\s+\d+\s*:\s*/, '')}
                      badgeClassName="font-mono text-[11.5px] text-slate-600 dark:text-slate-300 mx-0.5"
                    />
                  </span>
                </>
              )}

              {!isCapstone && (
                <>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700 shrink-0">
                    /
                  </span>
                  {isExerciseView ? (
                    <span className="text-slate-700 dark:text-slate-200 font-medium shrink-0 whitespace-nowrap">
                      التمرين العملي
                    </span>
                  ) : (
                    <span className="text-slate-600 dark:text-slate-300 font-medium shrink-0 whitespace-nowrap">
                      الدرس{' '}
                      <span dir="ltr" className="font-mono text-[12px] text-slate-800 dark:text-slate-200 tabular-nums">
                        {activeLesson?.number}
                      </span>
                    </span>
                  )}
                </>
              )}
            </div>

            {/* Completion / Exercise Status */}
            <div className="flex items-center gap-2.5 text-[12px] text-slate-500 dark:text-slate-400 shrink-0">
              {activeLesson && !isExerciseView && isCurrentLessonCompleted && (
                <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                  <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                  <span>مكتمل</span>
                </span>
              )}

              {(isExerciseView || isCapstone) && !isFoundationalModule && (
                <span
                  className={`inline-flex items-center gap-1 font-medium tabular-nums ${
                    allPassed
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {allPassed && <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />}
                  <span>
                    التمرين: {passedCount}/{totalCount}
                  </span>
                </span>
              )}
            </div>
          </nav>

          {/* Crisp Editorial Title */}
          <h1 className="text-2xl sm:text-[30px] font-bold tracking-tight text-slate-950 dark:text-white leading-[1.38] text-balance">
            {isCapstone ? (
              <BilingualText
                text={curriculum.capstone_project.title}
                disableTooltips
              />
            ) : isExerciseView ? (
              <span>
                التمرين العملي للوحدة {currentModule?.order}:{' '}
                <BilingualText
                  text={currentModule?.exercise.title || ''}
                  disableTooltips
                />
              </span>
            ) : (
              <BilingualText
                text={activeLesson?.title || ''}
                disableTooltips
              />
            )}
          </h1>

          {/* Crisp, Direct 1–2 Sentence Documentation Lead-In (Linear / Stripe Docs Style) */}
          {leadInText && (
            <p
              data-testid="lesson-lead-in"
              className="text-[16px] sm:text-[17px] text-slate-600 dark:text-slate-300 leading-[1.85] font-normal max-w-[66ch]"
            >
              <BilingualText text={leadInText} />
            </p>
          )}
        </header>

        {/* 2. Flagship Interactive Opening Lesson (Lesson #1 Only: 5 Educational Pillars) */}
        {isIntroLesson && (
          <LessonOneWhatIsJira onLaunchSimulator={handleLaunchWithOptionalSeed} />
        )}

        {isCapstone && (
          <div className="space-y-6">
            {/* Dual-Mode Segmented Tab Switch on Capstone Page */}
            <div
              data-testid="capstone-mode-tabs"
              role="tablist"
              aria-label="اختيار وضع تطبيق المشروع الختامي"
              className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-600 select-none"
            >
              <button
                type="button"
                role="tab"
                aria-selected={capstoneMode === 'simulator'}
                data-testid="capstone-tab-simulator"
                onClick={() => setCapstoneMode('simulator')}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-all duration-150 cursor-pointer ${
                  capstoneMode === 'simulator'
                    ? 'bg-white dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] border border-slate-200/80 dark:border-slate-600'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Monitor className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                <span>الخيار 1: التطبيق في المحاكي المدمج</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={capstoneMode === 'realworld'}
                data-testid="capstone-tab-realworld"
                onClick={() => setCapstoneMode('realworld')}
                className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-[13px] font-semibold transition-all duration-150 cursor-pointer ${
                  capstoneMode === 'realworld'
                    ? 'bg-white dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] border border-slate-200/80 dark:border-slate-600'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0" strokeWidth={1.7} />
                <span>الخيار 2: التحدي الواقعي على موقع Jira الرسمي</span>
              </button>
            </div>
          </div>
        )}

        {/* Capstone Option 2: Interactive Real-World Guide */}
        {isCapstone && capstoneMode === 'realworld' && (
          <CapstoneRealWorldGuide />
        )}

        {/* 2.5 Official Jira Cloud Visual Guides & Dedicated Arabic Explanations */}
        {activeLesson?.visual_guides && activeLesson.visual_guides.length > 0 && (
          <section
            aria-label="المراجع البصرية من Jira Cloud"
            className="space-y-6"
          >
            {activeLesson.visual_guides.map((guide, gIdx) => {
              const isExpandedLayout =
                guide.layout === 'expanded' ||
                (!guide.layout &&
                  (guide.image.includes('start-navigate-jira') ||
                    guide.image.includes('Navigate-')));

              return (
                <figure
                  key={`${activeLesson.id}-vg-${gIdx}`}
                  data-testid="lesson-visual-guide"
                  data-layout={isExpandedLayout ? 'expanded' : 'inline'}
                  className={`my-6 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/70 overflow-hidden transition-colors duration-150 ${
                    isExpandedLayout ? 'lg:-mx-10 xl:-mx-16' : ''
                  }`}
                >
                  {/* Slim Editorial Top Reference Header Bar */}
                  <div
                    dir="rtl"
                    className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-900/95 flex flex-wrap items-center gap-x-2.5 gap-y-1"
                  >
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.14] border border-[#0052CC]/15 dark:border-[#579DFF]/25 text-[#0052CC] dark:text-[#79B8FF] text-[11.5px] font-semibold shrink-0">
                      <Layers className="w-3 h-3 shrink-0" strokeWidth={2} />
                      <span>مرجع من Jira Cloud</span>
                    </span>

                    <span
                      aria-hidden="true"
                      className="text-slate-300 dark:text-slate-700 hidden sm:inline"
                    >
                      ·
                    </span>

                    <span className="text-[12.5px] sm:text-[13px] font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                      <BilingualText
                        text={guide.headerTitle || guide.title}
                        badgeClassName="font-mono text-[12px] text-[#0052CC] dark:text-[#79B8FF] mx-0.5"
                      />
                    </span>
                  </div>

                  {/* Direct Full-Width Visual Rendering (Zero Zoom Buttons / Zero Overlays) */}
                  <div className="bg-white border-b border-slate-200/85 dark:border-slate-700 overflow-hidden">
                    <img
                      src={guide.image}
                      alt={guide.alt}
                      loading="eager"
                      className="w-full h-auto block"
                    />
                  </div>

                  {/* Dedicated Structured Arabic Caption & Breakdown */}
                  <figcaption className="px-5 py-4 sm:py-5 space-y-3.5 bg-white dark:bg-slate-900/60">
                    <p className="text-[14px] sm:text-[14.5px] text-slate-700 dark:text-slate-300 leading-[1.85]">
                      <BilingualText
                        text={guide.caption}
                        badgeClassName="font-mono text-[12.5px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                      />
                    </p>

                    {guide.breakdown && guide.breakdown.length > 0 && (
                      <ul
                        className={
                          guide.breakdown.length >= 6
                            ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 pt-1'
                            : 'space-y-2 pt-0.5'
                        }
                      >
                        {guide.breakdown.map((item, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-2.5 text-[13.5px] sm:text-[14px] text-slate-700 dark:text-slate-300 leading-[1.8]"
                          >
                            <span className="w-5 h-5 rounded-md bg-[#0052CC]/10 dark:bg-[#579DFF]/15 text-[#0052CC] dark:text-[#79B8FF] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 mt-1 tabular-nums">
                              {bIdx + 1}
                            </span>
                            <span>
                              <BilingualText
                                text={item}
                                badgeClassName="font-mono text-[12px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-600 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                              />
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {guide.simulator_connection && (
                      <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700 flex items-start gap-2.5 text-[13px] text-slate-600 dark:text-slate-300 leading-[1.8]">
                        <Monitor
                          className="w-4 h-4 text-[#0052CC] dark:text-[#579DFF] shrink-0 mt-1"
                          strokeWidth={1.8}
                        />
                        <span>
                          <strong className="font-semibold text-slate-800 dark:text-slate-100 ml-1">
                            الربط بالمحاكي:
                          </strong>
                          <BilingualText
                            text={guide.simulator_connection}
                            badgeClassName="font-mono text-[12px] px-1.5 py-0.5 rounded bg-[#0052CC]/[0.07] dark:bg-[#579DFF]/[0.14] text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                          />
                        </span>
                      </div>
                    )}
                  </figcaption>
                </figure>
              );
            })}
          </section>
        )}

        {/* 3. Bespoke Inline SVG / Annotated Visual Diagram */}
        {activeLesson?.diagram_id && (
          <LessonDiagrams diagramId={activeLesson.diagram_id} />
        )}

        {/* 4. Editorial Deep Explanation Prose (Airy, Unboxed, Stripe/Linear Docs Style) */}
        {!isIntroLesson && activeLesson && activeLesson.explanation && (
          <section className="space-y-4">
            <h2 className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white">
              الشرح المفصل والمفاهيم الأساسية
            </h2>

            <div className="space-y-4">
              {(Array.isArray(activeLesson.explanation)
                ? activeLesson.explanation
                : [activeLesson.explanation]
              ).map((paragraph, pIdx) => (
                <p
                  key={pIdx}
                  className="text-[15.5px] sm:text-[16px] text-slate-700 dark:text-slate-300 leading-[1.9]"
                >
                  <BilingualText
                    text={paragraph}
                    badgeClassName="font-mono text-[13px] px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/90 border border-slate-200/70 dark:border-slate-700/70 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                  />
                </p>
              ))}
            </div>
          </section>
        )}

        {/* 5. Practical Step-by-Step Guide (Clean Single-Surface Hairline List) */}
        {!isIntroLesson &&
          activeLesson &&
          activeLesson.practical_steps &&
          activeLesson.practical_steps.length > 0 && (
            <section className="space-y-4 pt-2">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white">
                  التطبيق خطوة بخطوة في Jira Cloud
                </h2>
                <span className="text-[12px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                  {activeLesson.practical_steps.length} خطوات
                </span>
              </div>

              <ol className="rounded-xl border border-slate-200/70 dark:border-slate-700 bg-slate-50/45 dark:bg-slate-900/35 divide-y divide-slate-200/60 dark:divide-slate-700 overflow-hidden">
                {activeLesson.practical_steps.map((step, sIdx) => (
                  <li
                    key={sIdx}
                    className="flex items-start gap-3.5 px-5 py-4 hover:bg-slate-50/90 dark:hover:bg-slate-800/25 transition-colors duration-150"
                  >
                    <span className="w-6 h-6 rounded-md bg-[#0052CC]/10 dark:bg-[#579DFF]/15 text-[#0052CC] dark:text-[#79B8FF] font-mono text-[12px] font-semibold flex items-center justify-center shrink-0 mt-1 tabular-nums">
                      {sIdx + 1}
                    </span>
                    <p className="text-[14.5px] sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9] flex-1">
                      <BilingualText
                        text={step}
                        badgeClassName="font-mono text-[12.5px] px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                      />
                    </p>
                  </li>
                ))}
              </ol>
            </section>
          )}

        {/* 6. Real-World Scenario Callout (Collapsible Editorial Callout) */}
        {!isIntroLesson && activeLesson && activeLesson.real_world_scenario && (
          <CollapsibleInsightCard
            lessonKey={lessonRenderKey}
            tone="emerald"
            icon={<Briefcase className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />}
            title={activeLesson.real_world_scenario.title}
            badgeText="عرض المثال"
          >
            <p className="text-[14.5px] sm:text-[15px] text-slate-700 dark:text-slate-300 leading-[1.9]">
              <BilingualText text={activeLesson.real_world_scenario.description} />
            </p>
          </CollapsibleInsightCard>
        )}

        {/* 7. Interactive Comparison Block (Table View + Interactive Card Explorer) */}
        {!isIntroLesson && activeLesson && activeLesson.comparison_table && (
          <InteractiveComparisonBlock
            lessonKey={lessonRenderKey}
            title={activeLesson.comparison_table.title}
            headers={activeLesson.comparison_table.headers}
            rows={activeLesson.comparison_table.rows}
          />
        )}

        {/* 8. Collapsible Common Mistakes & Pro Tips Callouts */}
        {!isIntroLesson &&
          activeLesson &&
          ((activeLesson.common_mistakes &&
            activeLesson.common_mistakes.length > 0) ||
            (activeLesson.pro_tips && activeLesson.pro_tips.length > 0)) && (
            <div className="space-y-4">
              {activeLesson.common_mistakes &&
                activeLesson.common_mistakes.length > 0 && (
                  <CollapsibleInsightCard
                    lessonKey={lessonRenderKey}
                    tone="amber"
                    icon={
                      <AlertTriangle
                        className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
                        strokeWidth={1.8}
                      />
                    }
                    title="أخطاء شائعة يجب تجنبها"
                    badgeText={`${activeLesson.common_mistakes.length} نقاط`}
                  >
                    <ul className="space-y-2 text-[14px] text-slate-700 dark:text-slate-300 leading-[1.85]">
                      {activeLesson.common_mistakes.map((mistake, mIdx) => (
                        <li key={mIdx} className="flex items-start gap-2.5">
                          <span className="text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                            •
                          </span>
                          <span>
                            <BilingualText text={mistake} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </CollapsibleInsightCard>
                )}

              {activeLesson.pro_tips && activeLesson.pro_tips.length > 0 && (
                <CollapsibleInsightCard
                  lessonKey={lessonRenderKey}
                  tone="blue"
                  icon={<Lightbulb className="w-3.5 h-3.5 shrink-0" strokeWidth={1.8} />}
                  title="نصيحة احترافية"
                  badgeText={`${activeLesson.pro_tips.length} نصائح`}
                >
                  <ul className="space-y-2 text-[14px] text-slate-700 dark:text-slate-300 leading-[1.85]">
                    {activeLesson.pro_tips.map((tip, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-2.5">
                        <span className="text-[#0052CC] dark:text-[#579DFF] font-semibold mt-0.5">
                          ✓
                        </span>
                        <span>
                          <BilingualText text={tip} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </CollapsibleInsightCard>
              )}
            </div>
          )}

        {/* Capstone Step-by-Step Tasks Section (Option 1: Built-in Simulator) */}
        {isCapstone && capstoneMode === 'simulator' && (
          <section className="space-y-4 pt-1">
            <div className="flex items-center gap-2 text-[16px] font-semibold text-slate-900 dark:text-white">
              <Terminal className="w-4 h-4 text-[#0052CC] dark:text-[#579DFF]" strokeWidth={1.8} />
              <span>خطوات التنفيذ المطلوبة في مشروع التخرج</span>
            </div>
            <ol className="rounded-xl border border-slate-200/70 dark:border-slate-700 bg-slate-50/45 dark:bg-slate-900/35 divide-y divide-slate-200/60 dark:divide-slate-700 overflow-hidden">
              {curriculum.capstone_project.tasks.map((task, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3.5 px-5 py-3.5 text-[14.5px] text-slate-700 dark:text-slate-300"
                >
                  <span className="w-6 h-6 rounded-md bg-[#0052CC]/10 dark:bg-[#579DFF]/15 text-[#0052CC] dark:text-[#79B8FF] font-mono text-[12px] font-semibold flex items-center justify-center shrink-0 mt-1 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="leading-[1.85]">
                    <BilingualText
                      text={task}
                      badgeClassName="font-mono text-[12.5px] px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/70 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                    />
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* 8.5 Interactive Key Takeaways Card ("خلاصة الدرس") Directly Above CTA */}
        {(() => {
          const takeaways = isCapstone
            ? (curriculum.capstone_project as { keyTakeaways?: string[] }).keyTakeaways
            : activeLesson?.keyTakeaways;
          if (!takeaways || takeaways.length === 0) return null;

          return (
            <InteractiveTakeawaysCard
              lessonKey={lessonRenderKey}
              items={takeaways}
            />
          );
        })()}

        {/* 9. ONE STRIKING FOCAL POINT: Sleek Modern Simulator / Next-Lesson Launch Card */}
        {showSimulatorCta && (
          <section
            data-testid="lesson-simulator-cta"
            className="pt-2"
          >
            <div className="p-[1px] rounded-2xl bg-gradient-to-bl from-[#0052CC]/35 via-slate-200/90 to-slate-200/50 dark:from-[#579DFF]/55 dark:via-slate-700 dark:to-slate-700/80">
              <div className="relative rounded-[15px] bg-white dark:bg-[#0F172A] overflow-hidden px-6 py-6 sm:px-7 sm:py-7">
                {/* Tasteful Soft Radial Ambient Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,82,204,0.08),transparent_62%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(87,157,255,0.13),transparent_62%)]"
                />

                <div className="relative space-y-5">
                  {isIntroLesson ? (
                    /* Flagship Lesson #1 Smooth Progression CTA into Lesson #2 */
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                      <div className="space-y-1.5 max-w-md">
                        <p className="text-[12px] font-semibold text-[#0052CC] dark:text-[#579DFF]">
                          بداية رائعة · الخطوة التالية في المسار
                        </p>
                        <h2 className="text-[18px] sm:text-[19px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
                          تعرّف على الركائز الثلاث لـ Jira في الدرس التالي
                        </h2>
                        <p className="text-[14px] text-slate-600 dark:text-slate-400 leading-[1.75]">
                          <BilingualText
                            text={
                              activeLesson?.simulatorLink ||
                              'انتقل الآن إلى الدرس 1.2 لاكتشاف عناصر العمل (Work Items) والمشاريع (Projects) واللوحات (Boards).'
                            }
                          />
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {nextStep && (
                          <button
                            type="button"
                            data-testid="intro-start-next-lesson-cta"
                            onClick={handleNextSubLesson}
                            className="group inline-flex items-center justify-center gap-2.5 px-5 py-2.5 text-[13.5px] font-semibold text-white bg-[#0052CC] hover:bg-[#0747A6] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/50 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F172A] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                          >
                            <span>ابدأ الدرس الثاني ({nextStep.lessonNumber})</span>
                            <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-1 motion-reduce:transition-none" strokeWidth={2} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleLaunchWithOptionalSeed}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/85 dark:bg-slate-800/85 hover:bg-slate-200/85 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-600 dark:hover:border-slate-500 rounded-xl transition-colors duration-150 whitespace-nowrap cursor-pointer"
                        >
                          <span>معاينة المحاكي</span>
                        </button>
                      </div>
                    </div>
                  ) : !showDetailedExerciseCta ? (
                    /* Streamlined Focal Simulator Launch Card for Conceptual Sub-Lessons */
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                      <div className="space-y-1.5 max-w-md">
                        <p className="text-[12px] font-semibold text-[#0052CC] dark:text-[#579DFF]">
                          التطبيق العملي الفوري
                        </p>
                        <h2 className="text-[18px] sm:text-[19px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
                          جرّب المفهوم مباشرة داخل محاكي Jira
                        </h2>
                        <p className="text-[14px] text-slate-600 dark:text-slate-400 leading-[1.75]">
                          <BilingualText
                            text={
                              activeLesson?.simulatorLink ||
                              'طبّق ما تعلمته الآن في بيئة تحاكي Jira Cloud الحقيقية لترسيخ المهارة عملياً.'
                            }
                          />
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleLaunchWithOptionalSeed}
                        className="group inline-flex items-center justify-center gap-2.5 px-5 py-2.5 text-[13.5px] font-semibold text-white bg-[#0052CC] hover:bg-[#0747A6] dark:bg-[#0052CC] dark:hover:bg-[#0C66E4] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/50 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F172A] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>الانتقال إلى محاكي Jira</span>
                        <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-1 motion-reduce:transition-none" strokeWidth={2} />
                      </button>
                    </div>
                  ) : isFoundationalModule ? (
                    /* Tier 1 Foundational Exploratory Simulator Launch Card (Modules 1 & 2) */
                    <>
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[12px] font-semibold text-[#0052CC] dark:text-[#579DFF]">
                            نهاية الوحدة {currentModule?.order} · تطبيق عملي تأسيسي
                          </p>
                          <span className="text-[12px] font-medium text-emerald-600 dark:text-emerald-400">
                            تدريب حر داخل المحاكي
                          </span>
                        </div>
                        <h2 className="text-[19px] sm:text-[20px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
                          {currentModule?.exercise.title}
                        </h2>
                        <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-[1.85]">
                          <BilingualText
                            text={
                              activeLesson?.simulatorLink ||
                              currentModule?.exercise.instructions ||
                              ''
                            }
                            badgeClassName="font-mono text-[12.5px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] font-medium inline-block mx-0.5"
                          />
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={handleLaunchWithOptionalSeed}
                          className="group inline-flex items-center gap-2.5 px-5 py-2.5 text-[13.5px] font-semibold text-white bg-[#0052CC] hover:bg-[#0747A6] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/50 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F172A] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                        >
                          <span>الانتقال إلى محاكي Jira</span>
                          <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-1" strokeWidth={2} />
                        </button>

                        {nextModuleId && (
                          <button
                            type="button"
                            onClick={() => setActiveModuleId(nextModuleId)}
                            className="group inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-600 dark:hover:border-slate-500 rounded-xl transition-colors duration-150 whitespace-nowrap cursor-pointer"
                          >
                            <span>
                              {nextModule
                                ? `الانتقال إلى الوحدة ${nextModule.order}`
                                : 'الوحدة التالية'}
                            </span>
                            <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-x-1" strokeWidth={1.8} />
                          </button>
                        )}
                      </div>
                    </>
                  ) : (
                    /* Units 2-11 & Capstone Practical Simulator Launch Card */
                    <>
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[12px] font-semibold text-[#0052CC] dark:text-[#579DFF]">
                            {isCapstone
                              ? 'التطبيق العملي لمشروع التخرج'
                              : `التمرين العملي للوحدة ${currentModule?.order}`}
                          </p>
                          {allPassed && (
                            <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-600 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                              <span>تم اجتياز التمرين ({passedCount}/{totalCount})</span>
                            </span>
                          )}
                        </div>
                        <h2 className="text-[19px] sm:text-[20px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug">
                          {isCapstone
                            ? curriculum.capstone_project.title
                            : currentModule?.exercise.title}
                        </h2>
                        <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-[1.85]">
                          <BilingualText
                            text={
                              isCapstone
                                ? curriculum.capstone_project.scenario
                                : currentModule?.exercise.instructions || ''
                            }
                            badgeClassName="font-mono text-[12.5px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] font-medium inline-block mx-0.5"
                          />
                        </p>
                      </div>

                      {/* Quiet Requirements Preview */}
                      <div className="pt-4 border-t border-slate-200/70 dark:border-slate-700 space-y-2.5">
                        <div className="flex items-center justify-between text-[12px] text-slate-500 dark:text-slate-400">
                          <span className="font-medium">معايير التحقق التلقائي</span>
                          <span dir="ltr" className="font-mono tabular-nums">
                            {passedCount}/{totalCount}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {rules.map((r) => (
                            <div
                              key={r.key}
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[12.5px] border transition-colors duration-150 ${
                                r.passed
                                  ? 'bg-emerald-500/[0.06] dark:bg-emerald-500/[0.1] border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                                  : 'bg-slate-50/70 dark:bg-slate-900/60 border-slate-200/70 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  r.passed
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-slate-300 dark:text-slate-600'
                                }`}
                                strokeWidth={1.8}
                              />
                              <span className="truncate">{r.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Action Buttons Row */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            onClick={handleLaunchWithOptionalSeed}
                            className="group inline-flex items-center gap-2.5 px-5 py-2.5 text-[13.5px] font-semibold text-white bg-[#0052CC] hover:bg-[#0747A6] rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/50 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0F172A] transition-colors duration-150 whitespace-nowrap cursor-pointer"
                          >
                            <span>الانتقال إلى محاكي Jira</span>
                            <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-1" strokeWidth={2} />
                          </button>

                          {canPreparePrerequisites && needsPrerequisiteBanner && (
                            <button
                              type="button"
                              onClick={() => {
                                prepareModulePrerequisites(state.activeModuleId);
                                if (onLaunchSimulator) {
                                  onLaunchSimulator();
                                }
                              }}
                              className="inline-flex items-center gap-2 px-4 py-2.5 text-[12.5px] font-medium text-slate-700 dark:text-slate-200 bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-600 dark:hover:border-slate-500 rounded-xl transition-colors duration-150 whitespace-nowrap cursor-pointer"
                            >
                              <PlayCircle className="w-4 h-4 text-[#0052CC] dark:text-[#579DFF] shrink-0" strokeWidth={1.7} />
                              <span>تجهيز بيانات الوحدة وفتح المحاكي</span>
                            </button>
                          )}
                        </div>

                        {allPassed && nextModuleId && (
                          <button
                            type="button"
                            onClick={() => setActiveModuleId(nextModuleId)}
                            className="group inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30 rounded-xl transition-colors duration-150 whitespace-nowrap cursor-pointer"
                          >
                            <span>الوحدة التالية</span>
                            <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-x-1" strokeWidth={1.8} />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 10. Clean Manual Completion Toggle & Balanced Prev/Next Navigation */}
        <footer
          data-testid="sublesson-navigation-bar"
          className="pt-6 border-t border-slate-200/70 dark:border-slate-700 space-y-5"
        >
          {/* Manual Lesson Completion Toggle */}
          {!isCapstone && activeLesson && !isExerciseView && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/40 px-4 py-3.5">
              <p className="text-[13.5px] text-slate-600 dark:text-slate-300">
                {isCurrentLessonCompleted
                  ? 'تم تسجيل هذا الدرس كمكتمل في تقدمك.'
                  : 'هل استوعبت فكرة هذا الدرس؟ حدّده كمكتمل لتحديث تقدمك.'}
              </p>

              <button
                type="button"
                data-testid="toggle-lesson-complete-btn"
                aria-pressed={isCurrentLessonCompleted}
                onClick={() => toggleLessonCompleted(activeLesson.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40 cursor-pointer whitespace-nowrap shrink-0 ${
                  isCurrentLessonCompleted
                    ? 'bg-emerald-500/10 dark:bg-emerald-500/15 hover:bg-emerald-500/15 dark:hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300'
                    : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500'
                }`}
              >
                {isCurrentLessonCompleted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" strokeWidth={1.8} />
                    <span>مكتمل</span>
                  </>
                ) : (
                  <>
                    <Circle className="w-4 h-4 text-slate-400 shrink-0" strokeWidth={1.6} />
                    <span>تحديد الدرس كمكتمل</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Balanced Previous / Next Lesson Controls (Synced to Unified Curriculum Sequence) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              data-testid="prev-lesson-btn"
              onClick={handlePrevSubLesson}
              disabled={!canGoPrev}
              className={`group inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium border transition-colors duration-150 whitespace-nowrap ${
                canGoPrev
                  ? 'bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-600 dark:hover:border-slate-500 cursor-pointer'
                  : 'bg-transparent text-slate-400 dark:text-slate-600 border-slate-200/70 dark:border-slate-700/70 cursor-not-allowed'
              }`}
            >
              <ArrowRight
                className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                  canGoPrev ? 'group-hover:translate-x-0.5' : ''
                }`}
                strokeWidth={1.7}
              />
              <span>
                {prevStep?.kind === 'exercise' && prevStep.moduleId !== state.activeModuleId
                  ? `السابق (تمرين الوحدة ${prevStep.moduleOrder})`
                  : prevStep?.kind === 'lesson' && prevStep.lessonNumber
                  ? `الدرس السابق (${prevStep.lessonNumber})`
                  : 'الدرس السابق'}
              </span>
            </button>

            <div className="text-[12px] font-mono text-slate-400 dark:text-slate-500 tabular-nums">
              {isCapstone
                ? 'المشروع الختامي · Capstone'
                : isExerciseView
                ? `الوحدة ${currentModule?.order} · التمرين العملي`
                : `${activeLesson?.number} (${activeLessonIndex + 1} / ${lessons.length})`}
            </div>

            {nextStep ? (
              <button
                type="button"
                data-testid="next-lesson-btn"
                onClick={handleNextSubLesson}
                className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-white text-white dark:text-slate-950 transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <span>
                  {nextStep.kind === 'capstone'
                    ? 'المشروع الختامي'
                    : nextStep.kind === 'exercise'
                    ? 'التمرين العملي للوحدة'
                    : nextStep.moduleId !== state.activeModuleId
                    ? `الوحدة التالية (${nextStep.lessonNumber})`
                    : `الدرس التالي (${nextStep.lessonNumber})`}
                </span>
                <ArrowLeft className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" strokeWidth={1.8} />
              </button>
            ) : (
              <span className="text-[12px] font-medium text-emerald-600 dark:text-emerald-400">
                نهاية المسار التعليمي
              </span>
            )}
          </div>
        </footer>
      </article>
      </BilingualTooltipProvider>
      <EducationalFooter />
    </section>
  );
};
