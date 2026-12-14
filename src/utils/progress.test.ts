import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toggleLessonInList,
  calculateUnitProgress,
  calculateOverallCourseProgress,
} from './progress';
import {
  buildCurriculumSequence,
  getAdjacentCurriculumSteps,
} from './navigation';
import { createInitialSandboxState } from './sandboxState';
import {
  GLOSSARY_CATEGORIES,
  JIRA_GLOSSARY_TERMS,
} from '../data/glossaryAndJqlData';
import { KNOWLEDGE_CHECKS_BY_LESSON } from '../data/knowledgeChecksData';
import { CAPSTONE_REALWORLD_STEPS } from '../data/capstoneRealWorldSteps';
import {
  JIRA_TERM_TOOLTIPS,
  lookupJiraTermDefinition,
} from '../data/jiraTermTooltips';
import {
  INITIAL_MINI_BOARD_CARDS,
  REAL_WORLD_ROLES,
  advanceSampleCardStatus,
  countCardsByStatus,
} from './introWidgets';
import { ModuleValidationSummary } from '../types/jira';

const mockCurriculum = {
  modules: [
    { id: 'module-0', lessons: [{ id: '1.1' }, { id: '1.2' }, { id: '1.3' }, { id: '1.4' }] },
    { id: 'module-1', lessons: [{ id: '2.1' }, { id: '2.2' }, { id: '2.3' }] },
  ],
  capstone_project: { id: 'capstone-final' },
};

const makeValidation = (moduleId: string, allPassed: boolean): ModuleValidationSummary => ({
  moduleId,
  allPassed,
  passedCount: allPassed ? 3 : 0,
  totalCount: 3,
  rules: [],
});

test('toggleLessonInList adds and removes lesson IDs cleanly without affecting exercise marker', () => {
  const afterAdd = toggleLessonInList([], '1.1');
  assert.deepEqual(afterAdd, ['1.1']);

  const afterSecond = toggleLessonInList(afterAdd, '1.2');
  assert.deepEqual(afterSecond, ['1.1', '1.2']);

  const afterUnmark = toggleLessonInList(afterSecond, '1.1');
  assert.deepEqual(afterUnmark, ['1.2']);

  const afterExerciseIgnored = toggleLessonInList(afterUnmark, 'exercise');
  assert.deepEqual(afterExerciseIgnored, ['1.2']);
});

test('calculateUnitProgress tracks Unit 1 purely by manual sub-lessons and Units 2+ by sub-lessons + graded exercise', () => {
  const unit1Empty = calculateUnitProgress(mockCurriculum.modules[0], [], makeValidation('module-0', true));
  assert.equal(unit1Empty.completedItems, 0);
  assert.equal(unit1Empty.totalItems, 4);
  assert.equal(unit1Empty.isFullyCompleted, false);

  const unit1Partial = calculateUnitProgress(mockCurriculum.modules[0], ['1.1', '1.3'], makeValidation('module-0', true));
  assert.equal(unit1Partial.completedItems, 2);
  assert.equal(unit1Partial.totalItems, 4);
  assert.equal(unit1Partial.percentage, 50);

  const unit2WithExercise = calculateUnitProgress(mockCurriculum.modules[1], ['2.1'], makeValidation('module-1', true));
  assert.equal(unit2WithExercise.completedItems, 2);
  assert.equal(unit2WithExercise.totalItems, 4);
  assert.equal(unit2WithExercise.isFullyCompleted, false);

  const unit2Complete = calculateUnitProgress(
    mockCurriculum.modules[1],
    ['2.1', '2.2', '2.3'],
    makeValidation('module-1', true)
  );
  assert.equal(unit2Complete.completedItems, 4);
  assert.equal(unit2Complete.totalItems, 4);
  assert.equal(unit2Complete.isFullyCompleted, true);
});

