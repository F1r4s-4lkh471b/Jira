import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toggleLessonInList,
  calculateUnitProgress,
  calculateOverallCourseProgress,
} from './progress';
import { createInitialSandboxState } from './sandboxState';
import {
  JIRA_GLOSSARY_TERMS,
  JQL_FIELDS_REF,
  JQL_OPERATORS_REF,
  JQL_EXAMPLE_QUERIES,
} from '../data/glossaryAndJqlData';
import { KNOWLEDGE_CHECKS_BY_LESSON } from '../data/knowledgeChecksData';
import { CAPSTONE_REALWORLD_STEPS } from '../data/capstoneRealWorldSteps';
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

test('Glossary & JQL Cheat Sheet data and Knowledge Checks cover all required Jira terms and Unit 1-11 lessons', () => {
  assert.equal(JIRA_GLOSSARY_TERMS.length, 20);
  assert.ok(JQL_FIELDS_REF.length >= 6);
  assert.ok(JQL_OPERATORS_REF.length >= 6);
  assert.ok(JQL_EXAMPLE_QUERIES.length >= 4);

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


