import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import { IssueType, IssuePriority } from '../../types/jira';
import {
  Zap,
  Plus,
  Play,
  CheckCircle2,
  Trash2,
  History,
} from 'lucide-react';

export const AutomationView: React.FC = () => {
  const {
    state,
    activeProject,
    createAutomationRule,
    toggleAutomationRule,
    deleteAutomationRule,
    createIssue,
  } = useJiraState();

  const [ruleName, setRuleName] = useState(
    'Auto-assign High Priority Bugs to QA Lead'
  );
  const [trigger, setTrigger] = useState('Issue Created');
  const [conditionType, setConditionType] = useState<IssueType | 'Any'>('Bug');
  const [conditionPriority, setConditionPriority] = useState<
    IssuePriority | 'Any'
  >('High');
  const [actionAssign, setActionAssign] = useState<string>('qa_lead');
  const [feedback, setFeedback] = useState('');

  const targetProject = activeProject || state.projects[0];

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ruleName.trim()) return;
    createAutomationRule({
      name: ruleName.trim(),
      trigger,
      conditionType,
      conditionPriority,
      actionAssign: actionAssign || state.currentUser.id,
      actionComment: 'Automated assignment triggered by project rule.',
      enabled: true,
    });
    setFeedback(
      'Automation rule saved and enabled! Any newly created High Priority Bug will now automatically trigger this rule.'
    );
  };

  const handleTestRuleWithSampleBug = () => {
    if (!targetProject) return;
    const bug = createIssue({
      projectId: targetProject.id,
      type: 'Bug',
      summary: 'Checkout payment gateway timeout error (Automation Test)',
      priority: 'High',
    });
    if (bug) {
      setFeedback(
        `Created test bug [${bug.key}] with Priority = High — check the Audit Log below to see the automation execution.`
      );
    }
  };

  const auditLogs = state.automationRules
    .filter((r) => r.lastExecutionLog)
    .map((r) => `${r.name}: ${r.lastExecutionLog}`);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE1E6] pb-3">
        <div>
          <div className="text-xs text-[#626F86]">
            Project Settings / Automation
          </div>
          <h2 className="text-lg font-bold text-[#172B4D] mt-0.5">
            Project Automation (When / If / Then)
          </h2>
        </div>

        {state.automationRules.length > 0 && targetProject && (
          <button
            type="button"
            onClick={handleTestRuleWithSampleBug}
            className="px-3.5 py-1.5 text-xs font-semibold text-[#1F845A] bg-[#DCFFF1] hover:bg-[#BAF3DB] border border-[#1F845A]/30 rounded-[4px] flex items-center gap-1.5 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Test Rule: Create High Priority Bug</span>
          </button>
        )}
      </div>

      {/* Rule Builder Card */}
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F7F8F9] border-b border-[#DFE1E6] flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#0C66E4]" />
          <h3 className="text-sm font-bold text-[#172B4D]">
            Automation Rule Builder (No-Code Rule Builder)
          </h3>
        </div>

        <form onSubmit={handleSaveRule} className="p-4 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#44546F] mb-1">
              Rule Name <span className="text-[#C9372C]">*</span>
            </label>
            <input
              type="text"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              placeholder="e.g., Auto-assign High Priority Bugs"
              className="w-full px-3 py-2 text-xs bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] text-[#172B4D] font-semibold focus:outline-none focus:bg-white focus:border-[#0C66E4]"
            />
          </div>

          {/* 3-Step Visual Chain: WHEN -> IF -> THEN */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Step 1: WHEN (Trigger) */}
            <div className="p-3.5 rounded-[4px] bg-[#E9F2FF]/60 border border-[#0C66E4]/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#0C66E4] text-white">
                  1. WHEN (Trigger)
                </span>
              </div>
              <select
                aria-label="Automation Trigger"
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] font-semibold text-[#172B4D]"
              >
                <option value="Issue Created">Issue Created</option>
                <option value="Issue Transitioned">Issue Transitioned</option>
                <option value="Sprint Started">Sprint Started</option>
              </select>
            </div>

            {/* Step 2: IF (Condition) */}
            <div className="p-3.5 rounded-[4px] bg-[#FFF3EB] border border-[#E56910]/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#E56910] text-white">
                  2. IF (Condition)
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <select
                  aria-label="Condition Issue Type"
                  value={conditionType}
                  onChange={(e) =>
                    setConditionType(e.target.value as IssueType | 'Any')
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] font-semibold text-[#172B4D]"
                >
                  <option value="Bug">Type = Bug</option>
                  <option value="Story">Type = Story</option>
                  <option value="Task">Type = Task</option>
                  <option value="Any">Any Type</option>
                </select>
                <select
                  aria-label="Condition Priority"
                  value={conditionPriority}
                  onChange={(e) =>
                    setConditionPriority(
                      e.target.value as IssuePriority | 'Any'
                    )
                  }
                  className="w-full px-2 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] font-semibold text-[#172B4D]"
                >
                  <option value="High">Priority = High</option>
                  <option value="Highest">Priority = Highest</option>
                  <option value="Medium">Priority = Medium</option>
                  <option value="Any">Any Priority</option>
                </select>
              </div>
            </div>

            {/* Step 3: THEN (Action) */}
            <div className="p-3.5 rounded-[4px] bg-[#DCFFF1] border border-[#1F845A]/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#1F845A] text-white">
                  3. THEN (Action)
                </span>
              </div>
              <select
                aria-label="Automation Action Assignee"
                value={actionAssign}
                onChange={(e) => setActionAssign(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] font-semibold text-[#172B4D]"
              >
                {state.users.map((u) => (
                  <option key={u.id} value={u.id}>
                    Assign to: {u.name} ({u.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#DFE1E6]">
            <p className="text-[11px] text-[#626F86]">
              Active rules run automatically in the background whenever matching events occur in the simulator.
            </p>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Save &amp; Turn On Rule</span>
            </button>
          </div>

          {feedback && (
            <div className="p-3 rounded-[4px] bg-[#DCFFF1] border border-[#1F845A]/30 text-xs font-semibold text-[#1F845A]">
              {feedback}
            </div>
          )}
        </form>
      </div>

      {/* Active Rules & Audit Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Rules List (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-[#DFE1E6] rounded-[4px] p-4 space-y-3">
          <h3 className="text-xs font-bold text-[#172B4D] border-b border-[#DFE1E6] pb-2">
            Active Automation Rules ({state.automationRules.length})
          </h3>

          {state.automationRules.length === 0 ? (
            <p className="text-xs text-[#626F86] py-4 text-center">
              No automation rules configured yet. Use the Rule Builder above and click{' '}
              <span className="font-bold text-[#0C66E4]">
                Save &amp; Turn On Rule
              </span>
              .
            </p>
          ) : (
            <div className="space-y-2.5">
              {state.automationRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-3 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 ${
                          rule.enabled ? 'text-[#1F845A]' : 'text-[#8590A2]'
                        }`}
                      />
                      <span className="text-xs font-bold text-[#172B4D]">
                        {rule.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleAutomationRule(rule.id)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                          rule.enabled
                            ? 'bg-[#DCFFF1] text-[#1F845A]'
                            : 'bg-[#DFE1E6] text-[#44546F]'
                        }`}
                      >
                        {rule.enabled ? 'ENABLED' : 'DISABLED'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAutomationRule(rule.id)}
                        className="text-[#626F86] hover:text-[#C9372C] p-1 cursor-pointer"
                        title="Delete rule"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                    <span className="px-2 py-0.5 rounded bg-[#E9F2FF] text-[#0C66E4]">
                      WHEN: {rule.trigger}
                    </span>
                    <span>→</span>
                    <span className="px-2 py-0.5 rounded bg-[#FFF3EB] text-[#E56910]">
                      IF: Type={rule.conditionType} &amp; Priority={rule.conditionPriority}
                    </span>
                    <span>→</span>
                    <span className="px-2 py-0.5 rounded bg-[#DCFFF1] text-[#1F845A]">
                      THEN: Assign to {rule.actionAssign}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Audit Log (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-[#DFE1E6] rounded-[4px] p-4 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#172B4D] border-b border-[#DFE1E6] pb-2">
            <History className="w-3.5 h-3.5 text-[#0C66E4]" />
            <span>Automation Audit Log</span>
          </div>

          {auditLogs.length === 0 ? (
            <p className="text-[11px] text-[#626F86] py-4 text-center">
              No execution entries recorded yet.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-60 overflow-y-auto">
              {auditLogs.map((log, index) => (
                <div
                  key={index}
                  className="p-2 rounded bg-[#F7F8F9] border border-[#DFE1E6] text-[11px] text-[#172B4D] font-mono"
                >
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
