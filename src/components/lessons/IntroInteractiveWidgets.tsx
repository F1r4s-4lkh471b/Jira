import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Code2,
  ShieldCheck,
  Briefcase,
  ArrowLeft,
  Bug,
  Bookmark,
  CheckSquare,
  MessageSquareWarning,
  Columns3,
} from 'lucide-react';
import {
  CHAOS_FEED_ITEMS,
  INITIAL_MINI_BOARD_CARDS,
  MiniBoardCard,
  MiniBoardStatus,
  REAL_WORLD_ROLES,
  advanceSampleCardStatus,
  countCardsByStatus,
} from '../../utils/introWidgets';
import { BilingualText } from '../common/BilingualText';

const MINI_COLUMNS: {
  status: MiniBoardStatus;
  arabicLabel: string;
  badgeClass: string;
  dotClass: string;
}[] = [
  {
    status: 'To Do',
    arabicLabel: 'قيد الانتظار',
    badgeClass:
      'bg-slate-200/80 dark:bg-slate-700/80 text-slate-700 dark:text-slate-200',
    dotClass: 'bg-slate-400',
  },
  {
    status: 'In Progress',
    arabicLabel: 'قيد التنفيذ',
    badgeClass:
      'bg-[#E9F2FF] dark:bg-[#0052CC]/25 text-[#0052CC] dark:text-[#79B8FF]',
    dotClass: 'bg-[#0052CC] dark:bg-[#579DFF]',
  },
  {
    status: 'Done',
    arabicLabel: 'مكتمل',
    badgeClass:
      'bg-[#DCFFF1] dark:bg-emerald-500/20 text-[#216E4E] dark:text-emerald-300',
    dotClass: 'bg-emerald-500',
  },
];

const ROLE_ICONS = {
  software: Code2,
  'cyber-it': ShieldCheck,
  product: Briefcase,
};

function renderWorkTypeBadge(type: 'Story' | 'Bug' | 'Task') {
  if (type === 'Bug') {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/12 text-rose-600 dark:text-rose-400 text-[10.5px] font-mono font-semibold">
        <Bug className="w-3 h-3 shrink-0" />
        Bug
      </span>
    );
  }
  if (type === 'Story') {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 text-[10.5px] font-mono font-semibold">
        <Bookmark className="w-3 h-3 shrink-0" />
        Story
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-500/12 text-sky-700 dark:text-sky-400 text-[10.5px] font-mono font-semibold">
      <CheckSquare className="w-3 h-3 shrink-0" />
      Task
    </span>
  );
}

/**
 * Widget A: Interactive toggle comparing Traditional Scattered Work ("بدون Jira")
 * against a live clickable mini Jira Board ("مع Jira").
 */