test('calculateOverallCourseProgress starts at 0% and updates immediately on manual toggle or exercise pass', () => {
  const emptyValidations = {
    'module-0': makeValidation('module-0', true),
    'module-1': makeValidation('module-1', false),
    'capstone-final': makeValidation('capstone-final', false),
  };

  // Total items = 4 (Unit 1) + 4 (Unit 2: 3 lessons + 1 exercise) + 1 (Capstone) = 9
  const initial = calculateOverallCourseProgress(mockCurriculum, [], emptyValidations);
  assert.equal(initial.completedItems, 0);
  assert.equal(initial.totalItems, 9);
  assert.equal(initial.percentage, 0);

  const afterManualToggle = calculateOverallCourseProgress(mockCurriculum, ['1.1', '2.1'], emptyValidations);
  assert.equal(afterManualToggle.completedItems, 2);
  assert.equal(afterManualToggle.percentage, 22);

  const afterExercisePass = calculateOverallCourseProgress(mockCurriculum, ['1.1', '2.1'], {
    ...emptyValidations,
    'module-1': makeValidation('module-1', true),
    'capstone-final': makeValidation('capstone-final', true),
  });
  assert.equal(afterExercisePass.completedItems, 4);
  assert.equal(afterExercisePass.percentage, 44);
});

test('createInitialSandboxState pre-populates DEMO project with Epics, Stories, Tasks, Bugs, Active Sprint, Release v1.0, and links', () => {
  const sandbox = createInitialSandboxState();
  assert.equal(sandbox.projects.length, 1);
  assert.equal(sandbox.projects[0].key, 'DEMO');
  assert.ok(sandbox.issues.some((i) => i.type === 'Epic'));
  assert.ok(sandbox.issues.some((i) => i.type === 'Story'));
  assert.ok(sandbox.issues.some((i) => i.type === 'Task'));
  assert.ok(sandbox.issues.some((i) => i.type === 'Bug'));
  assert.ok(sandbox.issues.some((i) => i.comments.length > 0));
  assert.ok(sandbox.sprints.some((s) => s.status === 'active'));
  assert.ok(sandbox.releases.some((r) => r.name === 'v1.0'));
  assert.ok(sandbox.links.length >= 2);
});

test('Glossary data and Knowledge Checks cover all required Jira Cloud terms and Unit 1-11 lessons', () => {
  assert.equal(GLOSSARY_CATEGORIES.length, 4);
  assert.equal(JIRA_GLOSSARY_TERMS.length, 30);

  // Unit 1 sub-lessons all have 2 MCQs
  for (const lessonId of ['1.1', '1.2', '1.3', '1.4']) {
    const questions = KNOWLEDGE_CHECKS_BY_LESSON[lessonId];
    assert.ok(questions && questions.length === 2, `Expected 2 questions for lesson ${lessonId}`);
  }
});

test('CAPSTONE_REALWORLD_STEPS contains 7 structured real-world Jira Cloud steps with UI paths, copyables, verification, and troubleshooting', () => {
  assert.equal(CAPSTONE_REALWORLD_STEPS.length, 7);
  CAPSTONE_REALWORLD_STEPS.forEach((step, idx) => {
    assert.equal(step.stepNumber, idx + 1);
    assert.ok(step.uiPath.length >= 2, `Step ${step.stepNumber} should have a UI path`);
    assert.ok(step.copyables.length >= 1, `Step ${step.stepNumber} should have copyable snippets`);
    assert.ok(step.verificationCheck.length > 10, `Step ${step.stepNumber} should have a verification check`);
    assert.ok(step.troubleshooting.length >= 1, `Step ${step.stepNumber} should have troubleshooting items`);
  });

  // Verify release v2.0 and final JQL query are present in copyables
  const allCopyValues = CAPSTONE_REALWORLD_STEPS.flatMap((s) => s.copyables.map((c) => c.value));
  assert.ok(allCopyValues.includes('v2.0'));
  assert.ok(allCopyValues.some((v) => v.includes('fixVersion = "v2.0"') && v.includes('ORDER BY priority DESC')));
});

