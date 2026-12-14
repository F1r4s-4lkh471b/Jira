import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  BookOpen,
  Search,
  X,
  BookMarked,
  RotateCcw,
} from 'lucide-react';
import {
  GLOSSARY_CATEGORIES,
  GlossaryCategoryId,
  JIRA_GLOSSARY_TERMS,
} from '../../data/glossaryAndJqlData';
import {
  GlossaryCategoryFilter,
  countGlossaryTermsByCategory,
  filterGlossaryTerms,
} from '../../utils/glossaryFilter';
import { EducationalFooter } from '../layout/EducationalFooter';

interface GlossaryPageProps {
  initialSearchTerm?: string;
  onBackToLessons: () => void;
  onSelectLesson: (moduleId: string, lessonId: string) => void;
}

const CATEGORY_BADGE_STYLES: Record<GlossaryCategoryId, string> = {
  core: 'bg-[#0052CC]/[0.07] dark:bg-[#579DFF]/[0.12] text-[#0052CC] dark:text-[#79B8FF] border-[#0052CC]/20 dark:border-[#579DFF]/30',
  agile:
    'bg-emerald-500/[0.08] dark:bg-emerald-500/[0.12] text-emerald-700 dark:text-emerald-300 border-emerald-500/20 dark:border-emerald-500/30',
  'search-planning':
    'bg-indigo-500/[0.08] dark:bg-indigo-500/[0.14] text-indigo-700 dark:text-indigo-300 border-indigo-500/20 dark:border-indigo-500/30',
  'collaboration-automation':
    'bg-amber-500/[0.09] dark:bg-amber-500/[0.13] text-amber-800 dark:text-amber-300 border-amber-500/25 dark:border-amber-500/30',
};

