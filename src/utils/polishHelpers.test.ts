import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPassedModuleSnapshot,
  detectNewlyCompletedModules,
  isEditableShortcutTarget,
  resolveSimulatorShortcutAction,
} from './polishHelpers';
import { ModuleValidationSummary } from '../types/jira';

const makeSummary = (
  moduleId: string,
  passedCount: number,
  totalCount: number
): ModuleValidationSummary => ({
  moduleId,
  rules: [],
  passedCount,
  totalCount,
  allPassed: totalCount > 0 && passedCount === totalCount,
});

test('isEditableShortcutTarget detects input, textarea, select, and contenteditable targets', () => {
  assert.equal(isEditableShortcutTarget({ tagName: 'INPUT' } as unknown as EventTarget), true);
  assert.equal(isEditableShortcutTarget({ tagName: 'textarea' } as unknown as EventTarget), true);
  assert.equal(isEditableShortcutTarget({ tagName: 'SELECT' } as unknown as EventTarget), true);
  assert.equal(
    isEditableShortcutTarget({ tagName: 'DIV', isContentEditable: true } as unknown as EventTarget),
    true
  );
  assert.equal(
    isEditableShortcutTarget({
      tagName: 'SPAN',
      closest: (sel: string) => (sel.includes('contenteditable') ? {} : null),
    } as unknown as EventTarget),
    true
  );
  assert.equal(
    isEditableShortcutTarget({
      tagName: 'BUTTON',
      isContentEditable: false,
      closest: () => null,
    } as unknown as EventTarget),
    false
  );
  assert.equal(isEditableShortcutTarget(null), false);
});

test('resolveSimulatorShortcutAction triggers c/C and / only in simulator view with no guards tripped', () => {
  const base = {
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    repeat: false,
    isSimulatorView: true,
    hasBlockingModalOpen: false,
    isEditableTarget: false,
  };

  assert.equal(resolveSimulatorShortcutAction({ ...base, key: 'c' }), 'create');
  assert.equal(resolveSimulatorShortcutAction({ ...base, key: 'C' }), 'create');
  assert.equal(resolveSimulatorShortcutAction({ ...base, key: '/' }), 'search');
  assert.equal(resolveSimulatorShortcutAction({ ...base, key: 'Escape' }), 'escape');

  // Guard: non-simulator views (Lessons / Glossary)
  assert.equal(resolveSimulatorShortcutAction({ ...base, isSimulatorView: false, key: 'c' }), null);
  assert.equal(resolveSimulatorShortcutAction({ ...base, isSimulatorView: false, key: '/' }), null);

  // Guard: editable target
  assert.equal(resolveSimulatorShortcutAction({ ...base, isEditableTarget: true, key: 'c' }), null);
  assert.equal(resolveSimulatorShortcutAction({ ...base, isEditableTarget: true, key: '/' }), null);

  // Guard: blocking modal open
  assert.equal(
    resolveSimulatorShortcutAction({ ...base, hasBlockingModalOpen: true, key: 'c' }),
    null
  );
  assert.equal(
    resolveSimulatorShortcutAction({ ...base, hasBlockingModalOpen: true, key: '/' }),
    null
  );

  // Guard: modifier keys (Ctrl+C copy, Cmd+C copy, Alt+C, etc.)
  assert.equal(resolveSimulatorShortcutAction({ ...base, ctrlKey: true, key: 'c' }), null);
  assert.equal(resolveSimulatorShortcutAction({ ...base, metaKey: true, key: 'c' }), null);
  assert.equal(resolveSimulatorShortcutAction({ ...base, altKey: true, key: '/' }), null);

  // Guard: held key repeat
  assert.equal(resolveSimulatorShortcutAction({ ...base, repeat: true, key: 'c' }), null);
});

test('detectNewlyCompletedModules fires only on false -> true transition and ignores pre-completed or 0-rule modules', () => {
  // Initial load with module-1 already completed in localStorage and module-0 having 0 graded rules
  const initialValidation: Record<string, ModuleValidationSummary> = {
    'module-0': makeSummary('module-0', 0, 0),
    'module-1': makeSummary('module-1', 2, 2),
    'module-2': makeSummary('module-2', 1, 4),
    'capstone-final': makeSummary('capstone-final', 0, 10),
  };

  const initialSnapshot = buildPassedModuleSnapshot(initialValidation);
  assert.deepEqual(initialSnapshot, {
    'module-1': true,
    'module-2': false,
    'capstone-final': false,
  });

  // Same state on load/re-render must NOT trigger celebration
  assert.deepEqual(detectNewlyCompletedModules(initialSnapshot, initialValidation), []);

  // Learner completes module-2 during active session -> triggers ONLY module-2
  const afterCompletingMod2: Record<string, ModuleValidationSummary> = {
    ...initialValidation,
    'module-2': makeSummary('module-2', 4, 4),
  };
  assert.deepEqual(detectNewlyCompletedModules(initialSnapshot, afterCompletingMod2), ['module-2']);

  // Subsequent re-render with updated snapshot does NOT re-trigger
  const snapshotAfterMod2 = buildPassedModuleSnapshot(afterCompletingMod2);
  assert.deepEqual(detectNewlyCompletedModules(snapshotAfterMod2, afterCompletingMod2), []);

  // If learner resets module-2 (true -> false), does NOT celebrate; completing again later DOES celebrate
  const afterResetMod2: Record<string, ModuleValidationSummary> = {
    ...afterCompletingMod2,
    'module-2': makeSummary('module-2', 0, 4),
  };
  assert.deepEqual(detectNewlyCompletedModules(snapshotAfterMod2, afterResetMod2), []);

  const snapshotAfterReset = buildPassedModuleSnapshot(afterResetMod2);
  assert.deepEqual(detectNewlyCompletedModules(snapshotAfterReset, afterCompletingMod2), [
    'module-2',
  ]);
});
