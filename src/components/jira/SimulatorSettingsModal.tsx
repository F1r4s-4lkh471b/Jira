import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  Blocks,
  Bookmark,
  Bug,
  Check,
  CheckSquare,
  CornerDownRight,
  Download,
  Edit3,
  GitBranch,
  Layers,
  ListTodo,
  Plus,
  RotateCcw,
  Server,
  Settings,
  Sliders,
  Trash2,
  X,
  Zap,
  MessageSquare,
  Clock,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { countWorkItemsByProject } from '../../utils/globalNavHelpers';
import {
  DefaultLandingTab,
  MarketplaceAppsConfig,
  NotificationPreferences,
  SimulatorDateFormat,
  SimulatorSettingsSectionId,
  buildWorkspaceExportJson,
  computeSystemMetrics,
} from '../../utils/simulatorSettingsHelpers';
import { ProjectTemplate } from '../../types/jira';

interface TopBarSettingsDropdownProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onSelectSection: (section: SimulatorSettingsSectionId) => void;
}

const PERSONAL_NAV_ITEMS: Array<{
  id: SimulatorSettingsSectionId;
  label: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'general',
    label: 'General',
    description: 'Workspace name, landing view & display',
    icon: Sliders,
  },
  {
    id: 'notifications',
    label: 'Notifications',
    description: 'Alerts for mentions, assignments & sprints',
    icon: Bell,
  },
];

const JIRA_SETTINGS_NAV_ITEMS: Array<{
  id: SimulatorSettingsSectionId;
  label: string;
  description: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'system',
    label: 'System',
    description: 'Live workspace metrics, date format & export',
    icon: Server,
  },
  {
    id: 'spaces',
    label: 'Spaces',
    description: 'Create, edit & manage Jira spaces',
    icon: Layers,
  },
  {
    id: 'work-items',
    label: 'Work items',
    description: 'Custom fields, work types & statuses',
    icon: ListTodo,
  },
  {
    id: 'marketplace',
    label: 'Marketplace apps',
    description: 'GitHub, Automation, Slack & Clockwork',
    icon: Blocks,
  },
];

export const TopBarSettingsDropdown: React.FC<TopBarSettingsDropdownProps> = ({
  isOpen,
  onToggle,
  onClose,
  onSelectSection,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        data-testid="jira-topbar-settings-btn"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        aria-label="Settings"
        title="Settings"
        onClick={onToggle}
        className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
          isOpen
            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
            : 'text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#22272B]'
        }`}
      >
        <Settings className="w-4 h-4" />
      </button>

      {isOpen && (
        <div
          dir="ltr"
          role="menu"
          data-testid="jira-topbar-settings-dropdown"
          aria-label="Jira settings menu"
          className="absolute right-0 mt-1.5 w-[272px] rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 shadow-2xl py-2 z-50"
        >
          {/* Group 1: Personal / Workspace */}
          <div className="px-3 pt-1 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#8C9BAB]">
            Personal / Workspace
          </div>
          <div className="px-1.5 space-y-0.5">
            {PERSONAL_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  data-testid={`settings-dropdown-${item.id}`}
                  onClick={() => {
                    onClose();
                    onSelectSection(item.id);
                  }}
                  className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-[6px] text-left hover:bg-[#F4F5F7] dark:hover:bg-[#2C333A] transition-colors cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] leading-tight">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] leading-snug mt-0.5">
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="my-2 border-t border-[#DFE1E6] dark:border-slate-700" />

          {/* Group 2: Jira Settings */}
          <div className="px-3 pt-0.5 pb-1 text-[10.5px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#8C9BAB]">
            Jira Settings
          </div>
          <div className="px-1.5 space-y-0.5">
            {JIRA_SETTINGS_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitem"
                  data-testid={`settings-dropdown-${item.id}`}
                  onClick={() => {
                    onClose();
                    onSelectSection(item.id);
                  }}
                  className="w-full flex items-start gap-2.5 px-2.5 py-2 rounded-[6px] text-left hover:bg-[#F4F5F7] dark:hover:bg-[#2C333A] transition-colors cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[#44546F] dark:text-[#9FADBC] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] leading-tight">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] leading-snug mt-0.5">
                      {item.description}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

interface SimulatorSettingsModalProps {
  isOpen: boolean;
  initialSection: SimulatorSettingsSectionId;
  onClose: () => void;
  onOpenCreateSpace: () => void;
  onOpenDevelopmentTab: () => void;
  onOpenAutomationView: () => void;
}

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
  testId?: string;
}> = ({ checked, onChange, label, testId }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    data-testid={testId}
    onClick={onChange}
    className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
      checked
        ? 'bg-[#0C66E4] dark:bg-[#579DFF] border-[#0C66E4] dark:border-[#579DFF]'
        : 'bg-[#DFE1E6] dark:bg-slate-700 border-[#C1C7D0] dark:border-slate-600'
    }`}
  >
    <span
      className={`inline-block h-3.5 w-3.5 rounded-full bg-white dark:bg-[#1D2125] shadow-xs transition-transform ${
        checked ? 'translate-x-4' : 'translate-x-0.5'
      }`}
    />
  </button>
);

