import test from 'node:test';
import assert from 'node:assert/strict';
import { validateModule } from './validation';
import { evaluateJql } from './jql';
import { JiraState } from '../types/jira';

function createBaseState(): JiraState {
  return {
    currentUser: {
      id: 'user-1',
      name: 'أحمد المهندس (أنت)',
      role: 'Product Owner / Scrum Master',
      avatarInitials: 'أم',
    },
    users: [
      {
        id: 'user-1',
        name: 'أحمد المهندس (أنت)',
        role: 'Product Owner / Scrum Master',
        avatarInitials: 'أم',
      },
      {
        id: 'qa_lead',
        name: 'سارة القحطاني (qa_lead)',
        role: 'QA Lead',
        avatarInitials: 'سق',
      },
    ],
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
    activeModuleId: 'module-1',
    activeView: 'backlog',
    swimlaneMode: 'none',
  };
}

test('Module 1 validation passes only when SHOP Scrum project "تطبيق المتجر" exists', () => {
  const state = createBaseState();
  let res = validateModule(state, 'module-1');
  assert.equal(res.allPassed, false);
  assert.equal(res.passedCount, 0);

  state.projects.push({
    id: 'proj-shop',
    name: 'تطبيق المتجر',
    key: 'SHOP',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'user-1',
    createdAt: new Date().toISOString(),
  });
  state.activeProjectId = 'proj-shop';

  res = validateModule(state, 'module-1');
  assert.equal(res.allPassed, true);
  assert.equal(res.passedCount, 3);
});

test('Module 2 validation verifies Epic, linked Story with Frontend component, Sub-task under Story, and High Bug with mobile label', () => {
  const state = createBaseState();
  state.projects.push({
    id: 'proj-shop',
    name: 'تطبيق المتجر',
    key: 'SHOP',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'user-1',
    createdAt: new Date().toISOString(),
  });
  state.activeProjectId = 'proj-shop';

  state.issues.push(
    {
      id: 'iss-1',
      key: 'SHOP-1',
      projectId: 'proj-shop',
      type: 'Epic',
      summary: 'نظام تسجيل الدخول',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: [],
      storyPoints: null,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 1,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-2',
      key: 'SHOP-2',
      projectId: 'proj-shop',
      type: 'Story',
      summary: 'إنشاء صفحة تسجيل دخول بالبريد الإلكتروني',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: ['Frontend'],
      storyPoints: null,
      epicId: 'iss-1',
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 2,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-3',
      key: 'SHOP-3',
      projectId: 'proj-shop',
      type: 'Sub-task',
      summary: 'تصميم واجهة الحقول',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: [],
      storyPoints: null,
      epicId: null,
      parentId: 'iss-2',
      sprintId: null,
      fixVersion: null,
      order: 3,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-4',
      key: 'SHOP-4',
      projectId: 'proj-shop',
      type: 'Bug',
      summary: 'زر الدخول لا يستجيب على الهاتف',
      description: '',
      status: 'To Do',
      priority: 'High',
      assignee: null,
      reporter: 'user-1',
      labels: ['mobile'],
      components: [],
      storyPoints: null,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 4,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    }
  );

  const res = validateModule(state, 'module-2');
  assert.equal(res.allPassed, true);
  assert.equal(res.passedCount, 6);
});

test('Module 3 & Module 4 validation verify backlog ranking, story points, active sprint, and sprint completion with incomplete rollback', () => {
  const state = createBaseState();
  state.projects.push({
    id: 'proj-shop',
    name: 'تطبيق المتجر',
    key: 'SHOP',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'user-1',
    createdAt: new Date().toISOString(),
  });
  state.activeProjectId = 'proj-shop';

  state.sprints.push({
    id: 'sprint-1',
    projectId: 'proj-shop',
    name: 'Sprint 1',
    goal: 'إطلاق وتسوية تسجيل الدخول',
    durationWeeks: 2,
    status: 'active',
  });

  state.issues.push(
    {
      id: 'iss-1',
      key: 'SHOP-1',
      projectId: 'proj-shop',
      type: 'Epic',
      summary: 'نظام تسجيل الدخول',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: [],
      storyPoints: null,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 1,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-4',
      key: 'SHOP-4',
      projectId: 'proj-shop',
      type: 'Bug',
      summary: 'زر الدخول لا يستجيب على الهاتف',
      description: '',
      status: 'To Do',
      priority: 'High',
      assignee: null,
      reporter: 'user-1',
      labels: ['mobile'],
      components: [],
      storyPoints: 2,
      epicId: null,
      parentId: null,
      sprintId: 'sprint-1',
      fixVersion: null,
      order: 0, // Ranked above Story
      wasTopOfBacklog: true,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-2',
      key: 'SHOP-2',
      projectId: 'proj-shop',
      type: 'Story',
      summary: 'إنشاء صفحة تسجيل دخول بالبريد الإلكتروني',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: ['Frontend'],
      storyPoints: 5,
      epicId: 'iss-1',
      parentId: null,
      sprintId: 'sprint-1',
      fixVersion: null,
      order: 2,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    }
  );

  const mod3Res = validateModule(state, 'module-3');
  assert.equal(mod3Res.allPassed, true);
  assert.equal(mod3Res.passedCount, 7);

  // Progress to Module 4: assign bug, move bug to Done, move story to In Progress, complete sprint
  const bug = state.issues.find((i) => i.id === 'iss-4')!;
  const story = state.issues.find((i) => i.id === 'iss-2')!;
  bug.assignee = 'user-1';
  bug.status = 'Done';
  bug.archivedInCompletedSprint = true;

  story.status = 'In Progress';
  story.sprintId = null;
  story.returnedToBacklogFromSprint = true;

  state.sprints[0].status = 'completed';

  const mod4Res = validateModule(state, 'module-4');
  assert.equal(mod4Res.allPassed, true);
  assert.equal(mod4Res.passedCount, 4);

  // Module 3 remains valid even after Sprint 1 is completed in Module 4
  const mod3AfterMod4 = validateModule(state, 'module-3');
  assert.equal(mod3AfterMod4.allPassed, true);
});

