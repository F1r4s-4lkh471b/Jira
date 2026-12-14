import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import {
  ActiveJiraView,
  IssueLinkType,
  IssuePriority,
  IssueStatus,
  IssueType,
  JiraActivityItem,
  JiraAutomationRule,
  JiraCustomField,
  JiraDashboard,
  JiraDashboardGadget,
  JiraFilter,
  JiraIssue,
  JiraIssueLink,
  JiraProject,
  JiraRelease,
  JiraSprint,
  JiraState,
  JiraToastMessage,
  ModuleValidationSummary,
  ProjectManagementType,
  ProjectTemplate,
  SavedSpaceTemplate,
  SpaceBackgroundPresetId,
  SpaceMember,
  SpaceMemberRole,
  StartSprintPayload,
  SwimlaneMode,
  UpdateSprintInput,
} from '../types/jira';
import curriculumData from '../data/curriculum.json';
import { validateModule } from '../utils/validation';
import { toggleLessonInList } from '../utils/progress';
import { createInitialSandboxState } from '../utils/sandboxState';
import { getNextIssueKey, hydrateJiraState } from '../utils/workItemHelpers';
import {
  recordRecentId,
  removeRecentIds,
  toggleStarredId,
} from '../utils/globalNavHelpers';
import {
  DEFAULT_SIMULATOR_SETTINGS,
  OPTIONAL_PROJECT_TABS_STORAGE_KEY,
  OptionalProjectTabId,
  SIMULATOR_SETTINGS_STORAGE_KEY,
  SimulatorSettings,
  UpdateProjectInput,
  hydrateOptionalProjectTabs,
  hydrateSimulatorSettings,
  toggleOptionalProjectTabList,
} from '../utils/simulatorSettingsHelpers';
import {
  addPersonToSpaceCollections,
  buildSavedSpaceTemplate,
  getSpaceBackgroundPreset,
  isValidSpaceBackground,
} from '../utils/spaceContextMenuHelpers';

export interface CreateProjectInput {
  name: string;
  key: string;
  template: ProjectTemplate;
  managementType?: ProjectManagementType;
  description?: string;
  background?: SpaceBackgroundPresetId;
}

export interface AddPersonToProjectInput {
  name: string;
  email?: string;
  role: SpaceMemberRole;
}

export interface SaveProjectTemplateInput {
  name: string;
  description?: string;
}

export interface CreateIssueInput {
  projectId?: string;
  type: IssueType;
  summary: string;
  description?: string;
  status?: IssueStatus;
  priority?: IssuePriority;
  assignee?: string | null;
  labels?: string[];
  components?: string[];
  storyPoints?: number | null;
  epicId?: string | null;
  parentId?: string | null;
  sprintId?: string | null;
  fixVersion?: string | null;
  customFieldValues?: Record<string, string>;
  suppressToast?: boolean;
}

export interface CreateSprintInput {
  projectId?: string;
  name: string;
  goal: string;
  durationWeeks?: number;
  duration?: string;
}

export type { UpdateSprintInput, StartSprintPayload };

