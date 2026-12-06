import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  BookMarked,
  Terminal,
  Copy,
  Check,
} from 'lucide-react';
import {
  JIRA_GLOSSARY_TERMS,
  JQL_FIELDS_REF,
  JQL_OPERATORS_REF,
  JQL_EXAMPLE_QUERIES,
} from '../../data/glossaryAndJqlData';

interface GlossaryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'glossary' | 'jql'>('glossary');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedJql, setCopiedJql] = useState<string | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredGlossary = useMemo(() => {
    if (!normalizedQuery) return JIRA_GLOSSARY_TERMS;
    return JIRA_GLOSSARY_TERMS.filter(
      (item) =>
        item.term.toLowerCase().includes(normalizedQuery) ||
        item.arabicTitle.toLowerCase().includes(normalizedQuery) ||
        item.definition.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredFields = useMemo(() => {
    if (!normalizedQuery) return JQL_FIELDS_REF;
    return JQL_FIELDS_REF.filter(
      (f) =>
        f.field.toLowerCase().includes(normalizedQuery) ||
        f.meaning.toLowerCase().includes(normalizedQuery) ||
        f.exampleValues.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredOperators = useMemo(() => {
    if (!normalizedQuery) return JQL_OPERATORS_REF;
    return JQL_OPERATORS_REF.filter(
      (op) =>
        op.operator.toLowerCase().includes(normalizedQuery) ||
        op.meaning.toLowerCase().includes(normalizedQuery) ||
        op.usage.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  const filteredExamples = useMemo(() => {
    if (!normalizedQuery) return JQL_EXAMPLE_QUERIES;
    return JQL_EXAMPLE_QUERIES.filter(
      (ex) =>
        ex.title.toLowerCase().includes(normalizedQuery) ||
        ex.description.toLowerCase().includes(normalizedQuery) ||
        ex.jql.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  if (!isOpen) return null;

  const handleCopyQuery = (jql: string) => {
    try {
      navigator.clipboard?.writeText(jql);
    } catch {
      // Ignore clipboard permission errors in sandboxed iframes
    }
    setCopiedJql(jql);
    setTimeout(() => {
      setCopiedJql((prev) => (prev === jql ? null : prev));
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="القاموس ومرجع JQL السريع"
        data-testid="glossary-jql-drawer"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl h-full bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 border-r border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col select-none"
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#0C66E4]/15 text-[#0C66E4] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
              <BookMarked className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                القاموس ومرجع JQL السريع
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                دليلك المرجعي السريع لمصطلحات Jira Cloud وبناء استعلامات البحث
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق القاموس ومرجع JQL"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Segmented Tabs Bar */}
        <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 space-y-3">
          {/* Live Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن مصطلح (مثل Epic, Sprint, Velocity) أو حقل JQL..."
              aria-label="بحث في القاموس ومرجع JQL"
              data-testid="glossary-search-input"
              className="w-full pr-10 pl-9 py-2 text-xs sm:text-sm rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-[#0C66E4]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="مسح البحث"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Two Tabs: قاموس المصطلحات | مرجع JQL السريع */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setActiveTab('glossary')}
              data-testid="tab-glossary"
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'glossary'
                  ? 'bg-white dark:bg-[#0C66E4] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>قاموس المصطلحات ({filteredGlossary.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('jql')}
              data-testid="tab-jql-cheatsheet"
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'jql'
                  ? 'bg-white dark:bg-[#0C66E4] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>مرجع JQL السريع (JQL Cheat Sheet)</span>
            </button>
          </div>
        </div>

        {/* Drawer Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {activeTab === 'glossary' ? (
            filteredGlossary.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-500 dark:text-slate-400">
                لا توجد مصطلحات مطابقة لبحثك "{searchQuery}".
              </div>
            ) : (
              <div className="space-y-3">
                {filteredGlossary.map((item) => (
                  <article
                    key={item.term}
                    data-testid={`glossary-term-${item.term}`}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#0C66E4]/15 text-[#0C66E4] dark:text-[#60A5FA]"
                        >
                          {item.term}
                        </span>
                        <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                          {item.arabicTitle}
                        </h3>
                      </div>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {item.category}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {item.definition}
                    </p>

                    <div className="text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-800/80">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        مثال عملي:{' '}
                      </span>
                      <span>{item.example}</span>
                    </div>
                  </article>
                ))}
              </div>
            )
          ) : (
            <div className="space-y-6">
              {/* 1. Common JQL Fields Table */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  1. الحقول الأكثر استخداماً في JQL (Fields)
                </h3>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <table className="w-full text-right text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                        <th className="py-2.5 px-3 font-bold">الحقل (Field)</th>
                        <th className="py-2.5 px-3 font-bold">الوظيفة</th>
                        <th className="py-2.5 px-3 font-bold">أمثلة للقيم</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950/60">
                      {filteredFields.map((f) => (
                        <tr key={f.field}>
                          <td className="py-2.5 px-3 font-mono font-bold text-[#0C66E4] dark:text-[#60A5FA]" dir="ltr">
                            {f.field}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                            {f.meaning}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                            {f.exampleValues}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 2. Common JQL Operators Table */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  2. المعاملات المنطقية ومعاملات المقارنة (Operators)
                </h3>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <table className="w-full text-right text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                        <th className="py-2.5 px-3 font-bold">المعامل</th>
                        <th className="py-2.5 px-3 font-bold">المعنى</th>
                        <th className="py-2.5 px-3 font-bold">مثال</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950/60">
                      {filteredOperators.map((op) => (
                        <tr key={op.operator}>
                          <td className="py-2.5 px-3 font-mono font-bold text-emerald-600 dark:text-emerald-400" dir="ltr">
                            {op.operator}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700 dark:text-slate-300">
                            {op.meaning}
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400" dir="ltr">
                            {op.usage}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* 3. Ready-to-Copy Example Queries */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                  3. استعلامات JQL جاهزة للنسخ والتجربة
                </h3>
                <div className="space-y-2.5">
                  {filteredExamples.map((ex) => {
                    const isCopied = copiedJql === ex.jql;
                    return (
                      <div
                        key={ex.jql}
                        className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {ex.title}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyQuery(ex.jql)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                          >
                            {isCopied ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  تم النسخ
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>نسخ الاستعلام</span>
                              </>
                            )}
                          </button>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">
                          {ex.description}
                        </p>
                        <pre
                          dir="ltr"
                          className="p-2.5 rounded-lg bg-slate-900 text-[#93C5FD] font-mono text-xs overflow-x-auto"
                        >
                          {ex.jql}
                        </pre>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
};
