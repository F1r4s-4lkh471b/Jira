import { JiraState, ProjectTemplate, SpaceBackgroundPresetId } from '../types/jira';

export type OptionalProjectTabId = 'development' | 'releases';

export type DefaultLandingTab = 'summary' | 'board' | 'backlog';

export type SimulatorDateFormat = 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';

export type SimulatorSettingsSectionId =
  | 'general'
  | 'notifications'
  | 'system'
  | 'spaces'
  | 'work-items'
  | 'marketplace';

export interface NotificationPreferences {
  assignedToMe: boolean;
  mentions: boolean;
  watchedStatusChanges: boolean;
  sprintLifecycle: boolean;
}

export interface MarketplaceAppState {
  installed: boolean;
  enabled: boolean;
}

export interface MarketplaceAppsConfig {
  githubIntegration: MarketplaceAppState;
  automationForJira: MarketplaceAppState;
  slackForJira: MarketplaceAppState;
  clockworkTimeTracker: MarketplaceAppState;
}

export interface SimulatorSettings {
  workspaceName: string;
  defaultLandingTab: DefaultLandingTab;
  compactBoardCards: boolean;
  notifications: NotificationPreferences;
  dateFormat: SimulatorDateFormat;
  marketplaceApps: MarketplaceAppsConfig;
}

export interface UpdateProjectInput {
  name?: string;
  key?: string;
  template?: ProjectTemplate;
  description?: string;
  background?: SpaceBackgroundPresetId;
}

export interface SystemMetricsSummary {
  totalSpaces: number;
  totalWorkItems: number;
  activeSprints: number;
  totalReleases: number;
  activeAutomationRules: number;
}

export const OPTIONAL_PROJECT_TABS_STORAGE_KEY = 'jira_lab_optional_project_tabs_v1';
export const SIMULATOR_SETTINGS_STORAGE_KEY = 'jira_lab_simulator_settings_v1';

export const DEFAULT_SIMULATOR_SETTINGS: SimulatorSettings = {
  workspaceName: 'Jira Lab Workspace',
  defaultLandingTab: 'board',
  compactBoardCards: false,
  notifications: {
    assignedToMe: true,
    mentions: true,
    watchedStatusChanges: true,
    sprintLifecycle: true,
  },
  dateFormat: 'DD/MM/YYYY',
  marketplaceApps: {
    githubIntegration: { installed: true, enabled: true },
    automationForJira: { installed: true, enabled: true },
    slackForJira: { installed: false, enabled: false },
    clockworkTimeTracker: { installed: false, enabled: false },
  },
};

export function hydrateOptionalProjectTabs(raw: unknown): OptionalProjectTabId[] {
  if (!Array.isArray(raw)) return [];
  const valid: OptionalProjectTabId[] = [];
  for (const entry of raw) {
    if ((entry === 'development' || entry === 'releases') && !valid.includes(entry)) {
      valid.push(entry);
    }
  }
  return valid;
}

export function toggleOptionalProjectTabList(
  currentTabs: OptionalProjectTabId[],
  tabId: OptionalProjectTabId
): { nextTabs: OptionalProjectTabId[]; added: boolean } {
  if (currentTabs.includes(tabId)) {
    return {
      nextTabs: currentTabs.filter((id) => id !== tabId),
      added: false,
    };
  }
  return {
    nextTabs: [...currentTabs, tabId],
    added: true,
  };
}

export function resolveFallbackTabAfterRemove(
  activeTab: string | null,
  removedTab: OptionalProjectTabId,
  defaultLandingTab: DefaultLandingTab = 'board'
): 'summary' | 'board' | 'backlog' | null {
  if (activeTab !== removedTab) return null;
  return defaultLandingTab === 'summary' ? 'summary' : 'board';
}

