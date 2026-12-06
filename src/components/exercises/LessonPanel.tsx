import React, { useRef, useEffect, useState } from 'react';
import {
  BookOpen,
  PlayCircle,
  Sparkles,
  Compass,
  Rocket,
  CheckCircle2,
  Circle,
  ArrowLeft,
  ArrowRight,
  Layers,
  Terminal,
  Lightbulb,
  AlertTriangle,
  Briefcase,
  Table2,
  ListChecks,
  Globe,
  Monitor,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { BilingualText } from '../common/BilingualText';
import { LessonDiagrams } from '../lessons/LessonDiagrams.jsx';
import { KnowledgeCheck } from './KnowledgeCheck';
import { CapstoneRealWorldGuide } from './CapstoneRealWorldGuide';

interface RealWorldScenario {
  title: string;
  description: string;
}

interface ComparisonTable {
  title: string;
  headers: string[];
  rows: string[][];
}

interface SubLesson {
  id: string;
  number: string;
  title: string;
  why_it_matters: string;
  explanation: string | string[];
  practical_steps: string[];
  real_world_scenario?: RealWorldScenario;
  diagram_id?: string;
  comparison_table?: ComparisonTable;
  common_mistakes?: string[];
  pro_tips?: string[];
}

interface CurriculumUnit {
  id: string;
  order: number;
  level: string;
  title: string;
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
}

export const LessonPanel: React.FC<LessonPanelProps> = ({
  onLaunchSimulator,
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

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTo(0, 0);
    }
  }, [state.activeModuleId, activeLessonId]);

  const currentModule = curriculum.modules.find(
    (m) => m.id === state.activeModuleId
  ) as CurriculumUnit | undefined;

  const isCapstone = state.activeModuleId === curriculum.capstone_project.id;
  const isIntroUnit1 = state.activeModuleId === 'module-0';
  const [capstoneMode, setCapstoneMode] = useState<'simulator' | 'realworld'>('simulator');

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

  // Determine previous and next modules in curriculum order
  const currentModuleIdx = curriculum.modules.findIndex(
    (m) => m.id === state.activeModuleId
  );
  const prevModule =
    currentModuleIdx > 0 ? curriculum.modules[currentModuleIdx - 1] : null;
  const nextModuleId =
    currentModuleIdx >= 0 && currentModuleIdx < curriculum.modules.length - 1
      ? curriculum.modules[currentModuleIdx + 1].id
      : currentModuleIdx === curriculum.modules.length - 1
      ? curriculum.capstone_project.id
      : null;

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
    if (isExerciseView && lessons.length > 0) {
      setActiveLessonId(lessons[lessons.length - 1].id);
      return;
    }
    if (activeLessonIndex > 0) {
      setActiveLessonId(lessons[activeLessonIndex - 1].id);
      return;
    }
    if (prevModule) {
      const prevLessons = prevModule.lessons || [];
      const targetLessonId =
        prevLessons.length > 0 ? prevLessons[prevLessons.length - 1].id : 'exercise';
      setActiveModuleId(prevModule.id, targetLessonId);
    }
  };

  const handleNextSubLesson = () => {
    if (!isExerciseView && activeLessonIndex >= 0 && activeLessonIndex < lessons.length - 1) {
      setActiveLessonId(lessons[activeLessonIndex + 1].id);
      return;
    }
    if (!isExerciseView && isFinalSubLesson) {
      setActiveLessonId('exercise');
      return;
    }
    if (nextModuleId) {
      setActiveModuleId(nextModuleId);
    }
  };

  const isCurrentLessonCompleted = Boolean(
    activeLesson && completedLessonIds.includes(activeLesson.id)
  );

  const canGoPrev =
    isExerciseView || activeLessonIndex > 0 || Boolean(prevModule);

  return (
    <section
      ref={containerRef}
      aria-label="صفحة قراءة الدرس والتمرين العملي"
      className="h-full flex-1 overflow-y-auto bg-[#F8FAFC] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100 select-none transition-colors"
    >
      {/* Centered Spacious Editorial Reading Container (max-w-4xl mx-auto) */}
      <div className="max-w-4xl mx-auto px-6 sm:px-12 py-10 sm:py-12 space-y-8">
        {/* 1. Open, Spacious, Borderless Editorial Lesson Header */}
        <header
          data-testid="editorial-lesson-header"
          className="border-b border-slate-200/90 dark:border-slate-800/90 pb-7 space-y-4"
        >
          {/* Subtle Top Metadata & Breadcrumb Row */}
          <nav
            aria-label="مسار الدرس الحالي"
            data-testid="lesson-breadcrumb"
            className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400"
          >
            <div className="flex flex-wrap items-center gap-2 font-medium">
              <span className="inline-flex items-center gap-1.5 font-bold text-[#0C66E4] dark:text-[#60A5FA]">
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {isCapstone
                    ? 'المشروع الختامي'
                    : `الوحدة ${currentModule?.order}`}
                </span>
              </span>

              <span className="text-slate-300 dark:text-slate-700">/</span>

              {isCapstone ? (
                <span className="text-slate-700 dark:text-slate-300 font-semibold">
                  تطبيق عملي شامل
                </span>
              ) : isExerciseView ? (
                <span className="text-amber-600 dark:text-amber-400 font-bold">
                  التمرين العملي
                </span>
              ) : (
                <span className="text-slate-700 dark:text-slate-300 font-semibold">
                  الدرس{' '}
                  <span dir="ltr" className="font-mono font-bold text-slate-800 dark:text-slate-200">
                    {activeLesson?.number}
                  </span>
                </span>
              )}

              {!isCapstone && currentModule?.title && (
                <>
                  <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">·</span>
                  <span className="text-slate-500 dark:text-slate-400 hidden sm:inline truncate max-w-md">
                    <BilingualText
                      text={currentModule.title.replace(/^الوحدة\s+\d+\s*:\s*/, '')}
                      badgeClassName="font-mono text-xs text-slate-700 dark:text-slate-300 mx-0.5"
                    />
                  </span>
                </>
              )}
            </div>

            {/* Subtle Level & Status Metadata */}
            <div className="flex items-center gap-2 shrink-0">
              {!isCapstone && currentModule?.level && (
                <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700/70 font-semibold">
                  المستوى: {currentModule.level}
                </span>
              )}

              {activeLesson && !isExerciseView && isCurrentLessonCompleted && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
                  <span>مكتمل</span>
                </span>
              )}

              {(isExerciseView || isCapstone) && !isIntroUnit1 && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border font-bold ${
                    allPassed
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/70 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {allPassed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                  <span>
                    حالة التمرين: {passedCount}/{totalCount}
                  </span>
                </span>
              )}
            </div>
          </nav>

          {/* Bold, Crisp Editorial Lesson Title (Inline English Terms without Awkward Boxes) */}
          <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.45]">
            {isCapstone ? (
              <BilingualText
                text={curriculum.capstone_project.title}
                badgeClassName="font-mono font-extrabold text-[#0C66E4] dark:text-[#60A5FA] mx-0.5"
              />
            ) : isExerciseView ? (
              <span>
                التمرين العملي للوحدة {currentModule?.order}:{' '}
                <BilingualText
                  text={currentModule?.exercise.title || ''}
                  badgeClassName="font-mono font-extrabold text-[#0C66E4] dark:text-[#60A5FA] mx-0.5"
                />
              </span>
            ) : (
              <BilingualText
                text={activeLesson?.title || ''}
                badgeClassName="font-mono font-extrabold text-[#0C66E4] dark:text-[#60A5FA] mx-0.5"
              />
            )}
          </h1>
        </header>

        {/* 2. Sleek Opening Lead-In: "الهدف والأهمية" (Side-Accented Editorial Callout) */}
        {activeLesson && (
          <div
            data-testid="lesson-why-it-matters"
            className="border-r-4 border-[#0C66E4] dark:border-[#388BFF] bg-slate-100/70 dark:bg-slate-900/50 rounded-l-xl pr-5 pl-5 py-4 space-y-1.5"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-[#0C66E4] dark:text-[#60A5FA]">
              <Compass className="w-4 h-4 shrink-0" />
              <span>الهدف والأهمية العملية</span>
            </div>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              <BilingualText
                text={activeLesson.why_it_matters}
                badgeClassName="font-mono text-xs sm:text-sm font-semibold text-[#0C66E4] dark:text-[#93C5FD] mx-0.5"
              />
            </p>
          </div>
        )}

        {isExerciseView && currentModule && (
          <div className="border-r-4 border-amber-500 bg-amber-500/5 dark:bg-amber-500/10 rounded-l-xl pr-5 pl-5 py-4 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
              <Compass className="w-4 h-4 shrink-0" />
              <span>ملخص الوحدة التدريبية قبل التطبيق العملي</span>
            </div>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              <BilingualText
                text={currentModule.summary}
                badgeClassName="font-mono text-xs sm:text-sm font-semibold text-[#0C66E4] dark:text-[#93C5FD] mx-0.5"
              />
            </p>
          </div>
        )}

        {isCapstone && (
          <div className="space-y-6">
            <div className="border-r-4 border-amber-500 bg-amber-500/5 dark:bg-amber-500/10 rounded-l-xl pr-5 pl-5 py-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-700 dark:text-amber-400">
                <Compass className="w-4 h-4 shrink-0" />
                <span>سيناريو مشروع التخرج التطبيقي</span>
              </div>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                <BilingualText
                  text={curriculum.capstone_project.scenario}
                  badgeClassName="font-mono text-xs sm:text-sm font-semibold text-[#0C66E4] dark:text-[#93C5FD] mx-0.5"
                />
              </p>
            </div>

            {/* Dual-Mode Segmented Tab Switch on Capstone Page */}
            <div
              data-testid="capstone-mode-tabs"
              role="tablist"
              aria-label="اختيار وضع تطبيق المشروع الختامي"
              className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-1.5 rounded-2xl bg-slate-200/80 dark:bg-slate-900 border border-slate-300/80 dark:border-slate-800"
            >
              <button
                type="button"
                role="tab"
                aria-selected={capstoneMode === 'simulator'}
                data-testid="capstone-tab-simulator"
                onClick={() => setCapstoneMode('simulator')}
                className={`flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  capstoneMode === 'simulator'
                    ? 'bg-white dark:bg-slate-800 text-[#0C66E4] dark:text-[#60A5FA] shadow-sm border border-slate-200/90 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Monitor className="w-4 h-4 shrink-0" />
                <span>الخيار 1: التطبيق في المحاكي المدمج</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={capstoneMode === 'realworld'}
                data-testid="capstone-tab-realworld"
                onClick={() => setCapstoneMode('realworld')}
                className={`flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  capstoneMode === 'realworld'
                    ? 'bg-white dark:bg-slate-800 text-[#0C66E4] dark:text-[#60A5FA] shadow-sm border border-slate-200/90 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Globe className="w-4 h-4 shrink-0" />
                <span>الخيار 2: التحدي الواقعي على موقع Jira الرسمي</span>
              </button>
            </div>
          </div>
        )}

        {/* Capstone Option 2: Interactive Real-World Guide */}
        {isCapstone && capstoneMode === 'realworld' && (
          <CapstoneRealWorldGuide />
        )}

        {/* 3. Bespoke Inline SVG / Annotated Visual Diagram for this Sub-Lesson */}
        {activeLesson?.diagram_id && (
          <LessonDiagrams diagramId={activeLesson.diagram_id} />
        )}

        {/* 4. Deep Explanation Paragraphs (الشرح المفصل والعميق) */}
        {activeLesson && activeLesson.explanation && (
          <div className="bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-sm font-bold text-slate-900 dark:text-white">
              <Layers className="w-4 h-4 text-[#0C66E4] dark:text-[#60A5FA]" />
              <span>الشرح المفصل والمفاهيم الأساسية</span>
            </div>

            <div className="space-y-4">
              {(Array.isArray(activeLesson.explanation)
                ? activeLesson.explanation
                : [activeLesson.explanation]
              ).map((paragraph, pIdx) => (
                <div
                  key={pIdx}
                  className="bg-slate-50 dark:bg-slate-950/55 border border-slate-200 dark:border-slate-800/90 rounded-xl p-4 sm:p-5 text-sm sm:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed"
                >
                  <BilingualText
                    text={paragraph}
                    badgeClassName="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. Practical Step-by-Step Guide in Jira Cloud (التطبيق خطوة بخطوة) */}
        {activeLesson &&
          activeLesson.practical_steps &&
          activeLesson.practical_steps.length > 0 && (
            <div className="bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <ListChecks className="w-4 h-4 text-[#0C66E4] dark:text-[#388BFF]" />
                  <span>التطبيق خطوة بخطوة في Jira Cloud</span>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {activeLesson.practical_steps.length} خطوات عملية
                </span>
              </div>

              <ol className="space-y-3">
                {activeLesson.practical_steps.map((step, sIdx) => (
                  <li
                    key={sIdx}
                    className="flex items-start gap-3.5 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                  >
                    <span className="w-6 h-6 rounded-lg bg-[#0C66E4]/15 dark:bg-[#0C66E4]/25 border border-[#0C66E4]/30 dark:border-[#0C66E4]/50 text-[#0C66E4] dark:text-[#60A5FA] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {sIdx + 1}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed flex-1">
                      <BilingualText
                        text={step}
                        badgeClassName="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                      />
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          )}

        {/* 6. Real-World Scenario Box (سيناريو واقعي من بيئة العمل) */}
        {activeLesson && activeLesson.real_world_scenario && (
          <div className="bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-500/40 dark:border-emerald-700/50 rounded-2xl p-5 sm:p-6 space-y-2.5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
              <Briefcase className="w-4 h-4 shrink-0" />
              <span>{activeLesson.real_world_scenario.title}</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              <BilingualText
                text={activeLesson.real_world_scenario.description}
                badgeClassName="font-mono text-xs px-1.5 py-0.2 rounded bg-emerald-200/60 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 inline-block mx-0.5"
              />
            </p>
          </div>
        )}

        {/* 7. Comparison Table (جدول مقارنة توضيحي) */}
        {activeLesson && activeLesson.comparison_table && (
          <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 bg-slate-100 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700/80 flex items-center gap-2">
              <Table2 className="w-4 h-4 text-[#0C66E4] dark:text-[#60A5FA] shrink-0" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {activeLesson.comparison_table.title}
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800 text-[#0C66E4] dark:text-[#93C5FD]">
                    {activeLesson.comparison_table.headers.map((h, hIdx) => (
                      <th
                        key={hIdx}
                        className="px-4 py-3 font-bold whitespace-nowrap border-l border-slate-200 dark:border-slate-800/80 last:border-l-0"
                      >
                        <BilingualText
                          text={h}
                          badgeClassName="font-mono text-xs px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                        />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
                  {activeLesson.comparison_table.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`px-4 py-3 leading-relaxed border-l border-slate-200 dark:border-slate-800/60 last:border-l-0 ${
                            cIdx === 0
                              ? 'font-bold text-slate-900 dark:text-white bg-slate-50/80 dark:bg-slate-900/60'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <BilingualText
                            text={cell}
                            badgeClassName="font-mono text-xs px-1.5 py-0.2 rounded bg-slate-200/80 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 8. Common Mistakes & Pro Tips (أخطاء شائعة ونصائح احترافية) */}
        {activeLesson &&
          ((activeLesson.common_mistakes &&
            activeLesson.common_mistakes.length > 0) ||
            (activeLesson.pro_tips && activeLesson.pro_tips.length > 0)) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Amber Common Mistakes Box */}
              {activeLesson.common_mistakes &&
                activeLesson.common_mistakes.length > 0 && (
                  <div className="bg-amber-50/80 dark:bg-amber-950/35 border border-amber-500/40 rounded-2xl p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>أخطاء شائعة يجب تجنبها</span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {activeLesson.common_mistakes.map((mistake, mIdx) => (
                        <li key={mIdx} className="flex items-start gap-2">
                          <span className="text-amber-600 dark:text-amber-400 font-bold mt-0.5">•</span>
                          <span>
                            <BilingualText
                              text={mistake}
                              badgeClassName="font-mono text-[11px] px-1.5 py-0.2 rounded bg-amber-200/70 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 inline-block mx-0.5"
                            />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

              {/* Blue Pro Tips Box */}
              {activeLesson.pro_tips && activeLesson.pro_tips.length > 0 && (
                <div className="bg-[#0C66E4]/8 dark:bg-[#0C66E4]/15 border border-[#0C66E4]/30 dark:border-[#0C66E4]/45 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#0C66E4] dark:text-[#60A5FA]">
                    <Lightbulb className="w-4 h-4 text-[#0C66E4] dark:text-[#60A5FA] shrink-0" />
                    <span>نصائح احترافية</span>
                  </div>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                    {activeLesson.pro_tips.map((tip, tIdx) => (
                      <li key={tIdx} className="flex items-start gap-2">
                        <span className="text-[#0C66E4] dark:text-[#60A5FA] font-bold mt-0.5">✓</span>
                        <span>
                          <BilingualText
                            text={tip}
                            badgeClassName="font-mono text-[11px] px-1.5 py-0.2 rounded bg-[#0C66E4]/15 dark:bg-[#0C66E4]/30 text-[#0C66E4] dark:text-white inline-block mx-0.5"
                          />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

        {/* 8.5. Quick Knowledge Check (MCQs) at the end of conceptual sub-lessons */}
        {activeLesson && !isExerciseView && (
          <KnowledgeCheck lessonId={activeLesson.id} />
        )}

        {/* 9. Manual Completion Toggle + Sub-Lesson Bottom Navigation Bar */}
        {!isCapstone && (
          <div
            data-testid="sublesson-navigation-bar"
            className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4 shadow-2xs"
          >
            {/* Prominent Manual Sub-Lesson Completion Toggle */}
            {activeLesson && !isExerciseView && (
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800/80">
                <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                  {isCurrentLessonCompleted
                    ? 'تم تحديد هذا الدرس كمكتمل. يمكنك إلغاء التحديد في أي وقت للمراجعة لاحقاً.'
                    : 'هل أنهيت قراءة وفهم هذا الدرس؟ حدّده كمكتمل لتحديث تقدمك في الوحدة.'}
                </div>

                <button
                  type="button"
                  data-testid="toggle-lesson-complete-btn"
                  aria-pressed={isCurrentLessonCompleted}
                  onClick={() => toggleLessonCompleted(activeLesson.id)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
                    isCurrentLessonCompleted
                      ? 'bg-emerald-500/15 dark:bg-emerald-600/20 hover:bg-emerald-500/25 dark:hover:bg-emerald-600/30 border border-emerald-500/60 text-emerald-700 dark:text-emerald-300 shadow-xs'
                      : 'bg-transparent hover:bg-emerald-500/10 border border-slate-300 dark:border-slate-600 hover:border-emerald-500/70 text-slate-800 dark:text-slate-100 hover:text-emerald-700 dark:hover:text-emerald-300'
                  }`}
                >
                  {isCurrentLessonCompleted ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                      <span>مكتمل ✓</span>
                    </>
                  ) : (
                    <>
                      <Circle className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>تحديد الدرس كمكتمل</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Previous / Next Navigation Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={handlePrevSubLesson}
                disabled={!canGoPrev}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                  canGoPrev
                    ? 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 cursor-pointer'
                    : 'bg-slate-100/50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-600 border-slate-200/60 dark:border-slate-800/60 cursor-not-allowed'
                }`}
              >
                <ArrowRight className="w-4 h-4 shrink-0" />
                <span>الدرس السابق</span>
              </button>

              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                {isExerciseView
                  ? `الوحدة ${currentModule?.order} · التمرين العملي`
                  : `الدرس ${activeLesson?.number} (${activeLessonIndex + 1} من ${lessons.length})`}
              </div>

              {!isExerciseView ? (
                <button
                  type="button"
                  onClick={handleNextSubLesson}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-[#0C66E4] hover:bg-[#0055CC] text-white transition-colors shadow-md cursor-pointer"
                >
                  <span>
                    {isFinalSubLesson
                      ? 'الدرس التالي (التمرين العملي للوحدة)'
                      : `الدرس التالي (${lessons[activeLessonIndex + 1]?.number})`}
                  </span>
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                </button>
              ) : nextModuleId ? (
                <button
                  type="button"
                  onClick={() => setActiveModuleId(nextModuleId)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                >
                  <span>الانتقال إلى الوحدة التالية</span>
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                </button>
              ) : null}
            </div>
          </div>
        )}

        {/* Capstone Step-by-Step Tasks Section (Option 1: Built-in Simulator) */}
        {isCapstone && capstoneMode === 'simulator' && (
          <div className="bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0C66E4] dark:text-[#60A5FA]">
              <Terminal className="w-4 h-4" />
              <span>خطوات التنفيذ المطلوبة في مشروع التخرج:</span>
            </div>
            <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              {curriculum.capstone_project.tasks.map((task, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800/80 rounded-xl p-3.5"
                >
                  <span className="w-6 h-6 rounded-md bg-[#0C66E4]/15 dark:bg-[#0C66E4]/20 border border-[#0C66E4]/30 dark:border-[#0C66E4]/40 text-[#0C66E4] dark:text-[#60A5FA] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">
                    <BilingualText
                      text={task}
                      badgeClassName="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                    />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* 10. Prominent Simulator Call-to-Action (CTA) Card */}
        {(isFinalSubLesson || isExerciseView || (isCapstone && capstoneMode === 'simulator')) && (
          <div
            data-testid="lesson-simulator-cta"
            className="bg-gradient-to-br from-slate-900 via-[#101E38] to-slate-900 border-2 border-[#0C66E4]/60 rounded-2xl p-6 sm:p-8 shadow-xl space-y-5 text-white"
          >
            {isIntroUnit1 ? (
              /* Unit 1 Exploratory CTA Card */
              <>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>نهاية الوحدة 1: جولة استكشافية</span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      هل أنت جاهز لاستكشاف واجهة Jira Cloud أو الانتقال للوحدة 2؟
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>لا تتطلب الوحدة 1 تمريناً إلزامياً</span>
                  </span>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed">
                  الآن بعد أن أتممت دروس <strong className="text-white font-bold">الوحدة 1</strong> وتعرفت على موقع <span dir="ltr" className="font-mono text-[#93C5FD]">Jira Cloud</span> الرسمي وأقسام واجهته الخمسة، يمكنك فتح محاكي Jira لاستكشاف الواجهة بحرية أو الانتقال مباشرة إلى <strong className="text-white font-bold">الوحدة 2</strong> لإنشاء مشروعك الأول عملياً.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleLaunchWithOptionalSeed}
                    className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-bold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-xl transition-all shadow-lg cursor-pointer"
                  >
                    <Rocket className="w-4 h-4 shrink-0" />
                    <span>الانتقال إلى محاكي Jira للتطبيق العملي</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveModuleId('module-1')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-all shadow-md cursor-pointer"
                  >
                    <span>الانتقال إلى الوحدة 2</span>
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </>
            ) : (
              /* Units 2-11 & Capstone Practical Simulator CTA Card */
              <>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#60A5FA] uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>
                        {isCapstone
                          ? 'التطبيق العملي لمشروع التخرج'
                          : `التمرين العملي للوحدة ${currentModule?.order} في محاكي Jira Cloud`}
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-bold text-white">
                      {isCapstone
                        ? curriculum.capstone_project.title
                        : currentModule?.exercise.title}
                    </h2>
                  </div>

                  {allPassed && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>تم اجتياز التمرين بنجاح ({passedCount}/{totalCount})</span>
                    </span>
                  )}
                </div>

                {/* Exercise Instructions Summary */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-3">
                  <p className="text-sm text-slate-200 leading-relaxed font-medium">
                    <BilingualText
                      text={
                        isCapstone
                          ? curriculum.capstone_project.scenario
                          : currentModule?.exercise.instructions || ''
                      }
                      badgeClassName="font-mono text-xs px-1.5 py-0.5 rounded bg-[#0C66E4]/25 text-[#93C5FD] font-semibold inline-block mx-0.5"
                    />
                  </p>

                  {/* Quick Requirements Preview */}
                  <div className="pt-3 border-t border-slate-800/80">
                    <div className="text-xs font-bold text-slate-400 mb-2">
                      معايير التحقق التلقائي ({passedCount}/{totalCount} مكتمل):
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {rules.map((r) => (
                        <div
                          key={r.key}
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs border ${
                            r.passed
                              ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-200'
                              : 'bg-slate-900/80 border-slate-800 text-slate-300'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              r.passed ? 'text-emerald-400' : 'text-slate-600'
                            }`}
                          />
                          <span className="truncate">{r.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Buttons Row */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Primary CTA Button: Launch Jira Simulator */}
                    <button
                      type="button"
                      onClick={handleLaunchWithOptionalSeed}
                      className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-bold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-xl transition-all shadow-lg cursor-pointer"
                    >
                      <Rocket className="w-4 h-4 shrink-0" />
                      <span>الانتقال إلى محاكي Jira للتطبيق العملي</span>
                    </button>

                    {/* Optional Prerequisite Data Seed Button */}
                    {canPreparePrerequisites && needsPrerequisiteBanner && (
                      <button
                        type="button"
                        onClick={() => {
                          prepareModulePrerequisites(state.activeModuleId);
                          if (onLaunchSimulator) {
                            onLaunchSimulator();
                          }
                        }}
                        className="inline-flex items-center gap-2 px-4 py-3 text-xs font-bold text-[#93C5FD] bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors cursor-pointer"
                      >
                        <PlayCircle className="w-4 h-4 shrink-0" />
                        <span>تجهيز بيانات الوحدة وفتح المحاكي</span>
                      </button>
                    )}
                  </div>

                  {/* If Completed: Next Unit Button */}
                  {allPassed && nextModuleId && (
                    <button
                      type="button"
                      onClick={() => setActiveModuleId(nextModuleId)}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors shadow-md cursor-pointer"
                    >
                      <span>الانتقال للوحدة التالية</span>
                      <ArrowLeft className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
