import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronRight,
  LayoutTemplate,
  MoreHorizontal,
  PaintBucket,
  Settings,
  Star,
  Trash2,
  UserPlus,
  Users,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  JiraProject,
  ProjectTemplate,
  SpaceBackgroundPresetId,
  SpaceMemberRole,
} from '../../types/jira';
import {
  SPACE_BACKGROUND_PRESETS,
  getSpaceBackgroundPreset,
  parsePersonInput,
  resolveSpaceMembersDisplay,
} from '../../utils/spaceContextMenuHelpers';

export type SpaceContextModalKind =
  | 'add-people'
  | 'save-template'
  | 'space-settings'
  | 'delete-space';

export interface ActiveSpaceModalState {
  kind: SpaceContextModalKind;
  projectId: string;
}

interface SpaceContextMenuButtonProps {
  project: JiraProject;
  onTriggerModal: (action: SpaceContextModalKind, project: JiraProject) => void;
  testIdPrefix?: string;
  alwaysVisible?: boolean;
  align?: 'right' | 'left';
}

export const SpaceContextMenuButton: React.FC<SpaceContextMenuButtonProps> = ({
  project,
  onTriggerModal,
  testIdPrefix = 'sidebar-space',
  alwaysVisible = false,
  align = 'right',
}) => {
  const { starredProjectIds, toggleStarProject, updateProject, showToast } =
    useJiraState();

  const [isOpen, setIsOpen] = useState(false);
  const [isBgSubmenuOpen, setIsBgSubmenuOpen] = useState(false);
  const [isInlineBgMode, setIsInlineBgMode] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });
  const [submenuSide, setSubmenuSide] = useState<'right' | 'left'>('right');

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const bgCloseTimerRef = useRef<number | null>(null);

  const isStarred = starredProjectIds.includes(project.id);
  const activeBgId: SpaceBackgroundPresetId = project.background || 'default';

  const clearBgTimer = () => {
    if (bgCloseTimerRef.current !== null) {
      window.clearTimeout(bgCloseTimerRef.current);
      bgCloseTimerRef.current = null;
    }
  };

  const closeMenu = () => {
    clearBgTimer();
    setIsOpen(false);
    setIsBgSubmenuOpen(false);
  };

  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current) return;
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;

      const menuWidth = 248;
      const estimatedMenuHeight = 312;
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let left =
        align === 'left' ? rect.right - menuWidth : rect.left;
      if (left + menuWidth > vw - 12) {
        left = Math.max(12, vw - menuWidth - 12);
      }
      if (left < 12) {
        left = 12;
      }

      let top = rect.bottom + 6;
      if (top + estimatedMenuHeight > vh - 12) {
        top = Math.max(12, rect.top - estimatedMenuHeight - 6);
      }

      setMenuPos({ top, left });

      const submenuWidth = 236;
      const canFitRight = left + menuWidth + submenuWidth + 16 <= vw;
      const canFitLeft = left - submenuWidth - 16 >= 0;
      if (vw < 640 || (!canFitRight && !canFitLeft)) {
        setIsInlineBgMode(true);
      } else {
        setIsInlineBgMode(false);
        setSubmenuSide(canFitRight ? 'right' : 'left');
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isOpen, align]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      closeMenu();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeMenu();
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
      clearBgTimer();
    };
  }, [isOpen]);

  const handleToggleStar = (e: React.MouseEvent) => {
    e.stopPropagation();
    const wasStarred = isStarred;
    toggleStarProject(project.id);
    showToast({
      message: wasStarred
        ? `Removed ${project.name} from starred`
        : `Added ${project.name} to starred`,
      tone: 'info',
    });
    closeMenu();
  };

  const handleSelectBackground = (
    e: React.MouseEvent,
    presetId: SpaceBackgroundPresetId
  ) => {
    e.stopPropagation();
    updateProject(project.id, { background: presetId });
    closeMenu();
  };

  const handleOpenAction = (
    e: React.MouseEvent,
    kind: SpaceContextModalKind
  ) => {
    e.stopPropagation();
    closeMenu();
    onTriggerModal(kind, project);
  };

  const openBgSubmenuNow = () => {
    clearBgTimer();
    setIsBgSubmenuOpen(true);
  };

  const scheduleCloseBgSubmenu = () => {
    if (isInlineBgMode) return;
    clearBgTimer();
    bgCloseTimerRef.current = window.setTimeout(() => {
      setIsBgSubmenuOpen(false);
    }, 140);
  };

  const menuPortal =
    isOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            dir="ltr"
            role="menu"
            aria-label={`More actions for ${project.name}`}
            data-testid={`space-context-menu-${project.key}`}
            style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-[70] w-[248px] rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 shadow-2xl py-1.5 text-left text-[#172B4D] dark:text-[#DEE4EA] select-none font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]"
          >
            {/* 1. Add to starred / Remove from starred */}
            <button
              type="button"
              role="menuitem"
              data-testid={`space-menu-star-${project.key}`}
              onClick={handleToggleStar}
              onMouseEnter={() => {
                if (!isInlineBgMode) setIsBgSubmenuOpen(false);
              }}
              className="w-full px-3 py-2 flex items-center gap-2.5 text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-pointer"
            >
              <Star
                className={`w-4 h-4 shrink-0 ${
                  isStarred
                    ? 'text-[#E2B203] dark:text-[#F5CD47] fill-current'
                    : 'text-[#44546F] dark:text-[#9FADBC]'
                }`}
              />
              <span className="truncate">
                {isStarred ? 'Remove from starred' : 'Add to starred'}
              </span>
            </button>

            {/* 2. Add people */}
            <button
              type="button"
              role="menuitem"
              data-testid={`space-menu-add-people-${project.key}`}
              onClick={(e) => handleOpenAction(e, 'add-people')}
              onMouseEnter={() => {
                if (!isInlineBgMode) setIsBgSubmenuOpen(false);
              }}
              className="w-full px-3 py-2 flex items-center gap-2.5 text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4 shrink-0 text-[#44546F] dark:text-[#9FADBC]" />
              <span className="truncate">Add people</span>
            </button>

            {/* 3. Save as template */}
            <button
              type="button"
              role="menuitem"
              data-testid={`space-menu-save-template-${project.key}`}
              onClick={(e) => handleOpenAction(e, 'save-template')}
              onMouseEnter={() => {
                if (!isInlineBgMode) setIsBgSubmenuOpen(false);
              }}
              className="w-full px-3 py-2 flex items-center gap-2.5 text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-pointer"
            >
              <LayoutTemplate className="w-4 h-4 shrink-0 text-[#44546F] dark:text-[#9FADBC]" />
              <span className="truncate">Save as template</span>
            </button>

            {/* 4. Set space background (with nested flyout / inline submenu) */}
            <div
              className="relative"
              onMouseEnter={() => {
                if (!isInlineBgMode) openBgSubmenuNow();
              }}
              onMouseLeave={scheduleCloseBgSubmenu}
            >
              <button
                type="button"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={isBgSubmenuOpen}
                data-testid={`space-menu-background-${project.key}`}
                onClick={(e) => {
                  e.stopPropagation();
                  clearBgTimer();
                  setIsBgSubmenuOpen((prev) => !prev);
                }}
                className={`w-full px-3 py-2 flex items-center justify-between gap-2 text-[13px] font-medium transition-colors cursor-pointer ${
                  isBgSubmenuOpen
                    ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                    : 'text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <PaintBucket
                    className={`w-4 h-4 shrink-0 ${
                      isBgSubmenuOpen
                        ? 'text-[#0C66E4] dark:text-[#579DFF]'
                        : 'text-[#44546F] dark:text-[#9FADBC]'
                    }`}
                  />
                  <span className="truncate">Set space background</span>
                </span>
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    isInlineBgMode && isBgSubmenuOpen ? 'rotate-90' : ''
                  } ${
                    isBgSubmenuOpen
                      ? 'text-[#0C66E4] dark:text-[#579DFF]'
                      : 'text-[#626F86] dark:text-[#8C9BAB]'
                  }`}
                />
              </button>

              {isBgSubmenuOpen && !isInlineBgMode && (
                <div
                  role="menu"
                  aria-label="Space background presets"
                  data-testid={`space-bg-submenu-${project.key}`}
                  onMouseEnter={openBgSubmenuNow}
                  onMouseLeave={scheduleCloseBgSubmenu}
                  className={`absolute top-[-6px] ${
                    submenuSide === 'right' ? 'left-[calc(100%+6px)]' : 'right-[calc(100%+6px)]'
                  } w-[232px] rounded-[8px] bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 shadow-2xl p-1.5 z-[75]`}
                >
                  <div className="px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#626F86] dark:text-[#8C9BAB]">
                    Space background
                  </div>
                  <div className="space-y-0.5">
                    {SPACE_BACKGROUND_PRESETS.map((preset) => {
                      const isSelected = activeBgId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isSelected}
                          data-testid={`space-bg-option-${preset.id}`}
                          onClick={(e) => handleSelectBackground(e, preset.id)}
                          className={`w-full px-2.5 py-1.5 rounded-[6px] flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                              : 'text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-5 h-5 rounded-[4px] shrink-0 shadow-2xs ${preset.swatchClass}`}
                            />
                            <span className="min-w-0">
                              <span className="block text-[12.5px] font-semibold leading-tight truncate">
                                {preset.label}
                              </span>
                              <span className="block text-[10.5px] text-[#626F86] dark:text-[#8C9BAB] truncate">
                                {preset.description}
                              </span>
                            </span>
                          </span>
                          {isSelected && (
                            <Check
                              data-testid={`space-bg-check-${preset.id}`}
                              className="w-3.5 h-3.5 shrink-0 text-[#0C66E4] dark:text-[#579DFF]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {isBgSubmenuOpen && isInlineBgMode && (
                <div
                  role="menu"
                  aria-label="Space background presets"
                  data-testid={`space-bg-submenu-${project.key}`}
                  className="mx-2 my-1 p-1.5 rounded-[6px] bg-[#F7F8F9] dark:bg-[#161A1D] border border-[#DFE1E6] dark:border-slate-700 space-y-0.5"
                >
                  {SPACE_BACKGROUND_PRESETS.map((preset) => {
                    const isSelected = activeBgId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={isSelected}
                        data-testid={`space-bg-option-${preset.id}`}
                        onClick={(e) => handleSelectBackground(e, preset.id)}
                        className={`w-full px-2 py-1.5 rounded-[5px] flex items-center justify-between gap-2 text-left text-[12px] font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                            : 'text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-4 h-4 rounded-[3px] shrink-0 ${preset.swatchClass}`}
                          />
                          <span className="truncate">{preset.label}</span>
                        </span>
                        {isSelected && (
                          <Check
                            data-testid={`space-bg-check-${preset.id}`}
                            className="w-3.5 h-3.5 shrink-0"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 5. Space settings */}
            <button
              type="button"
              role="menuitem"
              data-testid={`space-menu-settings-${project.key}`}
              onClick={(e) => handleOpenAction(e, 'space-settings')}
              onMouseEnter={() => {
                if (!isInlineBgMode) setIsBgSubmenuOpen(false);
              }}
              className="w-full px-3 py-2 flex items-center gap-2.5 text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4 shrink-0 text-[#44546F] dark:text-[#9FADBC]" />
              <span className="truncate">Space settings</span>
            </button>

            {/* HORIZONTAL DIVIDER */}
            <div
              role="separator"
              data-testid={`space-menu-divider-${project.key}`}
              className="border-t border-[#DFE1E6] dark:border-slate-700 my-1.5"
            />

            {/* 6. Delete space (red/coral text) */}
            <button
              type="button"
              role="menuitem"
              data-testid={`space-menu-delete-${project.key}`}
              onClick={(e) => handleOpenAction(e, 'delete-space')}
              onMouseEnter={() => {
                if (!isInlineBgMode) setIsBgSubmenuOpen(false);
              }}
              className="w-full px-3 py-2 flex items-center gap-2.5 text-[13px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/35 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4 shrink-0" />
              <span className="truncate">Delete space</span>
            </button>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        data-testid={`${testIdPrefix}-more-${project.key}`}
        aria-label={`More actions for ${project.name}`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        title="More actions"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => {
            const next = !prev;
            if (!next) setIsBgSubmenuOpen(false);
            return next;
          });
        }}
        className={`w-6 h-6 rounded-[4px] border flex items-center justify-center transition-all cursor-pointer shrink-0 ${
          isOpen
            ? 'opacity-100 border-[#0C66E4] dark:border-[#579DFF] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] ring-2 ring-[#0C66E4]/25 dark:ring-[#579DFF]/30'
            : alwaysVisible
              ? 'opacity-100 border-transparent text-[#626F86] dark:text-[#9FADBC] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] hover:text-[#172B4D] dark:hover:text-white'
              : 'border-transparent text-[#626F86] dark:text-[#9FADBC] opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#DFE1E6] dark:hover:bg-[#2C333A] hover:text-[#172B4D] dark:hover:text-white'
        }`}
      >
        <MoreHorizontal className="w-3.5 h-3.5" />
      </button>
      {menuPortal}
    </>
  );
};

interface SpaceActionModalsProps {
  activeModal: ActiveSpaceModalState | null;
  onClose: () => void;
}

export const SpaceActionModals: React.FC<SpaceActionModalsProps> = ({
  activeModal,
  onClose,
}) => {
  const {
    state,
    addPersonToProject,
    saveProjectAsTemplate,
    updateProject,
    deleteProject,
  } = useJiraState();

  const project = useMemo(
    () =>
      activeModal
        ? state.projects.find((p) => p.id === activeModal.projectId) || null
        : null,
    [activeModal, state.projects]
  );

  // Add People state
  const [personNameInput, setPersonNameInput] = useState('');
  const [personEmailInput, setPersonEmailInput] = useState('');
  const [personRole, setPersonRole] = useState<SpaceMemberRole>('Member');
  const [personError, setPersonError] = useState('');

  // Save as Template state
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');

  // Space Settings state
  const [settingsName, setSettingsName] = useState('');
  const [settingsKey, setSettingsKey] = useState('');
  const [settingsDescription, setSettingsDescription] = useState('');
  const [settingsTemplate, setSettingsTemplate] =
    useState<ProjectTemplate>('scrum');
  const [settingsError, setSettingsError] = useState('');

  useEffect(() => {
    if (!activeModal || !project) return;
    if (activeModal.kind === 'add-people') {
      setPersonNameInput('');
      setPersonEmailInput('');
      setPersonRole('Member');
      setPersonError('');
    } else if (activeModal.kind === 'save-template') {
      setTemplateName(`${project.name} Template`);
      setTemplateDescription(project.description || '');
    } else if (activeModal.kind === 'space-settings') {
      setSettingsName(project.name);
      setSettingsKey(project.key);
      setSettingsDescription(project.description || '');
      setSettingsTemplate(project.template);
      setSettingsError('');
    }
  }, [activeModal, project?.id]);

  useEffect(() => {
    if (!activeModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeModal, onClose]);

  const currentMembers = useMemo(
    () => (project ? resolveSpaceMembersDisplay(project, state.users) : []),
    [project, state.users]
  );

  const projectWorkItemCount = useMemo(
    () =>
      project
        ? state.issues.filter((iss) => iss.projectId === project.id).length
        : 0,
    [project, state.issues]
  );

  if (!activeModal || !project) return null;

  const modalShellClass =
    'fixed inset-0 z-[80] bg-[#091E42]/60 dark:bg-black/75 backdrop-blur-[1px] flex items-center justify-center p-4 text-left font-[\'Inter\',-apple-system,BlinkMacSystemFont,\'Segoe_UI\',Roboto,sans-serif]';

  // 1. Add People Modal
  if (activeModal.kind === 'add-people') {
    const handleAddPersonSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const parsed = parsePersonInput(personNameInput, personEmailInput);
      if (!parsed) {
        setPersonError('Please enter a name or email address.');
        return;
      }
      addPersonToProject(project.id, {
        name: parsed.name,
        email: parsed.email,
        role: personRole,
      });
      setPersonNameInput('');
      setPersonEmailInput('');
      setPersonRole('Member');
      setPersonError('');
    };

    return (
      <div
        dir="ltr"
        data-jira-modal="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-people-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className={modalShellClass}
      >
        <div
          data-testid="add-people-modal"
          className="w-full max-w-[500px] max-h-[85vh] flex flex-col bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 rounded-[10px] shadow-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-[6px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] border border-[#0C66E4]/25 dark:border-[#579DFF]/35 flex items-center justify-center shrink-0">
                <UserPlus className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2
                  id="add-people-modal-title"
                  className="text-[15px] font-bold text-[#172B4D] dark:text-[#DEE4EA] truncate"
                >
                  Add people to {project.name}
                </h2>
                <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB]">
                  Added teammates can immediately be assigned work items across this space.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#626F86] dark:text-[#9FADBC] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto space-y-5">
            <form onSubmit={handleAddPersonSubmit} className="space-y-3.5">
              {personError && (
                <div className="p-2.5 rounded-[6px] bg-[#FFECEB] dark:bg-[#42221F] border border-[#C9372C]/35 text-[#C9372C] dark:text-[#F87168] text-xs font-semibold">
                  {personError}
                </div>
              )}

              <div>
                <label
                  htmlFor="add-people-name-input"
                  className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
                >
                  Name or email <span className="text-red-500">*</span>
                </label>
                <input
                  id="add-people-name-input"
                  type="text"
                  data-testid="add-people-name-input"
                  value={personNameInput}
                  onChange={(e) => {
                    setPersonNameInput(e.target.value);
                    if (personError) setPersonError('');
                  }}
                  placeholder="e.g., Layla Mansour or layla@company.com"
                  className="w-full h-9 px-3 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#1D2125] focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="add-people-email-input"
                    className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
                  >
                    Email (optional)
                  </label>
                  <input
                    id="add-people-email-input"
                    type="email"
                    data-testid="add-people-email-input"
                    value={personEmailInput}
                    onChange={(e) => setPersonEmailInput(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full h-9 px-3 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#1D2125] focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="add-people-role-select"
                    className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
                  >
                    Role
                  </label>
                  <select
                    id="add-people-role-select"
                    data-testid="add-people-role-select"
                    value={personRole}
                    onChange={(e) =>
                      setPersonRole(e.target.value as SpaceMemberRole)
                    }
                    className="w-full h-9 px-3 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                  >
                    <option value="Administrator">Administrator</option>
                    <option value="Member">Member</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  data-testid="add-people-submit-btn"
                  className="px-4 py-1.5 rounded-[6px] text-[12.5px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white transition-colors cursor-pointer"
                >
                  Add to space
                </button>
              </div>
            </form>

            {/* Current Space Members List */}
            <div className="pt-4 border-t border-[#DFE1E6] dark:border-slate-700">
              <div className="flex items-center justify-between mb-2.5">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC]">
                  <Users className="w-3.5 h-3.5" />
                  <span>Current Space members</span>
                </span>
                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#F1F2F4] dark:bg-[#2C333A] text-[#44546F] dark:text-[#B6C2CF]">
                  {currentMembers.length}
                </span>
              </div>

              <ul
                data-testid="add-people-members-list"
                className="space-y-1.5 max-h-[210px] overflow-y-auto pr-0.5"
              >
                {currentMembers.map((member) => (
                  <li
                    key={member.id}
                    className="flex items-center justify-between gap-3 px-2.5 py-2 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-700"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-[#0C66E4] dark:bg-[#579DFF] text-white dark:text-[#0B0F19] text-[11px] font-bold flex items-center justify-center shrink-0">
                        {member.avatarInitials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-semibold text-[#172B4D] dark:text-[#DEE4EA] truncate">
                          {member.name}
                        </p>
                        {member.email && (
                          <p className="text-[11px] text-[#626F86] dark:text-[#8C9BAB] truncate">
                            {member.email}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-[#1D2125] text-[#44546F] dark:text-[#B6C2CF] border border-[#DFE1E6] dark:border-slate-600 shrink-0">
                      {member.role}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="px-5 py-3 bg-[#F7F8F9] dark:bg-[#161A1D] border-t border-[#DFE1E6] dark:border-slate-700 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-[6px] text-[12.5px] font-semibold text-[#44546F] dark:text-[#B6C2CF] bg-white dark:bg-[#22272B] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] border border-[#DFE1E6] dark:border-slate-600 cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Save as Template Modal
  if (activeModal.kind === 'save-template') {
    const currentBg = getSpaceBackgroundPreset(project.background);

    const handleSaveTemplateSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!templateName.trim()) return;
      saveProjectAsTemplate(project.id, {
        name: templateName.trim(),
        description: templateDescription.trim(),
      });
      onClose();
    };

    return (
      <div
        dir="ltr"
        data-jira-modal="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby="save-template-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className={modalShellClass}
      >
        <div
          data-testid="save-template-modal"
          className="w-full max-w-[460px] bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 rounded-[10px] shadow-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-[6px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] border border-[#0C66E4]/25 dark:border-[#579DFF]/35 flex items-center justify-center shrink-0">
                <LayoutTemplate className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2
                  id="save-template-modal-title"
                  className="text-[15px] font-bold text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  Save space as template
                </h2>
                <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] truncate">
                  Reuse {project.name}&apos;s workflow &amp; layout for new spaces
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#626F86] dark:text-[#9FADBC] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveTemplateSubmit} className="p-5 space-y-4">
            <div className="flex items-center gap-2 flex-wrap text-[11.5px] text-[#44546F] dark:text-[#9FADBC] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-700 rounded-[6px] px-3 py-2">
              <span className="font-mono font-bold text-[#172B4D] dark:text-[#DEE4EA]">
                {project.template === 'scrum' ? 'Scrum' : 'Kanban'}
              </span>
              <span>·</span>
              <span>{project.managementType}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1.5">
                <span className={`w-3 h-3 rounded-[2px] ${currentBg.swatchClass}`} />
                {currentBg.label}
              </span>
            </div>

            <div>
              <label
                htmlFor="save-template-name-input"
                className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Template name <span className="text-red-500">*</span>
              </label>
              <input
                id="save-template-name-input"
                type="text"
                required
                data-testid="save-template-name-input"
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="e.g., E-Commerce Delivery Template"
                className="w-full h-9 px-3 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:bg-white dark:focus:bg-[#1D2125] focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
              />
            </div>

            <div>
              <label
                htmlFor="save-template-desc-input"
                className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Description (optional)
              </label>
              <textarea
                id="save-template-desc-input"
                rows={3}
                data-testid="save-template-desc-input"
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                placeholder="Describe when teams should use this space template..."
                className="w-full px-3 py-2 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#1D2125] focus:border-[#0C66E4] dark:focus:border-[#579DFF] resize-none"
              />
            </div>

            <div className="pt-2 border-t border-[#DFE1E6] dark:border-slate-700 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-[6px] text-[12.5px] font-semibold text-[#44546F] dark:text-[#B6C2CF] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="save-template-submit-btn"
                className="px-4 py-1.5 rounded-[6px] text-[12.5px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white transition-colors cursor-pointer"
              >
                Save template
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // 3. Space Settings Modal
  if (activeModal.kind === 'space-settings') {
    const handleSaveSpaceSettings = (e: React.FormEvent) => {
      e.preventDefault();
      const cleanName = settingsName.trim();
      const cleanKey = settingsKey
        .trim()
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '');

      if (!cleanName) {
        setSettingsError('Please enter a space name.');
        return;
      }
      if (cleanKey.length < 2) {
        setSettingsError('Space key must be at least 2 alphanumeric characters.');
        return;
      }

      const ok = updateProject(project.id, {
        name: cleanName,
        key: cleanKey,
        description: settingsDescription.trim(),
        template: settingsTemplate,
      });

      if (ok) {
        onClose();
      }
    };

    return (
      <div
        dir="ltr"
        data-jira-modal="true"
        role="dialog"
        aria-modal="true"
        aria-labelledby="space-settings-modal-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className={modalShellClass}
      >
        <div
          data-testid="space-settings-modal"
          className="w-full max-w-[480px] bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 rounded-[10px] shadow-2xl overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-[6px] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF] border border-[#0C66E4]/25 dark:border-[#579DFF]/35 flex items-center justify-center shrink-0">
                <Settings className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2
                  id="space-settings-modal-title"
                  className="text-[15px] font-bold text-[#172B4D] dark:text-[#DEE4EA]"
                >
                  Space settings
                </h2>
                <p className="text-[11.5px] text-[#626F86] dark:text-[#8C9BAB] truncate">
                  Update details for {project.name} ({project.key})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#626F86] dark:text-[#9FADBC] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSaveSpaceSettings} className="p-5 space-y-4">
            {settingsError && (
              <div className="p-2.5 rounded-[6px] bg-[#FFECEB] dark:bg-[#42221F] border border-[#C9372C]/35 text-[#C9372C] dark:text-[#F87168] text-xs font-semibold">
                {settingsError}
              </div>
            )}

            <div>
              <label
                htmlFor="space-settings-name-input"
                className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Space name <span className="text-red-500">*</span>
              </label>
              <input
                id="space-settings-name-input"
                type="text"
                data-testid="space-settings-name-input"
                value={settingsName}
                onChange={(e) => {
                  setSettingsName(e.target.value);
                  if (settingsError) setSettingsError('');
                }}
                className="w-full h-9 px-3 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:bg-white dark:focus:bg-[#1D2125] focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="space-settings-key-input"
                  className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
                >
                  Key <span className="text-red-500">*</span>
                </label>
                <input
                  id="space-settings-key-input"
                  type="text"
                  maxLength={8}
                  data-testid="space-settings-key-input"
                  value={settingsKey}
                  onChange={(e) => {
                    setSettingsKey(
                      e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                    );
                    if (settingsError) setSettingsError('');
                  }}
                  className="w-full h-9 px-3 rounded-[6px] font-mono font-bold uppercase bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:bg-white dark:focus:bg-[#1D2125] focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                />
                <p className="text-[10.5px] text-[#626F86] dark:text-[#8C9BAB] mt-1">
                  Changing the key automatically updates all work item keys in this space.
                </p>
              </div>

              <div>
                <label
                  htmlFor="space-settings-template-select"
                  className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
                >
                  Template
                </label>
                <select
                  id="space-settings-template-select"
                  data-testid="space-settings-template-select"
                  value={settingsTemplate}
                  onChange={(e) =>
                    setSettingsTemplate(e.target.value as ProjectTemplate)
                  }
                  className="w-full h-9 px-3 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] font-medium text-[#172B4D] dark:text-[#DEE4EA] focus:outline-none focus:border-[#0C66E4] dark:focus:border-[#579DFF]"
                >
                  <option value="scrum">Scrum</option>
                  <option value="kanban">Kanban</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="space-settings-desc-input"
                className="block text-[12px] font-bold text-[#44546F] dark:text-[#9FADBC] mb-1"
              >
                Description
              </label>
              <textarea
                id="space-settings-desc-input"
                rows={3}
                data-testid="space-settings-desc-input"
                value={settingsDescription}
                onChange={(e) => setSettingsDescription(e.target.value)}
                placeholder="Add a short description of this space's scope and goals..."
                className="w-full px-3 py-2 rounded-[6px] bg-[#F7F8F9] dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-600 text-[13px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#1D2125] focus:border-[#0C66E4] dark:focus:border-[#579DFF] resize-none"
              />
            </div>

            <div className="pt-2 border-t border-[#DFE1E6] dark:border-slate-700 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-[6px] text-[12.5px] font-semibold text-[#44546F] dark:text-[#B6C2CF] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                data-testid="space-settings-save-btn"
                className="px-4 py-1.5 rounded-[6px] text-[12.5px] font-semibold bg-[#0C66E4] hover:bg-[#0055CC] text-white transition-colors cursor-pointer"
              >
                Save changes
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // 4. Delete Space Confirmation Modal
  const isLastRemainingSpace = state.projects.length <= 1;

  const handleConfirmDelete = () => {
    deleteProject(project.id);
    onClose();
  };

  return (
    <div
      dir="ltr"
      data-jira-modal="true"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-space-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={modalShellClass}
    >
      <div
        data-testid="delete-space-confirm-modal"
        className="w-full max-w-[440px] bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] border border-[#DFE1E6] dark:border-slate-600 rounded-[10px] shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-700 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-[6px] bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/35 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </span>
            <h2
              id="delete-space-modal-title"
              className="text-[15px] font-bold text-[#172B4D] dark:text-[#DEE4EA]"
            >
              Delete space?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-[6px] flex items-center justify-center text-[#626F86] dark:text-[#9FADBC] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isLastRemainingSpace ? (
            <div className="p-3 rounded-[6px] bg-amber-50 dark:bg-amber-950/30 border border-amber-300/70 dark:border-amber-700/60 text-[12.5px] text-amber-900 dark:text-amber-200 leading-relaxed">
              <strong>{project.name}</strong> ({project.key}) is the only space left in your
              workspace. Create another space first before deleting this one so your board stays
              usable.
            </div>
          ) : (
            <p className="text-[13px] text-[#44546F] dark:text-[#B6C2CF] leading-relaxed">
              Are you sure you want to permanently delete{' '}
              <strong className="text-[#172B4D] dark:text-[#DEE4EA]">
                {project.name} ({project.key})
              </strong>
              ? This will remove{' '}
              <strong className="text-[#172B4D] dark:text-[#DEE4EA]">
                {projectWorkItemCount}{' '}
                {projectWorkItemCount === 1 ? 'work item' : 'work items'}
              </strong>{' '}
              and all associated sprints and releases.
            </p>
          )}

          <div className="pt-2 border-t border-[#DFE1E6] dark:border-slate-700 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-[6px] text-[12.5px] font-semibold text-[#44546F] dark:text-[#B6C2CF] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="delete-space-confirm-btn"
              onClick={handleConfirmDelete}
              className="px-4 py-1.5 rounded-[6px] text-[12.5px] font-semibold bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
            >
              Delete space
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
