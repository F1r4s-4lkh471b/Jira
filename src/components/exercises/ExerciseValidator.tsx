import React from 'react';
import { CheckCircle2, XCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useJiraState } from '../../context/JiraStateContext';
import { BilingualText } from '../common/BilingualText';

export const ExerciseValidator: React.FC = () => {
  const {
    state,
    curriculum,
    currentModuleValidation,
    setActiveModuleId,
  } = useJiraState();

  const { rules, passedCount, totalCount, allPassed } = currentModuleValidation;

  // Determine next module in curriculum order
  const currentIdx = curriculum.modules.findIndex(
    (m) => m.id === state.activeModuleId
  );
  const nextModuleId =
    currentIdx >= 0 && currentIdx < curriculum.modules.length - 1
      ? curriculum.modules[currentIdx + 1].id
      : currentIdx === curriculum.modules.length - 1
      ? curriculum.capstone_project.id
      : null;

  return (
    <div
      data-testid="exercise-validator"
      className="bg-slate-900/95 border border-slate-700/90 rounded-xl p-3.5 flex flex-col justify-between shadow-sm"
    >
      <div>
        <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#60A5FA] shrink-0" />
            <h3 className="text-xs font-bold text-white">
              التمرين العملي (التحقق التلقائي)
            </h3>
          </div>
          <span
            className={`text-xs font-bold font-mono tabular-nums px-2 py-0.5 rounded-md ${
              allPassed
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}
          >
            {passedCount} / {totalCount} مكتمل
          </span>
        </div>

        <ul
          className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5"
          aria-label="قائمة متطلبات التمرين"
        >
          {rules.map((rule) => (
            <li
              key={rule.key}
              className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs border transition-colors ${
                rule.passed
                  ? 'bg-emerald-950/40 border-emerald-700/50 text-emerald-200'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-300'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {rule.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-4 h-4 text-slate-500 shrink-0" />
                )}
                <span className="font-medium leading-snug">
                  <BilingualText
                    text={rule.label}
                    badgeClassName="font-mono text-[11px] px-1 py-0.2 rounded bg-black/25 text-current inline-block mx-0.5"
                  />
                </span>
              </div>
              <span
                className={`text-[11px] font-bold whitespace-nowrap shrink-0 px-1.5 py-0.5 rounded ${
                  rule.passed
                    ? 'text-emerald-300 bg-emerald-500/15'
                    : 'text-slate-400 bg-slate-800'
                }`}
              >
                {rule.passed ? 'اجتاز' : 'قيد الانتظار'}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {allPassed && (
        <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between gap-2 bg-emerald-950/60 border border-emerald-700/40 px-3 py-2 rounded-lg">
          <span className="text-xs font-bold text-emerald-300">
            أحسنت! اكتملت جميع متطلبات الوحدة بنجاح.
          </span>
          {nextModuleId && (
            <button
              type="button"
              onClick={() => setActiveModuleId(nextModuleId)}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>الانتقال للدرس التالي</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