export const GlossaryPage: React.FC<GlossaryPageProps> = ({
  initialSearchTerm = '',
  onBackToLessons,
  onSelectLesson,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchTerm);
  const [selectedCategory, setSelectedCategory] =
    useState<GlossaryCategoryFilter>('all');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setSearchQuery(initialSearchTerm);
    if (initialSearchTerm.trim()) {
      setSelectedCategory('all');
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      });
    }
    scrollContainerRef.current?.scrollTo(0, 0);
  }, [initialSearchTerm]);

  const categoryCounts = useMemo(
    () => countGlossaryTermsByCategory(JIRA_GLOSSARY_TERMS, searchQuery),
    [searchQuery]
  );

  const filteredTerms = useMemo(
    () =>
      filterGlossaryTerms(JIRA_GLOSSARY_TERMS, searchQuery, selectedCategory),
    [searchQuery, selectedCategory]
  );

  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedCategory !== 'all';

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    searchInputRef.current?.focus();
  };

  return (
    <main
      ref={scrollContainerRef}
      dir="rtl"
      data-testid="glossary-standalone-page"
      aria-label="قاموس مصطلحات Jira"
      className="flex-1 h-full overflow-y-auto overflow-x-hidden bg-white dark:bg-[#0B0F19] text-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-150"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-7 sm:pt-9 pb-16">
        {/* Minimal Documentation Page Header */}
        <header className="pb-6 border-b border-slate-200/80 dark:border-slate-700 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              data-testid="glossary-back-to-lessons-btn"
              onClick={onBackToLessons}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12.5px] font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-600 dark:hover:border-slate-500 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5 text-[#0052CC] dark:text-[#79B8FF] shrink-0" />
              <span>العودة إلى الدروس</span>
            </button>

            <div
              data-testid="glossary-term-counter"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[12px] font-medium text-slate-600 dark:text-slate-300 tabular-nums"
            >
              <BookMarked className="w-3.5 h-3.5 text-[#0052CC] dark:text-[#79B8FF] shrink-0" />
              <span>
                {hasActiveFilters
                  ? `يعرض ${filteredTerms.length} من ${JIRA_GLOSSARY_TERMS.length} مصطلحاً`
                  : `${JIRA_GLOSSARY_TERMS.length} مصطلحاً أساسياً`}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-950 dark:text-white leading-tight">
              قاموس مصطلحات{' '}
              <span dir="ltr" className="font-latin inline-block">
                Jira
              </span>
            </h1>
            <p className="text-[14.5px] sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              مرجعك العملي السريع لأهم مصطلحات{' '}
              <span dir="ltr" className="font-latin font-medium inline-block">
                Jira Cloud
              </span>{' '}
              الحديثة المرتبطة مباشرةً بدروس ومحاكي{' '}
              <span dir="ltr" className="font-latin font-medium inline-block">
                Jira Lab
              </span>
              .
            </p>
          </div>
        </header>

        {/* Sticky Filter & Instant Search Bar */}
        <div className="sticky top-0 z-20 -mx-5 sm:-mx-8 px-5 sm:px-8 py-4 bg-white/95 dark:bg-[#0B0F19]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-700 space-y-3">
          {/* Instant Search Input */}
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 dark:text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.8}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث بالمصطلح الإنجليزي أو العربي أو التعريف (مثل: Epic, Sprint, JQL, خلل برمجي)..."
              aria-label="بحث في قاموس مصطلحات Jira"
              data-testid="glossary-search-input"
              className="w-full pr-10 pl-10 py-2.5 text-[13.5px] sm:text-[14px] rounded-xl bg-slate-50/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-950 focus:border-[#0052CC] dark:focus:border-[#579DFF] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="مسح نص البحث"
                data-testid="glossary-clear-search-btn"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Clickable Category Filter Pills with Live Counts */}
          <div
            role="tablist"
            aria-label="تصفية المصطلحات حسب الفئة"
            className="flex flex-wrap items-center gap-2 select-none"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              data-testid="glossary-category-all"
              onClick={() => setSelectedCategory('all')}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'all'
                  ? 'bg-[#0052CC] text-white border-[#0052CC]'
                  : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:border-slate-500'
              }`}
            >
              <span>الكل</span>
              <span
                dir="ltr"
                className={`font-mono text-[11px] px-1.5 py-0.2 rounded tabular-nums ${
                  selectedCategory === 'all'
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {categoryCounts.all}
              </span>
            </button>

            {GLOSSARY_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`glossary-category-${cat.id}`}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[12.5px] font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#0052CC] text-white border-[#0052CC]'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 dark:hover:border-slate-500'
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    dir="ltr"
                    className={`font-mono text-[11px] px-1.5 py-0.2 rounded tabular-nums ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {categoryCounts[cat.id]}
                  </span>
                </button>
              );
            })}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] font-medium text-slate-500 dark:text-slate-400 hover:text-[#0052CC] dark:hover:text-[#79B8FF] transition-colors cursor-pointer mr-auto"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>إعادة ضبط</span>
              </button>
            )}
          </div>
        </div>

        {/* Term Cards Grid or Clean Empty State */}
        <section className="pt-6" aria-label="نتائج القاموس">
          {filteredTerms.length === 0 ? (
            <div
              data-testid="glossary-empty-state"
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 px-6 py-14 text-center space-y-4"
            >
              <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 flex items-center justify-center mx-auto text-slate-400 dark:text-slate-400">
                <Search className="w-5 h-5" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h2 className="text-[15.5px] font-bold text-slate-900 dark:text-white">
                  لم نجد مصطلحات مطابقة لبحثك
                </h2>
                <p className="text-[13.5px] text-slate-600 dark:text-slate-400">
                  جرّب البحث بكلمة أخرى بالإنجليزية أو العربية، أو أعد عرض جميع الفئات.
                </p>
              </div>
              <button
                type="button"
                data-testid="glossary-clear-filters-btn"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold bg-[#0052CC] hover:bg-[#0747A6] text-white transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>مسح البحث والفلاتر</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTerms.map((item) => (
                <article
                  key={item.id}
                  data-testid={`glossary-term-card-${item.id}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 bg-white dark:bg-slate-900/65 p-5 flex flex-col justify-between gap-4 transition-colors duration-150"
                >
                  <div className="space-y-3">
                    {/* Top Row: Prominent English Term Badge + Category Tag */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        dir="ltr"
                        className="inline-flex items-center font-mono text-[13px] font-bold px-2.5 py-1 rounded-lg bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.14] border border-[#0052CC]/20 dark:border-[#579DFF]/30 text-[#0052CC] dark:text-[#79B8FF]"
                      >
                        {item.term}
                      </span>

                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${CATEGORY_BADGE_STYLES[item.categoryId]}`}
                      >
                        {item.categoryLabel}
                      </span>
                    </div>

                    {/* Arabic Title & Practical Definition */}
                    <div className="space-y-1.5">
                      <h2 className="text-[15.5px] font-bold text-slate-950 dark:text-white leading-snug">
                        {item.arabicTitle}
                      </h2>
                      <p className="text-[13.5px] sm:text-[14px] text-slate-600 dark:text-slate-300 leading-[1.8]">
                        {item.definition}
                      </p>
                    </div>
                  </div>

                  {/* Bottom Inset Practical Example & Verified Related Lesson Link */}
                  <div className="space-y-2.5 pt-1">
                    <div className="rounded-lg bg-slate-50/90 dark:bg-slate-950/65 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2.5 space-y-2">
                      <p className="text-[12.5px] sm:text-[13px] text-slate-700 dark:text-slate-300 leading-[1.7]">
                        <span className="font-bold text-slate-900 dark:text-slate-100 ml-1">
                          مثال عملي:
                        </span>
                        {item.example}
                      </p>
                      {item.exampleCode && (
                        <div
                          dir="ltr"
                          className="font-mono text-[11.5px] font-medium text-[#0052CC] dark:text-[#79B8FF] bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 rounded-md px-2.5 py-1.5 overflow-x-auto whitespace-nowrap"
                        >
                          {item.exampleCode}
                        </div>
                      )}
                    </div>

                    {item.relatedLesson && (
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          data-testid={`glossary-lesson-link-${item.id}`}
                          onClick={() =>
                            onSelectLesson(
                              item.relatedLesson!.moduleId,
                              item.relatedLesson!.lessonId
                            )
                          }
                          className="group inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#0052CC] dark:text-[#79B8FF] hover:text-[#0747A6] dark:hover:text-[#93C5FD] transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5 shrink-0" />
                          <span>{item.relatedLesson.label}</span>
                          <ArrowLeft className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-x-0.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
      <EducationalFooter />
    </main>
  );
};
