import React, { useState } from 'react';
import { useJiraState } from '../../context/JiraStateContext';
import {
  Calendar,
  Tag,
  Zap,
  Plus,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  ListTodo,
  Kanban,
} from 'lucide-react';

export const TimelineReleasesView: React.FC = () => {
  const {
    state,
    activeProject,
    projectIssues,
    epics,
    updateIssue,
    setSelectedIssueId,
    openCreateIssueModal,
    createRelease,
    updateReleaseStatus,
    setActiveView,
  } = useJiraState();

  const [releaseName, setReleaseName] = useState('v1.0');
  const [releaseDate, setReleaseDate] = useState('2025-06-30');
  const [selectedReleaseForNotes, setSelectedReleaseForNotes] = useState<
    string | null
  >(null);

  if (!activeProject) {
    return (
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] p-8 text-center text-xs text-[#44546F]">
        Please create or select a project first to view Timeline and Releases.
      </div>
    );
  }

  const nonEpicIssues = projectIssues.filter((i) => i.type !== 'Epic');
  const projectReleases = state.releases.filter(
    (r) => r.projectId === activeProject.id
  );

  const handleCreateRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!releaseName.trim()) return;
    createRelease(releaseName.trim(), releaseDate);
    setReleaseName(releaseName.trim() === 'v1.0' ? 'v2.0' : '');
  };

  const handleQuickScheduleEpic = (epicId: string) => {
    updateIssue(epicId, {
      startDate: '2025-05-01',
      dueDate: '2025-05-15',
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Header & View Switcher Tabs */}
      <div className="space-y-3 border-b border-[#DFE1E6] pb-0">
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#626F86]">
            <span>Projects</span>
            <span>/</span>
            <span>{activeProject.name}</span>
            <span>/</span>
            <span className="font-mono text-[11px]">{activeProject.key}</span>
          </div>
          <h2 className="text-lg font-bold text-[#172B4D] mt-0.5">
            Timeline &amp; Releases
          </h2>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto text-xs font-medium text-[#44546F] -mb-px">
          <button
            type="button"
            onClick={() => setActiveView('dashboards')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Summary</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('backlog')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ListTodo className="w-3.5 h-3.5" />
            <span>Backlog</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('board')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Kanban className="w-3.5 h-3.5" />
            <span>Board</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('timeline')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-[#0C66E4] text-[#0C66E4] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Timeline &amp; Releases</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveView('jql')}
            className="inline-flex items-center gap-1.5 px-3 py-2 border-b-2 border-transparent hover:text-[#172B4D] hover:border-[#DFE1E6] transition-colors cursor-pointer whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Issues</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: Timeline (Epics Roadmap) */}
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F7F8F9] border-b border-[#DFE1E6] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#0C66E4]" />
            <div>
              <h3 className="text-sm font-bold text-[#172B4D]">
                Timeline (Epics Roadmap)
              </h3>
              <p className="text-[11px] text-[#626F86]">
                Schedule your Epics with Start and Due dates to visualize the project roadmap.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openCreateIssueModal({ type: 'Epic' })}
            className="px-3 py-1.5 text-xs font-semibold text-[#6E5DC6] bg-[#F3F0FF] hover:bg-[#E8E2FF] rounded-[4px] flex items-center gap-1 cursor-pointer"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>+ Create Epic</span>
          </button>
        </div>

        {epics.length === 0 ? (
          <div className="p-6 text-center text-xs text-[#626F86]">
            No Epics found in this project. Create an Epic to schedule it on the Timeline.
          </div>
        ) : (
          <div className="p-4 space-y-3">
            {/* Timeline Grid Header */}
            <div className="grid grid-cols-12 gap-2 text-[11px] font-bold text-[#626F86] border-b border-[#DFE1E6] pb-2">
              <div className="col-span-12 md:col-span-4">Epic</div>
              <div className="col-span-12 md:col-span-4">
                Start Date &amp; Due Date
              </div>
              <div className="col-span-12 md:col-span-4">
                Timeline Bar (Week 1 — Week 4)
              </div>
            </div>

            {epics.map((epic) => {
              const hasSchedule = Boolean(epic.startDate && epic.dueDate);
              const childIssues = projectIssues.filter(
                (i) => i.epicId === epic.id
              );
              const doneChildren = childIssues.filter(
                (i) => i.status === 'Done'
              ).length;

              return (
                <div
                  key={epic.id}
                  className="grid grid-cols-12 gap-3 items-center p-2.5 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] text-xs"
                >
                  {/* Epic Info */}
                  <div className="col-span-12 md:col-span-4 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedIssueId(epic.id)}
                      className="flex items-center gap-1.5 text-left hover:text-[#0C66E4] cursor-pointer min-w-0"
                    >
                      <Zap className="w-3.5 h-3.5 text-[#6E5DC6] shrink-0" />
                      <span className="font-mono text-[11px] font-bold text-[#6E5DC6]">
                        {epic.key}
                      </span>
                      <span className="font-bold text-[#172B4D] truncate">
                        {epic.summary}
                      </span>
                    </button>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white border border-[#DFE1E6] text-[#44546F] shrink-0">
                      {doneChildren}/{childIssues.length} Done
                    </span>
                  </div>

                  {/* Date Inputs */}
                  <div className="col-span-12 md:col-span-4 flex flex-wrap items-center gap-1.5">
                    <input
                      type="date"
                      aria-label={`Start date for ${epic.key}`}
                      value={epic.startDate || ''}
                      onChange={(e) =>
                        updateIssue(epic.id, {
                          startDate: e.target.value || null,
                        })
                      }
                      className="px-2 py-1 text-[11px] font-mono bg-white border border-[#DFE1E6] rounded-[4px]"
                    />
                    <span className="text-[#626F86]">→</span>
                    <input
                      type="date"
                      aria-label={`Due date for ${epic.key}`}
                      value={epic.dueDate || ''}
                      onChange={(e) =>
                        updateIssue(epic.id, {
                          dueDate: e.target.value || null,
                        })
                      }
                      className="px-2 py-1 text-[11px] font-mono bg-white border border-[#DFE1E6] rounded-[4px]"
                    />
                    {!hasSchedule && (
                      <button
                        type="button"
                        onClick={() => handleQuickScheduleEpic(epic.id)}
                        className="text-[10px] font-semibold px-2 py-1 rounded bg-[#E9F2FF] text-[#0C66E4] hover:bg-[#CCE0FF] cursor-pointer"
                      >
                        Quick schedule (2w)
                      </button>
                    )}
                  </div>

                  {/* Visual Gantt Bar */}
                  <div className="col-span-12 md:col-span-4">
                    <div className="h-7 bg-white border border-[#DFE1E6] rounded-[4px] p-1 relative flex items-center">
                      {hasSchedule ? (
                        <div className="w-4/5 mx-auto h-full rounded-[3px] bg-gradient-to-r from-[#6E5DC6] to-[#0C66E4] text-white text-[10px] font-mono font-bold flex items-center justify-between px-2 shadow-2xs">
                          <span>{epic.startDate}</span>
                          <span>{epic.dueDate}</span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-[#8590A2] mx-auto">
                          Unscheduled — set Start &amp; Due dates
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 2: Releases & Fix Versions */}
      <div className="bg-white border border-[#DFE1E6] rounded-[4px] overflow-hidden">
        <div className="px-4 py-3 bg-[#F7F8F9] border-b border-[#DFE1E6] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tag className="w-4 h-4 text-[#0C66E4]" />
            <div>
              <h3 className="text-sm font-bold text-[#172B4D]">
                Releases &amp; Fix Versions
              </h3>
              <p className="text-[11px] text-[#626F86]">
                Create release versions (such as{' '}
                <span className="font-mono font-bold">v1.0</span> or{' '}
                <span className="font-mono font-bold">v2.0</span>) and link project issues to them via{' '}
                <span className="font-mono font-bold">Fix versions</span>.
              </p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-5">
          {/* Create Release Form */}
          <form
            onSubmit={handleCreateRelease}
            className="p-3.5 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-5">
              <label className="block text-[11px] font-bold text-[#44546F] mb-1">
                Version name <span className="text-[#C9372C]">*</span>
              </label>
              <input
                type="text"
                value={releaseName}
                onChange={(e) => setReleaseName(e.target.value)}
                placeholder="v1.0 or v2.0"
                className="w-full px-3 py-1.5 text-xs font-mono font-bold bg-white border border-[#DFE1E6] rounded-[4px] focus:outline-none focus:border-[#0C66E4]"
              />
            </div>

            <div className="md:col-span-4">
              <label className="block text-[11px] font-bold text-[#44546F] mb-1">
                Release date
              </label>
              <input
                type="date"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs font-mono bg-white border border-[#DFE1E6] rounded-[4px]"
              />
            </div>

            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full px-3 py-1.5 text-xs font-semibold text-white bg-[#0C66E4] hover:bg-[#0055CC] rounded-[4px] flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create release</span>
              </button>
            </div>
          </form>

          {/* Releases List */}
          {projectReleases.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#626F86] border border-dashed border-[#DFE1E6] rounded-[4px]">
              No releases created yet. Enter a version name (e.g.,{' '}
              <span className="font-mono font-bold">v1.0</span>) and click{' '}
              <span className="font-bold text-[#0C66E4]">Create release</span>.
            </div>
          ) : (
            <div className="space-y-3">
              {projectReleases.map((rel) => {
                const relIssues = projectIssues.filter(
                  (i) => i.fixVersion === rel.name
                );
                const doneCount = relIssues.filter(
                  (i) => i.status === 'Done'
                ).length;
                const isReleased = rel.status === 'released';

                return (
                  <div
                    key={rel.id}
                    className="p-3.5 rounded-[4px] border border-[#DFE1E6] bg-white space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-[#0C66E4]">
                          {rel.name}
                        </span>
                        <span
                          className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-[3px] flex items-center gap-1 ${
                            isReleased
                              ? 'bg-[#DCFFF1] text-[#1F845A]'
                              : 'bg-[#FFF3EB] text-[#E56910]'
                          }`}
                        >
                          {isReleased ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {rel.status}
                        </span>
                        {rel.releaseDate && (
                          <span className="text-xs text-[#626F86]">
                            Release date:{' '}
                            <span className="font-mono">{rel.releaseDate}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-[#172B4D]">
                          {doneCount}/{relIssues.length} issues Done
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedReleaseForNotes(
                              selectedReleaseForNotes === rel.name
                                ? null
                                : rel.name
                            )
                          }
                          className="px-2.5 py-1 text-xs font-semibold text-[#0C66E4] bg-[#E9F2FF] hover:bg-[#CCE0FF] rounded-[4px] flex items-center gap-1 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Release Notes</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateReleaseStatus(
                              rel.id,
                              isReleased ? 'unreleased' : 'released'
                            )
                          }
                          className="px-2.5 py-1 text-xs font-semibold text-[#172B4D] bg-[#F1F2F4] hover:bg-[#DFE1E6] rounded-[4px] cursor-pointer"
                        >
                          {isReleased ? 'Mark Unreleased' : 'Release version'}
                        </button>
                      </div>
                    </div>

                    {/* Release Notes Preview */}
                    {selectedReleaseForNotes === rel.name && (
                      <div className="p-3 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] text-xs space-y-2">
                        <div className="font-bold text-[#172B4D]">
                          Release Notes — Version {rel.name}
                        </div>
                        {relIssues.length === 0 ? (
                          <p className="text-[#626F86]">
                            No issues linked to this release yet. Assign a Fix Version from the matrix below.
                          </p>
                        ) : (
                          <ul className="space-y-1 list-disc list-inside">
                            {relIssues.map((ri) => (
                              <li key={ri.id}>
                                <span className="font-mono font-bold text-[#0C66E4]">
                                  [{ri.key}]
                                </span>{' '}
                                {ri.summary} —{' '}
                                <span className="font-mono text-[10px]">
                                  ({ri.status})
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Assign Fix Version Matrix for Project Issues */}
          {projectReleases.length > 0 && nonEpicIssues.length > 0 && (
            <div className="pt-3 border-t border-[#DFE1E6] space-y-2">
              <h4 className="text-xs font-bold text-[#172B4D]">
                Quickly link project issues to a Release (Fix versions):
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {nonEpicIssues.map((iss) => (
                  <div
                    key={iss.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-[4px] bg-[#F7F8F9] border border-[#DFE1E6] text-xs"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-mono font-bold text-[#0C66E4]">
                        {iss.key}
                      </span>
                      <span className="truncate text-[#172B4D]">
                        {iss.summary}
                      </span>
                    </div>
                    <select
                      aria-label={`Assign Fix Version for ${iss.key}`}
                      value={iss.fixVersion || ''}
                      onChange={(e) =>
                        updateIssue(iss.id, {
                          fixVersion: e.target.value || null,
                        })
                      }
                      className="text-xs font-mono font-bold bg-white border border-[#DFE1E6] rounded-[4px] px-2 py-1 text-[#172B4D]"
                    >
                      <option value="">-- Fix Version --</option>
                      {projectReleases.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
