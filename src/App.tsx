import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  FolderPlus,
  ListTodo,
  Kanban,
  Calendar,
  BarChart3,
  Search,
  Zap,
  Settings,
  GitBranch,
  Tag,
  Bell,
  Sliders,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  ClipboardCheck,
  CheckCircle2,
  X,
  Sparkles,
  PlayCircle,
  FlaskConical,
  BookMarked,
  HelpCircle,
  RotateCcw,
  Trash2,
  Keyboard,
} from 'lucide-react';
import { JiraStateProvider, useJiraState } from './context/JiraStateContext';
import { ActiveJiraView } from './types/jira';
import { TopHeader } from './components/layout/TopHeader';
import { CurriculumSidebar } from './components/layout/CurriculumSidebar';
import { LessonPanel } from './components/exercises/LessonPanel';
import { ExerciseValidator } from './components/exercises/ExerciseValidator';
import { BilingualText } from './components/common/BilingualText';
import { GlossaryDrawer } from './components/common/GlossaryDrawer';
import { SmartResetModal, ResetActionType } from './components/common/SmartResetModal';
import { BacklogView } from './components/jira/BacklogView';
import { ActiveSprintBoard } from './components/jira/ActiveSprintBoard';
import { JqlSearchView } from './components/jira/JqlSearchView';
import { TimelineReleasesView } from './components/jira/TimelineReleasesView';
import { ReportsDashboardsView } from './components/jira/ReportsDashboardsView';
import { AutomationView } from './components/jira/AutomationView';
import { SettingsGitView } from './components/jira/SettingsGitView';
import { ProjectModal } from './components/jira/ProjectModal';
import { CreateIssueModal } from './components/jira/CreateIssueModal';
import { IssueDetailModal } from './components/jira/IssueDetailModal';

type SidebarItemId =
  | 'timeline'
  | 'backlog'
  | 'board'
  | 'reports'
  | 'jql'
  | 'git'
  | 'releases'
  | 'automation'
  | 'project-settings';

export type AppViewMode = 'lesson' | 'simulator';