test('Module 5 JQL parser and saved filter validation work accurately', () => {
  const state = createBaseState();
  state.projects.push({
    id: 'proj-shop',
    name: 'تطبيق المتجر',
    key: 'SHOP',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'user-1',
    createdAt: new Date().toISOString(),
  });
  state.activeProjectId = 'proj-shop';

  state.issues.push(
    {
      id: 'iss-bug',
      key: 'SHOP-4',
      projectId: 'proj-shop',
      type: 'Bug',
      summary: 'زر الدخول لا يستجيب على الهاتف',
      description: '',
      status: 'Done',
      priority: 'High',
      assignee: 'user-1',
      reporter: 'user-1',
      labels: ['mobile'],
      components: [],
      storyPoints: 2,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: 'v1.0',
      order: 1,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-story',
      key: 'SHOP-2',
      projectId: 'proj-shop',
      type: 'Story',
      summary: 'إنشاء صفحة تسجيل دخول بالبريد الإلكتروني',
      description: '',
      status: 'In Progress',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: ['Frontend'],
      storyPoints: 5,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 2,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    }
  );

  const query = "project = 'SHOP' AND type = Bug AND status = Done";
  const evaluated = evaluateJql(query, state.issues, state.projects);
  assert.equal(evaluated.parsed.valid, true);
  assert.equal(evaluated.results.length, 1);
  assert.equal(evaluated.results[0].key, 'SHOP-4');

  state.activeJqlQuery = query;
  state.filters.push({
    id: 'filter-1',
    name: 'الأخطاء المحلولة',
    jql: query,
    projectId: 'proj-shop',
  });

  const mod5Res = validateModule(state, 'module-5');
  assert.equal(mod5Res.allPassed, true);
  assert.equal(mod5Res.passedCount, 2);
});

