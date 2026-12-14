import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Circle,
  Copy,
  Check,
  ChevronDown,
  ChevronLeft,
  HelpCircle,
  ExternalLink,
  RotateCcw,
  Eye,
  Compass,
} from 'lucide-react';
import {
  CAPSTONE_REALWORLD_STEPS,
  CAPSTONE_REALWORLD_STORAGE_KEY,
  RealWorldCapstoneStep,
} from '../../data/capstoneRealWorldSteps';
import { BilingualText } from '../common/BilingualText';

function loadCheckedStepIds(): string[] {
  try {
    const raw = localStorage.getItem(CAPSTONE_REALWORLD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export const CapstoneRealWorldGuide: React.FC = () => {
  const [checkedStepIds, setCheckedStepIds] = useState<string[]>(() =>
    loadCheckedStepIds()
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openTroubleByStep, setOpenTroubleByStep] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    try {
      localStorage.setItem(
        CAPSTONE_REALWORLD_STORAGE_KEY,
        JSON.stringify(checkedStepIds)
      );
    } catch {
      // Ignore quota errors
    }
  }, [checkedStepIds]);

  const toggleStepChecked = (stepId: string) => {
    setCheckedStepIds((prev) =>
      prev.includes(stepId)
        ? prev.filter((id) => id !== stepId)
        : [...prev, stepId]
    );
  };

  const handleResetChecklist = () => {
    setCheckedStepIds([]);
  };

  const handleCopy = (id: string, value: string) => {
    try {
      navigator.clipboard?.writeText(value)?.catch(() => {});
    } catch {
      // Ignore clipboard permission errors in iframe
    }
    setCopiedId(id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  const toggleTroubleshooting = (stepId: string) => {
    setOpenTroubleByStep((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const totalSteps = CAPSTONE_REALWORLD_STEPS.length;
  const completedSteps = CAPSTONE_REALWORLD_STEPS.filter((s) =>
    checkedStepIds.includes(s.id)
  ).length;
  const progressPct =
    totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const isAllComplete = completedSteps === totalSteps;

  return (
    <div
      data-testid="capstone-realworld-guide"
      className="space-y-6"
    >
      {/* Top Progress & Overview Banner */}
      <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0C66E4] dark:text-[#60A5FA]">
              <Compass className="w-4 h-4 shrink-0" />
              <span>دليل التطبيق المباشر خطوة بخطوة على حسابك في Jira Cloud</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              نفّذ سيناريو إطلاق سلة المشتريات{' '}
              <span dir="ltr" className="font-mono text-[#0C66E4] dark:text-[#93C5FD]">
                v2.0
              </span>{' '}
              في موقع Jira الرسمي مباشرة
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              افتح موقع{' '}
              <span
                dir="ltr"
                className="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD]"
              >
                your-domain.atlassian.net
              </span>{' '}
              في نافذة مجاورة، وانسخ القيم الجاهزة بضغطة زر في كل خطوة، ثم ضع علامة اكتمال لتتبع تقدمك الواقعي.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {completedSteps > 0 && (
              <button
                type="button"
                data-testid="reset-realworld-checklist-btn"
                onClick={handleResetChecklist}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 dark:hover:border-slate-500 transition-colors cursor-pointer"
                title="إعادة تصفير قائمة خطوات التحدي الواقعي"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة تصفير القائمة</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Progress Bar for the 7 Real-World Steps */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/90 dark:border-slate-700 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700 dark:text-slate-200">
              تقدمك في التحدي الواقعي على موقع Jira الرسمي
            </span>
            <span
              dir="ltr"
              data-testid="realworld-progress-counter"
              className={`font-mono tabular-nums ${
                isAllComplete
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-[#0C66E4] dark:text-[#60A5FA]'
              }`}
            >
              {completedSteps} / {totalSteps} ({progressPct}%)
            </span>
          </div>

          <div className="h-2.5 w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              data-testid="realworld-progress-bar"
              className={`h-full transition-all duration-300 rounded-full ${
                isAllComplete ? 'bg-emerald-500' : 'bg-[#0C66E4]'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {isAllComplete && (
            <div
              data-testid="realworld-all-complete-banner"
              className="pt-1 flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                أحسنت! أتممت جميع خطوات إطلاق الإصدار v2.0 على موقع Jira Cloud الرسمي بنجاح.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* 7 Structured Interactive Step Cards */}
      <div className="space-y-5">
        {CAPSTONE_REALWORLD_STEPS.map((step: RealWorldCapstoneStep) => {
          const isChecked = checkedStepIds.includes(step.id);
          const isTroubleOpen = Boolean(openTroubleByStep[step.id]);

          return (
            <article
              key={step.id}
              data-testid={`realworld-step-card-${step.stepNumber}`}
              className={`rounded-2xl border transition-all p-5 sm:p-6 space-y-4 shadow-2xs ${
                isChecked
                  ? 'bg-emerald-50/40 dark:bg-emerald-950/20 border-emerald-500/50 dark:border-emerald-600/50'
                  : 'bg-white dark:bg-slate-900/90 border-slate-200 dark:border-slate-700'
              }`}
            >
              {/* Card Header: Interactive Checkbox + Step Number + Step Title */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <button
                    type="button"
                    data-testid={`realworld-step-checkbox-${step.stepNumber}`}
                    aria-pressed={isChecked}
                    aria-label={`تحديد الخطوة ${step.stepNumber} كمكتملة`}
                    onClick={() => toggleStepChecked(step.id)}
                    className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      isChecked
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-[#0C66E4] dark:hover:text-[#60A5FA] border border-slate-300 dark:border-slate-600 dark:hover:border-slate-500'
                    }`}
                  >
                    {isChecked ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
                  </button>

                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#0C66E4]/15 text-[#0C66E4] dark:text-[#60A5FA]">
                        الخطوة {step.stepNumber} من {totalSteps}
                      </span>
                      {isChecked && (
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                          مكتملة ✓
                        </span>
                      )}
                    </div>

                    <h3
                      onClick={() => toggleStepChecked(step.id)}
                      className={`text-base sm:text-lg font-bold leading-snug cursor-pointer ${
                        isChecked
                          ? 'text-emerald-950 dark:text-emerald-100'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      <BilingualText
                        text={step.title}
                        badgeClassName="font-mono text-sm px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                      />
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => toggleStepChecked(step.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
                    isChecked
                      ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border-slate-200 dark:border-slate-600 dark:hover:border-slate-500 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {isChecked ? 'تم التطبيق ✓' : 'تحديد كمكتمل'}
                </button>
              </div>

              {/* Exact Official Jira Cloud UI Navigation Path Badges */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-700 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  <ExternalLink className="w-3.5 h-3.5 text-[#0C66E4] dark:text-[#60A5FA]" />
                  <span>المسار في واجهة Jira الرسمية:</span>
                </span>
                <div
                  dir="ltr"
                  className="flex flex-wrap items-center gap-1.5 text-xs font-mono"
                >
                  {step.uiPath.map((segment, idx) => (
                    <React.Fragment key={idx}>
                      <span className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-600 text-[#0C66E4] dark:text-[#93C5FD] font-semibold">
                        {segment}
                      </span>
                      {idx < step.uiPath.length - 1 && (
                        <span className="text-slate-400 dark:text-slate-500 font-bold">
                          →
                        </span>
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Step Arabic Explanation */}
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <BilingualText
                  text={step.description}
                  badgeClassName="font-mono text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                />
              </p>

              {/* Ready-to-Copy Sample Values (One-Click Copy Buttons with "تم النسخ ✓") */}
              <div className="grid grid-cols-1 gap-2.5">
                {step.copyables.map((item) => {
                  const isCopied = copiedId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          <BilingualText
                            text={item.label}
                            badgeClassName="font-mono text-[11px] text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                          />
                        </div>
                        <div
                          dir={item.isMonospace ? 'ltr' : 'rtl'}
                          className={
                            item.isMonospace
                              ? 'font-mono text-xs sm:text-sm font-bold text-[#0C66E4] dark:text-[#93C5FD] break-all'
                              : 'text-xs sm:text-sm font-bold text-slate-900 dark:text-white'
                          }
                        >
                          {item.value}
                        </div>
                      </div>

                      <button
                        type="button"
                        data-testid={`copy-btn-${item.id}`}
                        onClick={() => handleCopy(item.id, item.value)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors shrink-0 cursor-pointer ${
                          isCopied
                            ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300'
                            : 'bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border-slate-200 dark:border-slate-600 dark:hover:border-slate-500 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span>تم النسخ ✓</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-slate-400" />
                            <span>نسخ</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* "كيف تتأكد أنك نجحت؟" (Visual Verification Box) */}
              <div
                data-testid={`realworld-verify-box-${step.stepNumber}`}
                className="p-3.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-500/35 dark:border-emerald-700/50 flex items-start gap-2.5"
              >
                <Eye className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm leading-relaxed">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300">
                    كيف تتأكد أنك نجحت؟{' '}
                  </span>
                  <span className="text-slate-700 dark:text-slate-200">
                    <BilingualText
                      text={step.verificationCheck}
                      badgeClassName="font-mono text-xs px-1.5 py-0.2 rounded bg-emerald-200/60 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200 inline-block mx-0.5"
                    />
                  </span>
                </div>
              </div>

              {/* "واجهت مشكلة؟" (Collapsible Troubleshooting Accordion) */}
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                <button
                  type="button"
                  data-testid={`realworld-trouble-toggle-${step.stepNumber}`}
                  aria-expanded={isTroubleOpen}
                  onClick={() => toggleTroubleshooting(step.id)}
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:bg-slate-900 flex items-center justify-between gap-2 text-xs font-bold text-amber-700 dark:text-amber-300 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>
                      واجهت مشكلة في هذه الخطوة على موقع Jira الرسمي؟ ({step.troubleshooting.length} حلول سريعة)
                    </span>
                  </div>
                  {isTroubleOpen ? (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronLeft className="w-4 h-4 shrink-0" />
                  )}
                </button>

                {isTroubleOpen && (
                  <div
                    data-testid={`realworld-trouble-content-${step.stepNumber}`}
                    className="p-4 bg-white dark:bg-slate-900/70 border-t border-slate-200 dark:border-slate-700 space-y-3"
                  >
                    {step.troubleshooting.map((tItem, tIdx) => (
                      <div
                        key={tIdx}
                        className="p-3 rounded-lg bg-amber-50/60 dark:bg-amber-950/25 border border-amber-500/30 space-y-1 text-xs leading-relaxed"
                      >
                        <div className="font-bold text-slate-900 dark:text-white">
                          •{' '}
                          <BilingualText
                            text={tItem.question}
                            badgeClassName="font-mono text-[11px] px-1.5 py-0.2 rounded bg-amber-200/60 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 inline-block mx-0.5"
                          />
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 pr-3">
                          <BilingualText
                            text={tItem.answer}
                            badgeClassName="font-mono text-[11px] px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-800 text-[#0C66E4] dark:text-[#93C5FD] inline-block mx-0.5"
                          />
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
