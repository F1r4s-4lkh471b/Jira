import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import { IssueStatus } from '../../types/jira';
import {
  GitBranch,
  GitCommit,
  ShieldCheck,
  Plus,
  CheckCircle2,
  Sliders,
} from 'lucide-react';

export const SettingsGitView: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    addCustomField,
    linkGitBranch,
    openCreateIssueModal,
    setSelectedIssueId,
  } = useJiraState();

  // Custom field form state
  const [fieldName, setFieldName] = useState('Review Environment');
  const [fieldOptionsInput, setFieldOptionsInput] = useState(
    'Staging, Production, QA'
  );
  const [fieldFeedback, setFieldFeedback] = useState('');

  // Git Smart Commit simulator state
  const issuesList = activeProject ? projectIssues : state.issues;

  const [selectedGitIssueId, setSelectedGitIssueId] = useState<string>('');
  const [branchInput, setBranchInput] = useState('feature/SHOP-1-user-auth');
  const [commitMessageInput, setCommitMessageInput] = useState(
    'SHOP-1 #in-review Implement JWT authentication and login flow'
  );
  const [targetGitStatus, setTargetGitStatus] =
    useState<IssueStatus>('In Review');
  const [gitFeedback, setGitFeedback] = useState('');

  const handleAddCustomField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldName.trim()) return;
    const options = fieldOptionsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addCustomField(fieldName.trim(), options);
    setFieldFeedback(
      `Custom field "${fieldName.trim()}" added! It now appears automatically in Create Issue and Issue Detail modals.`
    );
    setFieldName('');
  };

  const handleSimulateGitCommit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetIssue =
      issuesList.find((i) => i.id === selectedGitIssueId) ||
      issuesList[0];
    if (!targetIssue) return;

    linkGitBranch(
      targetIssue.id,
      branchInput.trim() || `feature/${targetIssue.key}`,
      commitMessageInput.trim() || `${targetIssue.key} #in-review Fix issue`,
      targetGitStatus
    );
    setGitFeedback(
      `Linked Git branch & commit to [${targetIssue.key}] and automatically transitioned status to (${targetGitStatus})!`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-[#DFE1E6] pb-3">
        <div className="text-xs text-[#626F86]">
          Project Settings, Custom Fields &amp; Git Integration
        </div>
        <h2 className="text-lg font-bold text-[#172B4D] mt-0.5">
          Project Settings, Custom Fields &amp; Git Smart Commits
        </h2>
      </div>

      {/* SECTION 1: Custom Fields Builder */}
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F7F8F9] border-b border-[#DFE1E6] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#0C66E4]" />
            <div>
              <h3 className="text-sm font-bold text-[#172B4D]">
                1. Custom Fields Configuration
              </h3>
              <p className="text-[11px] text-[#626F86]">
                Add custom fields to your project screens so they appear when creating or editing issues.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openCreateIssueModal()}
            className="px-3 py-1.5 text-xs font-semibold text-[#0C66E4] bg-[#E9F2FF] hover:bg-[#CCE0FF] rounded-[4px] cursor-pointer"
          >
            Preview in Create Issue
          </button>
        </div>

        <div className="p-4 space-y-4">
          <form
            onSubmit={handleAddCustomField}
            className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end p-3.5 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6]"
          >
            <div className="md:col-span-5">
              <label className="block text-[11px] font-bold text-[#44546F] mb-1">
                Field Name <span className="text-[#C9372C]">*</span>
              </label>
              <input
                type="text"
                value={fieldName}
                onChange={(e) => setFieldName(e.target.value)}
                placeholder="e.g., Review Environment"
                className="w-full px-3 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px]"
              />
            </div>

            <div className="md:col-span-5">
              <label className="block text-[11px] font-bold text-[#44546F] mb-1">
                Select List Options (comma-separated)
              </label>
              <input
                type="text"
                value={fieldOptionsInput}
                onChange={(e) => setFieldOptionsInput(e.target.value)}
                placeholder="Staging, Production, QA"
                className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-[#DFE1E6] rounded-[4px]"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full px-3 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add field</span>
              </button>
            </div>
          </form>

          {fieldFeedback && (
            <div className="p-2.5 rounded-[4px] bg-[#DCFFF1] text-[#1F845A] text-xs font-semibold">
              {fieldFeedback}
            </div>
          )}

          {/* Configured Custom Fields List */}
          {state.customFields.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#172B4D]">
                Active Custom Fields ({state.customFields.length}):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {state.customFields.map((cf) => (
                  <div
                    key={cf.id}
                    className="p-3 rounded-[4px] border border-[#DFE1E6] bg-white flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-[#172B4D]">
                        {cf.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#626F86]">
                        {cf.options.length > 0
                          ? `Select List (${cf.options.join(' / ')})`
                          : 'Text Field'}
                      </div>
                    </div>
                    <CheckCircle2 className="w-4 h-4 text-[#1F845A]" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2: Git Integration & Smart Commits */}
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F7F8F9] border-b border-[#DFE1E6] flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-[#0C66E4]" />
          <div>
            <h3 className="text-sm font-bold text-[#172B4D]">
              2. Development &amp; Git Smart Commits (GitHub / GitLab Integration)
            </h3>
            <p className="text-[11px] text-[#626F86]">
              Link a Git branch or Smart Commit containing an Issue Key to automatically transition the issue status.
            </p>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {issuesList.length === 0 ? (
            <div className="p-4 text-center text-xs text-[#626F86] bg-[#F7F8F9] rounded-[4px]">
              Create at least one issue in the project first to test Git Smart Commits.
            </div>
          ) : (
            <form
              onSubmit={handleSimulateGitCommit}
              className="p-3.5 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] space-y-3"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#44546F] mb-1">
                    Target Issue
                  </label>
                  <select
                    aria-label="Select issue for Git link"
                    value={selectedGitIssueId || issuesList[0]?.id || ''}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedGitIssueId(id);
                      const found = issuesList.find((i) => i.id === id);
                      if (found) {
                        setBranchInput(`feature/${found.key}-implementation`);
                        setCommitMessageInput(
                          `${found.key} #in-review Complete implementation`
                        );
                      }
                    }}
                    className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] font-semibold"
                  >
                    {issuesList.map((iss) => (
                      <option key={iss.id} value={iss.id}>
                        {iss.key} — {iss.summary} ({iss.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#44546F] mb-1">
                    Git Branch Name
                  </label>
                  <input
                    type="text"
                    value={branchInput}
                    onChange={(e) => setBranchInput(e.target.value)}
                    className="w-full px-2.5 py-1.5 text-xs font-mono bg-white border border-[#DFE1E6] rounded-[4px]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#44546F] mb-1">
                    Smart Transition via Commit / PR
                  </label>
                  <select
                    aria-label="Target status after Git commit"
                    value={targetGitStatus}
                    onChange={(e) =>
                      setTargetGitStatus(e.target.value as IssueStatus)
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono font-bold bg-white border border-[#DFE1E6] rounded-[4px] text-[#0C66E4]"
                  >
                    <option value="In Progress">In Progress</option>
                    <option value="In Review">In Review (Pull Request)</option>
                    <option value="Done">Done (Merged)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex-1 min-w-[240px]">
                  <label className="block text-[11px] font-bold text-[#44546F] mb-1">
                    Smart Commit Message
                  </label>
                  <input
                    type="text"
                    value={commitMessageInput}
                    onChange={(e) => setCommitMessageInput(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-[#DFE1E6] rounded-[4px]"
                  />
                </div>
                <button
                  type="submit"
                  className="mt-5 px-4 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center gap-1.5 cursor-pointer"
                >
                  <GitCommit className="w-3.5 h-3.5" />
                  <span>Link Branch &amp; Execute Smart Commit</span>
                </button>
              </div>
            </form>
          )}

          {gitFeedback && (
            <div className="p-2.5 rounded-[4px] bg-[#DCFFF1] text-[#1F845A] text-xs font-semibold">
              {gitFeedback}
            </div>
          )}

          {/* Issues with Linked Git Activity */}
          {issuesList.some((i) => i.gitBranches.length > 0) && (
            <div className="space-y-2">
              <div className="text-xs font-bold text-[#172B4D]">
                Issues Linked to Git Repositories:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {issuesList
                  .filter((i) => i.gitBranches.length > 0)
                  .map((iss) => (
                    <div
                      key={iss.id}
                      onClick={() => setSelectedIssueId(iss.id)}
                      className="p-3 rounded-[4px] border border-[#DFE1E6] bg-[#F7F8F9] hover:border-[#0C66E4] cursor-pointer space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#0C66E4]">
                          {iss.key} — {iss.summary}
                        </span>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#E9F2FF] text-[#0C66E4]">
                          {iss.status}
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-[#44546F]">
                        Branch: {iss.gitBranches.join(', ')}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SECTION 3: Project Permissions Matrix */}
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F7F8F9] border-b border-[#DFE1E6] flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#1F845A]" />
          <h3 className="text-sm font-bold text-[#172B4D]">
            3. Project Permissions Scheme
          </h3>
        </div>
        <div className="p-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F7F8F9] border-b border-[#DFE1E6] text-[11px] font-bold text-[#44546F]">
              <tr>
                <th className="px-3 py-2">Permission</th>
                <th className="px-3 py-2">Administrator</th>
                <th className="px-3 py-2">Member (Developer / QA)</th>
                <th className="px-3 py-2">Viewer (Stakeholder)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DFE1E6]">
              <tr>
                <td className="px-3 py-2 font-semibold">
                  Manage Project Settings, Workflows &amp; Custom Fields
                </td>
                <td className="px-3 py-2 text-[#1F845A] font-bold">✓ Allowed</td>
                <td className="px-3 py-2 text-[#C9372C]">✗ Restricted</td>
                <td className="px-3 py-2 text-[#C9372C]">✗ Restricted</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold">
                  Create, Edit, Transition Issues &amp; Manage Sprints
                </td>
                <td className="px-3 py-2 text-[#1F845A] font-bold">✓ Allowed</td>
                <td className="px-3 py-2 text-[#1F845A] font-bold">✓ Allowed</td>
                <td className="px-3 py-2 text-[#C9372C]">✗ Restricted</td>
              </tr>
              <tr>
                <td className="px-3 py-2 font-semibold">
                  Browse Boards, Reports &amp; Add Comments
                </td>
                <td className="px-3 py-2 text-[#1F845A] font-bold">✓ Allowed</td>
                <td className="px-3 py-2 text-[#1F845A] font-bold">✓ Allowed</td>
                <td className="px-3 py-2 text-[#1F845A] font-bold">✓ Allowed</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
