import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SIMULATOR_SETTINGS,
  buildWorkspaceExportJson,
  computeSystemMetrics,
  hydrateOptionalProjectTabs,
  hydrateSimulatorSettings,
  resolveFallbackTabAfterRemove,
  toggleOptionalProjectTabList,
} from './simulatorSettingsHelpers';
import { createInitialSandboxState } from './sandboxState';

test('hydrateOptionalProjectTabs and toggleOptionalProjectTabList validate, deduplicate, and toggle cleanly', () => {
  assert.deepEqual(
    hydrateOptionalProjectTabs(['development', 'invalid', 'releases', 'development']),
    ['development', 'releases']
  );
  assert.deepEqual(hydrateOptionalProjectTabs(null), []);

  const step1 = toggleOptionalProjectTabList([], 'development');
  assert.equal(step1.added, true);
  assert.deepEqual(step1.nextTabs, ['development']);

  const step2 = toggleOptionalProjectTabList(step1.nextTabs, 'releases');
  assert.equal(step2.added, true);
  assert.deepEqual(step2.nextTabs, ['development', 'releases']);

  const step3 = toggleOptionalProjectTabList(step2.nextTabs, 'development');
  assert.equal(step3.added, false);
  assert.deepEqual(step3.nextTabs, ['releases']);

  assert.equal(resolveFallbackTabAfterRemove('development', 'development', 'board'), 'board');
  assert.equal(resolveFallbackTabAfterRemove('development', 'development', 'summary'), 'summary');
  assert.equal(resolveFallbackTabAfterRemove('board', 'development', 'board'), null);
});

test('hydrateSimulatorSettings safely merges partial persisted data with defaults', () => {
  const defaults = hydrateSimulatorSettings(undefined);
  assert.equal(defaults.workspaceName, DEFAULT_SIMULATOR_SETTINGS.workspaceName);
  assert.equal(defaults.marketplaceApps.githubIntegration.enabled, true);
  assert.equal(defaults.marketplaceApps.slackForJira.installed, false);

  const partial = hydrateSimulatorSettings({
    workspaceName: 'Acme Product Org',
    compactBoardCards: true,
    dateFormat: 'YYYY-MM-DD',
    notifications: { mentions: false },
    marketplaceApps: {
      slackForJira: { installed: true, enabled: true },
    },
  });

  assert.equal(partial.workspaceName, 'Acme Product Org');
  assert.equal(partial.compactBoardCards, true);
  assert.equal(partial.dateFormat, 'YYYY-MM-DD');
  assert.equal(partial.notifications.mentions, false);
  assert.equal(partial.notifications.assignedToMe, true);
  assert.equal(partial.marketplaceApps.slackForJira.installed, true);
  assert.equal(partial.marketplaceApps.slackForJira.enabled, true);
  assert.equal(partial.marketplaceApps.githubIntegration.enabled, true);
});

test('computeSystemMetrics and buildWorkspaceExportJson reflect live simulator state', () => {
  const sandbox = createInitialSandboxState();
  const metrics = computeSystemMetrics(sandbox);
  assert.equal(metrics.totalSpaces, sandbox.projects.length);
  assert.equal(metrics.totalWorkItems, sandbox.issues.length);
  assert.equal(metrics.activeSprints, sandbox.sprints.filter((s) => s.status === 'active').length);

  const json = buildWorkspaceExportJson(sandbox, DEFAULT_SIMULATOR_SETTINGS, ['development']);
  const parsed = JSON.parse(json);
  assert.equal(parsed.workspaceName, 'Jira Lab Workspace');
  assert.deepEqual(parsed.enabledOptionalTabs, ['development']);
  assert.equal(parsed.metrics.totalWorkItems, sandbox.issues.length);
  assert.equal(Array.isArray(parsed.projects), true);
});
