import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  ProjectTemplate,
  ProjectManagementType,
  SpaceBackgroundPresetId,
} from '../../types/jira';
import { X, FolderKanban, Layers, LayoutTemplate } from 'lucide-react';

export const ProjectModal: React.FC = () => {
  const {
    isProjectModalOpen,
    createProject,
    setProjectModalOpen,
    savedTemplates,
  } = useJiraState();

  const [name, setName] = useState('');
  const [key, setKey] = useState('');
  const [template, setTemplate] = useState<ProjectTemplate>('scrum');
  const [managementType, setManagementType] =
    useState<ProjectManagementType>('team-managed');
  const [selectedSavedTemplateId, setSelectedSavedTemplateId] = useState<string | null>(null);
  const [selectedBackground, setSelectedBackground] =
    useState<SpaceBackgroundPresetId>('default');
  const [selectedDescription, setSelectedDescription] = useState<string>('');
  const [error, setError] = useState('');

  if (!isProjectModalOpen) return null;

  const handleNameChange = (val: string) => {
    setName(val);
    if (!key) {
      const normalized = val.trim().toLowerCase();
      if (
        normalized.includes('متجر') ||
        normalized.includes('المتجر') ||
        normalized.includes('shop') ||
        normalized.includes('store')
      ) {
        setKey('SHOP');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a project name.');
      return;
    }
    if (!key.trim() || key.trim().length < 2) {
      setError('Please enter a valid project key (e.g., SHOP).');
      return;
    }
    createProject({
      name: name.trim(),
      key: key.trim().toUpperCase(),
      template,
      managementType,
      description: selectedDescription || undefined,
      background: selectedBackground,
    });
    setName('');
    setKey('');
    setSelectedSavedTemplateId(null);
    setSelectedBackground('default');
    setSelectedDescription('');
    setError('');
    setProjectModalOpen(false);
  };

  return (
    <div
      dir="ltr"
      data-jira-modal="true"
      className="fixed inset-0 z-50 bg-[#091E42]/60 dark:bg-black/70 flex items-center justify-center p-4 text-left font-['Inter',-apple-system,BlinkMacSystemFont,'Segoe_UI',Roboto,sans-serif]"
    >
      <div className="bg-white dark:bg-[#22272B] border border-[#DFE1E6] dark:border-slate-500 rounded-[4px] shadow-xl w-full max-w-lg overflow-hidden">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-[#DFE1E6] dark:border-slate-600 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-[#0C66E4] dark:text-[#579DFF]" />
            <h2 className="text-base font-bold text-[#172B4D] dark:text-[#DEE4EA]">
              Create project
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setProjectModalOpen(false)}
            className="p-1 text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] rounded-[4px] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-2.5 rounded-[4px] bg-[#FFECEB] dark:bg-[#42221F] border border-[#C9372C]/30 dark:border-[#F87168]/40 text-[#C9372C] dark:text-[#F87168] text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1">
              Project name <span className="text-[#C9372C] dark:text-[#F87168]">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g., Store App or تطبيق المتجر"
              className="w-full px-3 py-2 text-sm bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1">
              Project key <span className="text-[#C9372C] dark:text-[#F87168]">*</span>
            </label>
            <input
              type="text"
              value={key}
              onChange={(e) =>
                setKey(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
              }
              placeholder="SHOP"
              maxLength={8}
              className="w-40 px-3 py-2 text-sm font-mono font-bold uppercase bg-[#F7F8F9] dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-[#738496] rounded-[4px] text-[#172B4D] dark:text-[#DEE4EA] placeholder:text-[#626F86] dark:placeholder:text-[#8C9BAB] focus:outline-none focus:bg-white dark:focus:bg-[#22272B] focus:border-[#0C66E4] dark:focus:border-[#85B8FF]"
            />
            <p className="text-[11px] text-[#626F86] dark:text-[#9FADBC] mt-1">
              Used as the prefix for all issue keys in this project (e.g.,{' '}
              <span className="font-mono font-bold text-[#172B4D] dark:text-[#DEE4EA]">SHOP-1</span>).
            </p>
          </div>

          {/* Saved Space Templates (populated via Space "..." -> Save as template) */}
          {savedTemplates.length > 0 && (
            <div data-testid="project-modal-saved-templates">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1.5">
                <LayoutTemplate className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#579DFF]" />
                <span>Saved templates ({savedTemplates.length})</span>
              </label>
              <div className="flex flex-wrap gap-1.5">
                {savedTemplates.map((tpl) => {
                  const isPicked = selectedSavedTemplateId === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      data-testid={`saved-template-chip-${tpl.id}`}
                      onClick={() => {
                        setSelectedSavedTemplateId(tpl.id);
                        setTemplate(tpl.template);
                        setManagementType(tpl.managementType);
                        setSelectedBackground(tpl.background);
                        setSelectedDescription(tpl.description);
                      }}
                      className={`px-2.5 py-1 rounded-[5px] text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                        isPicked
                          ? 'bg-[#E9F2FF] dark:bg-[#1C2B41] border-[#0C66E4] dark:border-[#579DFF] text-[#0C66E4] dark:text-[#579DFF]'
                          : 'bg-[#F7F8F9] dark:bg-[#1D2125] border-[#DFE1E6] dark:border-slate-600 text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#EBECF0] dark:hover:bg-[#2C333A]'
                      }`}
                    >
                      {tpl.name}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Template Selection */}
          <div>
            <label className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1.5">
              Project template
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'scrum', label: 'Scrum' },
                  { id: 'kanban', label: 'Kanban' },
                ] as { id: ProjectTemplate; label: string }[]
              ).map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplate(tpl.id)}
                  className={`p-3 rounded-[4px] border text-left transition-all cursor-pointer ${
                    template === tpl.id
                      ? 'border-[#0C66E4] dark:border-[#579DFF] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                      : 'border-[#DFE1E6] dark:border-slate-600 bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F7F8F9] dark:hover:bg-[#282E33]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-bold text-xs">
                      {tpl.label}
                    </span>
                    <Layers className="w-3.5 h-3.5" />
                  </div>
                  <p className="text-[11px] text-[#44546F] dark:text-[#9FADBC] leading-snug">
                    {tpl.id === 'scrum'
                      ? 'Plan and deliver work in iterative Sprints with a Backlog.'
                      : 'Visualize workflow continuously and limit work in progress.'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Management Type Selection */}
          <div>
            <label className="block text-xs font-bold text-[#44546F] dark:text-[#9FADBC] mb-1.5">
              Project type
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'team-managed', label: 'Team-managed' },
                  { id: 'company-managed', label: 'Company-managed' },
                ] as { id: ProjectManagementType; label: string }[]
              ).map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => setManagementType(pt.id)}
                  className={`p-2.5 rounded-[4px] border text-left transition-all cursor-pointer ${
                    managementType === pt.id
                      ? 'border-[#0C66E4] dark:border-[#579DFF] bg-[#E9F2FF] dark:bg-[#1C2B41] text-[#0C66E4] dark:text-[#579DFF]'
                      : 'border-[#DFE1E6] dark:border-slate-600 bg-white dark:bg-[#1D2125] text-[#172B4D] dark:text-[#DEE4EA] hover:bg-[#F7F8F9] dark:hover:bg-[#282E33]'
                  }`}
                >
                  <div className="font-mono font-bold text-xs">
                    {pt.label}
                  </div>
                  <p className="text-[11px] text-[#44546F] dark:text-[#9FADBC] mt-0.5">
                    {pt.id === 'team-managed'
                      ? 'Set up and maintained autonomously by your team'
                      : 'Standardized configuration managed by Jira admins'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-[#DFE1E6] dark:border-slate-600 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setProjectModalOpen(false)}
              className="px-3.5 py-1.5 text-xs font-semibold text-[#44546F] dark:text-[#9FADBC] hover:text-[#172B4D] dark:hover:text-[#DEE4EA] hover:bg-[#F1F2F4] dark:hover:bg-[#2C333A] rounded-[4px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 text-xs font-semibold text-white dark:text-[#1D2125] bg-[#0C66E4] dark:bg-[#579DFF] hover:bg-[#0055CC] dark:hover:bg-[#85B8FF] rounded-[4px] transition-colors cursor-pointer"
            >
              Create project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