export function hydrateSimulatorSettings(raw: unknown): SimulatorSettings {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_SIMULATOR_SETTINGS,
      notifications: { ...DEFAULT_SIMULATOR_SETTINGS.notifications },
      marketplaceApps: {
        githubIntegration: { ...DEFAULT_SIMULATOR_SETTINGS.marketplaceApps.githubIntegration },
        automationForJira: { ...DEFAULT_SIMULATOR_SETTINGS.marketplaceApps.automationForJira },
        slackForJira: { ...DEFAULT_SIMULATOR_SETTINGS.marketplaceApps.slackForJira },
        clockworkTimeTracker: { ...DEFAULT_SIMULATOR_SETTINGS.marketplaceApps.clockworkTimeTracker },
      },
    };
  }

  const parsed = raw as Partial<SimulatorSettings>;
  const validLanding: DefaultLandingTab =
    parsed.defaultLandingTab === 'summary' ||
    parsed.defaultLandingTab === 'board' ||
    parsed.defaultLandingTab === 'backlog'
      ? parsed.defaultLandingTab
      : DEFAULT_SIMULATOR_SETTINGS.defaultLandingTab;

  const validDateFormat: SimulatorDateFormat =
    parsed.dateFormat === 'DD/MM/YYYY' ||
    parsed.dateFormat === 'MM/DD/YYYY' ||
    parsed.dateFormat === 'YYYY-MM-DD'
      ? parsed.dateFormat
      : DEFAULT_SIMULATOR_SETTINGS.dateFormat;

  const notif = (parsed.notifications || {}) as Partial<NotificationPreferences>;
  const apps = (parsed.marketplaceApps || {}) as Partial<MarketplaceAppsConfig>;

  const mergeApp = (
    incoming: Partial<MarketplaceAppState> | undefined,
    fallback: MarketplaceAppState
  ): MarketplaceAppState => ({
    installed:
      typeof incoming?.installed === 'boolean' ? incoming.installed : fallback.installed,
    enabled: typeof incoming?.enabled === 'boolean' ? incoming.enabled : fallback.enabled,
  });

  return {
    workspaceName:
      typeof parsed.workspaceName === 'string' && parsed.workspaceName.trim().length > 0
        ? parsed.workspaceName.trim()
        : DEFAULT_SIMULATOR_SETTINGS.workspaceName,
    defaultLandingTab: validLanding,
    compactBoardCards:
      typeof parsed.compactBoardCards === 'boolean'
        ? parsed.compactBoardCards
        : DEFAULT_SIMULATOR_SETTINGS.compactBoardCards,
    notifications: {
      assignedToMe:
        typeof notif.assignedToMe === 'boolean'
          ? notif.assignedToMe
          : DEFAULT_SIMULATOR_SETTINGS.notifications.assignedToMe,
      mentions:
        typeof notif.mentions === 'boolean'
          ? notif.mentions
          : DEFAULT_SIMULATOR_SETTINGS.notifications.mentions,
      watchedStatusChanges:
        typeof notif.watchedStatusChanges === 'boolean'
          ? notif.watchedStatusChanges
          : DEFAULT_SIMULATOR_SETTINGS.notifications.watchedStatusChanges,
      sprintLifecycle:
        typeof notif.sprintLifecycle === 'boolean'
          ? notif.sprintLifecycle
          : DEFAULT_SIMULATOR_SETTINGS.notifications.sprintLifecycle,
    },
    dateFormat: validDateFormat,
    marketplaceApps: {
      githubIntegration: mergeApp(
        apps.githubIntegration,
        DEFAULT_SIMULATOR_SETTINGS.marketplaceApps.githubIntegration
      ),
      automationForJira: mergeApp(
        apps.automationForJira,
        DEFAULT_SIMULATOR_SETTINGS.marketplaceApps.automationForJira
      ),
      slackForJira: mergeApp(
        apps.slackForJira,
        DEFAULT_SIMULATOR_SETTINGS.marketplaceApps.slackForJira
      ),
      clockworkTimeTracker: mergeApp(
        apps.clockworkTimeTracker,
        DEFAULT_SIMULATOR_SETTINGS.marketplaceApps.clockworkTimeTracker
      ),
    },
  };
}

export function computeSystemMetrics(state: JiraState): SystemMetricsSummary {
  return {
    totalSpaces: state.projects.length,
    totalWorkItems: state.issues.length,
    activeSprints: state.sprints.filter((s) => s.status === 'active').length,
    totalReleases: state.releases.length,
    activeAutomationRules: state.automationRules.filter((r) => r.enabled).length,
  };
}

export function buildWorkspaceExportJson(
  state: JiraState,
  settings: SimulatorSettings,
  enabledOptionalTabs: OptionalProjectTabId[]
): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    workspaceName: settings.workspaceName,
    settings,
    enabledOptionalTabs,
    metrics: computeSystemMetrics(state),
    projects: state.projects,
    issues: state.issues,
    sprints: state.sprints,
    releases: state.releases,
    customFields: state.customFields,
    automationRules: state.automationRules,
    filters: state.filters,
    dashboards: state.dashboards,
  };
  return JSON.stringify(payload, null, 2);
}
