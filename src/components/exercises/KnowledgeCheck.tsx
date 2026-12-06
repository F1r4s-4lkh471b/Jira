import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { KNOWLEDGE_CHECKS_BY_LESSON, QuizQuestion } from '../../data/knowledgeChecksData';
import { useJiraState } from '../../context/JiraStateContext';
import { BilingualText } from '../common/BilingualText';

interface KnowledgeCheckProps {
  lessonId: string;
}

export const KnowledgeCheck: React.FC<KnowledgeCheckProps> = ({ lessonId }) => {
  const { quizAnswers, selectQuizAnswer } = useJiraState();
  const questions: QuizQuestion[] | undefined = KNOWLEDGE_CHECKS_BY_LESSON[lessonId];

  if (!questions || questions.length === 0) return null;

  return (
    <div
      data-testid={`knowledge-check-${lessonId}`}
      className="pt-10 border-t border-slate-200/70 dark:border-slate-800 space-y-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-bold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          اختبر فهمك السريع لهذا الدرس
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          سؤالان تفاعليان لتثبيت المفهوم
        </span>
      </div>

      <div className="space-y-8">
        {questions.map((q, qIdx) => {
          const selectedIdx = quizAnswers[q.id];
          const hasAnswered = typeof selectedIdx === 'number';
          const isCorrect = hasAnswered && selectedIdx === q.correctIndex;

          return (
            <div
              key={q.id}
              data-testid={`quiz-question-${q.id}`}
              className="space-y-3.5"
            >
              <h3 className="text-[15px] font-semibold text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">
                <span className="font-mono text-xs text-slate-400 dark:text-slate-500 ml-2 tabular-nums">
                  {String(qIdx + 1).padStart(2, '0')}.
                </span>
                <BilingualText text={q.question} />
              </h3>

              <div className="grid grid-cols-1 gap-2">
                {q.options.map((opt, optIdx) => {
                  const isThisSelected = selectedIdx === optIdx;
                  const isThisCorrectOption = optIdx === q.correctIndex;

                  let buttonStyle =
                    'bg-transparent border-slate-200/90 dark:border-slate-800 text-[#334155] dark:text-[#CBD5E1] hover:bg-slate-50 dark:hover:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700';

                  if (hasAnswered) {
                    if (isThisSelected && isCorrect) {
                      buttonStyle =
                        'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500/60 text-[#0F172A] dark:text-white font-medium';
                    } else if (isThisSelected && !isCorrect) {
                      buttonStyle =
                        'bg-rose-50/70 dark:bg-rose-950/30 border-rose-500/60 text-[#0F172A] dark:text-white font-medium';
                    } else if (isThisCorrectOption) {
                      buttonStyle =
                        'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-500/40 text-[#334155] dark:text-slate-200';
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      data-testid={`quiz-option-${q.id}-${optIdx}`}
                      onClick={() => selectQuizAnswer(q.id, optIdx)}
                      className={`w-full text-right px-4 py-3 rounded-lg border text-sm transition-colors duration-150 flex items-center justify-between gap-3 cursor-pointer ${buttonStyle}`}
                    >
                      <span className="leading-relaxed">
                        <BilingualText text={opt} />
                      </span>

                      {hasAnswered && isThisSelected && (
                        <span className="shrink-0">
                          {isCorrect ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" strokeWidth={1.5} />
                          )}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Immediate 1-Sentence Arabic Explanation */}
              {hasAnswered && (
                <div
                  data-testid={`quiz-feedback-${q.id}`}
                  className={`border-r-[3px] pr-4 py-2 text-xs sm:text-sm leading-relaxed ${
                    isCorrect
                      ? 'border-emerald-500 text-slate-700 dark:text-slate-300'
                      : 'border-rose-500 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                    {isCorrect ? 'إجابة صحيحة — ' : 'إجابة غير دقيقة — '}
                  </span>
                  <span>{q.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