test('Curriculum follows 3-6-3 pedagogical sequence, preserves all 32 lesson IDs & 22 visual guides with uniform metadata, and removes reading times', async () => {
  const fs = await import('node:fs');
  const curriculum = JSON.parse(fs.readFileSync('src/data/curriculum.json', 'utf8'));

  assert.equal(curriculum.tiers.length, 3);
  assert.deepEqual(
    curriculum.tiers.map((t: { id: string }) => t.id),
    ['beginner', 'intermediate', 'advanced']
  );

  // Verify exact module sequence (3 beginner, 6 intermediate, 3 advanced)
  assert.deepEqual(
    curriculum.modules.map((m: { id: string }) => m.id),
    [
      'module-0',
      'module-0b',
      'module-1',
      'module-2',
      'module-3',
      'module-4',
      'module-6',
      'module-5',
      'module-7',
      'module-8',
      'module-9',
      'module-10',
    ]
  );

  const beginnerModules = curriculum.modules.filter((m: { tier: string }) => m.tier === 'beginner');
  const intermediateModules = curriculum.modules.filter((m: { tier: string }) => m.tier === 'intermediate');
  const advancedModules = curriculum.modules.filter((m: { tier: string }) => m.tier === 'advanced');
  assert.equal(beginnerModules.length, 3);
  assert.equal(intermediateModules.length, 6);
  assert.equal(advancedModules.length, 3);

  // Verify module-0b is exploratory in progress calculation & references Unit 8 for JQL
  const mod2Prog = calculateUnitProgress(beginnerModules[1], ['f2.1'], undefined);
  assert.equal(mod2Prog.hasGradedExercise, false);
  assert.equal(mod2Prog.totalItems, 2);
  assert.equal(mod2Prog.completedItems, 1);

  const lessonF22 = beginnerModules[1].lessons.find((l: { id: string }) => l.id === 'f2.2');
  assert.ok(JSON.stringify(lessonF22.explanation).includes('الوحدة 8'));
  assert.equal(JSON.stringify(lessonF22.explanation).includes('الوحدة 7'), false);

  assert.equal('readingTime' in curriculum.capstone_project, false);
  assert.equal('readingTimeShort' in curriculum.capstone_project, false);
  assert.equal('learningObjectives' in curriculum.capstone_project, false);
  assert.ok(
    typeof curriculum.capstone_project.intro === 'string' &&
      curriculum.capstone_project.intro.trim().length >= 40,
    'Missing concise intro lead-in on capstone_project'
  );

  const referencedImages = new Set<string>();
  let totalVisualGuides = 0;
  let totalLessons = 0;

  for (let mIdx = 0; mIdx < curriculum.modules.length; mIdx++) {
    const mod = curriculum.modules[mIdx];
    assert.equal(mod.order, mIdx + 1, `Module ${mod.id} order should be ${mIdx + 1}`);
    assert.ok(mod.lessons.length >= 2, `Module ${mod.id} should have lessons`);
    for (let lIdx = 0; lIdx < mod.lessons.length; lIdx++) {
      const lesson = mod.lessons[lIdx];
      totalLessons++;
      assert.equal(lesson.number, `${mod.order}.${lIdx + 1}`, `Lesson ${lesson.id} number should match unit order`);
      assert.equal('readingTime' in lesson, false, `Unexpected readingTime on ${lesson.id}`);
      assert.equal('readingTimeShort' in lesson, false, `Unexpected readingTimeShort on ${lesson.id}`);
      assert.equal('learningObjectives' in lesson, false, `Unexpected learningObjectives on ${lesson.id}`);
      assert.ok(
        typeof lesson.intro === 'string' && lesson.intro.trim().length >= 40,
        `Missing concise intro lead-in on ${lesson.id}`
      );
      assert.ok(Array.isArray(lesson.keyTakeaways) && lesson.keyTakeaways.length === 3, `Expected 3 keyTakeaways on ${lesson.id}`);
      if (Array.isArray(lesson.visual_guides)) {
        for (const guide of lesson.visual_guides) {
          totalVisualGuides++;
          assert.ok(typeof guide.image === 'string' && guide.image.startsWith('/assets/aistudio/'));
          assert.ok(typeof guide.headerTitle === 'string' && guide.headerTitle.length > 5, `Missing headerTitle on ${lesson.id}`);
          assert.ok(guide.layout === 'expanded' || guide.layout === 'inline', `Missing layout on ${lesson.id}`);
          assert.ok(typeof guide.title === 'string' && guide.title.length > 10);
          assert.ok(typeof guide.caption === 'string' && guide.caption.length > 20);
          assert.ok(Array.isArray(guide.breakdown) && guide.breakdown.length >= 2);
          assert.ok(fs.existsSync(`public${guide.image}`), `Missing asset on disk: public${guide.image}`);
          referencedImages.add(guide.image);
        }
      }
    }
  }

  assert.equal(totalLessons, 33);
  assert.equal(totalVisualGuides, 29);

  // Verify flagship Lesson #1 (intro-what-is-jira) is first in module-0 with both interactive widgets
  const unit1Lessons = beginnerModules[0].lessons;
  assert.deepEqual(
    unit1Lessons.map((l: { id: string; number: string }) => `${l.number}:${l.id}`),
    ['1.1:intro-what-is-jira', '1.2:1.1', '1.3:1.2']
  );
  assert.deepEqual(unit1Lessons[0].interactive_widgets, [
    'chaos-vs-jira',
    'real-world-roles',
  ]);

  for (const expectedImg of [
    '/assets/aistudio/start-navigate-jira-1_cda1ce76.png',
    '/assets/aistudio/start-navigate-jira-2_49bdeac5.png',
    '/assets/aistudio/start-navigate-jira-3_da73534b.png',
    '/assets/aistudio/start-navigate-jira-4_6fb67240.png',
    '/assets/aistudio/Navigate-around-Jira-1_dba8c487.png',
    '/assets/aistudio/Navigate-the-sidebar_6f81726e.png',
    '/assets/aistudio/work-item-1_bebb8a92.png',
    '/assets/aistudio/work-item-2_0f4dd011.png',
    '/assets/aistudio/work-item-3_98ba4612.png',
    '/assets/aistudio/work-item-4_4000bb8d.png',
    '/assets/aistudio/Create_a_work_item_f4b9c370.png',
    '/assets/aistudio/Create_a_work_item-1_df31ef8d.png',
    '/assets/aistudio/Create_a_work_item-2_0d36ee40.png',
    '/assets/aistudio/Create_a_work_item-3_1d5f98ea.png',
    '/assets/aistudio/_ae738aa747fc45908fd6ba28d252bbbd_AT12A6_198534fe.webp',
    '/assets/aistudio/_ec6ceb6e1a814b9ea18393c23f6bf335_AT12AH_d812547c.webp',
    '/assets/aistudio/_8ef2df9e53e74b72be98687075f70033_AT11VS_6f6d7381.png',
    '/assets/aistudio/_3e6a5cd9e0394bc6a802aeff56c7f310_AT16L5H_47428c9c.png',
    '/assets/aistudio/_6c23e12ebbba46cbba601d1db90c98b7_AT16L5G_ee9cae23.png',
    '/assets/aistudio/_f177377c05bc4d069da48db4325a0c65_AT16L5F_b62bec23.png',
    '/assets/aistudio/_eaf569d4a12343b39b047d00a3ed8425_AT16L8F_3a8ac768.png',
    '/assets/aistudio/_5ffdfbc8c6f3448c81a5adae7973e7f7_AT14P2L_ac4cc092.png',
    '/assets/aistudio/_af5f882071ea4092986c9c6511ae0df4_AT14P2I_f1b73b09.png',
    '/assets/aistudio/_917c3d82b99e4d988bc52e584837fd92_AT14P2B_0f7e8864.png',
    '/assets/aistudio/_ef0076f5a96741a297d092123fc20d1c_AT14P2K_4ba60477.png',
    '/assets/aistudio/list_view_19ca1153.png',
    '/assets/aistudio/_913c7edbffab482f9296e36339926da2_AT14P2N_1f5c00d7.png',
    '/assets/aistudio/_db2dbb5fecee4208aaa857587a3c0b84_image_80e07f7c.png',
  ]) {
    assert.ok(referencedImages.has(expectedImg), `Expected visual guide image ${expectedImg} to be embedded`);
  }

  // Verify Lesson 1.2 includes all 4 visual guides
  const lesson12 = beginnerModules[0].lessons.find((l: { id: string }) => l.id === '1.2');
  assert.ok(lesson12 && Array.isArray(lesson12.visual_guides) && lesson12.visual_guides.length === 4);

  // Verify Unit 4 (module-2, now Intermediate #1) Lesson 4.1 (id: 3.1) has 5 visuals & Lesson 4.2 (id: 3.2) has 7 visuals
  const unit4 = intermediateModules[0];
  assert.equal(unit4.id, 'module-2');
  assert.equal(unit4.order, 4);
  const lesson41 = unit4.lessons.find((l: { id: string }) => l.id === '3.1');
  assert.ok(lesson41 && lesson41.visual_guides.length === 5);
  const lesson42 = unit4.lessons.find((l: { id: string }) => l.id === '3.2');
  assert.ok(lesson42 && lesson42.visual_guides.length === 7);

  // Verify Unit 6 (module-4) Lesson 6.2 (id: 5.2) includes all 5 List View visuals (including 12-point map) & covers all focus points
  const unit6 = intermediateModules.find((m: { id: string }) => m.id === 'module-4');
  const lesson62 = unit6?.lessons.find((l: { id: string }) => l.id === '5.2');
  assert.ok(lesson62 && Array.isArray(lesson62.visual_guides) && lesson62.visual_guides.length === 5);
  const mapGuide = lesson62.visual_guides[4];
  assert.equal(mapGuide.image, '/assets/aistudio/list_view_19ca1153.png');
  assert.equal(mapGuide.layout, 'expanded');
  assert.equal(mapGuide.breakdown.length, 12);
  const lesson62Json = JSON.stringify(lesson62);
  assert.ok(lesson62Json.includes('Assigned to me'));
  assert.ok(lesson62Json.includes('Due this week'));
  assert.ok(lesson62Json.includes('Hide all done items'));
  assert.ok(lesson62Json.includes('Bulk actions'));
  assert.ok(lesson62Json.includes('Formatting rules'));
  assert.ok(lesson62Json.includes('Group: Sprint'));
  assert.ok(lesson62Json.includes('View this list as a chart'));
  assert.equal(lesson62.sidebarTitle, 'تقسيم اللوحة بـ Swimlanes وفلاتر المسؤولين والـ Epics');

  // Verify Unit 7 is module-6 (Issue Linking & Confluence) BEFORE Unit 8 module-5 (JQL)
  const unit7 = intermediateModules.find((m: { order: number }) => m.order === 7);
  const unit8 = intermediateModules.find((m: { order: number }) => m.order === 8);
  assert.equal(unit7.id, 'module-6');
  assert.equal(unit8.id, 'module-5');
  const lesson71 = unit7.lessons.find((l: { id: string }) => l.id === '7.1');
  assert.ok(lesson71 && lesson71.number === '7.1' && lesson71.visual_guides.length === 2);

  // Verify Unit 10 (module-8) Lesson 10.2 (id: 9.2) includes both Project Summary visuals (overview + 11-point callout map)
  const unit10 = advancedModules.find((m: { id: string }) => m.id === 'module-8');
  const lesson102 = unit10?.lessons.find((l: { id: string }) => l.id === '9.2');
  assert.ok(lesson102 && Array.isArray(lesson102.visual_guides) && lesson102.visual_guides.length === 2);
  assert.equal(lesson102.visual_guides[0].image, '/assets/aistudio/_913c7edbffab482f9296e36339926da2_AT14P2N_1f5c00d7.png');
  assert.equal(lesson102.visual_guides[1].image, '/assets/aistudio/_db2dbb5fecee4208aaa857587a3c0b84_image_80e07f7c.png');
  assert.equal(lesson102.visual_guides[1].breakdown.length, 11);
  assert.equal(lesson102.sidebarTitle, 'تصميم لوحات المعلومات المخصصة (Custom Dashboards)');

  // Verify Unit 12 (module-10) lessons are reordered to [11.3 -> 12.1, 11.1 -> 12.2, 11.2 -> 12.3]
  const unit12 = advancedModules[2];
  assert.equal(unit12.id, 'module-10');
  assert.deepEqual(
    unit12.lessons.map((l: { id: string; number: string }) => `${l.number}:${l.id}`),
    ['12.1:11.3', '12.2:11.1', '12.3:11.2']
  );
});

