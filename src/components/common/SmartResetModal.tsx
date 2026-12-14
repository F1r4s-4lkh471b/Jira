import React from 'react';
import { AlertTriangle, RotateCcw, Trash2, X } from 'lucide-react';

export type ResetActionType = 'exercise' | 'platform' | null;

interface SmartResetModalProps {
  mode: ResetActionType;
  activeUnitTitle?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const SmartResetModal: React.FC<SmartResetModalProps> = ({
  mode,
  activeUnitTitle,
  onConfirm,
  onCancel,
}) => {
  if (!mode) return null;

  const isEntirePlatform = mode === 'platform';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        data-testid="smart-reset-modal"
        aria-label={
          isEntirePlatform
            ? 'تأكيد تصفير المنصة بالكامل'
            : 'تأكيد إعادة تهيئة التمرين الحالي'
        }
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-600 shadow-2xl p-6 space-y-5 select-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isEntirePlatform
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
              }`}
            >
              {isEntirePlatform ? (
                <Trash2 className="w-5 h-5" />
              ) : (
                <RotateCcw className="w-5 h-5" />
              )}
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {isEntirePlatform
                  ? 'تصفير المنصة بالكامل'
                  : 'إعادة تهيئة التمرين الحالي'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                يرجى تأكيد الإجراء قبل المتابعة
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="إغلاق نافذة التأكيد"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {isEntirePlatform ? (
            <>
              <div className="flex items-center gap-2 font-bold text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>تحذير: سيتم مسح جميع البيانات والتقدم</span>
              </div>
              <p>
                سيؤدي هذا الإجراء إلى مسح الذاكرة المحلية بالكامل وإعادة جميع الدروس المكتملة، إجابات اختبارات الفهم، والمشاريع والمهام في المحاكي إلى حالة المصنع الأصلية.
              </p>
            </>
          ) : (
            <>
              <div className="font-bold text-slate-900 dark:text-white">
                {activeUnitTitle || 'التمرين العملي للوحدة الحالية'}
              </div>
              <p>
                سيتم إعادة ضبط بيانات المحاكي الخاصة بتمرين هذه الوحدة فقط لتبدأ حل التمرين من جديد، مع الاحتفاظ بتقدمك في الدروس المكتملة وإجاباتك السابقة.
              </p>
            </>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 dark:border dark:border-slate-600 dark:hover:border-slate-500 transition-colors cursor-pointer"
          >
            إلغاء
          </button>

          <button
            type="button"
            data-testid="confirm-reset-action-btn"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-colors cursor-pointer ${
              isEntirePlatform
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-[#0C66E4] hover:bg-[#0055CC]'
            }`}
          >
            {isEntirePlatform
              ? 'نعم، تصفير المنصة بالكامل'
              : 'نعم، إعادة تهيئة التمرين'}
          </button>
        </div>
      </div>
    </div>
  );
};