const JiraSimulatorWorkspace: React.FC = () => {
  const {
    state,
    curriculum,
    activeProject,
    currentModuleValidation,
    selectProject,
    setActiveModuleId,
    setActiveView,
    setActiveJqlQuery,
    setProjectModalOpen,
    openCreateIssueModal,
    closeCreateIssueModal,
    setSelectedIssueId,
    prepareModulePrerequisites,
    resetCurrentExercise,
    resetAllState,
    isSandboxMode,
    enterSandboxMode,
    exitSandboxMode,
    resetSandboxState,
  } = useJiraState();

  const [viewMode, setViewMode] = useState<AppViewMode>('lesson');
  const [isCourseSidebarOpen, setIsCourseSidebarOpen] = useState(true);
  const [isJiraSidebarOpen, setIsJiraSidebarOpen] = useState(true);
  const [isChecklistDrawerOpen, setIsChecklistDrawerOpen] = useState(false);
  const [selectedSidebarItem, setSelectedSidebarItem] = useState<SidebarItemId | null>(null);
  const [globalSearchText, setGlobalSearchText] = useState('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProjectsMenuOpen, setIsProjectsMenuOpen] = useState(false);

  // UX Enhancement States: Glossary Drawer, Smart Reset Modal, Shortcuts Popover, Simulator Reset Dropdown
  const [isGlossaryOpen, setIsGlossaryOpen] = useState(false);
  const [resetModalMode, setResetModalMode] = useState<ResetActionType>(null);
  const [isShortcutsPopoverOpen, setIsShortcutsPopoverOpen] = useState(false);
  const [isSimResetMenuOpen, setIsSimResetMenuOpen] = useState(false);

  const globalSearchInputRef = useRef<HTMLInputElement>(null);
  const shortcutsPopoverRef = useRef<HTMLDivElement>(null);
  const simResetMenuRef = useRef<HTMLDivElement>(null);

  // Default to 'lesson' mode whenever the guided course active module changes (unless in Sandbox Mode)
  useEffect(() => {
    if (!isSandboxMode) {
      setViewMode('lesson');
    }
  }, [state.activeModuleId, isSandboxMode]);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        shortcutsPopoverRef.current &&
        !shortcutsPopoverRef.current.contains(e.target as Node)
      ) {
        setIsShortcutsPopoverOpen(false);
      }
      if (
        simResetMenuRef.current &&
        !simResetMenuRef.current.contains(e.target as Node)
      ) {
        setIsSimResetMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Authentic Jira Keyboard Shortcuts inside Simulator View ('c', '/', 'Escape')
  useEffect(() => {
    if (viewMode !== 'simulator') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        !!target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        closeCreateIssueModal();
        setProjectModalOpen(false);
        setSelectedIssueId(null);
        setIsChecklistDrawerOpen(false);
        setIsGlossaryOpen(false);
        setIsShortcutsPopoverOpen(false);
        setIsSimResetMenuOpen(false);
        setIsProjectsMenuOpen(false);
        setIsNotificationsOpen(false);
        setResetModalMode(null);
        if (target && typeof target.blur === 'function') {
          target.blur();
        }
        return;
      }

      if (isEditable || e.ctrlKey || e.metaKey || e.altKey) {
        return;
      }

      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        if (!activeProject) {
          setProjectModalOpen(true);
        } else {
          openCreateIssueModal();
        }
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        globalSearchInputRef.current?.focus();
        globalSearchInputRef.current?.select();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    viewMode,
    activeProject,
    openCreateIssueModal,
    closeCreateIssueModal,
    setProjectModalOpen,
    setSelectedIssueId,
  ]);

  const currentModule = curriculum.modules.find(
    (m) => m.id === state.activeModuleId
  );
  const isCapstone = state.activeModuleId === curriculum.capstone_project.id;
  const activeLessonTitle =
    (isCapstone
      ? curriculum.capstone_project.title
      : currentModule?.title) || '';

  const { passedCount, totalCount, allPassed } = currentModuleValidation;

  // Determine next module in curriculum order
  const currentIdx = curriculum.modules.findIndex(
    (m) => m.id === state.activeModuleId
  );
  const nextModuleId =
    currentIdx >= 0 && currentIdx < curriculum.modules.length - 1
      ? curriculum.modules[currentIdx + 1].id
      : currentIdx === curriculum.modules.length - 1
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

  // Determine which sidebar item is highlighted based on state.activeView + last clicked sub-item
  const getActiveSidebarItem = (): SidebarItemId => {
    switch (state.activeView) {
      case 'backlog':
        return 'backlog';
      case 'board':
        return 'board';
      case 'timeline':
        return selectedSidebarItem === 'releases' ? 'releases' : 'timeline';
      case 'dashboards':
        return 'reports';
      case 'jql':
        return 'jql';
      case 'automation':
        return 'automation';
      case 'settings':
        return selectedSidebarItem === 'git' ? 'git' : 'project-settings';
      default:
        return 'backlog';
    }
  };

  const currentSidebarItem = getActiveSidebarItem();

  const handleSelectSidebarNav = (itemId: SidebarItemId, targetView: ActiveJiraView) => {
    setSelectedSidebarItem(itemId);
    setActiveView(targetView);
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearchText.trim();
    if (q) {
      if (q.includes('=') || q.toLowerCase().includes('project')) {
        setActiveJqlQuery(q);
      } else if (activeProject) {
        setActiveJqlQuery(`project = '${activeProject.key}'`);
      }
    }
    setActiveView('jql');
  };

  const handleOpenSandbox = () => {
    enterSandboxMode();
    setViewMode('simulator');
  };

  const handleExitSandbox = () => {
    exitSandboxMode();
    setViewMode('lesson');
  };

  const sidebarSections: {
    groupTitleEn: string;
    items: {
      id: SidebarItemId;
      view: ActiveJiraView;
      labelEn: string;
      icon: React.ReactNode;
    }[];
  }[] = [
    {
      groupTitleEn: 'PLANNING',
      items: [
        {
          id: 'timeline',
          view: 'timeline',
          labelEn: 'Timeline',
          icon: <Calendar className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'backlog',
          view: 'backlog',
          labelEn: 'Backlog',
          icon: <ListTodo className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'board',
          view: 'board',
          labelEn: 'Board',
          icon: <Kanban className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'reports',
          view: 'dashboards',
          labelEn: 'Reports',
          icon: <BarChart3 className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'jql',
          view: 'jql',
          labelEn: 'Issues',
          icon: <Search className="w-4 h-4 shrink-0" />,
        },
      ],
    },
    {
      groupTitleEn: 'DEVELOPMENT',
      items: [
        {
          id: 'git',
          view: 'settings',
          labelEn: 'Code',
          icon: <GitBranch className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'releases',
          view: 'timeline',
          labelEn: 'Releases',
          icon: <Tag className="w-4 h-4 shrink-0" />,
        },
      ],
    },
    {
      groupTitleEn: 'SETTINGS',
      items: [
        {
          id: 'automation',
          view: 'automation',
          labelEn: 'Automation',
          icon: <Zap className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'project-settings',
          view: 'settings',
          labelEn: 'Project settings',
          icon: <Sliders className="w-4 h-4 shrink-0" />,
        },
      ],
    },
  ];

  const renderActiveView = () => {
    switch (state.activeView) {
      case 'board':
        return <ActiveSprintBoard />;
      case 'jql':
        return <JqlSearchView />;
      case 'timeline':
        return <TimelineReleasesView />;
      case 'dashboards':
        return <ReportsDashboardsView />;
      case 'automation':
        return <AutomationView />;
      case 'settings':
        return <SettingsGitView />;
      case 'backlog':
      default:
        return <BacklogView />;
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen h-screen flex flex-col bg-white dark:bg-[#0B0F19] text-[#0F172A] dark:text-[#F8FAFC] overflow-hidden transition-colors duration-150"
    >
      {/* MODE 1: Clean, Distraction-Free Lesson Reading View (viewMode === 'lesson') */}
      {viewMode === 'lesson' ? (
        <>
          {/* Outer EdTech Learning Platform Header */}
          <TopHeader
            isSidebarOpen={isCourseSidebarOpen}
            onToggleSidebar={() => setIsCourseSidebarOpen((prev) => !prev)}
            onOpenSandbox={handleOpenSandbox}
            onOpenGlossary={() => setIsGlossaryOpen(true)}
            onRequestReset={(mode) => setResetModalMode(mode)}
          />

          {/* Main RTL Body: Collapsible Course Sidebar (Right) + Centered Spacious Lesson Reader */}
          <div className="flex-1 flex overflow-hidden min-h-0">
            <CurriculumSidebar
              isOpen={isCourseSidebarOpen}
              onSelectModule={() => {
                exitSandboxMode();
                setViewMode('lesson');
              }}
            />
            <LessonPanel
              onLaunchSimulator={() => {
                exitSandboxMode();
                setViewMode('simulator');
              }}
            />
          </div>
        </>
      ) : (
        /* MODE 2: Full-Screen Isolated Jira Simulator View (viewMode === 'simulator') */
        <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0 relative">
          {/* Slim Sticky Simulator Context Bar (48px height, dark slate #0F172A, crisp white text) */}
          <header
            aria-label="شريط سياق محاكي Jira"
            className="h-12 bg-[#0F172A] text-white border-b border-slate-800 px-4 flex items-center justify-between gap-3 shrink-0 select-none z-30"
          >
            {/* Right side (RTL): Navigation back + either Sandbox Mode Badge or Active Lesson Title */}
            <div className="flex items-center gap-2.5 min-w-0">
              {isSandboxMode ? (
                <>
                  <button
                    type="button"
                    data-testid="exit-sandbox-btn"
                    onClick={handleExitSandbox}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-[#60A5FA]" />
                    <span>العودة إلى المسار التعليمي</span>
                  </button>

                  <div className="h-4 w-[1px] bg-slate-800 hidden sm:block shrink-0" />

                  <div
                    data-testid="sandbox-mode-badge"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-500/20 border border-indigo-400/40 text-indigo-200 text-xs font-bold truncate"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span>وضع التجربة الحرة - استكشف بحرية</span>
                  </div>

                  <button
                    type="button"
                    data-testid="reset-sandbox-btn"
                    onClick={resetSandboxState}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer shrink-0"
                    title="إعادة ضبط بيانات مشروع DEMO التجريبي"
                  >
                    <RotateCcw className="w-3 h-3 text-amber-400" />
                    <span className="hidden md:inline">إعادة ضبط بيانات التجربة</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setViewMode('lesson')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-[#60A5FA]" />
                    <span>العودة إلى الدرس</span>
                  </button>

                  <div className="h-4 w-[1px] bg-slate-800 hidden sm:block shrink-0" />

                  <div className="text-xs font-bold text-slate-200 truncate">
                    <BilingualText
                      text={activeLessonTitle}
                      badgeClassName="font-mono text-[11px] px-1.5 py-0.2 rounded bg-slate-800 text-[#93C5FD] inline-block mx-0.5"
                    />
                  </div>

                  {canPreparePrerequisites && needsPrerequisiteBanner && (
                    <button
                      type="button"
                      onClick={() => prepareModulePrerequisites(state.activeModuleId)}
                      className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-[#0C66E4]/25 hover:bg-[#0C66E4]/40 text-[#93C5FD] border border-[#0C66E4]/40 transition-colors cursor-pointer shrink-0"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>تجهيز بيانات الوحدة</span>
                    </button>
                  )}
                </>
              )}
            </div>

            {/* Center / Subtle Success Toast Banner when all validation rules pass (only in guided course mode) */}
            {!isSandboxMode && allPassed && (
              <div
                data-testid="simulator-success-banner"
                className="hidden xl:flex items-center gap-2.5 px-3 py-1 rounded-lg bg-emerald-950/90 border border-emerald-500/40 text-emerald-200 text-xs font-bold shrink-0"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>أحسنت! اكتملت متطلبات التمرين</span>
                {nextModuleId && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveModuleId(nextModuleId);
                      setViewMode('lesson');
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <span>الانتقال للدرس التالي</span>
                    <ArrowLeft className="w-3 h-3" />
                  </button>
                )}
              </div>
            )}

            {/* Left side (RTL): Glossary Button, Keyboard Shortcuts '?' Popover, Smart Reset Menu, and Exercise Checklist Button */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Glossary & JQL Reference Drawer Trigger */}
              <button
                type="button"
                data-testid="simulator-open-glossary-btn"
                onClick={() => setIsGlossaryOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                title="القاموس ومرجع JQL السريع"
              >
                <BookMarked className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                <span className="hidden md:inline">القاموس ومرجع JQL</span>
              </button>

              {/* Keyboard Shortcuts '?' Tooltip / Popover Button */}
              <div className="relative" ref={shortcutsPopoverRef}>
                <button
                  type="button"
                  data-testid="keyboard-shortcuts-btn"
                  onClick={() => setIsShortcutsPopoverOpen((prev) => !prev)}
                  aria-label="اختصارات لوحة المفاتيح"
                  title="اختصارات لوحة المفاتيح"
                  className={`w-8 h-8 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
                    isShortcutsPopoverOpen
                      ? 'bg-[#0C66E4] border-[#0C66E4] text-white'
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-300'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                </button>

                {isShortcutsPopoverOpen && (
                  <div
                    data-testid="keyboard-shortcuts-popover"
                    className="absolute left-0 mt-2 w-72 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-3.5 z-50 text-right space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                        <Keyboard className="w-3.5 h-3.5 text-[#60A5FA]" />
                        <span>اختصارات لوحة المفاتيح في Jira</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsShortcutsPopoverOpen(false)}
                        className="text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-300">إنشاء مهمة جديدة فورية</span>
                        <kbd
                          dir="ltr"
                          className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#93C5FD] border border-slate-700"
                        >
                          c
                        </kbd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-300">التركيز على شريط البحث</span>
                        <kbd
                          dir="ltr"
                          className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#93C5FD] border border-slate-700"
                        >
                          /
                        </kbd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-300">إغلاق النوافذ والأدراج المفتوحة</span>
                        <kbd
                          dir="ltr"
                          className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#93C5FD] border border-slate-700"
                        >
                          Escape
                        </kbd>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Guided Exercise Mode Controls: Smart Reset Menu + ExerciseValidator Checklist Button */}
              {!isSandboxMode && (
                <>
                  {/* Smart Reset Dropdown Menu inside Simulator Context Bar */}
                  <div className="relative" ref={simResetMenuRef}>
                    <button
                      type="button"
                      data-testid="simulator-reset-menu-btn"
                      onClick={() => setIsSimResetMenuOpen((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer"
                      title="خيارات إعادة التهيئة والتصفير"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                      <span className="hidden lg:inline">إعادة الضبط</span>
                      <ChevronDown className="w-3 h-3 opacity-70" />
                    </button>

                    {isSimResetMenuOpen && (
                      <div className="absolute left-0 mt-1.5 w-64 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl py-1.5 z-50 text-right">
                        <button
                          type="button"
                          data-testid="sim-reset-current-exercise-option"
                          onClick={() => {
                            setIsSimResetMenuOpen(false);
                            setResetModalMode('exercise');
                          }}
                          className="w-full px-3.5 py-2.5 text-right text-xs flex items-start gap-2.5 hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-bold">إعادة تهيئة التمرين الحالي</div>
                            <div className="text-[11px] text-slate-400 mt-0.5">
                              استعادة حالة المحاكي لهذه الوحدة فقط
                            </div>
                          </div>
                        </button>
                        <div className="my-1 border-t border-slate-800" />
                        <button
                          type="button"
                          data-testid="sim-reset-entire-platform-option"
                          onClick={() => {
                            setIsSimResetMenuOpen(false);
                            setResetModalMode('platform');
                          }}
                          className="w-full px-3.5 py-2.5 text-right text-xs flex items-start gap-2.5 hover:bg-rose-950/40 text-rose-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-bold">تصفير المنصة بالكامل</div>
                            <div className="text-[11px] text-rose-400/80 mt-0.5">
                              مسح كل البيانات والتقدم والعودة للبداية
                            </div>
                          </div>
                        </button>
                      </div>
                    )}
                  </div>

                  {allPassed && nextModuleId && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModuleId(nextModuleId);
                        setViewMode('lesson');
                      }}
                      className="xl:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>الانتقال للدرس التالي</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    data-testid="toggle-exercise-checklist-btn"
                    onClick={() => setIsChecklistDrawerOpen((prev) => !prev)}
                    aria-expanded={isChecklistDrawerOpen}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      allPassed
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 hover:bg-emerald-500/30'
                        : isChecklistDrawerOpen
                        ? 'bg-[#0C66E4] border-[#0C66E4] text-white'
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-100'
                    }`}
                  >
                    <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      مهمة التمرين والتحقق ({passedCount}/{totalCount})
                    </span>
                  </button>
                </>
              )}
            </div>
          </header>

          {/* Full-Viewport Official Atlassian Jira Cloud Simulator (100% Authentic English LTR Light Mode #FFFFFF / #F7F8F9) */}
          <div
            dir="ltr"
            data-testid="jira-simulator-viewport"
            className="flex-1 flex flex-col bg-white text-[#172B4D] text-left font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif] overflow-hidden min-w-0"
          >
            {/* 1. Official Jira Global Top Bar (48px height, #FFFFFF, 1px #DFE1E6 bottom border) */}
            <div className="h-12 bg-white border-b border-[#DFE1E6] px-3 flex items-center justify-between gap-3 shrink-0 select-none relative z-20">
              {/* Left side: Sidebar toggle, 9-dot App Switcher, Blue Jira Logo + "Jira", Top Nav Links */}
              <div className="flex items-center gap-1.5 min-w-0">
                {/* Sidebar Collapse Button (matching official Jira top-left icon) */}
                <button
                  type="button"
                  onClick={() => setIsJiraSidebarOpen((prev) => !prev)}
                  aria-label={
                    isJiraSidebarOpen
                      ? 'Collapse sidebar'
                      : 'Expand sidebar'
                  }
                  title="Toggle project sidebar"
                  className="w-8 h-8 rounded-[3px] text-[#44546F] hover:text-[#172B4D] hover:bg-[#F1F2F4] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <line x1="9" y1="4" x2="9" y2="20" />
                  </svg>
                </button>

                {/* 9-dot App Switcher Button */}
                <button
                  type="button"
                  onClick={() => setIsJiraSidebarOpen((prev) => !prev)}
                  aria-label="Switch apps"
                  title="Switch apps"
                  className="w-8 h-8 rounded-[3px] text-[#44546F] hover:text-[#172B4D] hover:bg-[#F1F2F4] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <circle cx="5" cy="5" r="2" />
                    <circle cx="12" cy="5" r="2" />
                    <circle cx="19" cy="5" r="2" />
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="19" cy="12" r="2" />
                    <circle cx="5" cy="19" r="2" />
                    <circle cx="12" cy="19" r="2" />
                    <circle cx="19" cy="19" r="2" />
                  </svg>
                </button>

                {/* Official Blue Jira Software Logo Icon + "Jira" */}
                <button
                  type="button"
                  onClick={() => handleSelectSidebarNav('board', 'board')}
                  className="flex items-center gap-1.5 px-1.5 py-1 rounded-[3px] hover:bg-[#F1F2F4] transition-colors cursor-pointer shrink-0 mr-1"
                >
                  <span className="w-6 h-6 rounded-[4px] bg-[#0C66E4] text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84a.84.84 0 0 0-.84-.84H11.53ZM6.77 6.8a4.36 4.36 0 0 0 4.34 4.34h1.8v1.72a4.36 4.36 0 0 0 4.34 4.34V7.63a.84.84 0 0 0-.83-.83H6.77ZM2 11.6c0 2.4 1.95 4.34 4.35 4.35h1.78v1.72c.01 2.39 1.95 4.34 4.34 4.34v-9.57a.84.84 0 0 0-.84-.84H2Z" />
                    </svg>
                  </span>
                  <span className="text-[15px] font-semibold text-[#172B4D] tracking-tight">
                    Jira
                  </span>
                </button>

                {/* Top Nav Links: Your work, Projects, Filters, Dashboards */}
                <div className="hidden md:flex items-center gap-0.5 text-xs font-medium text-[#44546F]">
                  <button
                    type="button"
                    onClick={() => handleSelectSidebarNav('backlog', 'backlog')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                      state.activeView === 'backlog'
                        ? 'bg-[#E9F2FF] text-[#0C66E4] font-semibold'
                        : 'hover:bg-[#F1F2F4] text-[#44546F]'
                    }`}
                  >
                    <span>Your work</span>
                  </button>

                  {/* Projects Dropdown Link */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsProjectsMenuOpen((prev) => !prev)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                        isProjectsMenuOpen
                          ? 'bg-[#E9F2FF] text-[#0C66E4] font-semibold'
                          : 'hover:bg-[#F1F2F4] text-[#44546F]'
                      }`}
                    >
                      <span>Projects</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>

                    {isProjectsMenuOpen && (
                      <div className="absolute left-0 mt-1 w-64 bg-white border border-[#DFE1E6] rounded-[3px] shadow-lg py-1.5 z-40">
                        <div className="px-3 py-1 text-[10px] font-bold text-[#626F86] uppercase tracking-wider">
                          RECENT PROJECTS
                        </div>
                        {state.projects.length === 0 ? (
                          <div className="px-3 py-2 text-xs text-[#626F86]">
                            No projects yet
                          </div>
                        ) : (
                          state.projects.map((proj) => (
                            <button
                              key={proj.id}
                              type="button"
                              onClick={() => {
                                selectProject(proj.id);
                                setIsProjectsMenuOpen(false);
                              }}
                              className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-[#F1F2F4] cursor-pointer ${
                                activeProject?.id === proj.id
                                  ? 'bg-[#E9F2FF] text-[#0C66E4] font-semibold'
                                  : 'text-[#172B4D]'
                              }`}
                            >
                              <span className="truncate">{proj.name}</span>
                              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded-[3px] bg-[#F1F2F4] text-[#44546F]">
                                {proj.key}
                              </span>
                            </button>
                          ))
                        )}
                        <div className="border-t border-[#DFE1E6] mt-1 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setIsProjectsMenuOpen(false);
                              setProjectModalOpen(true);
                            }}
                            className="w-full px-3 py-2 text-left text-xs font-semibold text-[#0C66E4] hover:bg-[#F1F2F4] flex items-center gap-1.5 cursor-pointer"
                          >
                            <FolderPlus className="w-3.5 h-3.5" />
                            <span>Create project</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectSidebarNav('jql', 'jql')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                      state.activeView === 'jql'
                        ? 'bg-[#E9F2FF] text-[#0C66E4] font-semibold'
                        : 'hover:bg-[#F1F2F4] text-[#44546F]'
                    }`}
                  >
                    <span>Filters</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectSidebarNav('reports', 'dashboards')}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[3px] transition-colors cursor-pointer whitespace-nowrap ${
                      state.activeView === 'dashboards'
                        ? 'bg-[#E9F2FF] text-[#0C66E4] font-semibold'
                        : 'hover:bg-[#F1F2F4] text-[#44546F]'
                    }`}
                  >
                    <span>Dashboards</span>
                  </button>
                </div>
              </div>

              {/* Center: Wide Global Search Input + Solid Blue "+ Create" Button (matching official Jira Cloud header) */}
              <div className="flex items-center gap-2 flex-1 max-w-xl justify-center">
                <form
                  onSubmit={handleGlobalSearchSubmit}
                  className="flex-1 flex items-center relative max-w-md"
                >
                  <Search className="w-3.5 h-3.5 text-[#626F86] absolute left-2.5 pointer-events-none" />
                  <input
                    ref={globalSearchInputRef}
                    data-testid="jira-global-search-input"
                    type="text"
                    value={globalSearchText}
                    onChange={(e) => setGlobalSearchText(e.target.value)}
                    placeholder="Search (press /)"
                    aria-label="Search Jira"
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-[#8590A2]/60 hover:bg-[#F7F8F9] focus:bg-white focus:border-[#0C66E4] rounded-[4px] focus:outline-none text-[#172B4D] placeholder:text-[#626F86]"
                  />
                </form>

                {/* Signature Solid Blue "+ Create" Button (#0C66E4, hover #0055CC) */}
                <button
                  type="button"
                  data-testid="jira-top-create-issue-btn"
                  onClick={() => {
                    if (!activeProject) {
                      setProjectModalOpen(true);
                    } else {
                      openCreateIssueModal();
                    }
                  }}
                  title="Create issue (shortcut: c)"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Create</span>
                </button>
              </div>

              {/* Right side: New Project Quick Action, Notifications Bell, Help, Settings Gear, Circular User Avatar */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(true)}
                  title="Create new project"
                  className="hidden lg:inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-[3px] border border-[#DFE1E6] hover:bg-[#F1F2F4] text-[#44546F] hover:text-[#0C66E4] transition-colors cursor-pointer whitespace-nowrap mr-1"
                >
                  <FolderPlus className="w-3.5 h-3.5" />
                  <span>New project</span>
                </button>

                {/* Notifications Bell */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsNotificationsOpen((prev) => !prev)}
                    aria-label="Notifications"
                    title="Notifications"
                    className="w-7 h-7 rounded-full text-[#44546F] hover:text-[#172B4D] hover:bg-[#F1F2F4] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Bell className="w-4 h-4" />
                  </button>
                  {isNotificationsOpen && (
                    <div className="absolute right-0 mt-1.5 w-64 bg-white border border-[#DFE1E6] rounded-[4px] shadow-lg p-3 z-40 text-xs space-y-1.5">
                      <div className="font-bold text-[#172B4D] border-b border-[#DFE1E6] pb-1.5 flex items-center justify-between">
                        <span>Notifications</span>
                        <span className="font-mono text-[10px] text-[#0C66E4]">
                          {state.issues.length} issues
                        </span>
                      </div>
                      <p className="text-[11px] text-[#44546F] leading-relaxed">
                        {state.automationRules.length > 0
                          ? `Active automation rules: ${state.automationRules.length} rule(s) ready.`
                          : 'You have no unread notifications. Use the toolbar to create issues or manage sprints.'}
                      </p>
                    </div>
                  )}
                </div>

                {/* Help / Shortcuts Icon */}
                <button
                  type="button"
                  onClick={() => setIsShortcutsPopoverOpen((prev) => !prev)}
                  aria-label="Help and keyboard shortcuts"
                  title="Keyboard shortcuts (?)"
                  className="w-7 h-7 rounded-full text-[#44546F] hover:text-[#172B4D] hover:bg-[#F1F2F4] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>

                {/* Settings Gear Icon */}
                <button
                  type="button"
                  onClick={() =>
                    handleSelectSidebarNav('project-settings', 'settings')
                  }
                  aria-label="Settings"
                  title="Project settings"
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                    state.activeView === 'settings'
                      ? 'bg-[#E9F2FF] text-[#0C66E4]'
                      : 'text-[#44546F] hover:text-[#172B4D] hover:bg-[#F1F2F4]'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                </button>

                {/* Circular User Avatar */}
                <div
                  className="w-7 h-7 rounded-full bg-[#0C66E4] text-white text-[11px] font-bold flex items-center justify-center shrink-0 select-none ml-0.5"
                  title={`Current user: ${state.currentUser.name}`}
                >
                  {state.currentUser.avatarInitials}
                </div>
              </div>
            </div>

            {/* 2. Official Jira Workspace Body: 240px Left Project Sidebar + Main Content Stage */}
            <div className="flex-1 flex overflow-hidden min-w-0">
              {/* Official Jira Project Sidebar (Width: 240px, #F7F8F9, 1px #DFE1E6 right border) */}
              {isJiraSidebarOpen && (
                <nav
                  aria-label="Jira project navigation"
                  className="w-[240px] bg-[#F7F8F9] border-r border-[#DFE1E6] flex flex-col justify-between shrink-0 select-none"
                >
                  <div className="p-3 space-y-4 overflow-y-auto flex-1">
                    {/* Project Header: Square Colored Project Avatar + Project Name + Template Subtitle */}
                    <div className="px-2 py-2 flex items-center gap-2.5 border-b border-[#DFE1E6]/80 pb-3">
                      <span className="w-7 h-7 rounded-[4px] bg-[#0C66E4] text-white flex items-center justify-center shrink-0 font-mono font-bold text-xs shadow-2xs">
                        {activeProject ? activeProject.key.slice(0, 2) : 'JR'}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold text-[#172B4D] truncate">
                          {activeProject ? activeProject.name : 'No active project'}
                        </div>
                        <div className="text-[11px] text-[#626F86] truncate">
                          {activeProject
                            ? `${activeProject.template} software project`
                            : 'Software project'}
                        </div>
                      </div>
                    </div>

                    {/* Grouped Navigation Sections: PLANNING, DEVELOPMENT, SETTINGS */}
                    <div className="space-y-4">
                      {sidebarSections.map((section) => (
                        <div key={section.groupTitleEn} className="space-y-0.5">
                          {/* Section Header (#44546F, 11px bold uppercase) */}
                          <div className="px-2.5 py-1 text-[11px] font-bold text-[#626F86] tracking-wider uppercase">
                            {section.groupTitleEn}
                          </div>

                          {/* Section Nav Items */}
                          <div className="space-y-0.5">
                            {section.items.map((item) => {
                              const isActive = currentSidebarItem === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() =>
                                    handleSelectSidebarNav(item.id, item.view)
                                  }
                                  className={`relative w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[4px] text-xs transition-colors cursor-pointer text-left ${
                                    isActive
                                      ? 'bg-[#E9F2FF] text-[#0C66E4] font-semibold before:content-[""] before:absolute before:left-0 before:top-1 before:bottom-1 before:w-[3px] before:bg-[#0C66E4] before:rounded-r'
                                      : 'text-[#44546F] hover:bg-[#EBECF0]/70 hover:text-[#172B4D] font-medium'
                                  }`}
                                >
                                  <span
                                    className={
                                      isActive
                                        ? 'text-[#0C66E4]'
                                        : 'text-[#44546F]'
                                    }
                                  >
                                    {item.icon}
                                  </span>
                                  <span className="truncate">{item.labelEn}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer of Official Jira Project Sidebar */}
                  <div className="px-3.5 py-2.5 border-t border-[#DFE1E6] bg-[#F1F2F4]/60 text-[11px] text-[#626F86] space-y-0.5">
                    <div className="font-medium text-[#44546F]">
                      You&apos;re in a team-managed project
                    </div>
                    <div className="text-[10px] text-[#626F86]">
                      Software project • {activeProject?.key || 'JIRA'}
                    </div>
                  </div>
                </nav>
              )}

              {/* Main Interactive Jira Content Stage */}
              <main
                id="workspace"
                aria-label="Jira Interactive Workspace"
                className="flex-1 overflow-y-auto px-6 py-5 space-y-4 bg-white min-w-0"
              >
                {renderActiveView()}
              </main>
            </div>
          </div>

          {/* Floating / Collapsible Exercise Checklist Drawer (Only in Guided Course Mode, Hidden in Sandbox Mode) */}
          {!isSandboxMode && isChecklistDrawerOpen && (
            <aside
              data-testid="exercise-checklist-drawer"
              aria-label="درج مهمة التمرين والتحقق التلقائي"
              className="fixed bottom-4 left-4 z-40 w-[92vw] max-w-md bg-[#0F172A] text-slate-100 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="px-4 py-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#60A5FA]" />
                  <h2 className="text-xs font-bold text-white">
                    {isCapstone
                      ? curriculum.capstone_project.title
                      : `المطلوب: ${currentModule?.exercise.title}`}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIsChecklistDrawerOpen(false)}
                  aria-label="إغلاق درج التمرين"
                  className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Drawer Body: Instructions + Prerequisite Seed + Live ExerciseValidator */}
              <div className="p-4 space-y-3.5 max-h-[75vh] overflow-y-auto">
                <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-2">
                  <p className="text-xs text-slate-200 leading-relaxed">
                    <BilingualText
                      text={
                        isCapstone
                          ? curriculum.capstone_project.scenario
                          : currentModule?.exercise.instructions || ''
                      }
                      badgeClassName="font-mono text-[11px] px-1.5 py-0.2 rounded bg-[#0C66E4]/25 text-[#93C5FD] font-semibold inline-block mx-0.5"
                    />
                  </p>

                  {canPreparePrerequisites && needsPrerequisiteBanner && (
                    <button
                      type="button"
                      onClick={() => prepareModulePrerequisites(state.activeModuleId)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-lg transition-colors cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>تجهيز البيانات الأساسية لهذه الوحدة</span>
                    </button>
                  )}
                </div>

                {/* Live ExerciseValidator Checklist (Pass/Fail per requirement, zero hints) */}
                <ExerciseValidator />
              </div>
            </aside>
          )}
        </div>
      )}

      {/* Searchable Glossary & JQL Cheat Sheet Drawer */}
      <GlossaryDrawer
        isOpen={isGlossaryOpen}
        onClose={() => setIsGlossaryOpen(false)}
      />

      {/* Smart Reset Confirmation Modal (Reset Current Exercise OR Reset Entire Platform) */}
      <SmartResetModal
        mode={resetModalMode}
        activeUnitTitle={activeLessonTitle}
        onCancel={() => setResetModalMode(null)}
        onConfirm={() => {
          if (resetModalMode === 'exercise') {
            resetCurrentExercise();
          } else if (resetModalMode === 'platform') {
            exitSandboxMode();
            resetAllState();
            setViewMode('lesson');
          }
          setResetModalMode(null);
        }}
      />

      {/* Jira Simulator Modals */}
      <ProjectModal />
      <CreateIssueModal />
      <IssueDetailModal />
    </div>
  );
};

export default function App() {
  return (
    <JiraStateProvider>
      <JiraSimulatorWorkspace />
    </JiraStateProvider>
  );
}
