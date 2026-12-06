import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import {
  ActiveJiraView,
  IssueLinkType,
  IssuePriority,
  IssueStatus,
  IssueType,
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
  ModuleValidationSummary,
  ProjectManagementType,
  ProjectTemplate,
  SwimlaneMode,
} from '../types/jira';
import curriculumData from '../data/curriculum.json';
import { validateModule } from '../utils/validation';
import { toggleLessonInList } from '../utils/progress';
import { createInitialSandboxState } from '../utils/sandboxState';

export interface CreateProjectInput {
  name: string;
  key: string;
  template: ProjectTemplate;
  managementType?: ProjectManagementType;
}

export interface CreateIssueInput {
  projectId?: string;
  type: IssueType;
  summary: string;
  description?: string;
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
}

export interface CreateSprintInput {
  name: string;
  goal: string;
  durationWeeks?: number;
}

interface JiraContextValue {
  state: JiraState;
  curriculum: typeof curriculumData;
  activeProject: JiraProject | null;
  projectIssues: JiraIssue[];
  projectSprints: JiraSprint[];
  epics: JiraIssue[];
  validationByModule: Record<string, ModuleValidationSummary>;
  currentModuleValidation: ModuleValidationSummary;
  // UI Modals
  isProjectModalOpen: boolean;
  setProjectModalOpen: (open: boolean) => void;
  isCreateIssueModalOpen: boolean;
  createIssueDefaults: Partial<CreateIssueInput> | null;
  openCreateIssueModal: (defaults?: Partial<CreateIssueInput>) => void;
  closeCreateIssueModal: () => void;
  selectedIssueId: string | null;
  setSelectedIssueId: (id: string | null) => void;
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
  selectProject: (projectId: string) => void;
  createIssue: (input: CreateIssueInput) => JiraIssue | null;
  updateIssue: (issueId: string, updates: Partial<JiraIssue>) => void;
  deleteIssue: (issueId: string) => void;
  reorderIssueInList: (issueId: string, direction: 'up' | 'down') => void;
  reorderIssueToTop: (issueId: string) => void;
  moveIssueBefore: (draggedId: string, targetId: string) => void;
  moveIssueToSprint: (issueId: string, sprintId: string | null) => void;
  createSprint: (input: CreateSprintInput) => JiraSprint | null;
  updateSprint: (sprintId: string, updates: Partial<JiraSprint>) => void;
  startSprint: (sprintId: string, updates?: Partial<CreateSprintInput>) => void;
  completeSprint: (sprintId: string, incompleteDestinationId: string | null) => void;
  // Phase 2 Actions (Modules 5-8)
  setActiveJqlQuery: (query: string) => void;
  saveFilter: (name: string, jql: string) => JiraFilter;
  deleteFilter: (filterId: string) => void;
  addIssueLink: (sourceIssueId: string, targetIssueId: string, type: IssueLinkType) => JiraIssueLink | null;
  removeIssueLink: (linkId: string) => void;
  addIssueComment: (issueId: string, text: string) => void;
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

const STORAGE_KEY = 'jira_academy_rtl_state_v1';
const SANDBOX_STORAGE_KEY = 'jira_academy_sandbox_state_v1';
const COMPLETED_LESSONS_KEY = 'jira_academy_completed_lessons_v1';
const QUIZ_ANSWERS_KEY = 'jira_academy_quiz_answers_v1';
const LESSON_THEME_KEY = 'jira_academy_lesson_theme_v1';

const INITIAL_USERS = [
  {
    id: 'user-1',
    name: 'Ahmed Al-Mohandes (You)',
    role: 'Product Owner / Developer',
    avatarInitials: 'AM',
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
  return {
    currentUser: INITIAL_USERS[0],
    users: INITIAL_USERS,
    projects: [],
    activeProjectId: null,
    issues: [],
    sprints: [],
    links: [],
    filters: [],
    activeJqlQuery: '',
    releases: [],
    dashboards: [],
    automationRules: [],
    customFields: [],
    activeModuleId: 'module-0',
    activeView: 'backlog',
    swimlaneMode: 'none',
  };
}

const JiraStateContext = createContext<JiraContextValue | null>(null);

export const JiraStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [courseState, setCourseState] = useState<JiraState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...getInitialState(), ...parsed };
      }
    } catch {
      // Fallback to clean state
    }
    return getInitialState();
  });

  const [sandboxState, setSandboxState] = useState<JiraState>(() => {
    try {
      const saved = localStorage.getItem(SANDBOX_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...createInitialSandboxState(), ...parsed };
      }
    } catch {
      // Fallback to initial sandbox state
    }
    return createInitialSandboxState();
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
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);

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

  const resetSandboxState = () => {
    const fresh = createInitialSandboxState();
    setSandboxState(fresh);
    setSelectedIssueId(null);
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
      if (moduleId === 'module-1' || moduleId === 'module-2' || moduleId === 'module-3') {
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
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      projects: [...prev.projects, newProj],
      activeProjectId: newProj.id,
    }));

    return newProj;
  };

  const selectProject = (projectId: string) => {
    setState((prev) => ({ ...prev, activeProjectId: projectId }));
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

  const createIssue = (input: CreateIssueInput): JiraIssue | null => {
    const targetProject =
      state.projects.find((p) => p.id === (input.projectId || activeProject?.id)) ||
      activeProject;
    if (!targetProject) return null;

    const existingForProject = state.issues.filter((i) => i.projectId === targetProject.id);
    const currentTracked = issueCounterRef.current[targetProject.id] || 0;
    const nextNumber = Math.max(existingForProject.length, currentTracked) + 1;
    issueCounterRef.current[targetProject.id] = nextNumber;
    const maxOrder =
      existingForProject.reduce((max, i) => Math.max(max, i.order), 0) + nextNumber * 10;

    const newIssue: JiraIssue = {
      id: `iss-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      key: `${targetProject.key}-${nextNumber}`,
      projectId: targetProject.id,
      type: input.type,
      summary: input.summary.trim(),
      description: (input.description || '').trim(),
      status: 'To Do',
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
      createdAt: new Date().toISOString(),
    };

    // Execute enabled Automation Rules with trigger === 'issue_created'
    const matchingRules = state.automationRules.filter(
      (r) =>
        r.enabled &&
        r.trigger === 'issue_created' &&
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
          createdAt: new Date().toISOString(),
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
      };
    });

    return newIssue;
  };

  const updateIssue = (issueId: string, updates: Partial<JiraIssue>) => {
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target) return prev;
      const nextIssues = prev.issues.map((iss) =>
        iss.id === issueId ? { ...iss, ...updates } : iss
      );
      return {
        ...prev,
        issues: recalculateTopBacklogFlag(nextIssues, target.projectId),
      };
    });
  };

  const deleteIssue = (issueId: string) => {
    setState((prev) => ({
      ...prev,
      issues: prev.issues.filter((i) => i.id !== issueId && i.parentId !== issueId),
    }));
    if (selectedIssueId === issueId) {
      setSelectedIssueId(null);
    }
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

  const moveIssueToSprint = (issueId: string, sprintId: string | null) => {
    setState((prev) => {
      const target = prev.issues.find((i) => i.id === issueId);
      if (!target) return prev;
      const nextIssues = prev.issues.map((iss) =>
        iss.id === issueId ? { ...iss, sprintId } : iss
      );
      return {
        ...prev,
        issues: recalculateTopBacklogFlag(nextIssues, target.projectId),
      };
    });
  };

  const createSprint = (input: CreateSprintInput): JiraSprint | null => {
    if (!activeProject) return null;
    const newSprint: JiraSprint = {
      id: `sprint-${Date.now()}`,
      projectId: activeProject.id,
      name: input.name.trim() || `Sprint ${projectSprints.length + 1}`,
      goal: input.goal.trim(),
      durationWeeks: input.durationWeeks || 2,
      status: 'planned',
    };

    setState((prev) => ({
      ...prev,
      sprints: [...prev.sprints, newSprint],
    }));

    return newSprint;
  };

  const updateSprint = (sprintId: string, updates: Partial<JiraSprint>) => {
    setState((prev) => ({
      ...prev,
      sprints: prev.sprints.map((s) => (s.id === sprintId ? { ...s, ...updates } : s)),
    }));
  };

  const startSprint = (sprintId: string, updates?: Partial<CreateSprintInput>) => {
    const now = new Date();
    const durationWeeks = updates?.durationWeeks || 2;
    const end = new Date(now.getTime() + durationWeeks * 7 * 24 * 60 * 60 * 1000);

    setState((prev) => ({
      ...prev,
      sprints: prev.sprints.map((s) =>
        s.id === sprintId
          ? {
              ...s,
              name: updates?.name?.trim() || s.name,
              goal: updates?.goal !== undefined ? updates.goal.trim() : s.goal,
              durationWeeks,
              status: 'active',
              startDate: now.toISOString(),
              endDate: end.toISOString(),
            }
          : s
      ),
    }));
  };

  const completeSprint = (sprintId: string, incompleteDestinationId: string | null) => {
    setState((prev) => {
      const nextSprints = prev.sprints.map((s) =>
        s.id === sprintId
          ? { ...s, status: 'completed' as const, completedAt: new Date().toISOString() }
          : s
      );

      const nextIssues = prev.issues.map((iss) => {
        if (iss.sprintId !== sprintId) return iss;
        if (iss.status === 'Done') {
          return {
            ...iss,
            archivedInCompletedSprint: true,
          };
        }
        return {
          ...iss,
          sprintId: incompleteDestinationId,
          returnedToBacklogFromSprint: incompleteDestinationId === null,
        };
      });

      return {
        ...prev,
        sprints: nextSprints,
        issues: nextIssues,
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
    setState((prev) => ({
      ...prev,
      issues: prev.issues.map((iss) =>
        iss.id === issueId
          ? {
              ...iss,
              comments: [
                ...iss.comments,
                {
                  id: `comment-${Date.now()}`,
                  authorId: prev.currentUser.id,
                  authorName: prev.currentUser.name,
                  text: cleanText,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : iss
      ),
    }));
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
      // Find target issue either by explicit issueId or by key embedded in branch name (e.g. feature/SHOP-2-login)
      let targetIssue = prev.issues.find((i) => i.id === issueId);
      if (!targetIssue) {
        const keyMatch = cleanBranch.match(/([A-Z]+-\d+)/i);
        if (keyMatch) {
          targetIssue = prev.issues.find(
            (i) => i.key.toUpperCase() === keyMatch[1].toUpperCase()
          );
        }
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
          (s) => s.projectId === projId && s.name.toLowerCase() === 'sprint 1'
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
    if (activeMod === 'module-0' || activeMod === 'module-1') {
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
        createIssueDefaults,
        openCreateIssueModal,
        closeCreateIssueModal,
        selectedIssueId,
        setSelectedIssueId,
        activeLessonId,
        completedLessonIds,
        setActiveLessonId,
        toggleLessonCompleted,
        setActiveModuleId,
        setActiveView,
        setSwimlaneMode,
        createProject,
        selectProject,
        createIssue,
        updateIssue,
        deleteIssue,
        reorderIssueInList,
        reorderIssueToTop,
        moveIssueBefore,
        moveIssueToSprint,
        createSprint,
        updateSprint,
        startSprint,
        completeSprint,
        setActiveJqlQuery,
        saveFilter,
        deleteFilter,
        addIssueLink,
        removeIssueLink,
        addIssueComment,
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
