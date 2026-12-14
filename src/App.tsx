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
  Sun,
  Moon,
  ChevronRight,
  MoreHorizontal,
  Star,
} from 'lucide-react';
import { JiraStateProvider, useJiraState } from './context/JiraStateContext';
import { ActiveJiraView } from './types/jira';
import { resolveOrderedProjects } from './utils/globalNavHelpers';
import { TopHeader } from './components/layout/TopHeader';
import { CurriculumSidebar } from './components/layout/CurriculumSidebar';
import { LessonPanel } from './components/exercises/LessonPanel';
import { ExerciseValidator } from './components/exercises/ExerciseValidator';
import { ExerciseCelebrationOverlay } from './components/exercises/ExerciseCelebrationOverlay';
import { BilingualText } from './components/common/BilingualText';
import { GlossaryPage } from './components/glossary/GlossaryPage';
import { SmartResetModal, ResetActionType } from './components/common/SmartResetModal';
import {
  isEditableShortcutTarget,
  resolveSimulatorShortcutAction,
} from './utils/polishHelpers';
import { BacklogView } from './components/jira/BacklogView';
import { ActiveSprintBoard } from './components/jira/ActiveSprintBoard';
import { ProjectSummaryView } from './components/jira/ProjectSummaryView';
import { JqlSearchView } from './components/jira/JqlSearchView';
import { TimelineReleasesView } from './components/jira/TimelineReleasesView';
import { ReportsDashboardsView } from './components/jira/ReportsDashboardsView';
import { AutomationView } from './components/jira/AutomationView';
import { SettingsGitView } from './components/jira/SettingsGitView';
import { ProjectModal } from './components/jira/ProjectModal';
import { AllSpacesModal } from './components/jira/AllSpacesModal';
import {
  ActiveSpaceModalState,
  SpaceActionModals,
  SpaceContextMenuButton,
  SpaceContextModalKind,
} from './components/jira/SpaceContextMenu';
import { getSpaceWorkspaceCanvasClasses } from './utils/spaceContextMenuHelpers';
import {
  SimulatorSettingsModal,
  TopBarSettingsDropdown,
} from './components/jira/SimulatorSettingsModal';
import { SimulatorSettingsSectionId } from './utils/simulatorSettingsHelpers';
import { CreateIssueModal } from './components/jira/CreateIssueModal';
import { IssueDetailModal } from './components/jira/IssueDetailModal';
import { JiraToast } from './components/jira/JiraToast';
import { GlobalSearchDropdown } from './components/jira/GlobalSearchDropdown';
import {
  RecentHistoryPopover,
  StarredProjectsPopover,
  TopBarProjectsDropdown,
} from './components/jira/GlobalNavPopovers';
import {
  NotificationsBellPopover,
  TopBarHelpPopover,
  TopBarProfilePopover,
} from './components/jira/TopBarUtilityPopovers';
import {
  JiraCloudProjectIcon,
  JiraShellNavContext,
  HorizontalProjectTabId,
} from './components/jira/JiraProjectHeader';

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

export type AppViewMode = 'lesson' | 'simulator' | 'glossary';