test('Modules 6, 7, and 8 validation rules verify links, mentions, watchers, timeline, releases, and dashboard gadgets', () => {
  const state = createBaseState();
  state.projects.push({
    id: 'proj-shop',
    name: 'تطبيق المتجر',
    key: 'SHOP',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'user-1',
    createdAt: new Date().toISOString(),
  });
  state.activeProjectId = 'proj-shop';

  state.issues.push(
    {
      id: 'iss-epic',
      key: 'SHOP-1',
      projectId: 'proj-shop',
      type: 'Epic',
      summary: 'نظام تسجيل الدخول',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: [],
      storyPoints: null,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 1,
      startDate: '2026-12-01',
      dueDate: '2026-12-15',
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-story',
      key: 'SHOP-2',
      projectId: 'proj-shop',
      type: 'Story',
      summary: 'إنشاء صفحة تسجيل دخول بالبريد الإلكتروني',
      description: '',
      status: 'In Progress',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: ['Frontend'],
      storyPoints: 5,
      epicId: 'iss-epic',
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 2,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-bug',
      key: 'SHOP-4',
      projectId: 'proj-shop',
      type: 'Bug',
      summary: 'زر الدخول لا يستجيب على الهاتف',
      description: '',
      status: 'Done',
      priority: 'High',
      assignee: 'user-1',
      reporter: 'user-1',
      labels: ['mobile'],
      components: [],
      storyPoints: 2,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: 'v1.0',
      order: 3,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'iss-task',
      key: 'SHOP-5',
      projectId: 'proj-shop',
      type: 'Task',
      summary: 'اختبار أمان صفحة الدخول',
      description: '',
      status: 'To Do',
      priority: 'High',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: ['Security'],
      storyPoints: 3,
      epicId: 'iss-epic',
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 4,
      watchers: ['user-1'],
      comments: [
        {
          id: 'c-1',
          authorId: 'user-1',
          authorName: 'أحمد المهندس (أنت)',
          text: 'يرجى مراجعة خطة الفحص يا @qa_lead قبل الإطلاق',
          createdAt: new Date().toISOString(),
        },
      ],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    }
  );

  state.links.push({
    id: 'link-1',
    sourceIssueId: 'iss-task',
    targetIssueId: 'iss-story',
    type: 'is blocked by',
  });

  const mod6Res = validateModule(state, 'module-6');
  assert.equal(mod6Res.allPassed, true);
  assert.equal(mod6Res.passedCount, 4);

  state.releases.push({
    id: 'rel-1',
    projectId: 'proj-shop',
    name: 'v1.0',
    releaseDate: '2026-12-20',
    status: 'unreleased',
  });

  const mod7Res = validateModule(state, 'module-7');
  assert.equal(mod7Res.allPassed, true);
  assert.equal(mod7Res.passedCount, 3);

  state.dashboards.push({
    id: 'dash-1',
    name: 'ملخص مشروع المتجر',
    gadgets: [
      {
        id: 'gad-1',
        type: 'Pie Chart',
        title: 'توزيع المهام حسب الحالة',
        config: { statType: 'status' },
      },
      {
        id: 'gad-2',
        type: 'Filter Results',
        title: 'نتائج فلتر الأخطاء المحلولة',
        config: { filterName: 'الأخطاء المحلولة' },
      },
    ],
  });

  const mod8Res = validateModule(state, 'module-8');
  assert.equal(mod8Res.allPassed, true);
  assert.equal(mod8Res.passedCount, 4);
});

test('Modules 9, 10, and Capstone Project validation rules verify automation, custom fields, git smart commits, and v2.0 lifecycle', () => {
  const state = createBaseState();
  state.projects.push({
    id: 'proj-shop',
    name: 'تطبيق المتجر',
    key: 'SHOP',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'user-1',
    createdAt: new Date().toISOString(),
  });
  state.activeProjectId = 'proj-shop';

  // Module 9: Automation Rule
  state.automationRules.push({
    id: 'rule-1',
    name: 'تصعيد الأخطاء الحرجة لفريق الجودة',
    trigger: 'issue_created',
    conditionType: 'Bug',
    conditionPriority: 'High',
    actionAssign: 'qa_lead',
    actionComment: 'تم التصعيد لفريق الجودة',
    enabled: true,
  });

  const mod9Res = validateModule(state, 'module-9');
  assert.equal(mod9Res.allPassed, true);
  assert.equal(mod9Res.passedCount, 5);

  // Module 10: Custom Field Environment + Git Branch feature/SHOP-2-login -> In Review
  state.customFields.push({
    id: 'cf-1',
    name: 'Environment',
    options: ['Dev', 'Staging', 'Prod'],
  });

  state.issues.push({
    id: 'iss-story-login',
    key: 'SHOP-2',
    projectId: 'proj-shop',
    type: 'Story',
    summary: 'إنشاء صفحة تسجيل دخول بالبريد الإلكتروني',
    description: '',
    status: 'In Review',
    priority: 'Medium',
    assignee: 'user-1',
    reporter: 'user-1',
    labels: [],
    components: ['Frontend'],
    storyPoints: 5,
    epicId: null,
    parentId: null,
    sprintId: null,
    fixVersion: null,
    order: 1,
    watchers: [],
    comments: [],
    gitBranches: ['feature/SHOP-2-login'],
    customFieldValues: { Environment: 'Staging' },
    createdAt: new Date().toISOString(),
  });

  const mod10Res = validateModule(state, 'module-10');
  assert.equal(mod10Res.allPassed, true);
  assert.equal(mod10Res.passedCount, 3);

  // Capstone Project (v2.0)
  state.issues.push(
    {
      id: 'cap-epic',
      key: 'SHOP-6',
      projectId: 'proj-shop',
      type: 'Epic',
      summary: 'سلة المشتريات',
      description: '',
      status: 'To Do',
      priority: 'High',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: [],
      storyPoints: null,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 10,
      startDate: '2026-12-01',
      dueDate: '2026-12-20',
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cap-story',
      key: 'SHOP-7',
      projectId: 'proj-shop',
      type: 'Story',
      summary: 'إضافة منتج للسلة',
      description: '',
      status: 'In Review',
      priority: 'Medium',
      assignee: 'user-1',
      reporter: 'user-1',
      labels: [],
      components: ['Frontend'],
      storyPoints: 5,
      epicId: 'cap-epic',
      parentId: null,
      sprintId: null,
      fixVersion: 'v2.0',
      order: 20,
      returnedToBacklogFromSprint: true,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cap-task',
      key: 'SHOP-8',
      projectId: 'proj-shop',
      type: 'Task',
      summary: 'ربط واجهة السلة بالخادم',
      description: '',
      status: 'Done',
      priority: 'High',
      assignee: 'user-1',
      reporter: 'user-1',
      labels: [],
      components: ['Backend'],
      storyPoints: 3,
      epicId: 'cap-epic',
      parentId: null,
      sprintId: 'sprint-2',
      fixVersion: 'v2.0',
      order: 30,
      archivedInCompletedSprint: true,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'cap-bug',
      key: 'SHOP-9',
      projectId: 'proj-shop',
      type: 'Bug',
      summary: 'السعر الإجمالي لا يتحدث عند الحذف',
      description: '',
      status: 'Done',
      priority: 'Highest',
      assignee: 'qa_lead',
      reporter: 'user-1',
      labels: [],
      components: [],
      storyPoints: 2,
      epicId: 'cap-epic',
      parentId: null,
      sprintId: 'sprint-2',
      fixVersion: 'v2.0',
      order: 40,
      archivedInCompletedSprint: true,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    }
  );

  state.links.push({
    id: 'cap-link-1',
    sourceIssueId: 'cap-task',
    targetIssueId: 'cap-story',
    type: 'blocks',
  });

  state.releases.push({
    id: 'rel-v2',
    projectId: 'proj-shop',
    name: 'v2.0',
    releaseDate: '2026-12-30',
    status: 'unreleased',
  });

  state.sprints.push({
    id: 'sprint-2',
    projectId: 'proj-shop',
    name: 'Sprint 2',
    goal: 'إطلاق سلة المشتريات v2.0',
    durationWeeks: 2,
    status: 'completed',
  });

  state.activeJqlQuery = "project = 'SHOP' AND fixVersion = 'v2.0' AND status = Done";

  const capRes = validateModule(state, 'capstone-final');
  assert.equal(capRes.allPassed, true);
  assert.equal(capRes.passedCount, 10);
});