interface JiraContextValue {
  state: JiraState;
  workItems: JiraIssue[];
  recentActivity: JiraActivityItem[];
  recentItemIds: string[];
  recentProjectIds: string[];
  starredProjectIds: string[];
  curriculum: typeof curriculumData;
  activeProject: JiraProject | null;
  projectIssues: JiraIssue[];
  projectSprints: JiraSprint[];
  epics: JiraIssue[];
  validationByModule: Record<string, ModuleValidationSummary>;
  currentModuleValidation: ModuleValidationSummary;
  // UI Modals & Toast
  isProjectModalOpen: boolean;
  setProjectModalOpen: (open: boolean) => void;
  isCreateIssueModalOpen: boolean;
  isCreateModalOpen: boolean;
  createIssueDefaults: Partial<CreateIssueInput> | null;
  openCreateIssueModal: (defaults?: Partial<CreateIssueInput>) => void;
  openCreateModal: (defaults?: Partial<CreateIssueInput>) => void;
  closeCreateIssueModal: () => void;
  closeCreateModal: () => void;
  selectedIssueId: string | null;
  selectedWorkItemId: string | null;
  setSelectedIssueId: (id: string | null) => void;
  openWorkItem: (itemId: string) => void;
  closeWorkItem: () => void;
  toast: JiraToastMessage | null;
  showToast: (toast: Omit<JiraToastMessage, 'id'>) => void;
  dismissToast: () => void;
  // Navigation & View
  activeLessonId: string;
  completedLessonIds: string[];
  setActiveLessonId: (lessonId: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  setActiveModuleId: (moduleId: string, initialLessonId?: string) => void;
  setActiveView: (view: ActiveJiraView) => void;
  setSwimlaneMode: (mode: SwimlaneMode) => void;
  // Actions
  createProject: (input: CreateProjectInput) => JiraProject;
  updateProject: (projectId: string, input: UpdateProjectInput) => boolean;
  deleteProject: (projectId: string) => boolean;
  selectProject: (projectId: string) => void;
  toggleStarProject: (projectId: string) => void;
  addPersonToProject: (
    projectId: string,
    input: AddPersonToProjectInput
  ) => SpaceMember | null;
  savedTemplates: SavedSpaceTemplate[];
  saveProjectAsTemplate: (
    projectId: string,
    input: SaveProjectTemplateInput
  ) => SavedSpaceTemplate | null;
  // Optional Horizontal Project Tabs & Simulator Settings
  enabledOptionalTabs: OptionalProjectTabId[];
  toggleOptionalProjectTab: (tabId: OptionalProjectTabId) => { added: boolean };
  enableOptionalProjectTab: (tabId: OptionalProjectTabId) => void;
  simulatorSettings: SimulatorSettings;
  updateSimulatorSettings: (
    updater:
      | Partial<SimulatorSettings>
      | ((prev: SimulatorSettings) => SimulatorSettings)
  ) => void;
  resetDemoDataOnly: () => void;
  recordRecentItem: (itemId: string) => void;
  createIssue: (input: CreateIssueInput) => JiraIssue | null;
  createWorkItem: (input: CreateIssueInput) => JiraIssue | null;
  updateIssue: (issueId: string, updates: Partial<JiraIssue>) => void;
  updateWorkItem: (issueId: string, updates: Partial<JiraIssue>) => void;
  deleteIssue: (issueId: string) => void;
  deleteWorkItem: (issueId: string) => void;
  addSubtask: (parentId: string, title: string) => JiraIssue | null;
  toggleSubtask: (parentId: string, subtaskId: string) => void;
  reorderIssueInList: (issueId: string, direction: 'up' | 'down') => void;
  reorderIssueToTop: (issueId: string) => void;
  moveIssueBefore: (draggedId: string, targetId: string) => void;
  moveIssueToSprint: (issueId: string, sprintId: string | null) => void;
  moveWorkItemToSprint: (itemId: string, targetSprintId: string | null, targetIndex?: number) => void;
  createSprint: (projectIdOrInput: string | CreateSprintInput) => JiraSprint | null;
  updateSprint: (sprintId: string, updates: UpdateSprintInput) => void;
  deleteSprint: (sprintId: string) => void;
  startSprint: (sprintId: string, payload?: StartSprintPayload | Partial<CreateSprintInput>) => void;
  completeSprint: (sprintId: string, moveIncompleteTo: 'backlog' | string | null) => void;
  // Phase 2 Actions (Modules 5-8)
  setActiveJqlQuery: (query: string) => void;
  saveFilter: (name: string, jql: string) => JiraFilter;
  deleteFilter: (filterId: string) => void;
  addIssueLink: (sourceIssueId: string, targetIssueId: string, type: IssueLinkType) => JiraIssueLink | null;
  removeIssueLink: (linkId: string) => void;
  addIssueComment: (issueId: string, text: string) => void;
  addComment: (issueId: string, text: string) => void;
  toggleIssueWatcher: (issueId: string, userId?: string) => void;
  createRelease: (name: string, releaseDate?: string) => JiraRelease | null;
  updateReleaseStatus: (releaseId: string, status: 'unreleased' | 'released') => void;
  createDashboard: (name: string) => JiraDashboard;
  addDashboardGadget: (dashboardId: string, gadget: Omit<JiraDashboardGadget, 'id'>) => void;
  removeDashboardGadget: (dashboardId: string, gadgetId: string) => void;
  // Phase 3 Actions (Modules 9-10 & Capstone)
  createAutomationRule: (
    rule: Omit<JiraAutomationRule, 'id' | 'executedCount' | 'lastExecutionLog'>
  ) => JiraAutomationRule;
  toggleAutomationRule: (ruleId: string) => void;
  deleteAutomationRule: (ruleId: string) => void;
  addCustomField: (name: string, options: string[]) => JiraCustomField;
  removeCustomField: (fieldId: string) => void;
  linkGitBranch: (
    issueId: string,
    branchName: string,
    commitMessage?: string,
    autoTransitionTo?: IssueStatus
  ) => void;
  prepareModulePrerequisites: (moduleId: string) => void;
  resetCurrentExercise: () => void;
  resetAllState: () => void;
  // Sandbox Mode
  isSandboxMode: boolean;
  enterSandboxMode: () => void;
  exitSandboxMode: () => void;
  resetSandboxState: () => void;
  // Knowledge Check Quizzes
  quizAnswers: Record<string, number>;
  selectQuizAnswer: (questionId: string, optionIndex: number) => void;
  // Lesson Reader Theme (Light / Dark)
  lessonTheme: 'dark' | 'light';
  toggleLessonTheme: () => void;
}

const STORAGE_KEY = 'jira_academy_rtl_state_v2';
const SANDBOX_STORAGE_KEY = 'jira_academy_sandbox_state_v2';
const COMPLETED_LESSONS_KEY = 'jira_academy_completed_lessons_v1';
const QUIZ_ANSWERS_KEY = 'jira_academy_quiz_answers_v1';
const LESSON_THEME_KEY = 'jira_academy_lesson_theme_v1';

const INITIAL_USERS = [
  {
    id: 'user-1',
    name: 'Firas Omar (You)',
    role: 'Product Owner / Developer',
    avatarInitials: 'FO',
  },
  {
    id: 'qa_lead',
    name: 'Sarah Al-Qahtani (qa_lead)',
    role: 'QA Lead',
    avatarInitials: 'SQ',
  },
  {
    id: 'fe_dev',
    name: 'Khaled Al-Otaibi',
    role: 'Frontend Engineer',
    avatarInitials: 'KO',
  },
  {
    id: 'be_dev',
    name: 'Reem Al-Dosari',
    role: 'Backend Engineer',
    avatarInitials: 'RD',
  },
];

function getFirstLessonIdForModule(moduleId: string): string {
  const mod = curriculumData.modules.find((m) => m.id === moduleId);
  if (mod && Array.isArray(mod.lessons) && mod.lessons.length > 0) {
    return mod.lessons[0].id;
  }
  return 'exercise';
}

function getInitialState(): JiraState {
  const now = new Date().toISOString();
  const starterProjectId = 'proj-kan-starter';
  return {
    currentUser: INITIAL_USERS[0],
    users: INITIAL_USERS,
    projects: [
      {
        id: starterProjectId,
        name: 'Jira Project',
        key: 'KAN',
        template: 'kanban',
        managementType: 'team-managed',
        lead: INITIAL_USERS[0].id,
        createdAt: now,
      },
    ],
    activeProjectId: starterProjectId,
    issues: [
      {
        id: 'kan-issue-1',
        key: 'KAN-1',
        projectId: starterProjectId,
        type: 'Task',
        summary: 'Task 1',
        description: 'Initial starter task on the Jira Project board.',
        status: 'To Do',
        priority: 'Medium',
        assignee: null,
        reporter: INITIAL_USERS[0].id,
        labels: [],
        components: [],
        storyPoints: null,
        epicId: null,
        parentId: null,
        sprintId: null,
        fixVersion: null,
        dueDate: '2026-12-07',
        order: 10,
        watchers: [],
        comments: [],
        gitBranches: [],
        customFieldValues: {},
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'kan-issue-2',
        key: 'KAN-2',
        projectId: starterProjectId,
        type: 'Story',
        summary: 'Task 2',
        description: 'Second starter work item in progress on the board.',
        status: 'In Progress',
        priority: 'Medium',
        assignee: null,
        reporter: INITIAL_USERS[0].id,
        labels: [],
        components: [],
        storyPoints: null,
        epicId: null,
        parentId: null,
        sprintId: null,
        fixVersion: null,
        dueDate: '2026-12-12',
        order: 20,
        watchers: [],
        comments: [],
        gitBranches: [],
        customFieldValues: {},
        createdAt: now,
        updatedAt: now,
      },
    ],
    sprints: [],
    links: [],
    filters: [],
    activeJqlQuery: '',
    releases: [],
    dashboards: [],
    automationRules: [],
    customFields: [],
    recentActivity: [
      {
        id: 'act-init-2',
        action: 'updated',
        issueId: 'kan-issue-2',
        issueKey: 'KAN-2',
        summary: 'Task 2',
        detail: 'Status set to In Progress',
        projectId: starterProjectId,
        actorName: INITIAL_USERS[0].name,
        timestamp: now,
      },
      {
        id: 'act-init-1',
        action: 'created',
        issueId: 'kan-issue-1',
        issueKey: 'KAN-1',
        summary: 'Task 1',
        detail: 'Task',
        projectId: starterProjectId,
        actorName: INITIAL_USERS[0].name,
        timestamp: now,
      },
    ],
    recentItemIds: ['kan-issue-2', 'kan-issue-1'],
    recentProjectIds: [starterProjectId],
    starredProjectIds: [],
    activeModuleId: 'module-0',
    activeView: 'board',
    swimlaneMode: 'none',
  };
}

const JiraStateContext = createContext<JiraContextValue | null>(null);

export const JiraStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [courseState, setCourseState] = useState<JiraState>(() => {
    const fallback = getInitialState();
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return hydrateJiraState(JSON.parse(saved), fallback);
      }
    } catch {
      // Fallback to clean state
    }
    return fallback;
  });

  const [sandboxState, setSandboxState] = useState<JiraState>(() => {
    const fallback = createInitialSandboxState();
    try {
      const saved = localStorage.getItem(SANDBOX_STORAGE_KEY);
      if (saved) {
        return hydrateJiraState(JSON.parse(saved), fallback);
      }
    } catch {
      // Fallback to initial sandbox state
    }
    return fallback;
  });

  const [isSandboxMode, setIsSandboxMode] = useState<boolean>(false);

  const state = isSandboxMode ? sandboxState : courseState;
  const setState: React.Dispatch<React.SetStateAction<JiraState>> = isSandboxMode
    ? setSandboxState
    : setCourseState;

  const [activeLessonId, setActiveLessonIdState] = useState<string>(() =>
    getFirstLessonIdForModule(courseState.activeModuleId)
  );

  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(COMPLETED_LESSONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore
    }
    return [];
  });

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(QUIZ_ANSWERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return parsed;
        }
      }
    } catch {
      // Ignore
    }
    return {};
  });

  const [lessonTheme, setLessonTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem(LESSON_THEME_KEY);
      if (saved === 'light' || saved === 'dark') {
        return saved;
      }
    } catch {
      // Ignore
    }
    return 'dark';
  });

  const [isProjectModalOpen, setProjectModalOpen] = useState(false);
  const [isCreateIssueModalOpen, setCreateIssueModalOpen] = useState(false);
  const [createIssueDefaults, setCreateIssueDefaults] = useState<Partial<CreateIssueInput> | null>(null);
  const [selectedIssueId, setSelectedIssueIdState] = useState<string | null>(null);
  const [toast, setToast] = useState<JiraToastMessage | null>(null);
  const toastTimerRef = React.useRef<number | null>(null);

  const dismissToast = () => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  };

  const showToast = (nextToast: Omit<JiraToastMessage, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    const toastObj: JiraToastMessage = {
      ...nextToast,
      id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setToast(toastObj);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((current) => (current?.id === toastObj.id ? null : current));
      toastTimerRef.current = null;
    }, 5500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const recordRecentItem = (itemId: string) => {
    setState((prev) => {
      if (!prev.issues.some((i) => i.id === itemId)) return prev;
      return {
        ...prev,
        recentItemIds: recordRecentId(prev.recentItemIds, itemId),
      };
    });
  };

  const setSelectedIssueId = (id: string | null) => {
    setSelectedIssueIdState(id);
    if (id) {
      recordRecentItem(id);
    }
  };

  const openWorkItem = (itemId: string) => {
    setSelectedIssueId(itemId);
  };

  const closeWorkItem = () => {
    setSelectedIssueIdState(null);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(courseState));
    } catch {
      // Ignore storage quota errors
    }
  }, [courseState]);

  useEffect(() => {
    try {
      localStorage.setItem(SANDBOX_STORAGE_KEY, JSON.stringify(sandboxState));
    } catch {
      // Ignore storage quota errors
    }
  }, [sandboxState]);

  useEffect(() => {
    try {
      localStorage.setItem(COMPLETED_LESSONS_KEY, JSON.stringify(completedLessonIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedLessonIds]);

  useEffect(() => {
    try {
      localStorage.setItem(QUIZ_ANSWERS_KEY, JSON.stringify(quizAnswers));
    } catch {
      // Ignore storage quota errors
    }
  }, [quizAnswers]);

  useEffect(() => {
    try {
      localStorage.setItem(LESSON_THEME_KEY, lessonTheme);
    } catch {
      // Ignore
    }
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', lessonTheme === 'dark');
    }
  }, [lessonTheme]);

  const toggleLessonTheme = () => {
    setLessonTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const selectQuizAnswer = (questionId: string, optionIndex: number) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const enterSandboxMode = () => {
    setSelectedIssueId(null);
    setIsSandboxMode(true);
  };

  const exitSandboxMode = () => {
    setSelectedIssueId(null);
    setIsSandboxMode(false);
  };

  const [enabledOptionalTabs, setEnabledOptionalTabs] = useState<OptionalProjectTabId[]>(() => {
    try {
      const saved = localStorage.getItem(OPTIONAL_PROJECT_TABS_STORAGE_KEY);
      if (saved) {
        return hydrateOptionalProjectTabs(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }
    return [];
  });

  const [simulatorSettings, setSimulatorSettings] = useState<SimulatorSettings>(() => {
    try {
      const saved = localStorage.getItem(SIMULATOR_SETTINGS_STORAGE_KEY);
      if (saved) {
        return hydrateSimulatorSettings(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }
    return hydrateSimulatorSettings(DEFAULT_SIMULATOR_SETTINGS);
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        OPTIONAL_PROJECT_TABS_STORAGE_KEY,
        JSON.stringify(enabledOptionalTabs)
      );
    } catch {
      // Ignore storage errors
    }
  }, [enabledOptionalTabs]);

  useEffect(() => {
    try {
      localStorage.setItem(
        SIMULATOR_SETTINGS_STORAGE_KEY,
        JSON.stringify(simulatorSettings)
      );
    } catch {
      // Ignore storage errors
    }
  }, [simulatorSettings]);

  const toggleOptionalProjectTab = (
    tabId: OptionalProjectTabId
  ): { added: boolean } => {
    const result = toggleOptionalProjectTabList(enabledOptionalTabs, tabId);
    setEnabledOptionalTabs(result.nextTabs);
    return { added: result.added };
  };

  const enableOptionalProjectTab = (tabId: OptionalProjectTabId) => {
    setEnabledOptionalTabs((prev) =>
      prev.includes(tabId) ? prev : [...prev, tabId]
    );
  };

  const updateSimulatorSettings = (
    updater:
      | Partial<SimulatorSettings>
      | ((prev: SimulatorSettings) => SimulatorSettings)
  ) => {
    setSimulatorSettings((prev) =>
      typeof updater === 'function' ? updater(prev) : { ...prev, ...updater }
    );
  };

  const resetSandboxState = () => {
    const fresh = createInitialSandboxState();
    setSandboxState(fresh);
    setSelectedIssueId(null);
  };

  const resetDemoDataOnly = () => {
    if (isSandboxMode) {
      setSandboxState(createInitialSandboxState());
    } else {
      const freshCourse = getInitialState();
      setCourseState((prev) => ({
        ...freshCourse,
        activeModuleId: prev.activeModuleId,
      }));
    }
    setSelectedIssueId(null);
    showToast({
      message: 'Demo workspace data restored (lesson progress preserved)',
      tone: 'success',
    });
  };

  const toggleLessonCompleted = (lessonId: string) => {
    setCompletedLessonIds((prev) => toggleLessonInList(prev, lessonId));
  };

  const setActiveLessonId = (lessonId: string) => {
    setActiveLessonIdState(lessonId);
  };

  const activeProject = useMemo(() => {
    if (!state.projects.length) return null;
    return (
      state.projects.find((p) => p.id === state.activeProjectId) ||
      state.projects[0]
    );
  }, [state.projects, state.activeProjectId]);

  const projectIssues = useMemo(() => {
    if (!activeProject) return [];
    return state.issues
      .filter((i) => i.projectId === activeProject.id)
      .sort((a, b) => a.order - b.order);
  }, [state.issues, activeProject]);

  const projectSprints = useMemo(() => {
    if (!activeProject) return [];
    return state.sprints.filter((s) => s.projectId === activeProject.id);
  }, [state.sprints, activeProject]);

  const epics = useMemo(() => {
    return projectIssues.filter((i) => i.type === 'Epic');
  }, [projectIssues]);

  // Validation is always computed against guided courseState (isolated from sandboxState)
  const validationByModule = useMemo(() => {
    const map: Record<string, ModuleValidationSummary> = {};
    for (const mod of curriculumData.modules) {
      map[mod.id] = validateModule(courseState, mod.id);
    }
    map[curriculumData.capstone_project.id] = validateModule(
      courseState,
      curriculumData.capstone_project.id
    );
    return map;
  }, [courseState]);

  const currentModuleValidation = useMemo(() => {
    return (
      validationByModule[courseState.activeModuleId] ||
      validateModule(courseState, courseState.activeModuleId)
    );
  }, [validationByModule, courseState]);

  const openCreateIssueModal = (defaults?: Partial<CreateIssueInput>) => {
    setCreateIssueDefaults(defaults || null);
    setCreateIssueModalOpen(true);
  };

  const closeCreateIssueModal = () => {
    setCreateIssueModalOpen(false);
    setCreateIssueDefaults(null);
  };

  const setActiveModuleId = (moduleId: string, initialLessonId?: string) => {
    const targetLesson = initialLessonId || getFirstLessonIdForModule(moduleId);
    setActiveLessonIdState(targetLesson);

    setState((prev) => {
      let nextView = prev.activeView;
      if (moduleId === 'module-0' || moduleId === 'module-0b' || moduleId === 'module-1') {
        nextView = 'board';
      } else if (moduleId === 'module-2' || moduleId === 'module-3') {
        nextView = 'backlog';
      } else if (moduleId === 'module-4') {
        nextView = 'board';
      } else if (moduleId === 'module-5') {
        nextView = 'jql';
      } else if (moduleId === 'module-6') {
        nextView = 'backlog';
      } else if (moduleId === 'module-7') {
        nextView = 'timeline';
      } else if (moduleId === 'module-8') {
        nextView = 'dashboards';
      } else if (moduleId === 'module-9') {
        nextView = 'automation';
      } else if (moduleId === 'module-10') {
        nextView = 'settings';
      } else if (moduleId === 'capstone-final') {
        nextView = 'backlog';
      }
      return {
        ...prev,
        activeModuleId: moduleId,
        activeView: nextView,
      };
    });
  };

  const setActiveView = (view: ActiveJiraView) => {
    setState((prev) => ({ ...prev, activeView: view }));
  };

  const setSwimlaneMode = (mode: SwimlaneMode) => {
    setState((prev) => ({ ...prev, swimlaneMode: mode }));
  };

  const createProject = (input: CreateProjectInput): JiraProject => {
    const cleanKey = input.key.trim().toUpperCase();
    const newProj: JiraProject = {
      id: `proj-${Date.now()}`,
      name: input.name.trim(),
      key: cleanKey,
      template: input.template,
      managementType: input.managementType || 'team-managed',
      lead: state.currentUser.id,
      description: input.description?.trim() || undefined,
      background: isValidSpaceBackground(input.background)
        ? input.background
        : 'default',
      members: [],
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      projects: [...prev.projects, newProj],
      activeProjectId: newProj.id,
      recentProjectIds: recordRecentId(prev.recentProjectIds, newProj.id),
    }));

    return newProj;
  };

  const updateProject = (projectId: string, input: UpdateProjectInput): boolean => {
    const existing = state.projects.find((p) => p.id === projectId);
    if (!existing) return false;

    const cleanName =
      input.name !== undefined ? input.name.trim() : existing.name;
    const cleanKey =
      input.key !== undefined
        ? input.key.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
        : existing.key;
    const nextTemplate =
      input.template !== undefined ? input.template : existing.template;
    const nextDescription =
      input.description !== undefined
        ? input.description.trim()
        : existing.description;
    const nextBackground =
      input.background !== undefined
        ? isValidSpaceBackground(input.background)
          ? input.background
          : 'default'
        : existing.background || 'default';

    if (!cleanName || cleanKey.length < 2) return false;

    const oldKey = existing.key.toUpperCase();
    const isBackgroundOnlyChange =
      input.background !== undefined &&
      input.name === undefined &&
      input.key === undefined &&
      input.template === undefined &&
      input.description === undefined;

    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              name: cleanName,
              key: cleanKey,
              template: nextTemplate,
              description: nextDescription,
              background: nextBackground,
            }
          : p
      ),
      issues:
        oldKey !== cleanKey
          ? prev.issues.map((iss) => {
              if (iss.projectId !== projectId) return iss;
              const match = iss.key.match(/-(\d+)$/);
              return match ? { ...iss, key: `${cleanKey}-${match[1]}` } : iss;
            })
          : prev.issues,
    }));

    if (isBackgroundOnlyChange) {
      const preset = getSpaceBackgroundPreset(nextBackground);
      showToast({
        message: `Space background set to ${preset.label}`,
        tone: 'info',
      });
    } else {
      showToast({
        message: `Updated space "${cleanName}" (${cleanKey})`,
        tone: 'success',
      });
    }
    return true;
  };

  const addPersonToProject = (
    projectId: string,
    input: AddPersonToProjectInput
  ): SpaceMember | null => {
    const targetProject = state.projects.find((p) => p.id === projectId);
    if (!targetProject || !input.name.trim()) return null;

    const result = addPersonToSpaceCollections(
      state.users,
      targetProject.members,
      input
    );

    setState((prev) => {
      const currentProject = prev.projects.find((p) => p.id === projectId);
      if (!currentProject) return prev;
      const synced = addPersonToSpaceCollections(
        prev.users,
        currentProject.members,
        input
      );
      return {
        ...prev,
        users: synced.nextUsers,
        projects: prev.projects.map((p) =>
          p.id === projectId ? { ...p, members: synced.nextMembers } : p
        ),
      };
    });

    showToast({
      message: `Added ${result.addedMember.name} to ${targetProject.name}`,
      tone: 'success',
    });
    return result.addedMember;
  };

  const saveProjectAsTemplate = (
    projectId: string,
    input: SaveProjectTemplateInput
  ): SavedSpaceTemplate | null => {
    const targetProject = state.projects.find((p) => p.id === projectId);
    if (!targetProject) return null;

    const createdTemplate = buildSavedSpaceTemplate(targetProject, input);
    setState((prev) => ({
      ...prev,
      savedTemplates: [createdTemplate, ...(prev.savedTemplates || [])],
    }));

    showToast({
      message: 'Template saved — available when creating new spaces',
      tone: 'success',
    });
    return createdTemplate;
  };

  const deleteProject = (projectId: string): boolean => {
    if (state.projects.length <= 1) {
      showToast({
        message: 'At least one space must remain in the workspace',
        tone: 'warning',
      });
      return false;
    }

    const target = state.projects.find((p) => p.id === projectId);
    if (!target) return false;

    const removedIssueIds = new Set(
      state.issues.filter((i) => i.projectId === projectId).map((i) => i.id)
    );

    setState((prev) => {
      const remainingProjects = prev.projects.filter((p) => p.id !== projectId);
      const nextActiveProjectId =
        prev.activeProjectId === projectId
          ? remainingProjects[0]?.id || null
          : prev.activeProjectId;

      return {
        ...prev,
        projects: remainingProjects,
        activeProjectId: nextActiveProjectId,
        issues: prev.issues.filter((i) => i.projectId !== projectId),
        sprints: prev.sprints.filter((s) => s.projectId !== projectId),
        releases: prev.releases.filter((r) => r.projectId !== projectId),
        filters: prev.filters.filter((f) => f.projectId !== projectId),
        links: prev.links.filter(
          (l) =>
            !removedIssueIds.has(l.sourceIssueId) &&
            !removedIssueIds.has(l.targetIssueId)
        ),
        recentItemIds: removeRecentIds(prev.recentItemIds, removedIssueIds),
        recentProjectIds: removeRecentIds(prev.recentProjectIds, [projectId]),
        starredProjectIds: removeRecentIds(prev.starredProjectIds, [projectId]),
      };
    });

    if (selectedIssueId && removedIssueIds.has(selectedIssueId)) {
      setSelectedIssueIdState(null);
    }

    showToast({
      message: `Deleted space "${target.name}" (${target.key})`,
      tone: 'info',
    });
    return true;
  };

  const selectProject = (projectId: string) => {
    setState((prev) => {
      if (!prev.projects.some((p) => p.id === projectId)) return prev;
      return {
        ...prev,
        activeProjectId: projectId,
        recentProjectIds: recordRecentId(prev.recentProjectIds, projectId),
      };
    });
  };

  const toggleStarProject = (projectId: string) => {
    setState((prev) => {
      if (!prev.projects.some((p) => p.id === projectId)) return prev;
      return {
        ...prev,
        starredProjectIds: toggleStarredId(prev.starredProjectIds, projectId),
      };
    });
  };

  const recalculateTopBacklogFlag = (issues: JiraIssue[], projectId: string): JiraIssue[] => {
    const backlogWorkItems = issues
      .filter(
        (i) =>
          i.projectId === projectId &&
          i.type !== 'Epic' &&
          i.type !== 'Sub-task' &&
          !i.archivedInCompletedSprint
      )
      .sort((a, b) => a.order - b.order);

    const topId = backlogWorkItems.length > 0 ? backlogWorkItems[0].id : null;
    return issues.map((iss) => {
      if (iss.id === topId) {
        return { ...iss, wasTopOfBacklog: true };
      }
      return iss;
    });
  };

  const issueCounterRef = React.useRef<Record<string, number>>({});

  const appendActivity = (
    prevList: JiraActivityItem[] | undefined,
    entry: Omit<JiraActivityItem, 'id'>
  ): JiraActivityItem[] => {
    const item: JiraActivityItem = {
      ...entry,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    return [item, ...(Array.isArray(prevList) ? prevList : [])].slice(0, 40);
  };

  const createIssue = (input: CreateIssueInput): JiraIssue | null => {
    const targetProject =
      state.projects.find((p) => p.id === (input.projectId || activeProject?.id)) ||
      activeProject;
    if (!targetProject) return null;

    const existingForProject = state.issues.filter((i) => i.projectId === targetProject.id);
    const computedKey = getNextIssueKey(targetProject.key, existingForProject);
    const parsedFromComputed = Number.parseInt(computedKey.split('-').pop() || '1', 10);
    const currentTracked = issueCounterRef.current[targetProject.id] || 0;
    const nextNumber = Math.max(parsedFromComputed, currentTracked + 1);
    issueCounterRef.current[targetProject.id] = nextNumber;
    const maxOrder =
      existingForProject.reduce((max, i) => Math.max(max, i.order), 0) + 10;
    const now = new Date().toISOString();

    const newIssue: JiraIssue = {
      id: `iss-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      key: `${targetProject.key}-${nextNumber}`,
      projectId: targetProject.id,
      type: input.type,
      summary: input.summary.trim(),
      description: (input.description || '').trim(),
      status: input.status || 'To Do',
      priority: input.priority || 'Medium',
      assignee: input.assignee ?? null,
      reporter: state.currentUser.id,
      labels: input.labels || [],
      components: input.components || [],
      storyPoints: input.storyPoints ?? null,
      epicId: input.type === 'Epic' || input.type === 'Sub-task' ? null : input.epicId || null,
      parentId: input.type === 'Sub-task' ? input.parentId || null : null,
      sprintId: input.sprintId || null,
      fixVersion: input.fixVersion || null,
      order: maxOrder,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: input.customFieldValues || {},
      createdAt: now,
      updatedAt: now,
    };

    // Execute enabled Automation Rules with trigger === 'issue_created' (normalized)
    const matchingRules = state.automationRules.filter(
      (r) =>
        r.enabled &&
        r.trigger.trim().toLowerCase().replace(/\s+/g, '_') === 'issue_created' &&
        (r.conditionType === 'Any' || r.conditionType === newIssue.type) &&
        (r.conditionPriority === 'Any' || r.conditionPriority === newIssue.priority)
    );

    for (const rule of matchingRules) {
      if (rule.actionAssign) {
        newIssue.assignee = rule.actionAssign;
      }
      if (rule.actionComment && rule.actionComment.trim()) {
        newIssue.comments.push({
          id: `auto-comment-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          authorId: 'jira-automation',
          authorName: 'Jira Automation Bot',
          text: rule.actionComment.trim(),
          createdAt: now,
        });
      }
    }

    setState((prev) => {
      const updated = recalculateTopBacklogFlag([...prev.issues, newIssue], targetProject.id);
      const nextRules = prev.automationRules.map((r) => {
        const matched = matchingRules.some((mr) => mr.id === r.id);
        if (!matched) return r;
        return {
          ...r,
          executedCount: (r.executedCount || 0) + 1,
          lastExecutionLog: `تم تطبيق القاعدة تلقائياً على المهمة [${newIssue.key}] ${newIssue.summary}`,
        };
      });
      return {
        ...prev,
        issues: updated,
        automationRules: nextRules,
        recentItemIds: recordRecentId(prev.recentItemIds, newIssue.id),
        recentActivity: appendActivity(prev.recentActivity, {
          action: 'created',
          issueId: newIssue.id,
          issueKey: newIssue.key,
          summary: newIssue.summary,
          detail: `${newIssue.type} · ${newIssue.status}`,
          projectId: targetProject.id,
          actorName: prev.currentUser.name,
          timestamp: now,
        }),
      };
    });

    if (!input.suppressToast) {
      showToast({
        message: `Work item ${newIssue.key} created`,
        issueId: newIssue.id,
        issueKey: newIssue.key,
        actionLabel: 'View item',
        tone: 'success',
      });
    }

    return newIssue;
  };

  const updateIssue = (issueId: string, updates: Partial<JiraIssue>) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target) return prev;
      const nextIssue: JiraIssue = { ...target, ...updates, updatedAt: now };
      const nextIssues = prev.issues.map((iss) => (iss.id === issueId ? nextIssue : iss));

      let detail = 'Updated fields';
      if (updates.status && updates.status !== target.status) {
        detail = `Status changed to ${updates.status}`;
      } else if (updates.priority && updates.priority !== target.priority) {
        detail = `Priority set to ${updates.priority}`;
      } else if (updates.type && updates.type !== target.type) {
        detail = `Work type changed to ${updates.type}`;
      } else if (updates.assignee !== undefined && updates.assignee !== target.assignee) {
        const assigneeName =
          prev.users.find((u) => u.id === updates.assignee)?.name || 'Unassigned';
        detail = `Assigned to ${assigneeName}`;
      } else if (updates.summary && updates.summary !== target.summary) {
        detail = 'Summary updated';
      } else if (updates.description !== undefined && updates.description !== target.description) {
        detail = 'Description updated';
      } else if (updates.storyPoints !== undefined && updates.storyPoints !== target.storyPoints) {
        detail = `Story points set to ${updates.storyPoints ?? 'Unestimated'}`;
      } else if (updates.sprintId !== undefined && updates.sprintId !== target.sprintId) {
        const sprintName =
          prev.sprints.find((s) => s.id === updates.sprintId)?.name || 'Backlog';
        detail = `Moved to ${sprintName}`;
      }

      return {
        ...prev,
        issues: recalculateTopBacklogFlag(nextIssues, target.projectId),
        recentItemIds: recordRecentId(prev.recentItemIds, nextIssue.id),
        recentActivity: appendActivity(prev.recentActivity, {
          action: 'updated',
          issueId: nextIssue.id,
          issueKey: nextIssue.key,
          summary: nextIssue.summary,
          detail,
          projectId: nextIssue.projectId,
          actorName: prev.currentUser.name,
          timestamp: now,
        }),
      };
    });
  };

  const deleteIssue = (issueId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      const removedIds = new Set(
        prev.issues
          .filter((i) => i.id === issueId || i.parentId === issueId)
          .map((i) => i.id)
      );
      const nextActivity = (prev.recentActivity || []).filter(
        (act) => !act.issueId || !removedIds.has(act.issueId)
      );
      return {
        ...prev,
        issues: prev.issues.filter((i) => !removedIds.has(i.id)),
        links: prev.links.filter(
          (l) => !removedIds.has(l.sourceIssueId) && !removedIds.has(l.targetIssueId)
        ),
        recentItemIds: removeRecentIds(prev.recentItemIds, removedIds),
        recentActivity: target
          ? appendActivity(nextActivity, {
              action: 'deleted',
              issueKey: target.key,
              summary: target.summary,
              detail: 'Work item deleted',
              projectId: target.projectId,
              actorName: prev.currentUser.name,
              timestamp: now,
            })
          : nextActivity,
      };
    });
    if (selectedIssueId === issueId) {
      setSelectedIssueId(null);
    }
  };

  const addSubtask = (parentId: string, title: string): JiraIssue | null => {
    const cleanTitle = title.trim();
    if (!cleanTitle) return null;
    const parent = state.issues.find((i) => i.id === parentId);
    if (!parent) return null;

    const created = createIssue({
      projectId: parent.projectId,
      type: 'Sub-task',
      summary: cleanTitle,
      status: 'To Do',
      priority: parent.priority,
      parentId: parent.id,
      sprintId: parent.sprintId,
      suppressToast: true,
    });

    if (created) {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        issues: prev.issues.map((iss) =>
          iss.id === parent.id ? { ...iss, updatedAt: now } : iss
        ),
      }));
    }
    return created;
  };

  const toggleSubtask = (parentId: string, subtaskId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const subtask = prev.issues.find(
        (i) => i.id === subtaskId && i.parentId === parentId
      );
      if (!subtask) return prev;
      const nextStatus: IssueStatus = subtask.status === 'Done' ? 'To Do' : 'Done';
      return {
        ...prev,
        issues: prev.issues.map((iss) => {
          if (iss.id === subtaskId) {
            return { ...iss, status: nextStatus, updatedAt: now };
          }
          if (iss.id === parentId) {
            return { ...iss, updatedAt: now };
          }
          return iss;
        }),
        recentActivity: appendActivity(prev.recentActivity, {
          action: 'subtask_toggled',
          issueId: subtask.id,
          issueKey: subtask.key,
          summary: subtask.summary,
          detail: `Subtask marked ${nextStatus}`,
          projectId: subtask.projectId,
          actorName: prev.currentUser.name,
          timestamp: now,
        }),
      };
    });
  };

  const reorderIssueInList = (issueId: string, direction: 'up' | 'down') => {
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target) return prev;

      // Filter siblings in the same container (same project, same sprintId, work items only)
      const siblings = prev.issues
        .filter(
          (i) =>
            i.projectId === target.projectId &&
            i.sprintId === target.sprintId &&
            i.type !== 'Epic' &&
            i.type !== 'Sub-task' &&
            !i.archivedInCompletedSprint
        )
        .sort((a, b) => a.order - b.order);

      const idx = siblings.findIndex((i) => i.id === issueId);
      if (idx === -1) return prev;
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= siblings.length) return prev;

      const reordered = [...siblings];
      const [moved] = reordered.splice(idx, 1);
      reordered.splice(swapIdx, 0, moved);

      const orderMap = new Map<string, number>();
      reordered.forEach((item, index) => {
        orderMap.set(item.id, (index + 1) * 10);
      });

      const nextIssues = prev.issues.map((iss) =>
        orderMap.has(iss.id) ? { ...iss, order: orderMap.get(iss.id)! } : iss
      );

      return {
        ...prev,
        issues: recalculateTopBacklogFlag(nextIssues, target.projectId),
      };
    });
  };

  const reorderIssueToTop = (issueId: string) => {
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target) return prev;

      const minOrder = prev.issues
        .filter((i) => i.projectId === target.projectId)
        .reduce((min, i) => Math.min(min, i.order), 0);

      const nextIssues = prev.issues.map((iss) =>
        iss.id === issueId
          ? { ...iss, order: minOrder - 10, wasTopOfBacklog: true }
          : iss
      );

      return {
        ...prev,
        issues: recalculateTopBacklogFlag(nextIssues, target.projectId),
      };
    });
  };

  const moveIssueBefore = (draggedId: string, targetId: string) => {
    if (draggedId === targetId) return;
    setState((prev) => {
      const dragged = prev.issues.find((i) => i.id === draggedId);
      const target = prev.issues.find((i) => i.id === targetId);
      if (!dragged || !target || dragged.projectId !== target.projectId) return prev;

      const siblings = prev.issues
        .filter(
          (i) =>
            i.projectId === target.projectId &&
            i.type !== 'Epic' &&
            i.type !== 'Sub-task' &&
            !i.archivedInCompletedSprint
        )
        .sort((a, b) => a.order - b.order);

      const withoutDragged = siblings.filter((i) => i.id !== draggedId);
      const targetIndex = withoutDragged.findIndex((i) => i.id === targetId);
      if (targetIndex === -1) return prev;

      withoutDragged.splice(targetIndex, 0, { ...dragged, sprintId: target.sprintId });

      const orderMap = new Map<string, number>();
      withoutDragged.forEach((item, index) => {
        orderMap.set(item.id, (index + 1) * 10);
      });

      const nextIssues = prev.issues.map((iss) => {
        if (iss.id === draggedId) {
          return {
            ...iss,
            sprintId: target.sprintId,
            order: orderMap.get(iss.id) ?? iss.order,
          };
        }
        if (orderMap.has(iss.id)) {
          return { ...iss, order: orderMap.get(iss.id)! };
        }
        return iss;
      });

      return {
        ...prev,
        issues: recalculateTopBacklogFlag(nextIssues, target.projectId),
      };
    });
  };

  const parseDurationWeeks = (
    duration?: string,
    startDate?: string,
    endDate?: string,
    fallbackWeeks: number = 2
  ): number => {
    if (duration) {
      const weekMatch = duration.match(/(\d+)\s*week/i);
      if (weekMatch) {
        const parsed = Number.parseInt(weekMatch[1], 10);
        if (!Number.isNaN(parsed) && parsed > 0) return parsed;
      }
      const dayMatch = duration.match(/(\d+)\s*day/i);
      if (dayMatch) {
        const parsedDays = Number.parseInt(dayMatch[1], 10);
        if (!Number.isNaN(parsedDays) && parsedDays > 0) {
          return Math.max(1, Math.round(parsedDays / 7));
        }
      }
    }
    if (startDate && endDate) {
      const startMs = Date.parse(startDate);
      const endMs = Date.parse(endDate);
      if (!Number.isNaN(startMs) && !Number.isNaN(endMs) && endMs > startMs) {
        return Math.max(1, Math.round((endMs - startMs) / (7 * 24 * 60 * 60 * 1000)));
      }
    }
    return fallbackWeeks > 0 ? fallbackWeeks : 2;
  };

  const moveWorkItemToSprint = (
    itemId: string,
    targetSprintId: string | null,
    targetIndex?: number
  ) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === itemId);
      if (!target) return prev;

      if (
        targetSprintId !== null &&
        !prev.sprints.some((s) => s.id === targetSprintId)
      ) {
        return prev;
      }

      const targetPeers = prev.issues
        .filter(
          (i) =>
            i.projectId === target.projectId &&
            i.id !== itemId &&
            i.sprintId === targetSprintId &&
            i.type !== 'Epic' &&
            i.type !== 'Sub-task' &&
            !i.archivedInCompletedSprint
        )
        .sort((a, b) => a.order - b.order);

      const insertAt =
        typeof targetIndex === 'number' && !Number.isNaN(targetIndex)
          ? Math.max(0, Math.min(targetIndex, targetPeers.length))
          : targetPeers.length;

      const reorderedTargetList = [...targetPeers];
      reorderedTargetList.splice(insertAt, 0, {
        ...target,
        sprintId: targetSprintId,
      });

      const orderMap = new Map<string, number>();
      reorderedTargetList.forEach((item, idx) => {
        orderMap.set(item.id, (idx + 1) * 10);
      });

      const nextIssues = prev.issues.map((iss) => {
        if (iss.id === itemId) {
          return {
            ...iss,
            sprintId: targetSprintId,
            order: orderMap.get(iss.id) ?? iss.order,
            wasTopOfBacklog:
              targetSprintId === null && insertAt === 0
                ? true
                : iss.wasTopOfBacklog,
            updatedAt: now,
          };
        }
        if (iss.parentId === itemId) {
          return {
            ...iss,
            sprintId: targetSprintId,
            updatedAt: now,
          };
        }
        if (orderMap.has(iss.id)) {
          return {
            ...iss,
            order: orderMap.get(iss.id)!,
          };
        }
        return iss;
      });

      return {
        ...prev,
        issues: recalculateTopBacklogFlag(nextIssues, target.projectId),
        recentItemIds: recordRecentId(prev.recentItemIds, itemId),
      };
    });
  };

  const moveIssueToSprint = (issueId: string, sprintId: string | null) => {
    moveWorkItemToSprint(issueId, sprintId);
  };

  const createSprint = (
    projectIdOrInput: string | CreateSprintInput
  ): JiraSprint | null => {
    const isStringArg = typeof projectIdOrInput === 'string';
    const targetProjectId = isStringArg
      ? projectIdOrInput
      : projectIdOrInput.projectId || activeProject?.id;

    const targetProject = targetProjectId
      ? state.projects.find((p) => p.id === targetProjectId) || null
      : activeProject;

    if (!targetProject) return null;

    const existingForProject = state.sprints.filter(
      (s) => s.projectId === targetProject.id
    );
    const maxSprintNum = existingForProject.reduce((max, s) => {
      const match = s.name.match(/(\d+)\s*$/);
      const parsed = match ? Number.parseInt(match[1], 10) : 0;
      return Number.isNaN(parsed) ? max : Math.max(max, parsed);
    }, existingForProject.length);
    const autoName = `${targetProject.key} Sprint ${maxSprintNum + 1}`;

    const durationWeeks = isStringArg
      ? 2
      : projectIdOrInput.durationWeeks ||
        parseDurationWeeks(projectIdOrInput.duration, undefined, undefined, 2);
    const duration = isStringArg
      ? '2 weeks'
      : projectIdOrInput.duration ||
        `${durationWeeks} ${durationWeeks === 1 ? 'week' : 'weeks'}`;

    const newSprint: JiraSprint = {
      id: `sprint-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      projectId: targetProject.id,
      name: isStringArg
        ? autoName
        : projectIdOrInput.name.trim() || autoName,
      goal: isStringArg ? '' : projectIdOrInput.goal.trim(),
      durationWeeks,
      duration,
      status: 'planned',
    };

    setState((prev) => ({
      ...prev,
      sprints: [...prev.sprints, newSprint],
    }));

    return newSprint;
  };

  const updateSprint = (sprintId: string, updates: UpdateSprintInput) => {
    setState((prev) => ({
      ...prev,
      sprints: prev.sprints.map((s) => {
        if (s.id !== sprintId) return s;
        const nextStartDate =
          updates.startDate !== undefined ? updates.startDate : s.startDate;
        const nextEndDate =
          updates.endDate !== undefined ? updates.endDate : s.endDate;
        const nextDuration =
          updates.duration !== undefined ? updates.duration : s.duration;
        const nextDurationWeeks =
          updates.durationWeeks !== undefined
            ? updates.durationWeeks
            : updates.duration !== undefined ||
                updates.startDate !== undefined ||
                updates.endDate !== undefined
              ? parseDurationWeeks(
                  nextDuration,
                  nextStartDate,
                  nextEndDate,
                  s.durationWeeks
                )
              : s.durationWeeks;
        return {
          ...s,
          name:
            updates.name !== undefined
              ? updates.name.trim() || s.name
              : s.name,
          goal: updates.goal !== undefined ? updates.goal.trim() : s.goal,
          startDate: nextStartDate,
          endDate: nextEndDate,
          duration: nextDuration,
          durationWeeks: nextDurationWeeks,
        };
      }),
    }));
  };

  const deleteSprint = (sprintId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const targetSprint = prev.sprints.find((s) => s.id === sprintId);
      if (!targetSprint || targetSprint.status !== 'planned') return prev;

      const nextSprints = prev.sprints.filter((s) => s.id !== sprintId);
      const nextIssues = prev.issues.map((iss) =>
        iss.sprintId === sprintId
          ? {
              ...iss,
              sprintId: null,
              updatedAt: now,
            }
          : iss
      );

      return {
        ...prev,
        sprints: nextSprints,
        issues: recalculateTopBacklogFlag(nextIssues, targetSprint.projectId),
      };
    });
  };

  const startSprint = (
    sprintId: string,
    payload?: StartSprintPayload | Partial<CreateSprintInput>
  ) => {
    const now = new Date();
    const hasExplicitDates = Boolean(
      payload &&
        'startDate' in payload &&
        typeof payload.startDate === 'string' &&
        'endDate' in payload &&
        typeof payload.endDate === 'string'
    );

    setState((prev) => {
      const targetSprint = prev.sprints.find((s) => s.id === sprintId);
      if (!targetSprint) return prev;
      const resolvedName = payload?.name?.trim() || targetSprint.name;

      return {
        ...prev,
        sprints: prev.sprints.map((s) => {
          if (s.id !== sprintId) return s;

          const explicitStart =
            hasExplicitDates && payload && 'startDate' in payload
              ? payload.startDate
              : undefined;
          const explicitEnd =
            hasExplicitDates && payload && 'endDate' in payload
              ? payload.endDate
              : undefined;
          const explicitDuration =
            payload && 'duration' in payload && typeof payload.duration === 'string'
              ? payload.duration
              : undefined;
          const explicitWeeks =
            payload &&
            'durationWeeks' in payload &&
            typeof payload.durationWeeks === 'number'
              ? payload.durationWeeks
              : undefined;

          const durationWeeks =
            explicitWeeks ||
            parseDurationWeeks(
              explicitDuration,
              explicitStart,
              explicitEnd,
              s.durationWeeks || 2
            );
          const duration =
            explicitDuration ||
            `${durationWeeks} ${durationWeeks === 1 ? 'week' : 'weeks'}`;
          const startDate = explicitStart || now.toISOString();
          const endDate =
            explicitEnd ||
            new Date(
              now.getTime() + durationWeeks * 7 * 24 * 60 * 60 * 1000
            ).toISOString();

          return {
            ...s,
            name: resolvedName,
            goal: payload?.goal !== undefined ? payload.goal.trim() : s.goal,
            duration,
            durationWeeks,
            status: 'active',
            startDate,
            endDate,
          };
        }),
        recentActivity: appendActivity(prev.recentActivity, {
          action: 'sprint_started',
          summary: resolvedName,
          detail: 'Sprint started',
          projectId: targetSprint.projectId,
          actorName: prev.currentUser.name,
          timestamp: now.toISOString(),
        }),
      };
    });
  };

  const completeSprint = (
    sprintId: string,
    moveIncompleteTo: 'backlog' | string | null
  ) => {
    const now = new Date().toISOString();
    const resolvedDestination: string | null =
      !moveIncompleteTo ||
      moveIncompleteTo === 'backlog' ||
      moveIncompleteTo === sprintId
        ? null
        : moveIncompleteTo;

    setState((prev) => {
      const targetSprint = prev.sprints.find((s) => s.id === sprintId);
      if (!targetSprint) return prev;

      const nextSprints = prev.sprints.map((s) =>
        s.id === sprintId
          ? { ...s, status: 'completed' as const, completedAt: now }
          : s
      );

      const nextIssues = prev.issues.map((iss) => {
        if (iss.sprintId !== sprintId) return iss;
        if (iss.status === 'Done') {
          return {
            ...iss,
            archivedInCompletedSprint: true,
            updatedAt: now,
          };
        }
        return {
          ...iss,
          sprintId: resolvedDestination,
          returnedToBacklogFromSprint: resolvedDestination === null,
          archivedInCompletedSprint: false,
          updatedAt: now,
        };
      });

      const doneCount = prev.issues.filter(
        (iss) => iss.sprintId === sprintId && iss.status === 'Done'
      ).length;

      return {
        ...prev,
        sprints: nextSprints,
        issues: recalculateTopBacklogFlag(nextIssues, targetSprint.projectId),
        recentActivity: appendActivity(prev.recentActivity, {
          action: 'sprint_completed',
          summary: targetSprint.name,
          detail: `Sprint completed (${doneCount} Done)`,
          projectId: targetSprint.projectId,
          actorName: prev.currentUser.name,
          timestamp: now,
        }),
      };
    });
  };

  const setActiveJqlQuery = (query: string) => {
    setState((prev) => ({
      ...prev,
      activeJqlQuery: query,
    }));
  };

  const saveFilter = (name: string, jql: string): JiraFilter => {
    const cleanName = name.trim();
    const newFilter: JiraFilter = {
      id: `filter-${Date.now()}`,
      name: cleanName,
      jql: jql.trim(),
      projectId: activeProject?.id,
    };

    setState((prev) => {
      const existsIdx = prev.filters.findIndex(
        (f) => f.name.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (existsIdx >= 0) {
        const nextFilters = [...prev.filters];
        nextFilters[existsIdx] = { ...nextFilters[existsIdx], jql: jql.trim() };
        return { ...prev, filters: nextFilters, activeJqlQuery: jql.trim() };
      }
      return {
        ...prev,
        filters: [...prev.filters, newFilter],
        activeJqlQuery: jql.trim(),
      };
    });

    return newFilter;
  };

  const deleteFilter = (filterId: string) => {
    setState((prev) => ({
      ...prev,
      filters: prev.filters.filter((f) => f.id !== filterId),
    }));
  };

  const addIssueLink = (
    sourceIssueId: string,
    targetIssueId: string,
    type: IssueLinkType
  ): JiraIssueLink | null => {
    if (!sourceIssueId || !targetIssueId || sourceIssueId === targetIssueId) return null;
    const newLink: JiraIssueLink = {
      id: `link-${Date.now()}`,
      sourceIssueId,
      targetIssueId,
      type,
    };

    setState((prev) => {
      const alreadyExists = prev.links.some(
        (l) =>
          l.sourceIssueId === sourceIssueId &&
          l.targetIssueId === targetIssueId &&
          l.type === type
      );
      if (alreadyExists) return prev;
      return {
        ...prev,
        links: [...prev.links, newLink],
      };
    });

    return newLink;
  };

  const removeIssueLink = (linkId: string) => {
    setState((prev) => ({
      ...prev,
      links: prev.links.filter((l) => l.id !== linkId),
    }));
  };

  const addIssueComment = (issueId: string, text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const now = new Date().toISOString();
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target) return prev;
      return {
        ...prev,
        issues: prev.issues.map((iss) =>
          iss.id === issueId
            ? {
                ...iss,
                updatedAt: now,
                comments: [
                  ...iss.comments,
                  {
                    id: `comment-${Date.now()}`,
                    authorId: prev.currentUser.id,
                    authorName: prev.currentUser.name,
                    text: cleanText,
                    createdAt: now,
                  },
                ],
              }
            : iss
        ),
        recentItemIds: recordRecentId(prev.recentItemIds, target.id),
        recentActivity: appendActivity(prev.recentActivity, {
          action: 'commented',
          issueId: target.id,
          issueKey: target.key,
          summary: target.summary,
          detail: cleanText.length > 60 ? `${cleanText.slice(0, 57)}...` : cleanText,
          projectId: target.projectId,
          actorName: prev.currentUser.name,
          timestamp: now,
        }),
      };
    });
  };

  const toggleIssueWatcher = (issueId: string, userId?: string) => {
    setState((prev) => {
      const targetUserId = userId || prev.currentUser.id;
      return {
        ...prev,
        issues: prev.issues.map((iss) => {
          if (iss.id !== issueId) return iss;
          const isWatching = iss.watchers.includes(targetUserId);
          return {
            ...iss,
            watchers: isWatching
              ? iss.watchers.filter((w) => w !== targetUserId)
              : [...iss.watchers, targetUserId],
          };
        }),
      };
    });
  };

  const createRelease = (name: string, releaseDate?: string): JiraRelease | null => {
    const targetProject = activeProject || state.projects[0];
    if (!targetProject) return null;
    const cleanName = name.trim();
    if (!cleanName) return null;

    const newRelease: JiraRelease = {
      id: `rel-${Date.now()}`,
      projectId: targetProject.id,
      name: cleanName,
      releaseDate: releaseDate || new Date().toISOString().slice(0, 10),
      status: 'unreleased',
    };

    setState((prev) => {
      if (
        prev.releases.some(
          (r) =>
            r.projectId === targetProject.id &&
            r.name.trim().toLowerCase() === cleanName.toLowerCase()
        )
      ) {
        return prev;
      }
      return {
        ...prev,
        releases: [...prev.releases, newRelease],
      };
    });

    return newRelease;
  };

  const updateReleaseStatus = (releaseId: string, status: 'unreleased' | 'released') => {
    setState((prev) => ({
      ...prev,
      releases: prev.releases.map((r) => (r.id === releaseId ? { ...r, status } : r)),
    }));
  };

  const createDashboard = (name: string): JiraDashboard => {
    const cleanName = name.trim();
    const newDashboard: JiraDashboard = {
      id: `dash-${Date.now()}`,
      name: cleanName,
      gadgets: [],
    };

    setState((prev) => {
      const existing = prev.dashboards.find(
        (d) => d.name.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (existing) return prev;
      return {
        ...prev,
        dashboards: [...prev.dashboards, newDashboard],
      };
    });

    return newDashboard;
  };

  const addDashboardGadget = (
    dashboardId: string,
    gadget: Omit<JiraDashboardGadget, 'id'>
  ) => {
    setState((prev) => ({
      ...prev,
      dashboards: prev.dashboards.map((d) =>
        d.id === dashboardId
          ? {
              ...d,
              gadgets: [
                ...d.gadgets,
                {
                  ...gadget,
                  id: `gadget-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                },
              ],
            }
          : d
      ),
    }));
  };

  const removeDashboardGadget = (dashboardId: string, gadgetId: string) => {
    setState((prev) => ({
      ...prev,
      dashboards: prev.dashboards.map((d) =>
        d.id === dashboardId
          ? { ...d, gadgets: d.gadgets.filter((g) => g.id !== gadgetId) }
          : d
      ),
    }));
  };

  const createAutomationRule = (
    ruleInput: Omit<JiraAutomationRule, 'id' | 'executedCount' | 'lastExecutionLog'>
  ): JiraAutomationRule => {
    const newRule: JiraAutomationRule = {
      ...ruleInput,
      id: `rule-${Date.now()}`,
      executedCount: 0,
    };

    setState((prev) => ({
      ...prev,
      automationRules: [...prev.automationRules, newRule],
    }));

    return newRule;
  };

  const toggleAutomationRule = (ruleId: string) => {
    setState((prev) => ({
      ...prev,
      automationRules: prev.automationRules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const deleteAutomationRule = (ruleId: string) => {
    setState((prev) => ({
      ...prev,
      automationRules: prev.automationRules.filter((r) => r.id !== ruleId),
    }));
  };

  const addCustomField = (name: string, options: string[]): JiraCustomField => {
    const cleanName = name.trim();
    const cleanOptions = options.map((o) => o.trim()).filter(Boolean);
    const newField: JiraCustomField = {
      id: `cf-${Date.now()}`,
      name: cleanName,
      options: cleanOptions.length > 0 ? cleanOptions : ['Dev', 'Staging', 'Prod'],
    };

    setState((prev) => {
      const existsIdx = prev.customFields.findIndex(
        (cf) => cf.name.trim().toLowerCase() === cleanName.toLowerCase()
      );
      if (existsIdx >= 0) {
        const nextFields = [...prev.customFields];
        nextFields[existsIdx] = {
          ...nextFields[existsIdx],
          options: newField.options,
        };
        return { ...prev, customFields: nextFields };
      }
      return {
        ...prev,
        customFields: [...prev.customFields, newField],
      };
    });

    return newField;
  };

  const removeCustomField = (fieldId: string) => {
    setState((prev) => ({
      ...prev,
      customFields: prev.customFields.filter((cf) => cf.id !== fieldId),
    }));
  };

  const linkGitBranch = (
    issueId: string,
    branchName: string,
    commitMessage?: string,
    autoTransitionTo: IssueStatus = 'In Review'
  ) => {
    const cleanBranch = branchName.trim();
    if (!cleanBranch) return;

    setState((prev) => {
      // Resolve target issue: prioritize an explicit Jira issue key embedded in branch/commit (e.g. feature/SHOP-2-login),
      // then fall back to explicit issueId, then first Story/issue.
      const embeddedKeyMatch =
        cleanBranch.match(/([A-Z]+-\d+)/i) ||
        (commitMessage ? commitMessage.match(/([A-Z]+-\d+)/i) : null);
      let targetIssue = embeddedKeyMatch
        ? prev.issues.find(
            (i) => i.key.toUpperCase() === embeddedKeyMatch[1].toUpperCase()
          )
        : undefined;
      if (!targetIssue) {
        targetIssue = prev.issues.find((i) => i.id === issueId);
      }
      if (!targetIssue) {
        targetIssue = prev.issues.find((i) => i.type === 'Story') || prev.issues[0];
      }
      if (!targetIssue) return prev;

      // Determine target status from Smart Commit command (#done, #in-progress, #in-review) or autoTransitionTo
      let nextStatus: IssueStatus = autoTransitionTo;
      if (commitMessage) {
        const lowerMsg = commitMessage.toLowerCase();
        if (lowerMsg.includes('#done')) nextStatus = 'Done';
        else if (lowerMsg.includes('#in-progress')) nextStatus = 'In Progress';
        else if (lowerMsg.includes('#in-review')) nextStatus = 'In Review';
      }

      const targetId = targetIssue.id;
      const nextIssues = prev.issues.map((iss) => {
        if (iss.id !== targetId) return iss;
        const nextBranches = iss.gitBranches.includes(cleanBranch)
          ? iss.gitBranches
          : [...iss.gitBranches, cleanBranch];
        const nextComments = commitMessage?.trim()
          ? [
              ...iss.comments,
              {
                id: `git-commit-${Date.now()}`,
                authorId: 'git-integration',
                authorName: 'Git / Smart Commit',
                text: `تم ربط الفرع [${cleanBranch}] — ${commitMessage.trim()} (انتقلت الحالة تلقائياً إلى ${nextStatus})`,
                createdAt: new Date().toISOString(),
              },
            ]
          : iss.comments;

        return {
          ...iss,
          gitBranches: nextBranches,
          status: nextStatus,
          comments: nextComments,
        };
      });

      return {
        ...prev,
        issues: nextIssues,
      };
    });
  };

  const buildPrerequisiteState = (prev: JiraState, moduleId: string): JiraState => {
    let projects = [...prev.projects];
    let shopProject = projects.find((p) => p.key.toUpperCase() === 'SHOP');
    if (!shopProject && moduleId !== 'module-1') {
      shopProject = {
        id: 'proj-shop',
        name: 'تطبيق المتجر',
        key: 'SHOP',
        template: 'scrum',
        managementType: 'team-managed',
        lead: prev.currentUser.id,
        createdAt: new Date().toISOString(),
      };
      projects.push(shopProject);
    }

    let nextView: ActiveJiraView = 'backlog';
    if (moduleId === 'module-4') nextView = 'board';
    else if (moduleId === 'module-5') nextView = 'jql';
    else if (moduleId === 'module-7') nextView = 'timeline';
    else if (moduleId === 'module-8') nextView = 'dashboards';
    else if (moduleId === 'module-9') nextView = 'automation';
    else if (moduleId === 'module-10') nextView = 'settings';

    if (!shopProject) {
      return {
        ...prev,
        activeModuleId: moduleId,
        activeView: nextView,
      };
    }

    const projId = shopProject.id;
    let issues = [...prev.issues];
    let sprints = [...prev.sprints];
    let filters = [...prev.filters];

    const needsBaseIssues = [
      'module-3',
      'module-4',
      'module-5',
      'module-6',
      'module-7',
      'module-8',
      'module-9',
      'module-10',
      'capstone-final',
    ].includes(moduleId);

    const isPostModule4 = [
      'module-5',
      'module-6',
      'module-7',
      'module-8',
      'module-9',
      'module-10',
      'capstone-final',
    ].includes(moduleId);

    if (needsBaseIssues) {
      const hasEpic = issues.some(
        (i) => i.projectId === projId && i.type === 'Epic' && i.summary.includes('نظام تسجيل الدخول')
      );
      let epicId = issues.find(
        (i) => i.projectId === projId && i.type === 'Epic' && i.summary.includes('نظام تسجيل الدخول')
      )?.id;

      if (!hasEpic) {
        epicId = 'iss-prep-epic';
        issues.push({
          id: epicId,
          key: 'SHOP-1',
          projectId: projId,
          type: 'Epic',
          summary: 'نظام تسجيل الدخول',
          description: 'بناء منظومة المصادقة وتسجيل الدخول للمستخدمين',
          status: 'To Do',
          priority: 'Medium',
          assignee: null,
          reporter: prev.currentUser.id,
          labels: [],
          components: [],
          storyPoints: null,
          epicId: null,
          parentId: null,
          sprintId: null,
          fixVersion: null,
          order: 10,
          watchers: [],
          comments: [],
          gitBranches: [],
          customFieldValues: {},
          createdAt: new Date().toISOString(),
        });
      }

      let story = issues.find(
        (i) => i.projectId === projId && i.type === 'Story' && i.summary.includes('إنشاء صفحة تسجيل دخول')
      );
      if (!story) {
        story = {
          id: 'iss-prep-story',
          key: 'SHOP-2',
          projectId: projId,
          type: 'Story',
          summary: 'إنشاء صفحة تسجيل دخول بالبريد الإلكتروني',
          description: 'تمكين المستخدم من إدخال البريد الإلكتروني وكلمة المرور للدخول',
          status: isPostModule4 ? 'In Progress' : 'To Do',
          priority: 'Medium',
          assignee: null,
          reporter: prev.currentUser.id,
          labels: [],
          components: ['Frontend'],
          storyPoints: moduleId === 'module-4' || isPostModule4 ? 5 : null,
          epicId: epicId || null,
          parentId: null,
          sprintId: null,
          fixVersion: null,
          order: 20,
          returnedToBacklogFromSprint: isPostModule4,
          watchers: [],
          comments: [],
          gitBranches: [],
          customFieldValues: {},
          createdAt: new Date().toISOString(),
        };
        issues.push(story);
      }

      const hasSubtask = issues.some(
        (i) => i.projectId === projId && i.type === 'Sub-task' && i.parentId === story!.id
      );
      if (!hasSubtask) {
        issues.push({
          id: 'iss-prep-subtask',
          key: 'SHOP-3',
          projectId: projId,
          type: 'Sub-task',
          summary: 'تصميم واجهة الحقول',
          description: '',
          status: 'To Do',
          priority: 'Medium',
          assignee: null,
          reporter: prev.currentUser.id,
          labels: [],
          components: [],
          storyPoints: null,
          epicId: null,
          parentId: story.id,
          sprintId: null,
          fixVersion: null,
          order: 30,
          watchers: [],
          comments: [],
          gitBranches: [],
          customFieldValues: {},
          createdAt: new Date().toISOString(),
        });
      }

      let bug = issues.find(
        (i) => i.projectId === projId && i.type === 'Bug' && i.summary.includes('زر الدخول لا يستجيب')
      );
      if (!bug) {
        bug = {
          id: 'iss-prep-bug',
          key: 'SHOP-4',
          projectId: projId,
          type: 'Bug',
          summary: 'زر الدخول لا يستجيب على الهاتف',
          description: 'الزر لا يرسل النموذج على شاشات الهواتف الذكية',
          status: isPostModule4 ? 'Done' : 'To Do',
          priority: 'High',
          assignee: isPostModule4 ? prev.currentUser.id : null,
          reporter: prev.currentUser.id,
          labels: ['mobile'],
          components: [],
          storyPoints: moduleId === 'module-4' || isPostModule4 ? 2 : null,
          epicId: null,
          parentId: null,
          sprintId: null,
          fixVersion: null,
          order: moduleId === 'module-4' || isPostModule4 ? 5 : 40,
          wasTopOfBacklog: moduleId === 'module-4' || isPostModule4,
          archivedInCompletedSprint: isPostModule4,
          watchers: [],
          comments: [],
          gitBranches: [],
          customFieldValues: {},
          createdAt: new Date().toISOString(),
        };
        issues.push(bug);
      } else if (isPostModule4) {
        issues = issues.map((iss) =>
          iss.id === bug!.id
            ? {
                ...iss,
                status: 'Done',
                assignee: iss.assignee || prev.currentUser.id,
                storyPoints: iss.storyPoints || 2,
              }
            : iss
        );
      }

      if (moduleId === 'module-4' || isPostModule4) {
        let sprint1 = sprints.find(
          (s) =>
            s.projectId === projId &&
            /^(?:[a-z0-9_-]+\s+)?sprint\s*1$/i.test(s.name.trim())
        );
        if (!sprint1) {
          sprint1 = {
            id: 'sprint-prep-1',
            projectId: projId,
            name: 'Sprint 1',
            goal: 'إطلاق وتسوية تسجيل الدخول',
            durationWeeks: 2,
            status: isPostModule4 ? 'completed' : 'active',
            startDate: new Date().toISOString(),
            completedAt: isPostModule4 ? new Date().toISOString() : undefined,
          };
          sprints.push(sprint1);
        } else if (moduleId === 'module-4') {
          sprints = sprints.map((s) =>
            s.id === sprint1!.id ? { ...s, status: 'active' } : s
          );
        }

        if (moduleId === 'module-4') {
          issues = issues.map((iss) => {
            if (iss.id === story!.id) {
              return { ...iss, storyPoints: 5, sprintId: sprint1!.id };
            }
            if (iss.id === bug!.id) {
              return {
                ...iss,
                storyPoints: 2,
                order: 5,
                wasTopOfBacklog: true,
                sprintId: sprint1!.id,
              };
            }
            return iss;
          });
        }
      }

      if (moduleId === 'module-8') {
        const hasResolvedBugsFilter = filters.some(
          (f) => f.name.trim() === 'الأخطاء المحلولة'
        );
        if (!hasResolvedBugsFilter) {
          filters.push({
            id: 'filter-prep-resolved-bugs',
            name: 'الأخطاء المحلولة',
            jql: "project = 'SHOP' AND type = Bug AND status = Done",
            projectId: projId,
          });
        }
      }
    }

    issueCounterRef.current[projId] = Math.max(
      issues.filter((i) => i.projectId === projId).length,
      issueCounterRef.current[projId] || 0
    );

    return {
      ...prev,
      projects,
      activeProjectId: projId,
      issues,
      sprints,
      filters,
      activeModuleId: moduleId,
      activeView: nextView,
    };
  };

  const prepareModulePrerequisites = (moduleId: string) => {
    setCourseState((prev) => buildPrerequisiteState(prev, moduleId));
  };

  const resetCurrentExercise = () => {
    setSelectedIssueId(null);
    if (isSandboxMode) {
      setSandboxState(createInitialSandboxState());
      return;
    }
    const activeMod = courseState.activeModuleId;
    issueCounterRef.current = {};
    const cleanBase: JiraState = {
      ...getInitialState(),
      activeModuleId: activeMod,
    };
    if (activeMod === 'module-0' || activeMod === 'module-0b' || activeMod === 'module-1') {
      setCourseState(cleanBase);
    } else {
      setCourseState(buildPrerequisiteState(cleanBase, activeMod));
    }
  };

  const resetAllState = () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(SANDBOX_STORAGE_KEY);
    localStorage.removeItem(COMPLETED_LESSONS_KEY);
    localStorage.removeItem(QUIZ_ANSWERS_KEY);
    localStorage.removeItem('jira_academy_capstone_realworld_v1');
    issueCounterRef.current = {};
    setIsSandboxMode(false);
    setCourseState(getInitialState());
    setSandboxState(createInitialSandboxState());
    setActiveLessonIdState('1.1');
    setCompletedLessonIds([]);
    setQuizAnswers({});
    setSelectedIssueId(null);
  };

  return (
    <JiraStateContext.Provider
      value={{
        state,
        workItems: state.issues,
        recentActivity: state.recentActivity || [],
        recentItemIds: state.recentItemIds || [],
        recentProjectIds: state.recentProjectIds || [],
        starredProjectIds: state.starredProjectIds || [],
        curriculum: curriculumData,
        activeProject,
        projectIssues,
        projectSprints,
        epics,
        validationByModule,
        currentModuleValidation,
        isProjectModalOpen,
        setProjectModalOpen,
        isCreateIssueModalOpen,
        isCreateModalOpen: isCreateIssueModalOpen,
        createIssueDefaults,
        openCreateIssueModal,
        openCreateModal: openCreateIssueModal,
        closeCreateIssueModal,
        closeCreateModal: closeCreateIssueModal,
        selectedIssueId,
        selectedWorkItemId: selectedIssueId,
        setSelectedIssueId,
        openWorkItem,
        closeWorkItem,
        toast,
        showToast,
        dismissToast,
        activeLessonId,
        completedLessonIds,
        setActiveLessonId,
        toggleLessonCompleted,
        setActiveModuleId,
        setActiveView,
        setSwimlaneMode,
        createProject,
        updateProject,
        deleteProject,
        selectProject,
        toggleStarProject,
        addPersonToProject,
        savedTemplates: state.savedTemplates || [],
        saveProjectAsTemplate,
        enabledOptionalTabs,
        toggleOptionalProjectTab,
        enableOptionalProjectTab,
        simulatorSettings,
        updateSimulatorSettings,
        resetDemoDataOnly,
        recordRecentItem,
        createIssue,
        createWorkItem: createIssue,
        updateIssue,
        updateWorkItem: updateIssue,
        deleteIssue,
        deleteWorkItem: deleteIssue,
        addSubtask,
        toggleSubtask,
        reorderIssueInList,
        reorderIssueToTop,
        moveIssueBefore,
        moveIssueToSprint,
        moveWorkItemToSprint,
        createSprint,
        updateSprint,
        deleteSprint,
        startSprint,
        completeSprint,
        setActiveJqlQuery,
        saveFilter,
        deleteFilter,
        addIssueLink,
        removeIssueLink,
        addIssueComment,
        addComment: addIssueComment,
        toggleIssueWatcher,
        createRelease,
        updateReleaseStatus,
        createDashboard,
        addDashboardGadget,
        removeDashboardGadget,
        createAutomationRule,
        toggleAutomationRule,
        deleteAutomationRule,
        addCustomField,
        removeCustomField,
        linkGitBranch,
        prepareModulePrerequisites,
        resetCurrentExercise,
        resetAllState,
        isSandboxMode,
        enterSandboxMode,
        exitSandboxMode,
        resetSandboxState,
        quizAnswers,
        selectQuizAnswer,
        lessonTheme,
        toggleLessonTheme,
      }}
    >
      {children}
    </JiraStateContext.Provider>
  );
};

export function useJiraState(): JiraContextValue {
  const ctx = useContext(JiraStateContext);
  if (!ctx) {
    throw new Error('useJiraState must be used within a JiraStateProvider');
  }
  return ctx;
}