export const SimulatorSettingsModal: React.FC<SimulatorSettingsModalProps> = ({
  isOpen,
  initialSection,
  onClose,
  onOpenCreateSpace,
  onOpenDevelopmentTab,
  onOpenAutomationView,
}) => {
  const {
    state,
    activeProject,
    enabledOptionalTabs,
    enableOptionalProjectTab,
    simulatorSettings,
    updateSimulatorSettings,
    resetDemoDataOnly,
    updateProject,
    deleteProject,
    selectProject,
    addCustomField,
    removeCustomField,
    showToast,
  } = useJiraState();

  const [activeSection, setActiveSection] =
    useState<SimulatorSettingsSectionId>(initialSection);

  // General section state
  const [workspaceNameInput, setWorkspaceNameInput] = useState(
    simulatorSettings.workspaceName
  );
  const [confirmingDemoReset, setConfirmingDemoReset] = useState(false);

  // Spaces section inline Edit / Delete state
  const [editingSpaceId, setEditingSpaceId] = useState<string | null>(null);
  const [editSpaceName, setEditSpaceName] = useState('');
  const [editSpaceKey, setEditSpaceKey] = useState('');
  const [editSpaceTemplate, setEditSpaceTemplate] =
    useState<ProjectTemplate>('scrum');
  const [confirmDeleteSpaceId, setConfirmDeleteSpaceId] = useState<
    string | null
  >(null);

  // Work items Custom Fields state
  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldOptions, setNewFieldOptions] = useState('Staging, Production, QA');

  useEffect(() => {
    if (!isOpen) return;
    setActiveSection(initialSection);
    setConfirmingDemoReset(false);
    setEditingSpaceId(null);
    setConfirmDeleteSpaceId(null);
  }, [isOpen, initialSection]);

  useEffect(() => {
    if (!isOpen) return;
    setWorkspaceNameInput(simulatorSettings.workspaceName);
  }, [isOpen, simulatorSettings.workspaceName]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const metrics = useMemo(() => computeSystemMetrics(state), [state]);
  const workItemCounts = useMemo(
    () => countWorkItemsByProject(state.issues),
    [state.issues]
  );

  const detectedTimezone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }, []);

  if (!isOpen) return null;

  const handleSaveWorkspaceName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = workspaceNameInput.trim();
    if (!trimmed) return;
    updateSimulatorSettings({ workspaceName: trimmed });
    showToast({
      message: `Workspace name saved as "${trimmed}"`,
      tone: 'success',
    });
  };

  const handleToggleNotification = (key: keyof NotificationPreferences) => {
    updateSimulatorSettings((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
    showToast({
      message: 'Preferences saved',
      tone: 'success',
    });
  };

  const handleExportWorkspaceJson = () => {
    const jsonContent = buildWorkspaceExportJson(
      state,
      simulatorSettings,
      enabledOptionalTabs
    );
    try {
      const blob = new Blob([jsonContent], {
        type: 'application/json;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      const slug = simulatorSettings.workspaceName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      anchor.download = `${slug || 'jira-lab-workspace'}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback gracefully if download API is restricted
    }
    showToast({
      message: `Exported workspace snapshot (${metrics.totalSpaces} spaces, ${metrics.totalWorkItems} work items)`,
      tone: 'success',
    });
  };

  const handleStartEditSpace = (
    id: string,
    name: string,
    key: string,
    template: ProjectTemplate
  ) => {
    setConfirmDeleteSpaceId(null);
    setEditingSpaceId(id);
    setEditSpaceName(name);
    setEditSpaceKey(key);
    setEditSpaceTemplate(template);
  };

  const handleSaveEditSpace = (projectId: string) => {
    const ok = updateProject(projectId, {
      name: editSpaceName,
      key: editSpaceKey,
      template: editSpaceTemplate,
    });
    if (ok) {
      setEditingSpaceId(null);
    }
  };

  const handleConfirmDeleteSpace = (projectId: string) => {
    const ok = deleteProject(projectId);
    if (ok) {
      setConfirmDeleteSpaceId(null);
    }
  };

  const handleAddCustomFieldSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newFieldName.trim();
    if (!cleanName) return;
    const options = newFieldOptions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addCustomField(cleanName, options);
    setNewFieldName('');
    showToast({
      message: `Custom field "${cleanName}" added to Work Items`,
      tone: 'success',
    });
  };

  const handleMarketplaceAction = (
    appKey: keyof MarketplaceAppsConfig,
    appName: string
  ) => {
    const current = simulatorSettings.marketplaceApps[appKey];
    let nextState = { ...current };
    let toastMessage = '';

    if (!current.installed) {
      nextState = { installed: true, enabled: true };
      toastMessage = `${appName} installed and enabled`;
    } else if (current.enabled) {
      nextState = { installed: true, enabled: false };
      toastMessage = `${appName} disabled`;
    } else {
      nextState = { installed: true, enabled: true };
      toastMessage = `${appName} enabled`;
    }

    updateSimulatorSettings((prev) => ({
      ...prev,
      marketplaceApps: {
        ...prev.marketplaceApps,
        [appKey]: nextState,
      },
    }));

    if (appKey === 'githubIntegration' && nextState.enabled) {
      enableOptionalProjectTab('development');
    }

    showToast({
      message: toastMessage,
      tone: nextState.enabled ? 'success' : 'info',
    });
  };

  return (
    <div
      dir="ltr"
      data-jira-modal="true"
      data-testid="simulator-settings-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="simulator-settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 backdrop-blur-[1px] flex items-center justify-center p-3 sm:p-5"
    >
      <div
        data-testid="simulator-settings-modal"
        className="w-full max-w-[920px] h-[84vh] max-h-[680px] flex flex-col bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 rounded-[10px] shadow-2xl overflow-hidden"
      >
        {/* Top Modal Bar */}
        <div className="px-5 py-3.5 border-b border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9] dark:bg-[#161A1D] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-7 h-7 rounded-[6px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] border border-[#0C66E4]/20 dark:border-[#579DFF]/30 flex items-center justify-center shrink-0">
              <Settings className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2
                id="simulator-settings-modal-title"
                className="text-[15px] font-bold text-[#172B4D] dark:text-[#DEE4EA] leading-tight truncate"
              >
                Jira Settings
              </h2>
              <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] truncate">
                {simulatorSettings.workspaceName}
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="simulator-settings-close-x"
            onClick={onClose}
            aria-label="Close Jira settings"
            className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#626F86] dark:text-[#9FADBC] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] hover:text-[#172B4D] dark:hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-Column Body */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Left Navigation Column */}
          <nav
            aria-label="Settings sections"
            className="w-full md:w-[228px] bg-[#F7F8F9] dark:bg-[#161A1D] border-b md:border-b-0 md:border-r border-[#DFE1E6] dark:border-slate-700 p-3 shrink-0 overflow-x-auto md:overflow-y-auto"
          >
            <div className="flex md:flex-col gap-3">
              <div>
                <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#8C9BAB] hidden md:block">
                  Personal / Workspace
                </div>
                <div className="flex md:flex-col gap-1">
                  {PERSONAL_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`settings-nav-${item.id}`}
                        onClick={() => setActiveSection(item.id)}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] font-semibold'
                            : 'text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="md:pt-2 md:border-t md:border-[#DFE1E6] md:dark:border-slate-700">
                <div className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#8C9BAB] hidden md:block">
                  Jira Settings
                </div>
                <div className="flex md:flex-col gap-1">
                  {JIRA_SETTINGS_NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`settings-nav-${item.id}`}
                        onClick={() => setActiveSection(item.id)}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-[6px] text-[12.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] font-semibold'
                            : 'text-[#44546F] dark:text-[#9FADBC] hover:bg-[#EBECF0]/70 dark:hover:bg-[#22272B] hover:text-[#172B4D] dark:hover:text-[#DEE4EA]'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </nav>

          {/* Right Content Panel */}
          <div
            data-testid={`settings-panel-${activeSection}`}
            className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-white dark:bg-[#1D2125]"
          >
            {/* 1. GENERAL */}
            {activeSection === 'general' && (
              <div className="space-y-5">
                <div className="border-b border-[#DFE1E6] dark:border-slate-700 pb-3">
                  <h3 className="text-[16px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    General
                  </h3>
                  <p className="text-[12.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                    Configure workspace identity, default project view, and board density.
                  </p>
                </div>

                {/* Editable Workspace Name */}
                <form
                  onSubmit={handleSaveWorkspaceName}
                  className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9]/60 dark:bg-[#161A1D] space-y-3"
                >
                  <label
                    htmlFor="settings-workspace-name"
                    className="block text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]"
                  >
                    Workspace name
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      id="settings-workspace-name"
                      data-testid="settings-workspace-name-input"
                      type="text"
                      value={workspaceNameInput}
                      onChange={(e) => setWorkspaceNameInput(e.target.value)}
                      placeholder="Jira Lab Workspace"
                      className="flex-1 min-w-[200px] h-9 px-3 rounded-[6px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                    />
                    <button
                      type="submit"
                      data-testid="settings-save-workspace-name-btn"
                      className="h-9 px-3.5 rounded-[6px] text-[12.5px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white transition-colors cursor-pointer"
                    >
                      Save name
                    </button>
                  </div>
                </form>

                {/* Default Landing Tab */}
                <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9]/60 dark:bg-[#161A1D] space-y-2.5">
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                      Default landing tab
                    </div>
                    <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                      Choose which view opens first when switching spaces or closing optional tabs.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'summary', label: 'Summary' },
                        { id: 'board', label: 'Board' },
                        { id: 'backlog', label: 'Backlog' },
                      ] as Array<{ id: DefaultLandingTab; label: string }>
                    ).map((opt) => {
                      const isSelected =
                        simulatorSettings.defaultLandingTab === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          data-testid={`settings-landing-tab-${opt.id}`}
                          onClick={() => {
                            updateSimulatorSettings({ defaultLandingTab: opt.id });
                            showToast({
                              message: `Default landing tab set to ${opt.label}`,
                              tone: 'info',
                            });
                          }}
                          className={`px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#0C66E4] text-white border-[#0C66E4]'
                              : 'bg-white dark:bg-[#22272B] text-[#44546F] dark:text-[#B6C2CF] border-[#DFE1E6] dark:border-slate-600 hover:bg-[#EBECF0] dark:hover:bg-[#2C333A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Compact Board Cards Toggle */}
                <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9]/60 dark:bg-[#161A1D] flex items-center justify-between gap-4">
                  <div>
                    <div className="text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                      Compact Board Cards
                    </div>
                    <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                      Use denser vertical spacing on the active Sprint Board to fit more cards on screen.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={simulatorSettings.compactBoardCards}
                    label="Compact Board Cards"
                    testId="settings-compact-cards-toggle"
                    onChange={() => {
                      const next = !simulatorSettings.compactBoardCards;
                      updateSimulatorSettings({ compactBoardCards: next });
                      showToast({
                        message: next
                          ? 'Compact board cards enabled'
                          : 'Standard board cards restored',
                        tone: 'info',
                      });
                    }}
                  />
                </div>

                {/* Reset Demo Data (Preserves Lesson Progress) */}
                <div className="p-4 rounded-[8px] border border-amber-300/70 dark:border-amber-700/60 bg-amber-50/60 dark:bg-amber-950/20 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[12.5px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                        Reset Demo Data
                      </div>
                      <p className="text-[11.5px] text-[#626F86] dark:text-[#9FADBC] mt-0.5">
                        Restore starter spaces, work items, and sprints to default seed data without wiping your Arabic lesson progress.
                      </p>
                    </div>
                  </div>

                  {!confirmingDemoReset ? (
                    <button
                      type="button"
                      data-testid="settings-reset-demo-btn"
                      onClick={() => setConfirmingDemoReset(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12px] font-semibold bg-white dark:bg-[#22272B] text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 hover:bg-amber-100/70 dark:hover:bg-amber-900/40 transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Demo Data</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-testid="settings-confirm-reset-demo-btn"
                        onClick={() => {
                          resetDemoDataOnly();
                          setConfirmingDemoReset(false);
                        }}
                        className="px-3 py-1.5 rounded-[6px] text-[12px] font-semibold bg-[#C9372C] hover:bg-[#AE2E24] text-white cursor-pointer"
                      >
                        Confirm Reset
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingDemoReset(false)}
                        className="px-3 py-1.5 rounded-[6px] text-[12px] font-semibold bg-white dark:bg-[#22272B] text-[#44546F] dark:text-[#B6C2CF] border border-[#DFE1E6] dark:border-slate-600 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. NOTIFICATIONS */}
            {activeSection === 'notifications' && (
              <div className="space-y-5">
                <div className="border-b border-[#DFE1E6] dark:border-slate-700 pb-3">
                  <h3 className="text-[16px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    Notifications
                  </h3>
                  <p className="text-[12.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                    Control which live simulator events trigger alerts and toast notifications.
                  </p>
                </div>

                <div className="divide-y divide-[#DFE1E6] dark:divide-slate-700 border border-[#DFE1E6] dark:border-slate-700 rounded-[8px] overflow-hidden">
                  {(
                    [
                      {
                        key: 'assignedToMe',
                        title: 'Assigned to me',
                        desc: 'Notify when a work item is assigned or reassigned to your user account.',
                      },
                      {
                        key: 'mentions',
                        title: '@Mentions',
                        desc: 'Notify when someone tags you using @mention in work item comments.',
                      },
                      {
                        key: 'watchedStatusChanges',
                        title: 'Watched status changes',
                        desc: 'Notify when a watched work item transitions between To Do, In Progress, or Done.',
                      },
                      {
                        key: 'sprintLifecycle',
                        title: 'Sprint started/completed',
                        desc: 'Notify when a sprint starts or completes with velocity summary updates.',
                      },
                    ] as Array<{
                      key: keyof NotificationPreferences;
                      title: string;
                      desc: string;
                    }>
                  ).map((pref) => (
                    <div
                      key={pref.key}
                      className="p-4 bg-white dark:bg-[#22272B]/50 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="text-[13px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                          {pref.title}
                        </div>
                        <div className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                          {pref.desc}
                        </div>
                      </div>
                      <ToggleSwitch
                        checked={simulatorSettings.notifications[pref.key]}
                        label={pref.title}
                        testId={`settings-notif-${pref.key}`}
                        onChange={() => handleToggleNotification(pref.key)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. SYSTEM */}
            {activeSection === 'system' && (
              <div className="space-y-5">
                <div className="border-b border-[#DFE1E6] dark:border-slate-700 pb-3">
                  <h3 className="text-[16px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    System
                  </h3>
                  <p className="text-[12.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                    Live workspace capacity metrics, regional formatting, and data export.
                  </p>
                </div>

                {/* Live System Metrics */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9] dark:bg-[#161A1D]">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#626F86] dark:text-[#8C9BAB]">
                      Total Spaces
                    </div>
                    <div
                      data-testid="settings-metric-spaces"
                      className="text-2xl font-bold text-[#172B4D] dark:text-white mt-1 tabular-nums"
                    >
                      {metrics.totalSpaces}
                    </div>
                  </div>
                  <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9] dark:bg-[#161A1D]">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#626F86] dark:text-[#8C9BAB]">
                      Total Work Items
                    </div>
                    <div
                      data-testid="settings-metric-work-items"
                      className="text-2xl font-bold text-[#0C66E4] dark:text-[#579DFF] mt-1 tabular-nums"
                    >
                      {metrics.totalWorkItems}
                    </div>
                  </div>
                  <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9] dark:bg-[#161A1D]">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-[#626F86] dark:text-[#8C9BAB]">
                      Active Sprints
                    </div>
                    <div
                      data-testid="settings-metric-sprints"
                      className="text-2xl font-bold text-[#1F845A] dark:text-[#4BCE97] mt-1 tabular-nums"
                    >
                      {metrics.activeSprints}
                    </div>
                  </div>
                </div>

                {/* Date Format & Timezone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9]/60 dark:bg-[#161A1D] space-y-2">
                    <label
                      htmlFor="settings-date-format"
                      className="block text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]"
                    >
                      Date format
                    </label>
                    <select
                      id="settings-date-format"
                      data-testid="settings-date-format-select"
                      value={simulatorSettings.dateFormat}
                      onChange={(e) => {
                        const fmt = e.target.value as SimulatorDateFormat;
                        updateSimulatorSettings({ dateFormat: fmt });
                        showToast({
                          message: `Date format updated to ${fmt}`,
                          tone: 'info',
                        });
                      }}
                      className="w-full h-9 px-3 rounded-[6px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] font-mono text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4]"
                    >
                      <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                      <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                    </select>
                  </div>

                  <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9]/60 dark:bg-[#161A1D] space-y-2">
                    <div className="text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                      Timezone
                    </div>
                    <div className="h-9 px-3 rounded-[6px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 flex items-center text-[13px] font-mono text-[#44546F] dark:text-[#B6C2CF]">
                      {detectedTimezone}
                    </div>
                  </div>
                </div>

                {/* Export Workspace JSON */}
                <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9]/60 dark:bg-[#161A1D] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[13px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                      Export Workspace JSON
                    </div>
                    <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                      Download a complete JSON backup of spaces, work items, sprints, releases, and custom fields.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="settings-export-json-btn"
                    onClick={handleExportWorkspaceJson}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[6px] text-[12.5px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Workspace JSON</span>
                  </button>
                </div>
              </div>
            )}

            {/* 4. SPACES */}
            {activeSection === 'spaces' && (
              <div className="space-y-4">
                <div className="border-b border-[#DFE1E6] dark:border-slate-700 pb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[16px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                      Spaces ({state.projects.length})
                    </h3>
                    <p className="text-[12.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                      Create new spaces or edit and remove existing projects in your workspace.
                    </p>
                  </div>
                  <button
                    type="button"
                    data-testid="settings-create-space-btn"
                    onClick={() => {
                      onClose();
                      onOpenCreateSpace();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-[12.5px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create space</span>
                  </button>
                </div>

                <div className="space-y-2.5" data-testid="settings-spaces-list">
                  {state.projects.map((proj) => {
                    const count = workItemCounts[proj.id] || 0;
                    const isActive = activeProject?.id === proj.id;
                    const isEditing = editingSpaceId === proj.id;
                    const isDeleting = confirmDeleteSpaceId === proj.id;

                    return (
                      <div
                        key={proj.id}
                        data-testid={`settings-space-row-${proj.key}`}
                        className="p-3.5 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-white dark:bg-[#22272B]/60 space-y-3"
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                              <div className="sm:col-span-5">
                                <label className="block text-[11px] font-semibold text-[#626F86] dark:text-[#8C9BAB] mb-1">
                                  Space name
                                </label>
                                <input
                                  type="text"
                                  data-testid="settings-edit-space-name"
                                  value={editSpaceName}
                                  onChange={(e) => setEditSpaceName(e.target.value)}
                                  className="w-full h-8 px-2.5 rounded-[5px] bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 text-[12.5px] text-[#172B4D] dark:text-[#DEE4EA]"
                                />
                              </div>
                              <div className="sm:col-span-3">
                                <label className="block text-[11px] font-semibold text-[#626F86] dark:text-[#8C9BAB] mb-1">
                                  Key
                                </label>
                                <input
                                  type="text"
                                  data-testid="settings-edit-space-key"
                                  maxLength={8}
                                  value={editSpaceKey}
                                  onChange={(e) =>
                                    setEditSpaceKey(
                                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                                    )
                                  }
                                  className="w-full h-8 px-2.5 rounded-[5px] font-mono font-bold uppercase bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 text-[12.5px] text-[#172B4D] dark:text-[#DEE4EA]"
                                />
                              </div>
                              <div className="sm:col-span-4">
                                <label className="block text-[11px] font-semibold text-[#626F86] dark:text-[#8C9BAB] mb-1">
                                  Template
                                </label>
                                <select
                                  value={editSpaceTemplate}
                                  onChange={(e) =>
                                    setEditSpaceTemplate(e.target.value as ProjectTemplate)
                                  }
                                  className="w-full h-8 px-2.5 rounded-[5px] bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-600 text-[12.5px] text-[#172B4D] dark:text-[#DEE4EA]"
                                >
                                  <option value="scrum">Scrum</option>
                                  <option value="kanban">Kanban</option>
                                </select>
                              </div>
                            </div>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingSpaceId(null)}
                                className="px-2.5 py-1 rounded-[5px] text-[12px] font-semibold text-[#44546F] dark:text-[#B6C2CF] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                data-testid="settings-save-space-btn"
                                onClick={() => handleSaveEditSpace(proj.id)}
                                className="px-3 py-1 rounded-[5px] text-[12px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white cursor-pointer"
                              >
                                Save changes
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                selectProject(proj.id);
                                onClose();
                              }}
                              className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                            >
                              <span className="w-8 h-8 rounded-[6px] bg-[#0C66E4] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                                {proj.key.slice(0, 2)}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[13.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                                    {proj.name}
                                  </span>
                                  <span className="font-mono text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#EBECF0] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF] border border-[#DFE1E6] dark:border-slate-600">
                                    {proj.key}
                                  </span>
                                  {isActive && (
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#0B0F19]">
                                      Active
                                    </span>
                                  )}
                                </div>
                                <div className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                                  {proj.template === 'scrum' ? 'Scrum' : 'Kanban'} ·{' '}
                                  <span className="tabular-nums">
                                    {count} {count === 1 ? 'work item' : 'work items'}
                                  </span>
                                </div>
                              </div>
                            </button>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {isDeleting ? (
                                <>
                                  <button
                                    type="button"
                                    data-testid={`settings-confirm-delete-space-${proj.key}`}
                                    onClick={() => handleConfirmDeleteSpace(proj.id)}
                                    className="px-2.5 py-1 rounded-[5px] text-[11.5px] font-semibold bg-[#C9372C] hover:bg-[#AE2E24] text-white cursor-pointer"
                                  >
                                    Confirm Delete
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteSpaceId(null)}
                                    className="px-2.5 py-1 rounded-[5px] text-[11.5px] font-semibold bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    data-testid={`settings-edit-space-btn-${proj.key}`}
                                    onClick={() =>
                                      handleStartEditSpace(
                                        proj.id,
                                        proj.name,
                                        proj.key,
                                        proj.template
                                      )
                                    }
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[12px] font-medium text-[#44546F] dark:text-[#B6C2CF] bg-[#F4F5F7] dark:bg-[#2C333A] hover:bg-[#EBECF0] dark:hover:bg-[#38414A] border border-[#DFE1E6] dark:border-slate-600 cursor-pointer"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    <span>Edit</span>
                                  </button>
                                  <button
                                    type="button"
                                    data-testid={`settings-delete-space-btn-${proj.key}`}
                                    disabled={state.projects.length <= 1}
                                    title={
                                      state.projects.length <= 1
                                        ? 'At least one space must remain'
                                        : `Delete ${proj.name}`
                                    }
                                    onClick={() => setConfirmDeleteSpaceId(proj.id)}
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-[5px] text-[12px] font-medium border transition-colors ${
                                      state.projects.length <= 1
                                        ? 'opacity-40 cursor-not-allowed bg-[#F4F5F7] dark:bg-[#22272B] text-[#626F86] dark:text-[#738496] border-[#DFE1E6] dark:border-slate-700'
                                        : 'text-[#C9372C] dark:text-[#F87168] bg-[#FFECEB]/70 dark:bg-[#42221F]/50 hover:bg-[#FFECEB] dark:hover:bg-[#42221F] border-[#C9372C]/25 dark:border-[#F87168]/35 cursor-pointer'
                                    }`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete</span>
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. WORK ITEMS */}
            {activeSection === 'work-items' && (
              <div className="space-y-5">
                <div className="border-b border-[#DFE1E6] dark:border-slate-700 pb-3">
                  <h3 className="text-[16px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    Work items
                  </h3>
                  <p className="text-[12.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                    Manage custom fields synced across work item forms and review active types &amp; workflow statuses.
                  </p>
                </div>

                {/* Custom Fields Manager (Synced with JiraStateContext & module-10) */}
                <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-[#F7F8F9]/60 dark:bg-[#161A1D] space-y-4">
                  <div>
                    <div className="text-[13px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                      Custom Fields Manager
                    </div>
                    <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                      Fields added here (e.g., <code className="font-mono">Environment</code>) appear immediately inside Create Issue and Work Item Detail modals.
                    </p>
                  </div>

                  <form
                    onSubmit={handleAddCustomFieldSubmit}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                  >
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-semibold text-[#44546F] dark:text-[#9FADBC] mb-1">
                        Field Name
                      </label>
                      <input
                        type="text"
                        data-testid="settings-custom-field-name-input"
                        value={newFieldName}
                        onChange={(e) => setNewFieldName(e.target.value)}
                        placeholder="e.g., Environment"
                        className="w-full h-9 px-3 rounded-[6px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[12.5px] text-[#172B4D] dark:text-[#DEE4EA]"
                      />
                    </div>
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-semibold text-[#44546F] dark:text-[#9FADBC] mb-1">
                        Options (comma-separated)
                      </label>
                      <input
                        type="text"
                        data-testid="settings-custom-field-options-input"
                        value={newFieldOptions}
                        onChange={(e) => setNewFieldOptions(e.target.value)}
                        placeholder="Staging, Production, QA"
                        className="w-full h-9 px-3 rounded-[6px] font-mono bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[12px] text-[#172B4D] dark:text-[#DEE4EA]"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        data-testid="settings-add-custom-field-btn"
                        className="w-full h-9 px-3 rounded-[6px] text-[12.5px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2" data-testid="settings-custom-fields-list">
                    {state.customFields.length === 0 ? (
                      <div className="p-3 rounded-[6px] border border-dashed border-[#DFE1E6] dark:border-slate-700 text-center text-[12px] text-[#626F86] dark:text-[#8C9BAB]">
                        No custom fields configured yet. Add one above (such as Environment).
                      </div>
                    ) : (
                      state.customFields.map((cf) => (
                        <div
                          key={cf.id}
                          data-testid={`settings-custom-field-row-${cf.name}`}
                          className="px-3 py-2.5 rounded-[6px] border border-[#DFE1E6] dark:border-slate-700 bg-white dark:bg-[#22272B] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                              {cf.name}
                            </div>
                            <div className="text-[11px] font-mono text-[#626F86] dark:text-[#8C9BAB] truncate">
                              {cf.options.length > 0
                                ? cf.options.join(' · ')
                                : 'Free-text field'}
                            </div>
                          </div>
                          <button
                            type="button"
                            data-testid={`settings-remove-custom-field-${cf.name}`}
                            onClick={() => {
                              removeCustomField(cf.id);
                              showToast({
                                message: `Removed custom field "${cf.name}"`,
                                tone: 'info',
                              });
                            }}
                            aria-label={`Remove custom field ${cf.name}`}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-[5px] text-[11.5px] font-medium text-[#C9372C] dark:text-[#F87168] hover:bg-[#FFECEB] dark:hover:bg-[#42221F]/60 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Work Types & Statuses Reference */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-white dark:bg-[#22272B]/50 space-y-2.5">
                    <div className="text-[12.5px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                      Active Work Types
                    </div>
                    <div className="space-y-1.5">
                      {[
                        { label: 'Epic', icon: Zap, color: 'text-[#6E5DC6] dark:text-[#9F8FEF]', desc: 'Large initiative spanning sprints' },
                        { label: 'Story', icon: Bookmark, color: 'text-[#1F845A] dark:text-[#4BCE97]', desc: 'User-facing feature requirement' },
                        { label: 'Task', icon: CheckSquare, color: 'text-[#0C66E4] dark:text-[#579DFF]', desc: 'Technical or operational work' },
                        { label: 'Bug', icon: Bug, color: 'text-[#C9372C] dark:text-[#F87168]', desc: 'Defect or unexpected behavior' },
                        { label: 'Subtask', icon: CornerDownRight, color: 'text-[#44546F] dark:text-[#9FADBC]', desc: 'Granular step inside a parent item' },
                      ].map((wt) => {
                        const Icon = wt.icon;
                        return (
                          <div key={wt.label} className="flex items-center justify-between text-[12px]">
                            <span className="flex items-center gap-2 font-semibold text-[#172B4D] dark:text-[#DEE4EA]">
                              <Icon className={`w-3.5 h-3.5 ${wt.color}`} />
                              <span>{wt.label}</span>
                            </span>
                            <span className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] truncate ml-2">
                              {wt.desc}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-white dark:bg-[#22272B]/50 space-y-2.5">
                    <div className="text-[12.5px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                      Workflow Statuses
                    </div>
                    <div className="space-y-2">
                      {[
                        {
                          label: 'To Do',
                          cls: 'bg-[#EBECF0] text-[#44546F] dark:bg-[#2C333A] dark:text-[#B6C2CF]',
                          desc: 'Planned and ready to start',
                        },
                        {
                          label: 'In Progress',
                          cls: 'bg-[#E9F2FF] text-[#0C66E4] dark:bg-[#1C2B41] dark:text-[#579DFF]',
                          desc: 'Actively being worked on',
                        },
                        {
                          label: 'In Review',
                          cls: 'bg-[#E9F2FF] text-[#0C66E4] dark:bg-[#1C2B41] dark:text-[#579DFF]',
                          desc: 'Code review or QA verification',
                        },
                        {
                          label: 'Done',
                          cls: 'bg-[#DCFFF1] text-[#1F845A] dark:bg-[#1C3329] dark:text-[#4BCE97]',
                          desc: 'Completed and accepted',
                        },
                      ].map((st) => (
                        <div key={st.label} className="flex items-center justify-between gap-2">
                          <span
                            className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-[4px] shrink-0 ${st.cls}`}
                          >
                            {st.label}
                          </span>
                          <span className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] text-right">
                            {st.desc}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 6. MARKETPLACE APPS */}
            {activeSection === 'marketplace' && (
              <div className="space-y-4">
                <div className="border-b border-[#DFE1E6] dark:border-slate-700 pb-3">
                  <h3 className="text-[16px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                    Marketplace apps
                  </h3>
                  <p className="text-[12.5px] text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                    Install, enable, or disable Jira Cloud integrations across your workspace.
                  </p>
                </div>

                <div className="space-y-3" data-testid="settings-marketplace-list">
                  {[
                    {
                      key: 'githubIntegration' as const,
                      name: 'GitHub / Git Integration',
                      vendor: 'Atlassian · Synced with Development tab',
                      desc: 'Connect repositories, link Git branches, and transition work items automatically via Smart Commits.',
                      icon: GitBranch,
                      accent: 'bg-[#172B4D] text-white dark:bg-slate-800 dark:text-[#579DFF]',
                      extraAction: simulatorSettings.marketplaceApps.githubIntegration.enabled
                        ? {
                            label: 'Open Development',
                            onClick: () => {
                              enableOptionalProjectTab('development');
                              onClose();
                              onOpenDevelopmentTab();
                            },
                          }
                        : undefined,
                    },
                    {
                      key: 'automationForJira' as const,
                      name: 'Automation for Jira',
                      vendor: `Atlassian · ${metrics.activeAutomationRules} active ${
                        metrics.activeAutomationRules === 1 ? 'rule' : 'rules'
                      }`,
                      desc: 'No-code When-If-Then rule builder for auto-assignments, alerts, and status updates.',
                      icon: Zap,
                      accent: 'bg-[#0C66E4] text-white',
                      extraAction: simulatorSettings.marketplaceApps.automationForJira.enabled
                        ? {
                            label: 'Open Automation',
                            onClick: () => {
                              onClose();
                              onOpenAutomationView();
                            },
                          }
                        : undefined,
                    },
                    {
                      key: 'slackForJira' as const,
                      name: 'Slack for Jira',
                      vendor: 'Slack Technologies',
                      desc: 'Stream work item transitions and @mentions directly into team channels.',
                      icon: MessageSquare,
                      accent: 'bg-[#6E5DC6] text-white',
                    },
                    {
                      key: 'clockworkTimeTracker' as const,
                      name: 'Clockwork Time Tracker',
                      vendor: 'HeroCoders',
                      desc: 'Automated time tracking and sprint timesheet reports per assignee.',
                      icon: Clock,
                      accent: 'bg-[#1F845A] text-white',
                    },
                  ].map((app) => {
                    const Icon = app.icon;
                    const appState = simulatorSettings.marketplaceApps[app.key];
                    const actionLabel = !appState.installed
                      ? 'Install'
                      : appState.enabled
                      ? 'Disable'
                      : 'Enable';

                    return (
                      <div
                        key={app.key}
                        data-testid={`marketplace-app-${app.key}`}
                        className="p-4 rounded-[8px] border border-[#DFE1E6] dark:border-slate-700 bg-white dark:bg-[#22272B]/60 flex flex-wrap items-start justify-between gap-3"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span
                            className={`w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0 ${app.accent}`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[13.5px] font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                                {app.name}
                              </span>
                              {appState.installed && appState.enabled && (
                                <span className="inline-flex items-center gap-1 text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#DCFFF1] dark:bg-[#1C3329] text-[#1F845A] dark:text-[#4BCE97]">
                                  <Check className="w-3 h-3" />
                                  Enabled
                                </span>
                              )}
                              {appState.installed && !appState.enabled && (
                                <span className="text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#EBECF0] dark:bg-[#2C333A] text-[#626F86] dark:text-[#9FADBC]">
                                  Disabled
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-medium text-[#626F86] dark:text-[#8C9BAB] mt-0.5">
                              {app.vendor}
                            </div>
                            <p className="text-[12px] text-[#44546F] dark:text-[#9FADBC] mt-1 leading-relaxed">
                              {app.desc}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {app.extraAction && (
                            <button
                              type="button"
                              onClick={app.extraAction.onClick}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] text-[12px] font-semibold text-[#0C66E4] dark:text-[#579DFF] bg-[#E9F2FF] dark:bg-[#1C2B41] hover:bg-[#CCE0FF] dark:hover:bg-[#2C3E5D] cursor-pointer"
                            >
                              <span>{app.extraAction.label}</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            data-testid={`marketplace-toggle-${app.key}`}
                            onClick={() => handleMarketplaceAction(app.key, app.name)}
                            className={`px-3 py-1.5 rounded-[6px] text-[12px] font-semibold border transition-colors cursor-pointer ${
                              !appState.installed
                                ? 'bg-[#0C66E4] hover:bg-[#0055CC] text-white border-[#0C66E4]'
                                : appState.enabled
                                ? 'bg-white dark:bg-[#22272B] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF] border-[#DFE1E6] dark:border-slate-600'
                                : 'bg-[#0C66E4] hover:bg-[#0055CC] text-white border-[#0C66E4]'
                            }`}
                          >
                            {actionLabel}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
