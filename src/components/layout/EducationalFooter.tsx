import React from 'react';

/**
 * Minimal, unobtrusive single-row educational disclaimer footer.
 * Rendered ONLY on the Lessons and Glossary views (never inside the full-height Simulator).
 */
export const EducationalFooter: React.FC = () => {
  return (
    <footer
      dir="rtl"
      data-testid="educational-footer"
      className="mt-10 border-t border-slate-200 dark:border-slate-700 bg-transparent px-5 sm:px-8 py-5 text-center"
    >
      <p className="text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-400">
        <span dir="ltr" className="font-latin font-semibold text-slate-600 dark:text-slate-300">
          Jira Lab
        </span>{' '}
        — منصة تعليمية تفاعلية مستقلة للتدريب العملي على{' '}
        <span dir="ltr" className="font-latin">
          Jira
        </span>
        ، غير تابعة لشركة{' '}
        <span dir="ltr" className="font-latin">
          Atlassian
        </span>
        .
      </p>
    </footer>
  );
};