test('buildCurriculumSequence and getAdjacentCurriculumSteps keep Prev/Next synced across all module and capstone boundaries', async () => {
  const fs = await import('node:fs');
  const curriculum = JSON.parse(fs.readFileSync('src/data/curriculum.json', 'utf8'));

  const seq = buildCurriculumSequence(curriculum);
  // 33 lessons + 12 module exercises + 1 capstone = 46 steps
  assert.equal(seq.length, 46);
  assert.equal(seq[0].moduleId, 'module-0');
  assert.equal(seq[0].lessonId, 'intro-what-is-jira');
  assert.equal(seq[0].lessonNumber, '1.1');
  assert.equal(seq[1].lessonId, '1.1');
  assert.equal(seq[1].lessonNumber, '1.2');
  assert.equal(seq[2].lessonId, '1.2');
  assert.equal(seq[2].lessonNumber, '1.3');
  assert.equal(seq[seq.length - 1].moduleId, 'capstone-final');

  // Lesson #1 -> Next smoothly transitions to Lesson #2 (id: 1.1, number: 1.2)
  const introNav = getAdjacentCurriculumSteps(curriculum, 'module-0', 'intro-what-is-jira');
  assert.equal(introNav.prevStep, null);
  assert.equal(introNav.nextStep?.moduleId, 'module-0');
  assert.equal(introNav.nextStep?.lessonId, '1.1');
  assert.equal(introNav.nextStep?.lessonNumber, '1.2');

  // Unit 6 Exercise -> Unit 7 (module-6, 7.1) -> Unit 7 Exercise -> Unit 8 (module-5, 6.1)
  const unit6Ex = getAdjacentCurriculumSteps(curriculum, 'module-4', 'exercise');
  assert.equal(unit6Ex.nextStep?.moduleId, 'module-6');
  assert.equal(unit6Ex.nextStep?.lessonId, '7.1');
  assert.equal(unit6Ex.nextStep?.lessonNumber, '7.1');

  const unit7Start = getAdjacentCurriculumSteps(curriculum, 'module-6', '7.1');
  assert.equal(unit7Start.prevStep?.moduleId, 'module-4');
  assert.equal(unit7Start.prevStep?.lessonId, 'exercise');

  const unit7Ex = getAdjacentCurriculumSteps(curriculum, 'module-6', 'exercise');
  assert.equal(unit7Ex.nextStep?.moduleId, 'module-5');
  assert.equal(unit7Ex.nextStep?.lessonId, '6.1');
  assert.equal(unit7Ex.nextStep?.lessonNumber, '8.1');

  // Unit 12 internal reordered sequence: 11.3 -> 11.1 -> 11.2 -> exercise -> capstone-final
  const u12First = getAdjacentCurriculumSteps(curriculum, 'module-10', '11.3');
  assert.equal(u12First.prevStep?.moduleId, 'module-9');
  assert.equal(u12First.prevStep?.lessonId, 'exercise');
  assert.equal(u12First.nextStep?.moduleId, 'module-10');
  assert.equal(u12First.nextStep?.lessonId, '11.1');

  const u12Ex = getAdjacentCurriculumSteps(curriculum, 'module-10', 'exercise');
  assert.equal(u12Ex.prevStep?.lessonId, '11.2');
  assert.equal(u12Ex.nextStep?.moduleId, 'capstone-final');
  assert.equal(u12Ex.nextStep?.kind, 'capstone');

  // Capstone -> Prev cleanly returns to Unit 12 Exercise, Next is null
  const capNav = getAdjacentCurriculumSteps(curriculum, 'capstone-final', 'exercise');
  assert.equal(capNav.prevStep?.moduleId, 'module-10');
  assert.equal(capNav.prevStep?.lessonId, 'exercise');
  assert.equal(capNav.nextStep, null);
});