const JiraSimulatorWorkspace: React.FC = () => {
  const {
    state,
    recentProjectIds,
    starredProjectIds,
    curriculum,
    activeProject,
    currentModuleValidation,
    selectProject,
    toggleStarProject,
    setActiveModuleId,
    setActiveView,
    setActiveJqlQuery,
    isProjectModalOpen,
    setProjectModalOpen,
    isCreateIssueModalOpen,
    openCreateIssueModal,
    closeCreateIssueModal,
    selectedIssueId,
    setSelectedIssueId,
    prepareModulePrerequisites,
    resetCurrentExercise,
    resetAllState,
    isSandboxMode,
    enterSandboxMode,
    exitSandboxMode,
    resetSandboxState,
    lessonTheme,
    toggleLessonTheme,
  } = useJiraState();

  const [viewMode, setViewMode] = useState<AppViewMode>('lesson');
  const [isCourseSidebarOpen, setIsCourseSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [isJiraSidebarOpen, setIsJiraSidebarOpen] = useState(true);
  const [isChecklistDrawerOpen, setIsChecklistDrawerOpen] = useState(false);
  const [selectedSidebarItem, setSelectedSidebarItem] = useState<SidebarItemId | null>(null);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isTopHelpOpen, setIsTopHelpOpen] = useState(false);
  const [isProfilePopoverOpen, setIsProfilePopoverOpen] = useState(false);
  const [isSettingsDropdownOpen, setIsSettingsDropdownOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [settingsModalSection, setSettingsModalSection] =
    useState<SimulatorSettingsSectionId>('general');
  const [isSpacesExpanded, setIsSpacesExpanded] = useState(true);
  const [isAllSpacesModalOpen, setIsAllSpacesModalOpen] = useState(false);
  const [activeSpaceModal, setActiveSpaceModal] =
    useState<ActiveSpaceModalState | null>(null);
  const [isTopProjectsMenuOpen, setIsTopProjectsMenuOpen] = useState(false);
  const [isRecentPopoverOpen, setIsRecentPopoverOpen] = useState(false);
  const [isStarredPopoverOpen, setIsStarredPopoverOpen] = useState(false);
  const [isSummaryTabActive, setIsSummaryTabActive] = useState(false);

  // UX Enhancement States: Standalone Glossary Query, Smart Reset Modal, Shortcuts Popover, Simulator Reset Dropdown
  const [glossaryInitialQuery, setGlossaryInitialQuery] = useState('');
  const [resetModalMode, setResetModalMode] = useState<ResetActionType>(null);
  const [isShortcutsPopoverOpen, setIsShortcutsPopoverOpen] = useState(false);
  const [isSimResetMenuOpen, setIsSimResetMenuOpen] = useState(false);

  const handleOpenGlossary = (initialTerm = '') => {
    setGlossaryInitialQuery(initialTerm);
    setViewMode('glossary');
  };

  const handleOpenLessons = () => {
    exitSandboxMode();
    setViewMode('lesson');
  };

  const handleSelectGlossaryLesson = (moduleId: string, lessonId: string) => {
    exitSandboxMode();
    setActiveModuleId(moduleId, lessonId);
    setViewMode('lesson');
  };

  const globalSearchInputRef = useRef<HTMLInputElement>(null);
  const shortcutsPopoverRef = useRef<HTMLDivElement>(null);
  const simResetMenuRef = useRef<HTMLDivElement>(null);
  const recentPopoverRef = useRef<HTMLDivElement>(null);
  const recentTriggerBtnRef = useRef<HTMLButtonElement>(null);
  const starredPopoverRef = useRef<HTMLDivElement>(null);
  const starredTriggerBtnRef = useRef<HTMLButtonElement>(null);

  // Default to 'lesson' mode whenever the guided course active module changes (unless in Sandbox Mode)
  useEffect(() => {
    if (!isSandboxMode) {
      setViewMode('lesson');
    }
  }, [state.activeModuleId, isSandboxMode]);

  // Reset Summary placeholder tab if activeView changes externally
  useEffect(() => {
    setIsSummaryTabActive(false);
  }, [state.activeView]);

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
      if (
        recentPopoverRef.current &&
        !recentPopoverRef.current.contains(e.target as Node) &&
        recentTriggerBtnRef.current &&
        !recentTriggerBtnRef.current.contains(e.target as Node)
      ) {
        setIsRecentPopoverOpen(false);
      }
      if (
        starredPopoverRef.current &&
        !starredPopoverRef.current.contains(e.target as Node) &&
        starredTriggerBtnRef.current &&
        !starredTriggerBtnRef.current.contains(e.target as Node)
      ) {
        setIsStarredPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Authentic Jira Keyboard Shortcuts inside Simulator View ('c'/'C', '/', 'Escape')
  useEffect(() => {
    if (viewMode !== 'simulator') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable = isEditableShortcutTarget(target);
      const hasBlockingModalOpen =
        isCreateIssueModalOpen ||
        isProjectModalOpen ||
        Boolean(selectedIssueId) ||
        isSettingsModalOpen ||
        isAllSpacesModalOpen ||
        Boolean(activeSpaceModal) ||
        Boolean(resetModalMode) ||
        Boolean(document.querySelector('[aria-modal="true"]'));

      const action = resolveSimulatorShortcutAction({
        key: e.key,
        ctrlKey: e.ctrlKey,
        metaKey: e.metaKey,
        altKey: e.altKey,
        repeat: e.repeat,
        isSimulatorView: viewMode === 'simulator',
        hasBlockingModalOpen,
        isEditableTarget: isEditable,
      });

      if (action === 'escape') {
        if (isEditable && target?.closest('[data-jira-modal="true"]')) {
          return;
        }
        closeCreateIssueModal();
        setProjectModalOpen(false);
        setSelectedIssueId(null);
        setIsChecklistDrawerOpen(false);
        setIsShortcutsPopoverOpen(false);
        setIsSimResetMenuOpen(false);
        setIsAllSpacesModalOpen(false);
        setActiveSpaceModal(null);
        setIsTopProjectsMenuOpen(false);
        setIsNotificationsOpen(false);
        setIsTopHelpOpen(false);
        setIsProfilePopoverOpen(false);
        setIsSettingsDropdownOpen(false);
        setIsSettingsModalOpen(false);
        setIsRecentPopoverOpen(false);
        setIsStarredPopoverOpen(false);
        setResetModalMode(null);
        if (target && typeof target.blur === 'function') {
          target.blur();
        }
        return;
      }

      if (action === 'create') {
        e.preventDefault();
        if (!activeProject) {
          setProjectModalOpen(true);
        } else {
          openCreateIssueModal();
        }
        return;
      }

      if (action === 'search') {
        e.preventDefault();
        globalSearchInputRef.current?.focus();
        globalSearchInputRef.current?.select();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    viewMode,
    activeProject,
    isCreateIssueModalOpen,
    isProjectModalOpen,
    selectedIssueId,
    isSettingsModalOpen,
    isAllSpacesModalOpen,
    activeSpaceModal,
    resetModalMode,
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

  const hasShopProject = state.projects.some(
    (p) => p.key.toUpperCase() === 'SHOP' || p.name.trim() === 'تطبيق المتجر'
  );

  const needsPrerequisiteBanner =
    (state.activeModuleId === 'module-2' && !hasShopProject) ||
    (state.activeModuleId === 'module-3' &&
      (!hasShopProject || state.issues.filter((i) => i.projectId !== 'proj-kan-starter').length < 3)) ||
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
      (!hasShopProject || !state.issues.some((i) => i.type === 'Bug' && i.status === 'Done'))) ||
    (state.activeModuleId === 'module-8' &&
      (!hasShopProject || !state.filters.some((f) => f.name.trim() === 'الأخطاء المحلولة')));

  // Determine which sidebar item is highlighted based on state.activeView + last clicked sub-item
  const getActiveSidebarItem = (): SidebarItemId | null => {
    if (isSummaryTabActive) return null;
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
        return 'board';
    }
  };

  const currentSidebarItem = getActiveSidebarItem();

  // Determine which horizontal project tab is active
  const getActiveHorizontalTab = (): HorizontalProjectTabId | null => {
    if (isSummaryTabActive) return 'summary';
    switch (state.activeView) {
      case 'board':
        return 'board';
      case 'backlog':
        return 'backlog';
      case 'timeline':
        return selectedSidebarItem === 'releases' ? 'releases' : 'timeline';
      case 'jql':
        return 'issues';
      case 'dashboards':
        return 'reports';
      case 'settings':
        return selectedSidebarItem === 'git' ? 'development' : null;
      default:
        return null;
    }
  };

  const activeHorizontalTab = getActiveHorizontalTab();

  const handleSelectSidebarNav = (itemId: SidebarItemId, targetView: ActiveJiraView) => {
    setIsSummaryTabActive(false);
    setSelectedSidebarItem(itemId);
    setActiveView(targetView);
  };

  const handleSelectHorizontalTab = (tabId: HorizontalProjectTabId) => {
    if (tabId === 'summary') {
      setSelectedSidebarItem(null);
      setIsSummaryTabActive(true);
      return;
    }
    setIsSummaryTabActive(false);
    switch (tabId) {
      case 'board':
        setSelectedSidebarItem(null);
        setActiveView('board');
        break;
      case 'backlog':
        setSelectedSidebarItem(null);
        setActiveView('backlog');
        break;
      case 'timeline':
        setSelectedSidebarItem(null);
        setActiveView('timeline');
        break;
      case 'issues':
        setSelectedSidebarItem(null);
        setActiveView('jql');
        break;
      case 'reports':
        setSelectedSidebarItem(null);
        setActiveView('dashboards');
        break;
      case 'development':
        setSelectedSidebarItem('git');
        setActiveView('settings');
        break;
      case 'releases':
        setSelectedSidebarItem('releases');
        setActiveView('timeline');
        break;
    }
  };

  const handleOpenSettingsSection = (section: SimulatorSettingsSectionId) => {
    setSettingsModalSection(section);
    setIsSettingsModalOpen(true);
  };

  const handleNavigateToIssuesFromSearch = (query: string) => {
    const q = query.trim();
    if (q) {
      if (q.includes('=') || q.toLowerCase().includes('project')) {
        setActiveJqlQuery(q);
      } else if (activeProject) {
        setActiveJqlQuery(`project = '${activeProject.key}'`);
      }
    }
    setIsSummaryTabActive(false);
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

  // Ordered projects for Left Sidebar Spaces switcher (active/recent first)
  const orderedSidebarProjects = resolveOrderedProjects(
    state.projects,
    recentProjectIds,
    activeProject?.id || null
  );

  const renderActiveView = () => {
    if (isSummaryTabActive) {
      return (
        <ProjectSummaryView
          onViewAllWorkItems={() => handleSelectSidebarNav('jql', 'jql')}
        />
      );
    }

    switch (state.activeView) {
      case 'board':
        return <ActiveSprintBoard />;
      case 'jql':
        return <JqlSearchView />;
      case 'timeline':
        return (
          <TimelineReleasesView
            activeSubView={
              currentSidebarItem === 'releases' ? 'releases' : 'timeline'
            }
          />
        );
      case 'dashboards':
        return <ReportsDashboardsView />;
      case 'automation':
        return <AutomationView />;
      case 'settings':
        return (
          <SettingsGitView
            activeSubView={
              currentSidebarItem === 'git' ? 'git' : 'project-settings'
            }
          />
        );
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
      {/* MODE 1 & MODE 3: Learning Platform Header + Lesson Reading View OR Standalone Glossary Page */}
      {viewMode === 'lesson' || viewMode === 'glossary' ? (
        <>
          {/* Outer Learning Platform Header (stays visible for seamless switching) */}
          <TopHeader
            activeMode={viewMode}
            isSidebarOpen={isCourseSidebarOpen}
            onToggleSidebar={() => setIsCourseSidebarOpen((prev) => !prev)}
            onOpenLessons={handleOpenLessons}
            onOpenSandbox={handleOpenSandbox}
            onOpenGlossary={() => handleOpenGlossary('')}
            onRequestReset={(mode) => setResetModalMode(mode)}
          />

          {viewMode === 'glossary' ? (
            <GlossaryPage
              initialSearchTerm={glossaryInitialQuery}
              onBackToLessons={handleOpenLessons}
              onSelectLesson={handleSelectGlossaryLesson}
            />
          ) : (
            /* Main RTL Body: Collapsible Course Sidebar (Right) + Centered Spacious Lesson Reader */
            <div className="flex-1 flex overflow-hidden min-h-0">
              <CurriculumSidebar
                isOpen={isCourseSidebarOpen}
                onClose={() => setIsCourseSidebarOpen(false)}
                onSelectModule={() => {
                  exitSandboxMode();
                  setViewMode('lesson');
                }}
              />
              <LessonPanel
                onOpenGlossaryTerm={(term) => handleOpenGlossary(term)}
                onLaunchSimulator={() => {
                  exitSandboxMode();
                  setViewMode('simulator');
                }}
              />
            </div>
          )}
        </>
      ) : (
        /* MODE 2: Full-Screen Isolated Jira Simulator View (viewMode === 'simulator') */
        <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0 relative">
          {/* Slim Sticky Simulator Context Bar (48px height, dark slate #0F172A, crisp white text) */}
          <header
            aria-label="شريط سياق محاكي Jira"
            className="h-12 bg-[#0F172A] text-white border-b border-slate-700 px-4 flex items-center justify-between gap-3 shrink-0 select-none z-30"
          >
            {/* Right side (RTL): Navigation back + either Sandbox Mode Badge or Active Lesson Title */}
            <div className="flex items-center gap-2.5 min-w-0">
              {isSandboxMode ? (
                <>
                  <button
                    type="button"
                    data-testid="exit-sandbox-btn"
                    onClick={handleExitSandbox}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 hover:border-slate-500 transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-[#60A5FA]" />
                    <span>العودة إلى المسار التعليمي</span>
                  </button>

                  <div className="h-4 w-[1px] bg-slate-700 hidden sm:block shrink-0" />

                  <div
                    data-testid="sandbox-mode-badge"
                    title="محاكي Jira التفاعلي — طبّق ما تعلمته مباشرةً"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-indigo-500/20 border border-indigo-400/50 text-indigo-200 text-xs font-bold truncate"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    <span className="truncate">
                      محاكي <span dir="ltr" className="inline-block">Jira</span> التفاعلي — طبّق ما تعلمته مباشرةً
                    </span>
                  </div>

                  <button
                    type="button"
                    data-testid="reset-sandbox-btn"
                    onClick={resetSandboxState}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 hover:border-slate-500 transition-colors cursor-pointer shrink-0"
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-600 hover:border-slate-500 transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowRight className="w-3.5 h-3.5 text-[#60A5FA]" />
                    <span>العودة إلى الدرس</span>
                  </button>

                  <div className="h-4 w-[1px] bg-slate-700 hidden sm:block shrink-0" />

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

            {/* Left side (RTL): Glossary Button, Theme Toggle (Sun/Moon), Keyboard Shortcuts '?' Popover, Smart Reset Menu, and Exercise Checklist Button */}
            <div className="flex items-center gap-2 shrink-0">
              {/* Navigate to Standalone Glossary Page */}
              <button
                type="button"
                data-testid="simulator-open-glossary-btn"
                onClick={() => handleOpenGlossary('')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 hover:border-slate-500 transition-colors cursor-pointer"
                title="قاموس مصطلحات Jira"
              >
                <BookMarked className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                <span className="hidden md:inline">القاموس</span>
              </button>

              {/* Sun / Moon Theme Toggle inside Simulator Context Bar (syncs Platform & Jira Simulator theme) */}
              <button
                type="button"
                data-testid="simulator-theme-toggle-btn"
                onClick={toggleLessonTheme}
                aria-label={
                  lessonTheme === 'dark'
                    ? 'التبديل إلى الوضع النهاري لمحاكي Jira'
                    : 'التبديل إلى الوضع الليلي لمحاكي Jira'
                }
                title={
                  lessonTheme === 'dark'
                    ? 'الوضع النهاري (Jira Light Mode)'
                    : 'الوضع الليلي (Jira Dark Mode)'
                }
                className="w-8 h-8 rounded-lg flex items-center justify-center border bg-slate-800 hover:bg-slate-700 border-slate-600 hover:border-slate-500 text-slate-200 transition-colors cursor-pointer"
              >
                {lessonTheme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-[#93C5FD]" />
                )}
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
                      : 'bg-slate-800 hover:bg-slate-700 border-slate-600 hover:border-slate-500 text-slate-300'
                  }`}
                >
                  <HelpCircle className="w-4 h-4" />
                </button>

                {isShortcutsPopoverOpen && (
                  <div
                    data-testid="keyboard-shortcuts-popover"
                    className="absolute left-0 mt-2 w-72 rounded-xl bg-slate-900 border border-slate-600 shadow-2xl p-3.5 z-50 text-right space-y-2.5"
                  >
                    <div className="flex items-center justify-between border-b border-slate-700 pb-2">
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
                          className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#93C5FD] border border-slate-600"
                        >
                          c
                        </kbd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-300">التركيز على شريط البحث</span>
                        <kbd
                          dir="ltr"
                          className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#93C5FD] border border-slate-600"
                        >
                          /
                        </kbd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-300">إغلاق النوافذ والأدراج المفتوحة</span>
                        <kbd
                          dir="ltr"
                          className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-800 text-[#93C5FD] border border-slate-600"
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
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 hover:border-slate-500 transition-colors cursor-pointer"
                      title="خيارات إعادة التهيئة والتصفير"
                    >
                      <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                      <span className="hidden lg:inline">إعادة الضبط</span>
                      <ChevronDown className="w-3 h-3 opacity-70" />
                    </button>

                    {isSimResetMenuOpen && (
                      <div className="absolute left-0 mt-1.5 w-64 rounded-xl bg-slate-900 border border-slate-600 shadow-2xl py-1.5 z-50 text-right">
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
                        <div className="my-1 border-t border-slate-700" />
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
                        : 'bg-slate-800 hover:bg-slate-700 border-slate-600 hover:border-slate-500 text-slate-100'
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

          {/* Full-Viewport Official Atlassian Jira Cloud Simulator (100% Authentic English LTR with Official ADS Light & Dark Mode) */}
          <div
            dir="ltr"
            data-testid="jira-simulator-viewport"
            className="flex-1 flex flex-col bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] text-left font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif] overflow-hidden min-w-0 relative transition-colors duration-150"
          >
            {/* 1. Official Jira Global Top Bar (48px height, Light #FFFFFF / Dark #1D2125, 1px #DFE1E6 / #2C333A bottom border) */}
            <div className="h-12 bg-white dark:bg-[#1D2125] border-b border-[#DFE1E6] dark:border-slate-700 px-3 flex items-center justify-between gap-3 shrink-0 select-none relative z-20 transition-colors duration-150">
              {/* Left side: Sidebar toggle [|<] + Blue Jira Logo + "Jira" (Switch apps removed per spec) */}
              <div className="flex items-center gap-1.5 min-w-0 shrink-0">
                {/* Sidebar Collapse Button [|<] */}
                <button
                  type="button"
                  onClick={() => setIsJiraSidebarOpen((prev) => !prev)}
                  aria-label={
                    isJiraSidebarOpen
                      ? 'Collapse sidebar'
                      : 'Expand sidebar'
                  }
                  title="Toggle sidebar"
                  className="w-8 h-8 rounded-[4px] text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <line x1="9" y1="4" x2="9" y2="20" />
                    <polyline points="15 9 12 12 15 15" />
                  </svg>
                </button>

                {/* Official Blue Jira Software Logo Icon + "Jira" */}
                <button
                  type="button"
                  onClick={() => handleSelectSidebarNav('board', 'board')}
                  className="flex items-center gap-2 px-1.5 py-1 rounded-[4px] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B] transition-colors cursor-pointer shrink-0"
                >
                  <span className="w-6 h-6 rounded-[4px] bg-[#0C66E4] text-white flex items-center justify-center shrink-0 shadow-2xs">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                      <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84a.84.84 0 0 0-.84-.84H11.53ZM6.77 6.8a4.36 4.36 0 0 0 4.34 4.34h1.8v1.72a4.36 4.36 0 0 0 4.34 4.34V7.63a.84.84 0 0 0-.83-.83H6.77ZM2 11.6c0 2.4 1.95 4.34 4.35 4.35h1.78v1.72c.01 2.39 1.95 4.34 4.34 4.34v-9.57a.84.84 0 0 0-.84-.84H2Z" />
                    </svg>
                  </span>
                  <span className="text-[14px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] tracking-tight">
                    Jira
                  </span>
                </button>

                {/* Top Bar Projects Switcher Dropdown */}
                <TopBarProjectsDropdown
                  isOpen={isTopProjectsMenuOpen}
                  onToggle={() => {
                    setIsTopProjectsMenuOpen((prev) => !prev);
                    setIsRecentPopoverOpen(false);
                    setIsStarredPopoverOpen(false);
                  }}
                  onClose={() => setIsTopProjectsMenuOpen(false)}
                />
              </div>

              {/* Center: Wide Global Search Input + Live Results Popover + Solid Blue "+ Create" Button */}
              <div className="flex items-center gap-2 flex-1 max-w-[640px] justify-center">
                <GlobalSearchDropdown
                  inputRef={globalSearchInputRef}
                  onNavigateToIssuesView={handleNavigateToIssuesFromSearch}
                />

                {/* Signature Solid Blue "+ Create" Button */}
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
                  className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Create</span>
                </button>
              </div>

              {/* Right side: Live Notifications Bell, Help (?), Settings Gear Dropdown, Interactive User Profile Avatar */}
              <div className="flex items-center gap-1.5 shrink-0">
                <NotificationsBellPopover
                  isOpen={isNotificationsOpen}
                  onToggle={() => {
                    setIsNotificationsOpen((prev) => !prev);
                    setIsTopHelpOpen(false);
                    setIsProfilePopoverOpen(false);
                    setIsSettingsDropdownOpen(false);
                  }}
                  onClose={() => setIsNotificationsOpen(false)}
                />

                <TopBarHelpPopover
                  isOpen={isTopHelpOpen}
                  onToggle={() => {
                    setIsTopHelpOpen((prev) => !prev);
                    setIsNotificationsOpen(false);
                    setIsProfilePopoverOpen(false);
                    setIsSettingsDropdownOpen(false);
                  }}
                  onClose={() => setIsTopHelpOpen(false)}
                />

                {/* Top Bar Settings Gear Dropdown */}
                <TopBarSettingsDropdown
                  isOpen={isSettingsDropdownOpen}
                  onToggle={() => {
                    setIsSettingsDropdownOpen((prev) => !prev);
                    setIsNotificationsOpen(false);
                    setIsTopHelpOpen(false);
                    setIsProfilePopoverOpen(false);
                  }}
                  onClose={() => setIsSettingsDropdownOpen(false)}
                  onSelectSection={handleOpenSettingsSection}
                />

                <TopBarProfilePopover
                  isOpen={isProfilePopoverOpen}
                  onToggle={() => {
                    setIsProfilePopoverOpen((prev) => !prev);
                    setIsNotificationsOpen(false);
                    setIsTopHelpOpen(false);
                    setIsSettingsDropdownOpen(false);
                  }}
                  onClose={() => setIsProfilePopoverOpen(false)}
                  onOpenMyIssues={() => handleSelectSidebarNav('jql', 'jql')}
                />
              </div>
            </div>

            {/* Interactive `Recent` & `Starred` Popover Menus */}
            <RecentHistoryPopover
              isOpen={isRecentPopoverOpen}
              isSidebarOpen={isJiraSidebarOpen}
              popoverRef={recentPopoverRef}
              onClose={() => setIsRecentPopoverOpen(false)}
              onViewAllIssues={() => handleSelectSidebarNav('jql', 'jql')}
            />

            <StarredProjectsPopover
              isOpen={isStarredPopoverOpen}
              isSidebarOpen={isJiraSidebarOpen}
              popoverRef={starredPopoverRef}
              onClose={() => setIsStarredPopoverOpen(false)}
            />

            {/* 2. Official Jira Workspace Body: 240px Unified Left Sidebar + Main Content Stage */}
            <div className="flex-1 flex overflow-hidden min-w-0">
              {/* Official Jira Unified Left Sidebar (Width: 240px, Light #F7F8F9 / Dark #161A1D, 1px #DFE1E6 / #2C333A right border) */}
              {isJiraSidebarOpen && (
                <nav
                  aria-label="Jira project navigation"
                  className="w-[240px] bg-[#F7F8F9] dark:bg-[#161A1D] border-r border-[#DFE1E6] dark:border-slate-700 flex flex-col justify-between shrink-0 select-none transition-colors duration-150"
                >
                  <div className="px-2.5 py-3 space-y-2.5 overflow-y-auto flex-1">
                    {/* Top Global Items: Recent & Starred */}
                    <div className="space-y-0.5">
                      <button
                        ref={recentTriggerBtnRef}
                        type="button"
                        data-testid="jira-sidebar-recent-btn"
                        aria-expanded={isRecentPopoverOpen}
                        onClick={() => {
                          setIsRecentPopoverOpen((prev) => !prev);
                          setIsStarredPopoverOpen(false);
                          setIsTopProjectsMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer ${
                          isRecentPopoverOpen
                            ? 'bg-[#EBECF0] dark:bg-[#282E33] text-[#172B4D] dark:text-[#DEE4EA]'
                            : 'text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                            <circle cx="12" cy="12" r="9" />
                            <polyline points="12 7 12 12 15.5 14" />
                          </svg>
                          <span>Recent</span>
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB]" />
                      </button>

                      <button
                        ref={starredTriggerBtnRef}
                        type="button"
                        data-testid="jira-sidebar-starred-btn"
                        aria-expanded={isStarredPopoverOpen}
                        onClick={() => {
                          setIsStarredPopoverOpen((prev) => !prev);
                          setIsRecentPopoverOpen(false);
                          setIsTopProjectsMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[6px] text-[13px] font-medium transition-colors cursor-pointer ${
                          isStarredPopoverOpen
                            ? 'bg-[#EBECF0] dark:bg-[#282E33] text-[#172B4D] dark:text-[#DEE4EA]'
                            : 'text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <Star
                            className={`w-4 h-4 ${
                              starredProjectIds.length > 0
                                ? 'text-[#E2B203] dark:text-[#F5CD47] fill-current'
                                : ''
                            }`}
                          />
                          <span>Starred</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          {starredProjectIds.length > 0 && (
                            <span
                              data-testid="jira-sidebar-starred-count"
                              className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-[#DFE1E6] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF]"
                            >
                              {starredProjectIds.length}
                            </span>
                          )}
                          <ChevronRight className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB]" />
                        </span>
                      </button>
                    </div>

                    {/* Spaces / Projects Section (Collapsible) */}
                    <div className="space-y-1 pt-1" data-testid="jira-sidebar-spaces-section">
                      <div className="flex items-center justify-between gap-1 rounded-[6px] hover:bg-[#EBECF0]/60 dark:hover:bg-[#22272B]/80 transition-colors">
                        <button
                          type="button"
                          data-testid="jira-sidebar-spaces-toggle"
                          aria-expanded={isSpacesExpanded}
                          aria-controls="jira-sidebar-spaces-content"
                          onClick={() => setIsSpacesExpanded((prev) => !prev)}
                          className="flex-1 min-w-0 flex items-center gap-1.5 px-2 py-1.5 text-left text-[13px] font-medium text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] transition-colors cursor-pointer"
                        >
                          {isSpacesExpanded ? (
                            <ChevronDown
                              data-testid="jira-sidebar-spaces-chevron-down"
                              className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB] shrink-0 transition-transform"
                            />
                          ) : (
                            <ChevronRight
                              data-testid="jira-sidebar-spaces-chevron-right"
                              className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB] shrink-0 transition-transform"
                            />
                          )}
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="w-4 h-4 shrink-0"
                          >
                            <circle cx="12" cy="12" r="6.5" />
                            <ellipse
                              cx="12"
                              cy="12"
                              rx="10.5"
                              ry="3.8"
                              transform="rotate(-22 12 12)"
                            />
                          </svg>
                          <span className="truncate">Spaces</span>
                        </button>

                        <div className="flex items-center gap-0.5 pr-1 shrink-0">
                          <button
                            type="button"
                            data-testid="jira-sidebar-create-space-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setProjectModalOpen(true);
                            }}
                            aria-label="Create space"
                            title="Create space / project"
                            className="w-6 h-6 rounded-[4px] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] flex items-center justify-center text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            data-testid="jira-sidebar-spaces-more-icon-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setIsAllSpacesModalOpen(true);
                            }}
                            aria-label="Open all spaces search"
                            title="All spaces"
                            className="w-6 h-6 rounded-[4px] hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] flex items-center justify-center text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] cursor-pointer"
                          >
                            <MoreHorizontal className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isSpacesExpanded && (
                        <div
                          id="jira-sidebar-spaces-content"
                          data-testid="jira-sidebar-spaces-content"
                          className="space-y-1"
                        >
                          <div className="px-2.5 pt-1 text-[11px] font-semibold text-[#626F86] dark:text-[#8C9BAB]">
                            Recent
                          </div>

                          {/* Live Project Switcher Rows in Left Sidebar */}
                          <div className="space-y-0.5" data-testid="jira-sidebar-projects-list">
                            {orderedSidebarProjects.slice(0, 4).map((proj) => {
                              const isActive = activeProject?.id === proj.id;
                              const isStarred = starredProjectIds.includes(proj.id);
                              return (
                                <div
                                  key={proj.id}
                                  className={`group relative flex items-center rounded-[6px] transition-colors ${
                                    isActive
                                      ? "bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] before:content-[''] before:absolute before:left-0 before:top-1.5 before:bottom-1.5 before:w-[3px] before:bg-[#0C66E4] dark:before:bg-[#579DFF] before:rounded-r"
                                      : 'text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA]'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    data-testid={`sidebar-project-${proj.key}`}
                                    onClick={() => selectProject(proj.id)}
                                    className="flex-1 min-w-0 flex items-center gap-2.5 pl-2.5 pr-1 py-1.5 text-left cursor-pointer"
                                  >
                                    <JiraCloudProjectIcon className="w-5 h-5" />
                                    <span className="text-[13px] font-medium truncate">
                                      {proj.name}
                                    </span>
                                  </button>
                                  <div className="flex items-center gap-0.5 mr-1 shrink-0">
                                    <button
                                      type="button"
                                      data-testid={`sidebar-project-star-${proj.key}`}
                                      aria-label={
                                        isStarred
                                          ? `Unstar project ${proj.name}`
                                          : `Star project ${proj.name}`
                                      }
                                      aria-pressed={isStarred}
                                      title={isStarred ? 'Remove from Starred' : 'Add to Starred'}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toggleStarProject(proj.id);
                                      }}
                                      className={`w-6 h-6 rounded-[4px] flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                                        isStarred
                                          ? 'text-[#E2B203] dark:text-[#F5CD47] opacity-100'
                                          : 'text-[#8590A2] dark:text-[#738496] opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-[#E2B203] dark:hover:text-[#F5CD47]'
                                      }`}
                                    >
                                      <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-current' : ''}`} />
                                    </button>
                                    <SpaceContextMenuButton
                                      project={proj}
                                      testIdPrefix="sidebar-space"
                                      onTriggerModal={(kind, targetProj) =>
                                        setActiveSpaceModal({
                                          kind,
                                          projectId: targetProj.id,
                                        })
                                      }
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          {/* More spaces button -> Opens Interactive All Spaces Search Modal */}
                          <button
                            type="button"
                            data-testid="jira-sidebar-more-spaces-btn"
                            onClick={() => setIsAllSpacesModalOpen(true)}
                            className="w-full flex items-center justify-between px-3 py-1.5 rounded-[6px] text-[13px] font-medium text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5">
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                className="w-4 h-4"
                              >
                                <line x1="4" y1="7" x2="20" y2="7" />
                                <line x1="4" y1="12" x2="16" y2="12" />
                                <line x1="4" y1="17" x2="12" y2="17" />
                              </svg>
                              <span>More spaces</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-[#626F86] dark:text-[#8C9BAB]" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Filters & Dashboards items matching attached screenshot */}
                    <div className="space-y-0.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleSelectSidebarNav('jql', 'jql')}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[6px] text-[13px] transition-colors cursor-pointer ${
                          state.activeView === 'jql'
                            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] font-semibold'
                            : 'text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <line x1="6" y1="12" x2="18" y2="12" />
                            <line x1="10" y1="18" x2="14" y2="18" />
                          </svg>
                          <span>Filters</span>
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectSidebarNav('reports', 'dashboards')}
                        className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-[6px] text-[13px] transition-colors cursor-pointer ${
                          state.activeView === 'dashboards'
                            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] font-semibold'
                            : 'text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="w-4 h-4">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <line x1="12" y1="3" x2="12" y2="21" />
                            <line x1="3" y1="12" x2="12" y2="12" />
                          </svg>
                          <span>Dashboards</span>
                        </span>
                      </button>
                    </div>
                  </div>
                </nav>
              )}

              {/* Main Interactive Jira Content Stage (Light #FFFFFF / Dark #1D2125) */}
              <JiraShellNavContext.Provider
                value={{
                  activeHorizontalTab,
                  onSelectHorizontalTab: handleSelectHorizontalTab,
                }}
              >
                <main
                  id="workspace"
                  data-space-background={activeProject?.background || 'default'}
                  aria-label="Jira Interactive Workspace"
                  className={`flex-1 overflow-y-auto px-6 py-4 space-y-4 min-w-0 transition-colors duration-200 ${getSpaceWorkspaceCanvasClasses(
                    activeProject?.background
                  )}`}
                >
                  {renderActiveView()}
                </main>
              </JiraShellNavContext.Provider>
            </div>
          </div>

          {/* Floating / Collapsible Exercise Checklist Drawer (Only in Guided Course Mode, Hidden in Sandbox Mode) */}
          {!isSandboxMode && isChecklistDrawerOpen && (
            <aside
              data-testid="exercise-checklist-drawer"
              aria-label="درج مهمة التمرين والتحقق التلقائي"
              className="fixed bottom-4 left-4 z-40 w-[92vw] max-w-md bg-[#0F172A] text-slate-100 border border-slate-600 rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex items-center justify-between gap-2">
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
                <div className="bg-slate-900/90 border border-slate-700 rounded-xl p-3 space-y-2">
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

      {/* Jira Simulator Modals & Toast */}
      <AllSpacesModal
        isOpen={isAllSpacesModalOpen}
        onClose={() => setIsAllSpacesModalOpen(false)}
        onCreateSpace={() => setProjectModalOpen(true)}
        onOpenSpaceAction={(kind: SpaceContextModalKind, targetProj) => {
          setIsAllSpacesModalOpen(false);
          setActiveSpaceModal({ kind, projectId: targetProj.id });
        }}
      />
      <SpaceActionModals
        activeModal={activeSpaceModal}
        onClose={() => setActiveSpaceModal(null)}
      />
      <SimulatorSettingsModal
        isOpen={isSettingsModalOpen}
        initialSection={settingsModalSection}
        onClose={() => setIsSettingsModalOpen(false)}
        onOpenCreateSpace={() => setProjectModalOpen(true)}
        onOpenDevelopmentTab={() => handleSelectHorizontalTab('development')}
        onOpenAutomationView={() => handleSelectSidebarNav('automation', 'automation')}
      />
      <ProjectModal />
      <CreateIssueModal />
      <IssueDetailModal />
      <JiraToast />
      <ExerciseCelebrationOverlay />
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
