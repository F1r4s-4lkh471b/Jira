import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  JiraIssue,
  IssueType,
  IssuePriority,
} from '../../types/jira';
import {
  Search,
  Bookmark,
  CheckSquare,
  Bug,
  Zap,
  CornerDownRight,
  ArrowUp,
  Equal,
  ArrowDown,
  Save,
  Trash2,
  Filter,
  Sparkles,
} from 'lucide-react';

function evaluateJqlQuery(
  jql: string,
  issues: JiraIssue[],
  projectsById: Record<string, string>
): JiraIssue[] {
  const raw = jql.trim();
  if (!raw) return issues;

  let orderByCreatedDesc = false;
  const orderSplit = raw.split(/\bORDER\s+BY\s+/i);
  const whereClause = orderSplit[0].trim();
  if (orderSplit[1] && /created\s+DESC/i.test(orderSplit[1])) {
    orderByCreatedDesc = true;
  }

  const conditions = whereClause
    ? whereClause.split(/\s+AND\s+/i).map((c) => c.trim())
    : [];

  const stripQuotes = (s: string) =>
    s.trim().replace(/^["']|["']$/g, '').toLowerCase();

  const filtered = issues.filter((issue) => {
    const projectKey = (projectsById[issue.projectId] || '').toLowerCase();

    return conditions.every((cond) => {
      if (!cond) return true;

      // 1. IN clause e.g. status IN ("To Do", "In Progress")
      const inMatch = cond.match(/^(\w+)\s+IN\s*\((.+)\)$/i);
      if (inMatch) {
        const field = inMatch[1].toLowerCase();
        const values = inMatch[2].split(',').map((v) => stripQuotes(v));
        if (field === 'status') {
          return values.includes(issue.status.toLowerCase());
        }
        if (field === 'type' || field === 'issuetype') {
          return values.includes(issue.type.toLowerCase());
        }
        if (field === 'priority') {
          return values.includes(issue.priority.toLowerCase());
        }
        if (field === 'project') {
          return values.includes(projectKey);
        }
      }

      // 2. != clause
      const neqMatch = cond.match(/^(\w+)\s*!=\s*(.+)$/i);
      if (neqMatch) {
        const field = neqMatch[1].toLowerCase();
        const val = stripQuotes(neqMatch[2]);
        if (field === 'status') return issue.status.toLowerCase() !== val;
        if (field === 'type' || field === 'issuetype')
          return issue.type.toLowerCase() !== val;
        if (field === 'priority') return issue.priority.toLowerCase() !== val;
      }

      // 3. ~ (contains) clause
      const containsMatch = cond.match(/^(\w+)\s*~\s*(.+)$/i);
      if (containsMatch) {
        const val = stripQuotes(containsMatch[2]);
        return (
          issue.summary.toLowerCase().includes(val) ||
          issue.description.toLowerCase().includes(val) ||
          issue.key.toLowerCase().includes(val)
        );
      }

      // 4. = clause
      const eqMatch = cond.match(/^(\w+)\s*=\s*(.+)$/i);
      if (eqMatch) {
        const field = eqMatch[1].toLowerCase();
        const val = stripQuotes(eqMatch[2]);
        if (field === 'project') return projectKey === val;
        if (field === 'type' || field === 'issuetype')
          return issue.type.toLowerCase() === val;
        if (field === 'status') return issue.status.toLowerCase() === val;
        if (field === 'priority') return issue.priority.toLowerCase() === val;
        if (field === 'assignee')
          return (issue.assignee || '').toLowerCase().includes(val);
        if (field === 'fixversion')
          return (issue.fixVersion || '').toLowerCase() === val;
        if (field === 'labels' || field === 'label')
          return issue.labels.some((l: string) => l.toLowerCase() === val);
      }

      return (
        issue.summary.toLowerCase().includes(cond.toLowerCase()) ||
        issue.key.toLowerCase().includes(cond.toLowerCase())
      );
    });
  });

  if (orderByCreatedDesc) {
    return [...filtered].reverse();
  }
  return filtered;
}

export const JqlSearchView: React.FC = () => {
  const {
    state,
    setActiveJqlQuery,
    saveFilter,
    deleteFilter,
    setSelectedIssueId,
  } = useJiraState();

  const [jqlInput, setJqlInput] = useState(
    state.activeJqlQuery ||
      'project = SHOP AND type = Bug AND status = Done'
  );
  const [filterNameInput, setFilterNameInput] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const projectsById: Record<string, string> = {};
  state.projects.forEach((p) => {
    projectsById[p.id] = p.key;
  });

  const matchingIssues = evaluateJqlQuery(
    state.activeJqlQuery || jqlInput,
    state.issues,
    projectsById
  );

  const handleRunQuery = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveJqlQuery(jqlInput);
    setFeedbackMsg('JQL query executed and results updated.');
  };

  const handleApplyPreset = (presetJql: string) => {
    setJqlInput(presetJql);
    setActiveJqlQuery(presetJql);
    setFeedbackMsg('');
  };

  const handleSaveFilter = (e: React.FormEvent) => {
    e.preventDefault();
    const nameToSave = filterNameInput.trim() || 'Resolved Bugs';
    const queryToSave = jqlInput.trim() || state.activeJqlQuery;
    if (!queryToSave) return;
    setActiveJqlQuery(queryToSave);
    saveFilter(nameToSave, queryToSave);
    setFilterNameInput('');
    setFeedbackMsg(`Filter "${nameToSave}" saved to Saved Filters.`);
  };

  const getTypeIcon = (type: IssueType) => {
    switch (type) {
      case 'Epic':
        return <Zap className="w-3.5 h-3.5 text-[#6E5DC6]" />;
      case 'Story':
        return <Bookmark className="w-3.5 h-3.5 text-[#1F845A]" />;
      case 'Task':
        return <CheckSquare className="w-3.5 h-3.5 text-[#0C66E4]" />;
      case 'Bug':
        return <Bug className="w-3.5 h-3.5 text-[#C9372C]" />;
      case 'Sub-task':
        return <CornerDownRight className="w-3.5 h-3.5 text-[#44546F]" />;
    }
  };

  const getPriorityBadge = (priority: IssuePriority) => {
    switch (priority) {
      case 'Highest':
      case 'High':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#C9372C] bg-[#FFECEB] px-1.5 py-0.5 rounded-[3px]">
            <ArrowUp className="w-3 h-3" /> {priority}
          </span>
        );
      case 'Medium':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#E56910] bg-[#FFF3EB] px-1.5 py-0.5 rounded-[3px]">
            <Equal className="w-3 h-3" /> Medium
          </span>
        );
      case 'Low':
      case 'Lowest':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0C66E4] bg-[#E9F2FF] px-1.5 py-0.5 rounded-[3px]">
            <ArrowDown className="w-3 h-3" /> {priority}
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFE1E6] pb-3">
        <div>
          <div className="text-xs text-[#626F86]">
            Filters &amp; Advanced Search (JQL)
          </div>
          <h2 className="text-lg font-bold text-[#172B4D] mt-0.5">
            Issues &amp; JQL Search
          </h2>
        </div>

        {/* Quick JQL Presets */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-[#626F86] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-[#0C66E4]" />
            Quick JQL presets:
          </span>
          <button
            type="button"
            onClick={() =>
              handleApplyPreset(
                'project = SHOP AND type = Bug AND status = Done'
              )
            }
            className="text-[11px] font-mono px-2 py-1 rounded-[4px] bg-[#E9F2FF] text-[#0C66E4] hover:bg-[#CCE0FF] font-semibold cursor-pointer"
          >
            Resolved Bugs in SHOP
          </button>
          <button
            type="button"
            onClick={() =>
              handleApplyPreset('project = SHOP ORDER BY created DESC')
            }
            className="text-[11px] font-mono px-2 py-1 rounded-[4px] bg-[#F1F2F4] text-[#44546F] hover:bg-[#DFE1E6] cursor-pointer"
          >
            All SHOP Issues
          </button>
          <button
            type="button"
            onClick={() =>
              handleApplyPreset('priority = High AND status != Done')
            }
            className="text-[11px] font-mono px-2 py-1 rounded-[4px] bg-[#F1F2F4] text-[#44546F] hover:bg-[#DFE1E6] cursor-pointer"
          >
            Open High Priority
          </button>
          <button
            type="button"
            onClick={() =>
              handleApplyPreset('fixVersion = "v2.0" AND status = Done')
            }
            className="text-[11px] font-mono px-2 py-1 rounded-[4px] bg-[#F1F2F4] text-[#44546F] hover:bg-[#DFE1E6] cursor-pointer"
          >
            Completed v2.0 Issues
          </button>
        </div>
      </div>

      {/* JQL Editor Box + Save Filter Bar */}
      <div className="bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] p-4 space-y-3">
        <form onSubmit={handleRunQuery} className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[260px]">
            <span className="absolute left-3 top-2.5 text-[11px] font-mono font-bold text-[#0C66E4]">
              JQL
            </span>
            <input
              type="text"
              value={jqlInput}
              onChange={(e) => setJqlInput(e.target.value)}
              placeholder='project = SHOP AND type = Bug AND status = Done'
              className="w-full pl-12 pr-3 py-2 text-xs font-mono bg-white border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </form>

        {/* Save Filter Bar */}
        <form
          onSubmit={handleSaveFilter}
          className="pt-2 border-t border-[#DFE1E6] flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <Filter className="w-3.5 h-3.5 text-[#44546F]" />
            <span className="text-xs font-bold text-[#172B4D]">
              Save current search as filter:
            </span>
            <input
              type="text"
              value={filterNameInput}
              onChange={(e) => setFilterNameInput(e.target.value)}
              placeholder='Filter name (e.g., Resolved Bugs or الأخطاء المحلولة)'
              className="flex-1 min-w-[220px] px-2.5 py-1.5 text-xs bg-white border border-[#DFE1E6] rounded-[4px] text-[#172B4D] focus:outline-none focus:border-[#0C66E4]"
            />
          </div>

          <button
            type="submit"
            className="px-3.5 py-1.5 text-xs font-semibold text-[#0C66E4] bg-[#E9F2FF] hover:bg-[#CCE0FF] border border-[#0C66E4]/30 rounded-[4px] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save filter</span>
          </button>
        </form>

        {feedbackMsg && (
          <div className="text-xs font-semibold text-[#1F845A] bg-[#DCFFF1] px-3 py-1.5 rounded-[4px]">
            {feedbackMsg}
          </div>
        )}
      </div>

      {/* Main Layout: Saved Filters Sidebar + Matching Results Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Saved Filters Panel (3 cols) */}
        <div className="lg:col-span-3 bg-[#F7F8F9] border border-[#DFE1E6] rounded-[4px] p-3 space-y-2.5">
          <div className="text-xs font-bold text-[#172B4D] border-b border-[#DFE1E6] pb-2 flex items-center justify-between">
            <span>Saved Filters</span>
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#DFE1E6]">
              {state.filters.length}
            </span>
          </div>

          {state.filters.length === 0 ? (
            <p className="text-[11px] text-[#626F86] leading-relaxed">
              No saved filters yet. Write a JQL query above and click{' '}
              <span className="font-bold text-[#0C66E4]">Save filter</span>.
            </p>
          ) : (
            <div className="space-y-1.5">
              {state.filters.map((sf) => (
                <div
                  key={sf.id}
                  className="p-2 bg-white border border-[#DFE1E6] rounded-[4px] space-y-1 hover:border-[#0C66E4] transition-colors"
                >
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => handleApplyPreset(sf.jql)}
                      className="text-xs font-bold text-[#0C66E4] hover:underline text-left truncate flex-1 cursor-pointer"
                    >
                      {sf.name}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteFilter(sf.id)}
                      className="text-[#626F86] hover:text-[#C9372C] p-0.5 cursor-pointer"
                      title="Delete filter"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="text-[10px] font-mono text-[#44546F] bg-[#F7F8F9] px-1.5 py-0.5 rounded truncate">
                    {sf.jql}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Results Table (9 cols) */}
        <div className="lg:col-span-9 bg-white border border-[#DFE1E6] rounded-[4px] overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F7F8F9] border-b border-[#DFE1E6] flex items-center justify-between text-xs">
            <span className="font-bold text-[#172B4D]">
              Search Results ({matchingIssues.length} issues)
            </span>
            <span className="font-mono text-[11px] text-[#626F86]">
              {state.activeJqlQuery || jqlInput}
            </span>
          </div>

          {matchingIssues.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#626F86] space-y-1">
              <p className="font-bold text-[#172B4D]">
                No issues match your current JQL query
              </p>
              <p>
                Check your project key, issue type (`type = Bug`), or issue status (`status = Done`).
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F7F8F9] border-b border-[#DFE1E6] text-[11px] font-bold text-[#44546F]">
                  <tr>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Key</th>
                    <th className="px-3 py-2">Summary</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Priority</th>
                    <th className="px-3 py-2">Fix version</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DFE1E6]">
                  {matchingIssues.map((issue) => (
                    <tr
                      key={issue.id}
                      onClick={() => setSelectedIssueId(issue.id)}
                      className="hover:bg-[#F7F8F9] cursor-pointer transition-colors"
                    >
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          {getTypeIcon(issue.type)}
                          <span className="font-mono text-[11px]">
                            {issue.type}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5 font-mono font-bold text-[#0C66E4]">
                        {issue.key}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-[#172B4D]">
                        {issue.summary}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-[3px] ${
                            issue.status === 'Done'
                              ? 'bg-[#DCFFF1] text-[#1F845A]'
                              : issue.status === 'To Do'
                              ? 'bg-[#DFE1E6] text-[#44546F]'
                              : 'bg-[#E9F2FF] text-[#0C66E4]'
                          }`}
                        >
                          {issue.status}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        {getPriorityBadge(issue.priority)}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-[#44546F]">
                        {issue.fixVersion || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
