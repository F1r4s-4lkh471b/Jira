import { JiraIssue, JiraProject, JiraSprint, JiraState, ModuleValidationSummary, ValidationRuleResult } from '../types/jira';
import { jqlHasExactConditions } from './jql';

function matchesSprintNumber(name: string, sprintNumber: number): boolean {
  const trimmed = name.trim();
  const pattern = new RegExp(`^(?:[a-z0-9_-]+\\s+)?sprint\\s*${sprintNumber}$`, 'i');
  return pattern.test(trimmed);
}

function normalizeAutomationTrigger(trigger: string): string {
  return trigger.trim().toLowerCase().replace(/\s+/g, '_');
}

function getTargetShopProject(projects: JiraProject[], activeProjectId: string | null): JiraProject | undefined {
  const courseProjects = projects.filter((p) => p.id !== 'proj-kan-starter' && p.key.toUpperCase() !== 'KAN');
  return (
    courseProjects.find(
      (p) =>
        p.key.toUpperCase() === 'SHOP' ||
        p.name.trim() === 'تطبيق المتجر' ||
        /shop|store|ecommerce|e-commerce|متجر/i.test(p.name.trim())
    ) ||
    courseProjects.find((p) => p.id === activeProjectId) ||
    courseProjects[0]
  );
}

function getModule2Entities(issues: JiraIssue[]) {
  const epic = issues.find(
    (i) =>
      i.type === 'Epic' &&
      (i.summary.trim().includes('نظام تسجيل الدخول') ||
        /login|auth|authentication|sign[\s-]?in|تسجيل الدخول/i.test(i.summary.trim()) ||
        i.summary.trim().length > 0)
  );
  const exactEpic =
    issues.find(
      (i) =>
        i.type === 'Epic' &&
        (i.summary.trim().includes('نظام تسجيل الدخول') ||
          /login|auth|authentication|sign[\s-]?in|تسجيل الدخول/i.test(i.summary.trim()))
    ) || epic;

  const stories = issues.filter((i) => i.type === 'Story');
  const exactStory =
    stories.find(
      (i) =>
        i.summary.trim().includes('إنشاء صفحة تسجيل دخول') ||
        /login|sign[\s-]?in|email|صفحة تسجيل دخول/i.test(i.summary.trim())
    ) ||
    stories.find((i) => i.epicId && exactEpic && i.epicId === exactEpic.id) ||
    stories[0];

  const subtasks = issues.filter((i) => i.type === 'Sub-task');
  const exactSubtask =
    subtasks.find(
      (i) =>
        i.summary.trim().includes('تصميم واجهة الحقول') ||
        /field|ui|form|input|design|تصميم|حقول/i.test(i.summary.trim())
    ) ||
    subtasks.find((i) => exactStory && i.parentId === exactStory.id) ||
    subtasks[0];

  const bugs = issues.filter((i) => i.type === 'Bug');
  const exactBug =
    bugs.find(
      (i) =>
        i.summary.trim().includes('زر الدخول لا يستجيب') ||
        /button|login|mobile|click|respond|زر الدخول|لا يستجيب/i.test(i.summary.trim())
    ) || bugs[0];

  return {
    epic: exactEpic,
    story: exactStory,
    subtask: exactSubtask,
    bug: exactBug,
  };
}