test('ExerciseValidator supports 100% English issue summaries, project names, filters, and dashboards seamlessly', () => {
  const state = createBaseState();
  state.projects.push({
    id: 'proj-shop',
    name: 'Store App',
    key: 'SHOP',
    template: 'scrum',
    managementType: 'team-managed',
    lead: 'user-1',
    createdAt: new Date().toISOString(),
  });
  state.activeProjectId = 'proj-shop';

  const mod1 = validateModule(state, 'module-1');
  assert.equal(mod1.allPassed, true);

  state.issues.push(
    {
      id: 'en-epic',
      key: 'SHOP-1',
      projectId: 'proj-shop',
      type: 'Epic',
      summary: 'User Login System',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: [],
      storyPoints: null,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 1,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'en-story',
      key: 'SHOP-2',
      projectId: 'proj-shop',
      type: 'Story',
      summary: 'Create email login page',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: ['Frontend'],
      storyPoints: 5,
      epicId: 'en-epic',
      parentId: null,
      sprintId: null,
      fixVersion: null,
      order: 2,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'en-sub',
      key: 'SHOP-3',
      projectId: 'proj-shop',
      type: 'Sub-task',
      summary: 'Design input fields UI',
      description: '',
      status: 'To Do',
      priority: 'Medium',
      assignee: null,
      reporter: 'user-1',
      labels: [],
      components: [],
      storyPoints: null,
      epicId: null,
      parentId: 'en-story',
      sprintId: null,
      fixVersion: null,
      order: 3,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    },
    {
      id: 'en-bug',
      key: 'SHOP-4',
      projectId: 'proj-shop',
      type: 'Bug',
      summary: 'Login button unresponsive on mobile',
      description: '',
      status: 'Done',
      priority: 'High',
      assignee: 'user-1',
      reporter: 'user-1',
      labels: ['mobile'],
      components: [],
      storyPoints: 2,
      epicId: null,
      parentId: null,
      sprintId: null,
      fixVersion: 'v1.0',
      order: 0,
      watchers: [],
      comments: [],
      gitBranches: [],
      customFieldValues: {},
      createdAt: new Date().toISOString(),
    }
  );

  const mod2 = validateModule(state, 'module-2');
  assert.equal(mod2.allPassed, true);

  state.activeJqlQuery = "project = 'SHOP' AND type = Bug AND status = Done";
  state.filters.push({
    id: 'flt-en',
    name: 'Resolved Bugs',
    jql: state.activeJqlQuery,
    projectId: 'proj-shop',
  });
  const mod5 = validateModule(state, 'module-5');
  assert.equal(mod5.allPassed, true);
});