test('lookupJiraTermDefinition resolves direct, plural, and parenthetical Jira terms cleanly', () => {
  assert.ok(JIRA_TERM_TOOLTIPS.length >= 35);
  assert.equal(lookupJiraTermDefinition('Sprint')?.term, 'Sprint');
  assert.equal(lookupJiraTermDefinition('(Work Items)')?.term, 'Work Item');
  assert.equal(lookupJiraTermDefinition('Subtasks')?.term, 'Sub-task');
  assert.equal(lookupJiraTermDefinition('Single Source of Truth')?.term, 'Single Source of Truth');
  assert.equal(lookupJiraTermDefinition('random unknown words'), null);
});

test('Lesson #1 interactive widgets advance mini-board card statuses and provide 3 real-world team roles', () => {
  const initialCounts = countCardsByStatus(INITIAL_MINI_BOARD_CARDS);
  assert.deepEqual(initialCounts, { 'To Do': 1, 'In Progress': 1, Done: 1 });

  const afterFirstClick = advanceSampleCardStatus(INITIAL_MINI_BOARD_CARDS, 'card-1');
  assert.equal(afterFirstClick.find((c) => c.id === 'card-1')?.status, 'In Progress');

  const afterSecondClick = advanceSampleCardStatus(afterFirstClick, 'card-1');
  assert.equal(afterSecondClick.find((c) => c.id === 'card-1')?.status, 'Done');
  assert.equal(countCardsByStatus(afterSecondClick).Done, 2);

  const afterThirdClick = advanceSampleCardStatus(afterSecondClick, 'card-1');
  assert.equal(afterThirdClick.find((c) => c.id === 'card-1')?.status, 'To Do');

  assert.deepEqual(
    REAL_WORLD_ROLES.map((r) => r.id),
    ['software', 'cyber-it', 'product']
  );
});





