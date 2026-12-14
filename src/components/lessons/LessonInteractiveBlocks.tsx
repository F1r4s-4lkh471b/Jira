import React, { useState, useEffect } from 'react';
import {
  Check,
  BookmarkCheck,
  ChevronDown,
  Table2,
  LayoutGrid,
} from 'lucide-react';
import { BilingualText } from '../common/BilingualText';

interface InteractiveTakeawaysCardProps {
  lessonKey: string;
  items: string[];
}

/**
 * Interactive self-check card for "خلاصة الدرس".
 * Lets learners click individual takeaway points for tactile progress feedback
 * (strictly exploratory UI — NO quizzes or grading).
 */
export const InteractiveTakeawaysCard: React.FC<
  InteractiveTakeawaysCardProps
> = ({ lessonKey, items }) => {
  const [checkedIndices, setCheckedIndices] = useState<number[]>([]);

  useEffect(() => {
    setCheckedIndices([]);
  }, [lessonKey]);

  const toggleIndex = (idx: number) => {
    setCheckedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  const checkedCount = checkedIndices.length;
  const allChecked = items.length > 0 && checkedCount === items.length;

  return (
    <section
      data-testid="lesson-key-takeaways"
      aria-label="خلاصة الدرس"
      className="rounded-xl border border-slate-200/85 dark:border-slate-700 bg-slate-50/75 dark:bg-slate-900/55 px-5 py-4 sm:py-5 space-y-3 transition-colors"
    >
      {/* Header Row with Subtle Local Counter */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[13.5px] font-bold text-slate-900 dark:text-white">
          <span className="w-6 h-6 rounded-md bg-emerald-500/12 dark:bg-emerald-400/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <BookmarkCheck className="w-3.5 h-3.5" strokeWidth={1.9} />
          </span>
          <span>خلاصة الدرس</span>
        </div>

        <span
          data-testid="takeaways-check-counter"
          className={`inline-flex items-center gap-1.5 text-[11.5px] font-medium tabular-nums transition-colors ${
            allChecked
              ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {checkedCount > 0 ? (
            <span>
              {checkedCount}/{items.length}{' '}
              {allChecked ? 'تم استيعابها بالكامل' : 'تم استيعابها'}
            </span>
          ) : (
            <span>انقر على أي نقطة لتأكيد استيعابها</span>
          )}
        </span>
      </div>

      {/* Interactive Checkable List */}
      <ul className="space-y-1.5">
        {items.map((text, idx) => {
          const isChecked = checkedIndices.includes(idx);
          return (
            <li key={idx}>
              <button
                type="button"
                aria-pressed={isChecked}
                data-testid={`takeaways-item-${idx}`}
                onClick={() => toggleIndex(idx)}
                className={`group w-full text-right flex items-start gap-3 px-2.5 py-2 -mx-2.5 rounded-lg transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/40 select-none ${
                  isChecked
                    ? 'bg-emerald-500/[0.07] dark:bg-emerald-500/[0.11]'
                    : 'hover:bg-white/85 dark:hover:bg-slate-800/60'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-1 border transition-colors duration-150 motion-reduce:transition-none ${
                    isChecked
                      ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 group-hover:border-emerald-500'
                  }`}
                >
                  {isChecked ? (
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  ) : (
                    <span className="font-mono text-[10.5px] font-bold tabular-nums">
                      {idx + 1}
                    </span>
                  )}
                </span>

                <span
                  className={`text-[14px] sm:text-[14.5px] leading-[1.8] transition-colors ${
                    isChecked
                      ? 'text-slate-900 dark:text-slate-100'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <BilingualText text={text} disableTooltips />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};

interface InteractiveComparisonBlockProps {
  lessonKey: string;
  title: string;
  headers: string[];
  rows: string[][];
}

/**
 * Interactive upgrade for comparison tables: lets learners toggle cleanly between
 * full scannable Table View and focused interactive Card Explorer View.
 */
export const InteractiveComparisonBlock: React.FC<
  InteractiveComparisonBlockProps
> = ({ lessonKey, title, headers, rows }) => {
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [selectedRowIdx, setSelectedRowIdx] = useState(0);

  useEffect(() => {
    setViewMode('table');
    setSelectedRowIdx(0);
  }, [lessonKey]);

  const safeRowIdx = Math.min(selectedRowIdx, Math.max(0, rows.length - 1));
  const activeRow = rows[safeRowIdx] || [];

  return (
    <section
      data-testid="interactive-comparison-block"
      className="space-y-3 pt-1"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h3 className="text-[15.5px] font-semibold tracking-tight text-slate-900 dark:text-white">
          <BilingualText text={title} disableTooltips />
        </h3>

        {rows.length >= 2 && (
          <div
            role="tablist"
            aria-label="طريقة عرض المقارنة"
            className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/85 dark:border-slate-600 select-none"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'table'}
              data-testid="comparison-view-table"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] border border-slate-200/70 dark:border-slate-600'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              <span>جدول</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'cards'}
              data-testid="comparison-view-cards"
              onClick={() => setViewMode('cards')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11.5px] font-semibold transition-colors cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-white dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] border border-slate-200/70 dark:border-slate-600'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 border border-transparent'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>استكشاف تفاعلي</span>
            </button>
          </div>
        )}
      </div>

      {viewMode === 'table' ? (
        <div className="rounded-xl border border-slate-200/85 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-900/35">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-[13.5px] border-collapse">
              <thead>
                <tr className="bg-slate-50/90 dark:bg-slate-900/80 border-b border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-200">
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-4 py-3 font-semibold whitespace-nowrap border-l border-slate-200/65 dark:border-slate-700 last:border-l-0"
                    >
                      <BilingualText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/65 dark:divide-slate-700">
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50 transition-colors duration-150"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-3 leading-[1.75] border-l border-slate-200/55 dark:border-slate-700 last:border-l-0 ${
                          cIdx === 0
                            ? 'font-semibold text-slate-900 dark:text-white bg-slate-50/45 dark:bg-slate-900/40'
                            : 'text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <BilingualText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div
          data-testid="comparison-cards-panel"
          className="rounded-xl border border-slate-200/85 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/45 p-4 space-y-3.5"
        >
          {/* Row Selector Tabs */}
          <div className="flex flex-wrap gap-1.5 select-none">
            {rows.map((row, rIdx) => {
              const active = rIdx === safeRowIdx;
              return (
                <button
                  key={rIdx}
                  type="button"
                  data-testid={`comparison-row-tab-${rIdx}`}
                  onClick={() => setSelectedRowIdx(rIdx)}
                  className={`px-3 py-1.5 rounded-lg text-[12.5px] font-semibold border transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'bg-[#0052CC] border-[#0052CC] text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200/85 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:border-[#0052CC]/45 dark:hover:border-slate-500'
                  }`}
                >
                  <BilingualText text={row[0] || ''} disableTooltips />
                </button>
              );
            })}
          </div>

          {/* Focused Attribute Comparison Cards */}
          <div
            key={safeRowIdx}
            className="grid grid-cols-1 sm:grid-cols-2 gap-3"
          >
            {headers.slice(1).map((header, hOffset) => {
              const cellValue = activeRow[hOffset + 1] || '';
              return (
                <div
                  key={hOffset}
                  className="rounded-xl border border-slate-200/85 dark:border-slate-700 bg-white dark:bg-slate-900/85 p-4 space-y-1.5"
                >
                  <div className="text-[12px] font-semibold text-[#0052CC] dark:text-[#79B8FF]">
                    <BilingualText text={header} disableTooltips />
                  </div>
                  <p className="text-[14px] text-slate-700 dark:text-slate-200 leading-[1.8]">
                    <BilingualText text={cellValue} />
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

interface CollapsibleInsightCardProps {
  lessonKey: string;
  tone: 'emerald' | 'amber' | 'blue';
  icon: React.ReactNode;
  title: string;
  badgeText?: string;
  children: React.ReactNode;
}

/**
 * Refined collapsible editorial callout for Real-World Scenarios, Common Mistakes,
 * and Pro Tips. Expanded by default for immediate readability, collapsible on click.
 */
export const CollapsibleInsightCard: React.FC<CollapsibleInsightCardProps> = ({
  lessonKey,
  tone,
  icon,
  title,
  badgeText,
  children,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    setIsOpen(true);
  }, [lessonKey]);

  const toneStyles = {
    emerald: {
      wrapper:
        'border border-slate-200/85 dark:border-slate-700 border-r-[3px] border-r-emerald-500 dark:border-r-emerald-400 bg-emerald-500/[0.035] dark:bg-emerald-500/[0.06]',
      title: 'text-emerald-700 dark:text-emerald-400',
    },
    amber: {
      wrapper:
        'border border-slate-200/85 dark:border-slate-700 border-r-[3px] border-r-amber-500 dark:border-r-amber-400 bg-amber-500/[0.04] dark:bg-amber-400/[0.06]',
      title: 'text-amber-800 dark:text-amber-300',
    },
    blue: {
      wrapper:
        'border border-slate-200/85 dark:border-slate-700 border-r-[3px] border-r-[#0052CC] dark:border-r-[#579DFF] bg-[#0052CC]/[0.03] dark:bg-[#579DFF]/[0.06]',
      title: 'text-[#0052CC] dark:text-[#79B8FF]',
    },
  }[tone];

  return (
    <aside
      data-testid={`collapsible-insight-${tone}`}
      className={`rounded-xl overflow-hidden transition-colors duration-150 ${toneStyles.wrapper}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-right cursor-pointer hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0052CC]/35 select-none"
      >
        <div
          className={`flex items-center gap-2 text-[13px] font-semibold ${toneStyles.title}`}
        >
          {icon}
          <span>{title}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-[11.5px] text-slate-500 dark:text-slate-400">
          {!isOpen && badgeText && <span>{badgeText}</span>}
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 motion-reduce:transition-none ${
              isOpen ? 'rotate-180' : 'rotate-0'
            }`}
            strokeWidth={1.8}
          />
        </div>
      </button>

      {isOpen && <div className="px-5 pb-4 pt-0.5">{children}</div>}
    </aside>
  );
};