export function validateModule(state: JiraState, moduleId: string): ModuleValidationSummary {
  const rules: ValidationRuleResult[] = [];
  const project = getTargetShopProject(state.projects, state.activeProjectId);
  const projectIssues = project
    ? state.issues.filter((i) => i.projectId === project.id)
    : state.issues.filter((i) => i.projectId !== 'proj-kan-starter');
  const projectSprints = project
    ? state.sprints.filter((s) => s.projectId === project.id)
    : state.sprints.filter((s) => s.projectId !== 'proj-kan-starter');

  if (moduleId === 'module-0') {
    rules.push({
      key: 'intro_read',
      label: 'درس تمهيدي للقراءة والتعرف على موقع وواجهة Jira Cloud الرسمية',
      passed: true,
    });
  } else if (moduleId === 'module-0b') {
    rules.push({
      key: 'tracking_intro_read',
      label: 'تطبيق حر لاستكشاف اللوحة وحالات سير العمل والبحث الأساسي',
      passed: true,
    });
  } else if (moduleId === 'module-1') {
    const matchedNameProject = state.projects.find(
      (p) =>
        p.name.trim() === 'تطبيق المتجر' ||
        /shop|store|ecommerce|e-commerce|متجر/i.test(p.name.trim())
    );
    const matchedKeyProject = state.projects.find((p) => p.key.trim().toUpperCase() === 'SHOP');
    const targetProj = matchedKeyProject || matchedNameProject;

    rules.push({
      key: 'project_name',
      label: 'اسم المشروع مطابق للمطلوب (تطبيق المتجر / Store App)',
      passed: Boolean(matchedNameProject),
    });
    rules.push({
      key: 'project_key',
      label: 'مفتاح المشروع الفريد مطابق للمطلوب (SHOP)',
      passed: Boolean(matchedKeyProject),
    });
    rules.push({
      key: 'template',
      label: 'قالب المشروع المختار هو Scrum',
      passed: Boolean(targetProj && targetProj.template.toLowerCase() === 'scrum'),
    });
  } else if (moduleId === 'module-2') {
    const { epic, story, subtask, bug } = getModule2Entities(projectIssues);

    const epicExists = Boolean(
      epic &&
        epic.type === 'Epic' &&
        (epic.summary.trim().includes('نظام تسجيل الدخول') ||
          /login|auth|authentication|sign[\s-]?in|تسجيل الدخول/i.test(epic.summary.trim()) ||
          epic.summary.trim().length > 0)
    );
    const storyLinkedToEpic = Boolean(
      story &&
        story.summary.trim().length > 0 &&
        epic &&
        story.epicId === epic.id
    );
    const storyComponent = Boolean(
      story &&
        story.components.some((c) => c.trim().toLowerCase() === 'frontend')
    );
    const subtaskUnderStory = Boolean(
      subtask &&
        story &&
        subtask.parentId === story.id &&
        subtask.summary.trim().length > 0
    );
    const bugPriority = Boolean(
      bug &&
        bug.summary.trim().length > 0 &&
        bug.priority === 'High'
    );
    const bugLabel = Boolean(
      bug &&
        bug.labels.some((l) => l.trim().toLowerCase() === 'mobile')
    );

    rules.push(
      {
        key: 'epic_exists',
        label: 'وجود Epic بعنوان "نظام تسجيل الدخول"',
        passed: epicExists,
      },
      {
        key: 'story_linked_to_epic',
        label: 'إنشاء Story صفحة تسجيل الدخول وربطها بالـ Epic',
        passed: storyLinkedToEpic,
      },
      {
        key: 'story_component',
        label: 'إضافة المكون (Component: Frontend) إلى الـ Story',
        passed: storyComponent,
      },
      {
        key: 'subtask_under_story',
        label: 'إضافة Sub-task "تصميم واجهة الحقول" تحت الـ Story',
        passed: subtaskUnderStory,
      },
      {
        key: 'bug_priority',
        label: 'إنشاء Bug زر الدخول على الهاتف وتحديد أولويته High',
        passed: bugPriority,
      },
      {
        key: 'bug_label',
        label: 'إضافة الوسم (Label: mobile) إلى الـ Bug',
        passed: bugLabel,
      }
    );
  } else if (moduleId === 'module-3') {
    const { story, bug } = getModule2Entities(projectIssues);

    // Standard backlog/sprint work items (excluding Epics and Sub-tasks)
    const workItems = projectIssues
      .filter((i) => i.type !== 'Epic' && i.type !== 'Sub-task')
      .sort((a, b) => a.order - b.order);

    const bugIsTopPriority = Boolean(
      bug &&
        (bug.wasTopOfBacklog ||
          (workItems.length > 0 && workItems[0].id === bug.id) ||
          (story && bug.order < story.order))
    );

    const storyPointsValid = Boolean(story && story.storyPoints === 5);
    const bugPointsValid = Boolean(bug && bug.storyPoints === 2);

    const sprint1: JiraSprint | undefined = projectSprints.find((s) =>
      matchesSprintNumber(s.name, 1)
    );

    const sprintHasGoal = Boolean(sprint1 && sprint1.goal.trim().length > 0);
    const sprintIssues = sprint1
      ? projectIssues.filter(
          (i) => i.sprintId === sprint1.id && i.type !== 'Epic' && i.type !== 'Sub-task'
        )
      : [];

    const bothKeyItemsInSprint = Boolean(
      sprint1 &&
        bug &&
        story &&
        bug.sprintId === sprint1.id &&
        story.sprintId === sprint1.id
    );

    // If sprint 1 was already completed in Module 4, preserve Module 3 validation credit
    const sprintCompletedWithBoth = Boolean(
      sprint1 &&
        sprint1.status === 'completed' &&
        bug &&
        story &&
        (bug.sprintId === sprint1.id || bug.archivedInCompletedSprint) &&
        (story.returnedToBacklogFromSprint || story.sprintId === null)
    );

    const sprintIssuesCountValid =
      bothKeyItemsInSprint || sprintIssues.length === 2 || sprintCompletedWithBoth;
    const sprintActiveValid = Boolean(
      sprint1 && (sprint1.status === 'active' || sprint1.status === 'completed')
    );

    rules.push(
      {
        key: 'bug_is_top_priority_in_backlog',
        label: 'ترتيب الـ Bug في المرتبة الأولى من حيث الأولوية',
        passed: bugIsTopPriority,
      },
      {
        key: 'story_points',
        label: 'تقدير الـ Story بقيمة 5 Story Points',
        passed: storyPointsValid,
      },
      {
        key: 'bug_points',
        label: 'تقدير الـ Bug بقيمة 2 Story Points',
        passed: bugPointsValid,
      },
      {
        key: 'sprint_name',
        label: 'إنشاء السبرنت باسم "Sprint 1"',
        passed: Boolean(sprint1),
      },
      {
        key: 'sprint_has_goal',
        label: 'تحديد هدف السبرنت (Sprint Goal)',
        passed: sprintHasGoal,
      },
      {
        key: 'sprint_issues_count',
        label: 'تضمين المهمتين (Story و Bug) داخل Sprint 1',
        passed: sprintIssuesCountValid,
      },
      {
        key: 'sprint_status',
        label: 'بدء السبرنت وتفعيل حالته (Active Sprint)',
        passed: sprintActiveValid,
      }
    );
  } else if (moduleId === 'module-4') {
    const { story, bug } = getModule2Entities(projectIssues);
    const sprint1 = projectSprints.find((s) => matchesSprintNumber(s.name, 1));

    const bugAssigneeSet = Boolean(bug && bug.assignee && bug.assignee.trim().length > 0);
    const bugStatusDone = Boolean(bug && bug.status === 'Done');
    const sprintCompleted = Boolean(sprint1 && sprint1.status === 'completed');
    const storyReturnedToBacklog = Boolean(
      story &&
        sprintCompleted &&
        story.sprintId === null &&
        story.status !== 'Done' &&
        story.returnedToBacklogFromSprint
    );

    rules.push(
      {
        key: 'bug_assignee_set',
        label: 'تعيين مسؤول (Assignee) لمهمة الـ Bug',
        passed: bugAssigneeSet,
      },
      {
        key: 'bug_status',
        label: 'نقل مهمة الـ Bug عبر سير العمل إلى حالة Done',
        passed: bugStatusDone,
      },
      {
        key: 'story_returned_to_backlog',
        label: 'بقاء الـ Story غير مكتملة وترحيلها إلى الـ Backlog عند الإغلاق',
        passed: storyReturnedToBacklog,
      },
      {
        key: 'sprint_status',
        label: 'إغلاق السبرنت (Complete Sprint 1)',
        passed: sprintCompleted,
      }
    );
  } else if (moduleId === 'module-5') {
    const targetFilter = state.filters.find(
      (f) =>
        f.name.trim() === 'الأخطاء المحلولة' ||
        /resolved\s*bugs|done\s*bugs|fixed\s*bugs|الأخطاء المحلولة/i.test(f.name.trim())
    );
    const activeJqlValid = jqlHasExactConditions(state.activeJqlQuery, {
      project: 'SHOP',
      type: 'Bug',
      status: 'Done',
    });
    const filterJqlValid = Boolean(
      targetFilter &&
        jqlHasExactConditions(targetFilter.jql, {
          project: 'SHOP',
          type: 'Bug',
          status: 'Done',
        })
    );

    rules.push(
      {
        key: 'jql_matches',
        label: 'استعلام JQL يطابق شروط المشروع (SHOP) والنوع (Bug) والحالة (Done)',
        passed: activeJqlValid || filterJqlValid,
      },
      {
        key: 'saved_filter_name',
        label: 'حفظ الفلتر باسم "الأخطاء المحلولة" (Resolved Bugs)',
        passed: Boolean(targetFilter),
      }
    );
  } else if (moduleId === 'module-6') {
    const { story } = getModule2Entities(projectIssues);
    const securityTask =
      projectIssues.find(
        (i) =>
          i.type === 'Task' &&
          (i.summary.trim().includes('اختبار أمان صفحة الدخول') ||
            /security|auth|login|penetration|اختبار أمان/i.test(i.summary.trim()))
      ) || projectIssues.find((i) => i.type === 'Task');
    const hasBlockedByLink = Boolean(
      securityTask &&
        state.links.some(
          (l) =>
            (l.sourceIssueId === securityTask.id &&
              l.type === 'is blocked by' &&
              (!story || l.targetIssueId === story.id)) ||
            (l.targetIssueId === securityTask.id &&
              l.type === 'blocks' &&
              (!story || l.sourceIssueId === story.id))
        )
    );
    const hasQaLeadMention = (text: string) =>
      /@(?:qa_lead|sarah(?:\s+al-qahtani)?)/i.test(text);
    const hasMention = Boolean(
      (securityTask && securityTask.comments.some((c) => hasQaLeadMention(c.text))) ||
        projectIssues.some((i) => i.comments.some((c) => hasQaLeadMention(c.text)))
    );
    const hasWatcher = Boolean(
      (securityTask && securityTask.watchers.includes(state.currentUser.id)) ||
        (securityTask && securityTask.watchers.length > 0)
    );

    rules.push(
      {
        key: 'task_created',
        label: 'إنشاء Task بعنوان "اختبار أمان صفحة الدخول"',
        passed: Boolean(securityTask),
      },
      {
        key: 'link_type',
        label: 'ربط المهمة بعلاقة الاعتمادية (is blocked by)',
        passed: hasBlockedByLink,
      },
      {
        key: 'comment_has_mention',
        label: 'إضافة تعليق يتضمن الإشارة @qa_lead',
        passed: hasMention,
      },
      {
        key: 'watcher_added',
        label: 'إضافة نفسك لقائمة المراقبين (Watchers)',
        passed: hasWatcher,
      }
    );
  } else if (moduleId === 'module-7') {
    const { epic, bug } = getModule2Entities(projectIssues);
    const epicDatesSet = Boolean(epic && epic.startDate && epic.dueDate);
    const releaseV1 = state.releases.find((r) => r.name.trim().toLowerCase() === 'v1.0');
    const bugFixVersion = Boolean(bug && bug.fixVersion?.trim().toLowerCase() === 'v1.0');

    rules.push(
      {
        key: 'epic_dates_set',
        label: 'تحديد تاريخ البداية والنهاية للـ Epic في Timeline',
        passed: epicDatesSet,
      },
      {
        key: 'release_name',
        label: 'إنشاء الإصدار (Release: v1.0)',
        passed: Boolean(releaseV1),
      },
      {
        key: 'bug_fix_version',
        label: 'ربط مهمة الـ Bug بالإصدار v1.0 في حقل Fix Version',
        passed: bugFixVersion,
      }
    );
  } else if (moduleId === 'module-8') {
    const dashboard =
      state.dashboards.find(
        (d) =>
          d.name.trim() === 'ملخص مشروع المتجر' ||
          /shop|store|project\s*summary|dashboard|ملخص مشروع المتجر/i.test(d.name.trim())
      ) || state.dashboards[0];
    const gadgetsCount = dashboard ? dashboard.gadgets.length >= 2 : false;
    const hasPieChart = Boolean(
      dashboard &&
        dashboard.gadgets.some(
          (g) =>
            g.type === 'Pie Chart' &&
            (!g.config.statType || g.config.statType.toLowerCase() === 'status')
        )
    );
    const hasFilterResults = Boolean(
      dashboard &&
        dashboard.gadgets.some(
          (g) =>
            g.type === 'Filter Results' &&
            (g.config.filterName === 'الأخطاء المحلولة' ||
              /resolved\s*bugs|الأخطاء المحلولة/i.test(g.config.filterName || '') ||
              Boolean(g.config.filterId))
        )
    );

    rules.push(
      {
        key: 'dashboard_name',
        label: 'إنشاء لوحة المعلومات باسم "ملخص مشروع المتجر" (Store Project Summary)',
        passed: Boolean(dashboard),
      },
      {
        key: 'gadgets_count',
        label: 'إضافة أداتين (2 Gadgets) إلى اللوحة',
        passed: gadgetsCount,
      },
      {
        key: 'has_pie_chart_by_status',
        label: 'إضافة أداة Pie Chart لتوزيع المهام حسب الحالة',
        passed: hasPieChart,
      },
      {
        key: 'has_filter_results_gadget',
        label: 'إضافة أداة Filter Results مرتبطة بالفلتر المحفوظ',
        passed: hasFilterResults,
      }
    );
  } else if (moduleId === 'module-9') {
    const rule = state.automationRules.find(
      (r) =>
        r.enabled &&
        normalizeAutomationTrigger(r.trigger) === 'issue_created' &&
        r.conditionType === 'Bug' &&
        r.conditionPriority === 'High'
    );
    rules.push(
      {
        key: 'trigger',
        label: 'ضبط المُشغّل (Trigger: Issue Created)',
        passed: Boolean(
          state.automationRules.some(
            (r) => r.enabled && normalizeAutomationTrigger(r.trigger) === 'issue_created'
          )
        ),
      },
      {
        key: 'condition_type',
        label: 'ضبط شرط نوع المهمة (Condition: Type = Bug)',
        passed: Boolean(state.automationRules.some((r) => r.enabled && r.conditionType === 'Bug')),
      },
      {
        key: 'condition_priority',
        label: 'ضبط شرط الأولوية (Condition: Priority = High)',
        passed: Boolean(state.automationRules.some((r) => r.enabled && r.conditionPriority === 'High')),
      },
      {
        key: 'action_assign',
        label: 'ضبط إجراء التعيين التلقائي إلى qa_lead',
        passed: Boolean(rule && rule.actionAssign === 'qa_lead'),
      },
      {
        key: 'action_comment',
        label: 'ضبط إجراء إضافة التعليق التلقائي للتصعيد',
        passed: Boolean(rule && rule.actionComment && rule.actionComment.trim().length > 0),
      }
    );
  } else if (moduleId === 'module-10') {
    const { story } = getModule2Entities(projectIssues);
    const isLoginFeatureBranch = (b: string) => {
      const normalized = b.trim().toLowerCase();
      return (
        normalized === 'feature/shop-2-login' ||
        /^feature\/shop-\d+-login$/i.test(normalized)
      );
    };
    const targetStory =
      projectIssues.find(
        (i) => i.type === 'Story' && i.gitBranches.some(isLoginFeatureBranch)
      ) || story;

    const hasEnvField = state.customFields.some(
      (cf) => cf.name.trim().toLowerCase() === 'environment'
    );
    const hasGitBranch = Boolean(
      targetStory && targetStory.gitBranches.some(isLoginFeatureBranch)
    );
    const storyInReview = Boolean(
      targetStory && hasGitBranch && targetStory.status === 'In Review'
    );

    rules.push(
      {
        key: 'custom_field_name',
        label: 'إضافة الحقل المخصص (Custom Field: Environment)',
        passed: hasEnvField,
      },
      {
        key: 'git_branch_linked',
        label: 'ربط فرع Git (feature/SHOP-2-login) بمهمة الـ Story',
        passed: hasGitBranch,
      },
      {
        key: 'story_auto_transitioned_to',
        label: 'انتقال حالة الـ Story تلقائياً إلى In Review',
        passed: storyInReview,
      }
    );
  } else if (moduleId === 'capstone-final') {
    const cartEpic = projectIssues.find(
      (i) =>
        i.type === 'Epic' &&
        (i.summary.trim().includes('سلة المشتريات') ||
          /shopping\s*cart|cart|checkout|basket|سلة المشتريات/i.test(i.summary.trim()))
    );
    const epicHasDates = Boolean(cartEpic && cartEpic.startDate && cartEpic.dueDate);
    const linkedIssues = cartEpic
      ? projectIssues.filter((i) => i.epicId === cartEpic.id)
      : [];
    const hasStoryTaskBug =
      linkedIssues.length >= 3 &&
      linkedIssues.some((i) => i.type === 'Story') &&
      linkedIssues.some((i) => i.type === 'Task') &&
      linkedIssues.some((i) => i.type === 'Bug');
    const hasBlocksLink = state.links.some(
      (l) => l.type === 'blocks' || l.type === 'is blocked by'
    );
    const allEstimated =
      linkedIssues.length >= 3 &&
      linkedIssues.every((i) => typeof i.storyPoints === 'number' && i.storyPoints > 0);
    const releaseV2Exists = state.releases.some(
      (r) => r.name.trim().toLowerCase() === 'v2.0'
    );
    const allLinkedToV2 =
      linkedIssues.length >= 3 &&
      linkedIssues.every((i) => i.fixVersion?.trim().toLowerCase() === 'v2.0');
    const releaseV2 = releaseV2Exists && allLinkedToV2;
    const sprint2Completed = projectSprints.some(
      (s) => matchesSprintNumber(s.name, 2) && s.status === 'completed'
    );
    const doneCount = linkedIssues.filter((i) => i.status === 'Done').length >= 2;
    const backlogReturnedCount =
      linkedIssues.filter((i) => i.returnedToBacklogFromSprint && i.status !== 'Done').length >= 1;
    const matchesCapstoneJql = (q: string) =>
      jqlHasExactConditions(q, {
        fixVersion: 'v2.0',
        status: 'Done',
      }) ||
      (q.toLowerCase().includes('v2.0') && q.toLowerCase().includes('done'));
    const finalJqlVerified =
      matchesCapstoneJql(state.activeJqlQuery) ||
      state.filters.some((f) => matchesCapstoneJql(f.jql));

    rules.push(
      {
        key: 'epic_name',
        label: 'إنشاء Epic باسم "سلة المشتريات"',
        passed: Boolean(cartEpic),
      },
      {
        key: 'epic_has_timeline_dates',
        label: 'تحديد تواريخ البداية والنهاية للـ Epic في الـ Timeline',
        passed: epicHasDates,
      },
      {
        key: 'linked_issues_count',
        label: 'إنشاء 3 مهام (Story, Task, Bug) مرتبطة بـ Epic سلة المشتريات',
        passed: hasStoryTaskBug,
      },
      {
        key: 'has_blocks_link',
        label: 'ربط الـ Task بالـ Story بعلاقة blocks',
        passed: hasBlocksLink,
      },
      {
        key: 'all_issues_estimated',
        label: 'تقدير جميع المهام الثلاث بـ Story Points',
        passed: allEstimated,
      },
      {
        key: 'release_version',
        label: 'إنشاء الإصدار v2.0 وربط المهام الثلاث به عبر Fix Version',
        passed: releaseV2,
      },
      {
        key: 'sprint_completed',
        label: 'إنشاء وبدء ثم إغلاق Sprint 2',
        passed: sprint2Completed,
      },
      {
        key: 'done_count',
        label: 'إنجاز مهمتين (Done) داخل Sprint 2',
        passed: doneCount,
      },
      {
        key: 'backlog_returned_count',
        label: 'ترحيل المهمة المتبقية في In Review إلى الـ Backlog',
        passed: backlogReturnedCount,
      },
      {
        key: 'final_jql_verified',
        label: 'استخراج مهام الإصدار v2.0 المكتملة عبر JQL',
        passed: finalJqlVerified,
      }
    );
  }

  const passedCount = rules.filter((r) => r.passed).length;
  const totalCount = rules.length;

  return {
    moduleId,
    allPassed: totalCount > 0 && passedCount === totalCount,
    passedCount,
    totalCount,
    rules,
  };
}