export const ChaosVsJiraWidget: React.FC = () => {
  const [mode, setMode] = useState<'chaos' | 'jira'>('chaos');
  const [cards, setCards] = useState<MiniBoardCard[]>(INITIAL_MINI_BOARD_CARDS);
  const [moveCount, setMoveCount] = useState(0);

  const counts = countCardsByStatus(cards);

  const handleCardClick = (cardId: string) => {
    setCards((prev) => advanceSampleCardStatus(prev, cardId));
    setMoveCount((n) => n + 1);
  };

  const handleReset = () => {
    setCards(INITIAL_MINI_BOARD_CARDS);
    setMoveCount(0);
  };

  return (
    <section
      data-testid="intro-widget-chaos-vs-jira"
      aria-label="تجربة تفاعلية: فوضى العمل التقليدي مقابل التنظيم في Jira"
      className="rounded-xl border border-slate-200/85 dark:border-slate-700 bg-white dark:bg-slate-900/65 overflow-hidden"
    >
      {/* Top Interactive Header & Segmented Toggle */}
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/90 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0052CC] dark:text-[#79B8FF]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            <span>تجربة تفاعلية 1 · قارن بنفسك</span>
          </div>
          <h3 className="text-[15.5px] font-bold text-slate-900 dark:text-white">
            فوضى العمل التقليدي مقابل التنظيم في Jira
          </h3>
        </div>

        {/* Segmented Control */}
        <div
          role="tablist"
          aria-label="مقارنة أسلوب العمل"
          className="grid grid-cols-2 w-full sm:inline-flex sm:w-auto p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-600"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'chaos'}
            data-testid="widget-toggle-chaos"
            onClick={() => setMode('chaos')}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11.5px] sm:text-[12.5px] leading-snug font-semibold text-center transition-all duration-150 motion-reduce:transition-none cursor-pointer sm:whitespace-nowrap ${
              mode === 'chaos'
                ? 'bg-white dark:bg-slate-900 text-rose-700 dark:text-rose-300 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            بدون Jira (العمل التقليدي)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'jira'}
            data-testid="widget-toggle-jira"
            onClick={() => setMode('jira')}
            className={`px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11.5px] sm:text-[12.5px] leading-snug font-semibold text-center transition-all duration-150 motion-reduce:transition-none cursor-pointer sm:whitespace-nowrap ${
              mode === 'jira'
                ? 'bg-[#0052CC] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            مع Jira (نظام واحد موحّد)
          </button>
        </div>
      </div>

      {/* Stage Body */}
      <div className="p-5">
        {mode === 'chaos' ? (
          <div data-testid="widget-chaos-view" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-medium text-rose-700 dark:text-rose-300">
                <MessageSquareWarning className="w-4 h-4 shrink-0" />
                <span>النتيجة المعتادة عند إدارة المهام عبر الدردشة والبريد والملفات المتفرقة:</span>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {CHAOS_FEED_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-rose-200/80 dark:border-rose-900/50 bg-rose-50/45 dark:bg-rose-950/20 px-4 py-3.5 space-y-2 transition-colors"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-800 dark:text-slate-100">
                        {item.channel}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500">·</span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {item.sender} ({item.time})
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/10 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[11px] font-semibold">
                      <AlertCircle className="w-3 h-3 shrink-0" />
                      {item.problemTag}
                    </span>
                  </div>
                  <p className="text-[13.5px] text-slate-700 dark:text-slate-300 leading-[1.75]">
                    «{item.message}»
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 px-4 py-3">
              <p className="text-[13px] text-slate-600 dark:text-slate-300">
                شاهد كيف يتحوّل نفس هذا العمل إلى لوحة واضحة وموحّدة في ثانية واحدة:
              </p>
              <button
                type="button"
                onClick={() => setMode('jira')}
                className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0052CC] hover:bg-[#0747A6] text-white text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>جرّب عرض Jira التفاعلي</span>
                <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-150 group-hover:-translate-x-0.5 motion-reduce:transition-none" />
              </button>
            </div>
          </div>
        ) : (
          <div data-testid="widget-jira-board-view" className="space-y-4">
            {/* Live Instruction & Telemetry Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-[13px] text-slate-700 dark:text-slate-300">
                <Columns3 className="w-4 h-4 text-[#0052CC] dark:text-[#579DFF] shrink-0" />
                <span>
                  <strong className="font-semibold text-slate-900 dark:text-white">
                    انقر على أي بطاقة أدناه
                  </strong>{' '}
                  لنقلها مباشرة إلى العمود التالي ومراقبة التحديث الفوري للوحة:
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  data-testid="mini-board-done-counter"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[12px] font-semibold tabular-nums"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    مكتمل: {counts.Done}/{cards.length}
                  </span>
                </span>
                {moveCount > 0 && (
                  <button
                    type="button"
                    data-testid="mini-board-reset-btn"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-600 dark:hover:border-slate-500 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700/80 text-slate-600 dark:text-slate-300 text-[11.5px] font-medium transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3 shrink-0" />
                    <span>إعادة ضبط</span>
                  </button>
                )}
              </div>
            </div>

            {/* Live Interactive 3-Column Mini Jira Board */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {MINI_COLUMNS.map((col) => {
                const colCards = cards.filter((c) => c.status === col.status);
                return (
                  <div
                    key={col.status}
                    data-testid={`mini-board-col-${col.status.toLowerCase().replace(/\s+/g, '-')}`}
                    className="rounded-xl border border-slate-200/85 dark:border-slate-700 bg-slate-50/85 dark:bg-slate-950/50 p-3 flex flex-col gap-2.5 min-h-[168px]"
                  >
                    {/* Column Header */}
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-200/70 dark:border-slate-700">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${col.dotClass}`} />
                        <span
                          dir="ltr"
                          className={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold ${col.badgeClass}`}
                        >
                          {col.status}
                        </span>
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                        {colCards.length}
                      </span>
                    </div>

                    {/* Cards */}
                    {colCards.length === 0 ? (
                      <div className="flex-1 flex items-center justify-center text-[12px] text-slate-400 dark:text-slate-500 text-center px-2 py-4 border border-dashed border-slate-200 dark:border-slate-700 rounded-lg">
                        لا توجد بطاقات هنا حالياً
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {colCards.map((card) => (
                          <button
                            key={card.id}
                            type="button"
                            data-testid={`mini-board-card-${card.id}`}
                            data-status={card.status}
                            onClick={() => handleCardClick(card.id)}
                            className="w-full text-right rounded-lg border border-slate-200/90 dark:border-slate-600 bg-white dark:bg-slate-900 hover:border-[#0052CC]/60 dark:hover:border-[#579DFF]/75 hover:-translate-y-0.5 hover:shadow-sm p-3 space-y-2 transition-all duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40"
                          >
                            <div className="flex items-center justify-between gap-2">
                              {renderWorkTypeBadge(card.type)}
                              <span
                                dir="ltr"
                                className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400"
                              >
                                {card.key}
                              </span>
                            </div>
                            <p className="text-[12.5px] font-semibold text-slate-800 dark:text-slate-100 leading-[1.6]">
                              {card.title}
                            </p>
                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-4 h-4 rounded-full bg-[#0052CC]/15 dark:bg-[#579DFF]/20 text-[#0052CC] dark:text-[#79B8FF] text-[10px] font-bold flex items-center justify-center">
                                  {card.assigneeInitials}
                                </span>
                                <span>{card.assignee}</span>
                              </span>
                              <span className="text-[#0052CC] dark:text-[#79B8FF] font-medium">
                                انقر للنقل ←
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-[#0052CC]/[0.05] dark:bg-[#579DFF]/[0.08] border border-[#0052CC]/15 dark:border-[#579DFF]/20 px-4 py-2.5 text-[12.5px] text-slate-700 dark:text-slate-300 leading-[1.75]">
              <strong className="font-semibold text-[#0052CC] dark:text-[#79B8FF] ml-1">
                الخلاصة البصرية:
              </strong>
              <BilingualText text="كل مهمة أصبحت تحمل رقماً مرجعياً ومالكاً واضحاً وحالة حيّة — الجميع يرى نفس الحقيقة في مكان واحد (Single Source of Truth)." />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

/**
 * Widget B: Interactive Role Switcher showing how Software Dev, Cybersecurity & IT,
 * and Product & Team Management use Jira in real-world organizations.
 */
export const RealWorldRolesWidget: React.FC = () => {
  const [activeRoleId, setActiveRoleId] = useState<'software' | 'cyber-it' | 'product'>(
    'software'
  );

  const activeRole =
    REAL_WORLD_ROLES.find((r) => r.id === activeRoleId) || REAL_WORLD_ROLES[0];

  return (
    <section
      data-testid="intro-widget-role-switcher"
      aria-label="تجربة تفاعلية: كيف تستخدم الفرق برنامج Jira في الواقع"
      className="rounded-xl border border-slate-200/85 dark:border-slate-700 bg-white dark:bg-slate-900/65 overflow-hidden"
    >
      {/* Header + Role Tabs */}
      <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/90 space-y-3.5">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-emerald-700 dark:text-emerald-400">
            <Sparkles className="w-3.5 h-3.5 shrink-0" strokeWidth={2} />
            <span>تجربة تفاعلية 2 · اختر تخصصك أو فريقك</span>
          </div>
          <h3 className="text-[15.5px] font-bold text-slate-900 dark:text-white">
            كيف تستخدمه الفرق في الحياة الواقعية؟
          </h3>
        </div>

        <div
          role="tablist"
          aria-label="تخصصات الفرق التي تستخدم Jira"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        >
          {REAL_WORLD_ROLES.map((role) => {
            const Icon = ROLE_ICONS[role.id];
            const isSelected = role.id === activeRoleId;
            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`role-tab-${role.id}`}
                onClick={() => setActiveRoleId(role.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-right transition-all duration-150 motion-reduce:transition-none cursor-pointer ${
                  isSelected
                    ? 'bg-[#0052CC] text-white border-[#0052CC] shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200/90 dark:border-slate-600 hover:border-[#0052CC]/40 dark:hover:border-slate-500'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-white/15 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF]'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-bold truncate">{role.label}</div>
                  <div
                    dir="ltr"
                    className={`text-[10.5px] font-mono truncate ${
                      isSelected ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {role.englishLabel}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Role Workflow Card */}
      <div
        key={activeRole.id}
        data-testid="role-switcher-content"
        data-active-role={activeRole.id}
        className="p-5 space-y-4 animate-lesson-reveal"
      >
        <div className="space-y-1.5">
          <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">
            {activeRole.headline}
          </h4>
          <p className="text-[14px] text-slate-600 dark:text-slate-300 leading-[1.85]">
            <BilingualText text={activeRole.summary} />
          </p>
        </div>

        {/* Realistic Mini Workflow Ticket Preview */}
        <div className="rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50/75 dark:bg-slate-950/60 p-4 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {renderWorkTypeBadge(activeRole.sampleTicket.type)}
              <span
                dir="ltr"
                className="font-mono text-[12px] font-bold text-[#0052CC] dark:text-[#79B8FF]"
              >
                {activeRole.sampleTicket.key}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11.5px]">
              <span className="px-2 py-0.5 rounded bg-amber-500/12 text-amber-700 dark:text-amber-300 font-mono font-semibold">
                Priority: {activeRole.sampleTicket.priority}
              </span>
              <span className="text-slate-500 dark:text-slate-400 font-medium">
                {activeRole.sampleTicket.owner}
              </span>
            </div>
          </div>

          <p className="text-[14px] font-bold text-slate-900 dark:text-white">
            {activeRole.sampleTicket.title}
          </p>

          {/* Horizontal Workflow Stepper */}
          <div
            dir="ltr"
            className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1"
            aria-label="مراحل سير العمل للبطاقة"
          >
            {activeRole.sampleTicket.workflowSteps.map((step, sIdx) => {
              const isDone = sIdx < activeRole.sampleTicket.activeStepIndex;
              const isActive = sIdx === activeRole.sampleTicket.activeStepIndex;
              return (
                <div
                  key={step}
                  className={`px-2.5 py-2 rounded-lg border text-center text-[11.5px] font-mono font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#0052CC] border-[#0052CC] text-white'
                      : isDone
                      ? 'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {step}
                </div>
              );
            })}
          </div>
        </div>

        {/* Concrete Real-World Value List */}
        <ul className="space-y-2">
          {activeRole.realWorldImpact.map((point, idx) => (
            <li
              key={idx}
              className="flex items-start gap-2.5 text-[13.5px] text-slate-700 dark:text-slate-300 leading-[1.8]"
            >
              <CheckCircle2
                className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1"
                strokeWidth={1.9}
              />
              <span>
                <BilingualText text={point} />
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

/**
 * Combined wrapper rendering both flagship interactive widgets inside Lesson #1.
 */
export const IntroInteractiveWidgets: React.FC = () => (
  <div className="space-y-6">
    <ChaosVsJiraWidget />
    <RealWorldRolesWidget />
  </div>
);
