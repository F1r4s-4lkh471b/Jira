import { ModuleValidationSummary } from '../types/jira';

export type SimulatorShortcutAction = 'create' | 'search' | 'escape' | null;

export interface ShortcutEvaluationInput {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat?: boolean;
  isSimulatorView: boolean;
  hasBlockingModalOpen: boolean;
  isEditableTarget: boolean;
}

/**
 * Returns true if the event target is an interactive text/form control or inside a contenteditable region.
 */
export function isEditableShortcutTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as {
    tagName?: string;
    isContentEditable?: boolean;
    getAttribute?: (name: string) => string | null;
    closest?: (selector: string) => unknown;
  };

  const tag = (el.tagName || '').toUpperCase();
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true;
  }

  if (el.isContentEditable) {
    return true;
  }

  if (typeof el.getAttribute === 'function' && el.getAttribute('contenteditable') === 'true') {
    return true;
  }

  if (
    typeof el.closest === 'function' &&
    Boolean(el.closest('[contenteditable="true"], [contenteditable=""]'))
  ) {
    return true;
  }

  return false;
}

/**
 * Pure Jira Cloud shortcut resolver for the Simulator workspace.
 * Strictly guards 'c'/'C' and '/' against editable targets, modifier keys, repeat presses, and open modals.
 */
export function resolveSimulatorShortcutAction(
  input: ShortcutEvaluationInput
): SimulatorShortcutAction {
  if (!input.isSimulatorView) return null;

  if (input.key === 'Escape') {
    return 'escape';
  }

  if (
    input.repeat ||
    input.isEditableTarget ||
    input.hasBlockingModalOpen ||
    input.ctrlKey ||
    input.metaKey ||
    input.altKey
  ) {
    return null;
  }

  if (input.key === 'c' || input.key === 'C') {
    return 'create';
  }

  if (input.key === '/') {
    return 'search';
  }

  return null;
}

/**
 * Builds a clean boolean map of currently passed graded modules (only modules with totalCount > 0).
 */
export function buildPassedModuleSnapshot(
  validationByModule: Record<string, ModuleValidationSummary>
): Record<string, boolean> {
  const snapshot: Record<string, boolean> = {};
  for (const [moduleId, summary] of Object.entries(validationByModule)) {
    if (summary && summary.totalCount > 0) {
      snapshot[moduleId] = Boolean(summary.allPassed);
    }
  }
  return snapshot;
}

/**
 * Detects ONLY newly completed graded modules (false -> true transition during active session).
 * Never triggers for modules that were already true in the initial snapshot or have 0 graded rules.
 */
export function detectNewlyCompletedModules(
  previousSnapshot: Record<string, boolean>,
  nextValidationByModule: Record<string, ModuleValidationSummary>
): string[] {
  const newlyCompleted: string[] = [];

  for (const [moduleId, summary] of Object.entries(nextValidationByModule)) {
    if (!summary || summary.totalCount <= 0) continue;
    const wasPassed = previousSnapshot[moduleId] === true;
    const isNowPassed = Boolean(summary.allPassed);
    // Only trigger when we explicitly observed this module as incomplete previously
    if (Object.prototype.hasOwnProperty.call(previousSnapshot, moduleId) && !wasPassed && isNowPassed) {
      newlyCompleted.push(moduleId);
    }
  }

  return newlyCompleted;
}
