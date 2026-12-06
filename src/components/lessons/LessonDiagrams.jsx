import React from 'react';

/**
 * Module 0 - Diagram A:
 * Step-by-step visual flow of signing up, logging in, and creating a Jira Cloud site
 * (atlassian.com -> Account Auth -> your-team.atlassian.net -> First Project)
 */
export const Module0SignupFlowDiagram = () => (
  <figure
    data-testid="diagram-module-0-signup"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <div className="flex items-center gap-2">
        <span className="px-2.5 py-0.5 rounded bg-[#0C66E4]/25 border border-[#0C66E4]/50 text-[#60A5FA] font-mono text-xs font-bold">
          مخطط توضيحي 1
        </span>
        <h3 className="text-sm font-bold text-white">
          رحلة التسجيل وإنشاء موقع Jira Cloud الرسمي خطوة بخطوة
        </h3>
      </div>
      <span className="text-xs font-mono text-slate-400" dir="ltr">
        Official Atlassian Cloud Onboarding Flow
      </span>
    </div>

    {/* Responsive SVG Pipeline + Cards */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
      {/* Step 1 */}
      <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-3.5 border-2 border-[#0052CC] relative flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="w-6 h-6 rounded-full bg-[#0052CC] text-white text-xs font-bold flex items-center justify-center">
              1
            </span>
            <span
              className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#DEEBFF] text-[#0052CC]"
              dir="ltr"
            >
              Get it free
            </span>
          </div>
          <h4 className="text-xs font-bold text-[#172B4D] mb-1">
            زيارة موقع Jira الرسمي
          </h4>
          <p className="text-[11px] text-[#42526E] leading-relaxed">
            افتح الرابط الرسمي واختر الخطة المجانية (مجانية للأبد حتى 10 مستخدمين).
          </p>
        </div>
        <div
          className="mt-2.5 px-2 py-1 rounded bg-white border border-[#DFE1E6] text-[10px] font-mono text-[#0052CC] font-bold truncate"
          dir="ltr"
        >
          atlassian.com/software/jira
        </div>
      </div>

      {/* Step 2 */}
      <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-3.5 border border-[#DFE1E6] relative flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="w-6 h-6 rounded-full bg-[#0052CC] text-white text-xs font-bold flex items-center justify-center">
              2
            </span>
            <span
              className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-white text-[#42526E] border border-[#DFE1E6]"
              dir="ltr"
            >
              SSO / Email
            </span>
          </div>
          <h4 className="text-xs font-bold text-[#172B4D] mb-1">
            توثيق حساب Atlassian
          </h4>
          <p className="text-[11px] text-[#42526E] leading-relaxed">
            سجّل الدخول بحساب Google أو Microsoft أو بريد العمل وتفعيل رمز التحقق.
          </p>
        </div>
        <div
          className="mt-2.5 px-2 py-1 rounded bg-white border border-[#DFE1E6] text-[10px] font-mono text-[#172B4D] font-semibold truncate"
          dir="ltr"
        >
          id.atlassian.com/signup
        </div>
      </div>

      {/* Step 3 */}
      <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-3.5 border border-[#DFE1E6] relative flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="w-6 h-6 rounded-full bg-[#0052CC] text-white text-xs font-bold flex items-center justify-center">
              3
            </span>
            <span
              className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#E3FCEF] text-[#006644]"
              dir="ltr"
            >
              Cloud Site
            </span>
          </div>
          <h4 className="text-xs font-bold text-[#172B4D] mb-1">
            حجز عنوان موقعك السحابي
          </h4>
          <p className="text-[11px] text-[#42526E] leading-relaxed">
            اختر اسماً فريداً لموقع فريقك السحابي ليكون رابط الدخول الدائم لفريقك.
          </p>
        </div>
        <div
          className="mt-2.5 px-2 py-1 rounded bg-white border border-[#0052CC]/40 text-[10px] font-mono text-[#0052CC] font-bold truncate"
          dir="ltr"
        >
          your-team.atlassian.net
        </div>
      </div>

      {/* Step 4 */}
      <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-3.5 border border-[#DFE1E6] relative flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="w-6 h-6 rounded-full bg-[#006644] text-white text-xs font-bold flex items-center justify-center">
              4
            </span>
            <span
              className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#DFD8FD] text-[#5E4DB2]"
              dir="ltr"
            >
              First Project
            </span>
          </div>
          <h4 className="text-xs font-bold text-[#172B4D] mb-1">
            اختيار القالب وإطلاق المشروع
          </h4>
          <p className="text-[11px] text-[#42526E] leading-relaxed">
            حدّد قالب Scrum أو Kanban وأدخل اسم المشروع ومفتاحه (Key) لبدء العمل فوراً.
          </p>
        </div>
        <div
          className="mt-2.5 px-2 py-1 rounded bg-[#E3FCEF] border border-[#ABF5D1] text-[10px] font-mono text-[#006644] font-bold truncate"
          dir="ltr"
        >
          Ready: Scrum / Kanban Board
        </div>
      </div>
    </div>

    <figcaption className="text-xs text-slate-400 leading-relaxed pt-1">
      ملاحظة هامة: حساب <span dir="ltr" className="font-mono text-slate-200">Atlassian Account</span> هو هويتك الشخصية، ويمكنك من خلاله الوصول إلى موقع واحد أو عدة مواقع <span dir="ltr" className="font-mono text-slate-200">Jira Cloud Sites (*.atlassian.net)</span>.
    </figcaption>
  </figure>
);

/**
 * Module 0 - Diagram B:
 * Annotated Anatomy Map of the Official Jira Cloud Interface with numbered Arabic callouts
 */
export const Module0InterfaceAnatomyDiagram = () => (
  <figure
    data-testid="diagram-module-0-anatomy"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <div className="flex items-center gap-2">
        <span className="px-2.5 py-0.5 rounded bg-[#0C66E4]/25 border border-[#0C66E4]/50 text-[#60A5FA] font-mono text-xs font-bold">
          مخطط توضيحي 2
        </span>
        <h3 className="text-sm font-bold text-white">
          الخريطة التشريحية لواجهة Jira Cloud الرسمية (5 مناطق رئيسية)
        </h3>
      </div>
      <span className="text-xs font-mono text-slate-400" dir="ltr">
        Atlassian Design System (ADS) UI Map
      </span>
    </div>

    {/* Visual Annotated Mockup of Jira Cloud */}
    <div className="bg-white text-[#172B4D] rounded-xl border-2 border-[#DFE1E6] overflow-hidden shadow-inner">
      {/* 1. Mock Top Bar */}
      <div className="h-11 bg-white border-b border-[#DFE1E6] px-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#0052CC] text-white text-[11px] font-bold flex items-center justify-center shadow-xs">
            1
          </span>
          <span className="font-mono font-bold text-[#0052CC]" dir="ltr">
            Jira
          </span>
          <span className="text-[11px] text-[#44546F] hidden sm:inline">
            مشاريعي · الفلاتر · لوحات المعلومات
          </span>
          {/* 2. Create Button Callout */}
          <div className="inline-flex items-center gap-1.5 bg-[#0C66E4] text-white px-2.5 py-1 rounded-[3px] text-[11px] font-bold">
            <span className="w-4 h-4 rounded-full bg-amber-400 text-[#172B4D] text-[10px] font-extrabold flex items-center justify-center">
              2
            </span>
            <span>+ إنشاء مهمة (Create)</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 bg-[#F4F5F7] border border-[#DFE1E6] rounded-[3px] text-[10px] text-[#626F86]">
            بحث في Jira...
          </span>
          <span className="w-6 h-6 rounded-full bg-[#0052CC] text-white text-[10px] font-bold flex items-center justify-center">
            أم
          </span>
        </div>
      </div>

      {/* Mock Body: Sidebar + Main Workspace + Detail Drawer Preview */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[190px] divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[#DFE1E6]">
        {/* 3. Project Sidebar (3 cols) */}
        <div className="md:col-span-3 bg-[#F7F8F9] p-3 space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-[#0052CC] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              3
            </span>
            <span className="text-xs font-bold text-[#172B4D]">
              القائمة الجانبية للمشروع
            </span>
          </div>
          <div className="space-y-1 text-[11px]">
            <div className="text-[10px] font-bold text-[#626F86]">التخطيط (PLANNING)</div>
            <div className="px-2 py-1 rounded-[3px] bg-[#E9F2FF] text-[#0C66E4] font-bold border-r-2 border-[#0C66E4]">
              قائمة الأعمال (Backlog)
            </div>
            <div className="px-2 py-1 text-[#44546F]">اللوحة النشطة (Board)</div>
            <div className="px-2 py-1 text-[#44546F]">الجدول الزمني (Timeline)</div>
            <div className="text-[10px] font-bold text-[#626F86] pt-1">التطوير والإعدادات</div>
            <div className="px-2 py-1 text-[#44546F]">الإصدارات والأتمتة</div>
          </div>
        </div>

        {/* 4. Main Workspace (5 cols) */}
        <div className="md:col-span-5 bg-white p-3 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-[#0052CC] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                4
              </span>
              <span className="text-xs font-bold text-[#172B4D]">
                مساحة العمل الرئيسية (Workspace)
              </span>
            </div>
            <span className="text-[10px] font-mono bg-[#F4F5F7] px-1.5 py-0.5 rounded text-[#44546F]" dir="ltr">
              Board / Backlog
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="bg-[#F7F8F9] p-2 rounded border border-[#DFE1E6] space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-[#626F86]" dir="ltr">
                TO DO (2)
              </div>
              <div className="bg-white p-2 rounded-[3px] shadow-2xs border border-[#DFE1E6] text-[11px] space-y-1">
                <div className="font-semibold text-[#172B4D]">بناء صفحة الدخول</div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#0052CC]" dir="ltr">SHOP-2</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-[#DFE1E6] font-mono text-[10px]">5</span>
                </div>
              </div>
            </div>
            <div className="bg-[#F7F8F9] p-2 rounded border border-[#DFE1E6] space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-[#0052CC]" dir="ltr">
                IN PROGRESS (1)
              </div>
              <div className="bg-white p-2 rounded-[3px] shadow-2xs border border-[#DFE1E6] text-[11px] space-y-1">
                <div className="font-semibold text-[#172B4D]">إصلاح زر الهاتف</div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-[#C9372C]" dir="ltr">SHOP-3</span>
                  <span className="px-1.5 py-0.2 rounded-full bg-[#DFE1E6] font-mono text-[10px]">2</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 5. Issue Detail 2-Column Panel (4 cols) */}
        <div className="md:col-span-4 bg-[#FAFBFC] p-3 space-y-2">
          <div className="flex items-center gap-1.5">
            <span className="w-5 h-5 rounded-full bg-[#006644] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              5
            </span>
            <span className="text-xs font-bold text-[#172B4D]">
              نافذة تفاصيل المهمة (Issue Detail)
            </span>
          </div>
          <div className="bg-white border border-[#DFE1E6] rounded p-2.5 text-[11px] space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-mono font-bold text-[#626F86]" dir="ltr">SHOP-1 / SHOP-2</span>
              <span className="px-1.5 py-0.5 rounded bg-[#E9F2FF] text-[#0055CC] font-mono text-[10px] font-bold" dir="ltr">
                IN PROGRESS
              </span>
            </div>
            <div className="text-[#44546F]">
              تفتح عند النقر على أي بطاقة لتعديل الحقول، إضافة Sub-tasks، ربط الاعتماديات، وكتابة التعليقات.
            </div>
          </div>
        </div>
      </div>
    </div>

    {/* Numbered Legend */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
      {[
        { num: '1', title: 'الشريط العلوي العام', desc: 'التنقل السريع بين المشاريع والفلاتر والبحث.' },
        { num: '2', title: 'زر + إنشاء مهمة', desc: 'إضافة Epic أو Story أو Bug من أي شاشة.' },
        { num: '3', title: 'قائمة أدوات المشروع', desc: 'التبديل بين الـ Backlog واللوحة والـ Timeline.' },
        { num: '4', title: 'مساحة العمل التفاعلية', desc: 'ترتيب المهام وسحب البطاقات بين الأعمدة.' },
        { num: '5', title: 'تفاصيل البطاقة (عمودان)', desc: 'تحرير الوصف والمهام الفرعية والأولوية.' },
      ].map((item) => (
        <div key={item.num} className="bg-slate-950/70 border border-slate-800 rounded-xl p-2.5">
          <div className="flex items-center gap-1.5 font-bold text-white mb-1">
            <span className="w-4 h-4 rounded-full bg-[#0C66E4] text-white text-[10px] flex items-center justify-center">
              {item.num}
            </span>
            <span>{item.title}</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">{item.desc}</p>
        </div>
      ))}
    </div>
  </figure>
);

/**
 * Module 1 Diagram:
 * Visual comparison of Scrum Board (Sprint cycles) vs Kanban Board (Continuous flow + WIP Limits)
 */
export const Module1ScrumVsKanbanDiagram = () => (
  <figure
    data-testid="diagram-module-1"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        مقارنة بصرية: آلية عمل لوحة Scrum مقابل لوحة Kanban
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        Scrum Iterations vs Kanban Continuous Flow
      </span>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Scrum Visual Box */}
      <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-4 border-2 border-[#0052CC] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#0052CC]">
            1. منهجية ولوحة Scrum (دفعات زمنية محددة)
          </span>
          <span className="px-2 py-0.5 rounded bg-[#DEEBFF] text-[#0052CC] font-mono text-[11px] font-bold" dir="ltr">
            Sprint (1-4 Weeks)
          </span>
        </div>
        <svg viewBox="0 0 360 95" className="w-full h-auto bg-white rounded-lg border border-[#DFE1E6] p-2">
          <rect x="12" y="20" width="75" height="55" rx="6" fill="#EBECF0" stroke="#C1C7D0" />
          <text x="49" y="44" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#172B4D">Backlog</text>
          <text x="49" y="60" textAnchor="middle" fontSize="9" fill="#42526E">قائمة الأعمال</text>

          <path d="M95 47 L125 47" stroke="#0052CC" strokeWidth="2" markerEnd="url(#arrowBlue)" />

          <circle cx="165" cy="47" r="30" fill="#DEEBFF" stroke="#0052CC" strokeWidth="2" strokeDasharray="4 2" />
          <text x="165" y="44" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0052CC">Sprint 1</text>
          <text x="165" y="58" textAnchor="middle" fontSize="8" fill="#172B4D">أسبوعان ثابتان</text>

          <path d="M203 47 L233 47" stroke="#0052CC" strokeWidth="2" />

          <rect x="240" y="20" width="105" height="55" rx="6" fill="#E3FCEF" stroke="#006644" />
          <text x="292" y="44" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#006644">Release / Done</text>
          <text x="292" y="60" textAnchor="middle" fontSize="9" fill="#006644">إغلاق السبرنت</text>
        </svg>
        <p className="text-xs text-[#42526E] leading-relaxed">
          لا تدخل المهام إلى اللوحة النشطة إلا بعد التخطيط وبدء السبرنت (<span dir="ltr" className="font-mono font-bold">Start Sprint</span>)، ويتم قياس سرعة الفريق (<span dir="ltr" className="font-mono font-bold">Velocity</span>) بنهاية كل سبرنت.
        </p>
      </div>

      {/* Kanban Visual Box */}
      <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-4 border-2 border-[#006644] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#006644]">
            2. منهجية ولوحة Kanban (تدفق مستمر + WIP Limits)
          </span>
          <span className="px-2 py-0.5 rounded bg-[#E3FCEF] text-[#006644] font-mono text-[11px] font-bold" dir="ltr">
            WIP Limit: Max 3
          </span>
        </div>
        <svg viewBox="0 0 360 95" className="w-full h-auto bg-white rounded-lg border border-[#DFE1E6] p-2">
          <rect x="12" y="14" width="100" height="67" rx="5" fill="#F4F5F7" stroke="#DFE1E6" />
          <text x="62" y="30" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#42526E">TO DO</text>
          <rect x="24" y="38" width="76" height="16" rx="3" fill="#FFFFFF" stroke="#C1C7D0" />
          <rect x="24" y="58" width="76" height="16" rx="3" fill="#FFFFFF" stroke="#C1C7D0" />

          <rect x="128" y="14" width="104" height="67" rx="5" fill="#DEEBFF" stroke="#0052CC" strokeWidth="1.5" />
          <text x="180" y="30" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#0052CC">IN PROGRESS (MAX 2)</text>
          <rect x="140" y="38" width="80" height="16" rx="3" fill="#FFFFFF" stroke="#0052CC" />
          <rect x="140" y="58" width="80" height="16" rx="3" fill="#FFFFFF" stroke="#0052CC" />

          <rect x="248" y="14" width="100" height="67" rx="5" fill="#E3FCEF" stroke="#006644" />
          <text x="298" y="30" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#006644">DONE</text>
          <rect x="260" y="38" width="76" height="16" rx="3" fill="#FFFFFF" stroke="#006644" />
        </svg>
        <p className="text-xs text-[#42526E] leading-relaxed">
          تتدفق المهام باستمرار بدون سبرنتات، ويمنع حد العمل الجاري (<span dir="ltr" className="font-mono font-bold">WIP Limit</span>) سحب مهمة جديدة لعمود <span dir="ltr" className="font-mono">In Progress</span> حتى تكتمل مهمة حالية.
        </p>
      </div>
    </div>
  </figure>
);

/**
 * Module 2 Diagram:
 * Jira Issue Hierarchy Tree Diagram (Epic -> Story / Task / Bug -> Sub-task)
 */
export const Module2HierarchyTreeDiagram = () => (
  <figure
    data-testid="diagram-module-2"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        شجرة التسلسل الهرمي الرسمي لعناصر العمل في Jira (Issue Hierarchy)
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        Level 1: Epic → Level 2: Standard Issues → Level 3: Sub-tasks
      </span>
    </div>

    <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-5 border border-[#DFE1E6] space-y-5">
      {/* Level 1: Epic */}
      <div className="flex flex-col items-center">
        <div className="px-5 py-3 rounded-xl bg-[#DFD8FD] border-2 border-[#5E4DB2] text-[#5E4DB2] shadow-xs max-w-md w-full text-center">
          <div className="text-[11px] font-mono font-bold uppercase" dir="ltr">
            LEVEL 1 · EPIC (المبادرة أو الميزة الكبرى)
          </div>
          <div className="text-sm font-bold text-[#172B4D] mt-0.5">
            مثال: نظام تسجيل الدخول والمصادقة (<span dir="ltr" className="font-mono">SHOP-1</span>)
          </div>
        </div>
        <div className="h-5 w-0.5 bg-[#5E4DB2]" />
        <div className="w-3/4 h-0.5 bg-[#5E4DB2]" />
      </div>

      {/* Level 2: Story, Task, Bug */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-white rounded-xl p-3.5 border-2 border-[#22A06B] shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 rounded bg-[#DCFFF1] text-[#216E4E] font-mono text-xs font-bold" dir="ltr">
              Story (قصة مستخدم)
            </span>
            <span className="font-mono text-xs text-[#626F86]" dir="ltr">SHOP-2</span>
          </div>
          <p className="text-xs font-bold text-[#172B4D]">
            تُكتب من منظور المستخدم النهائي (كمستخدم، أريد...)
          </p>
          <p className="text-[11px] text-[#42526E]">
            ترتبط بالـ Epic عبر حقل <span dir="ltr" className="font-mono font-bold">Epic Link / Parent</span>.
          </p>
        </div>

        <div className="bg-white rounded-xl p-3.5 border-2 border-[#0C66E4] shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 rounded bg-[#E9F2FF] text-[#0C66E4] font-mono text-xs font-bold" dir="ltr">
              Task (مهمة تقنية)
            </span>
            <span className="font-mono text-xs text-[#626F86]" dir="ltr">SHOP-3</span>
          </div>
          <p className="text-xs font-bold text-[#172B4D]">
            عمل هندسي أو إداري داعم للمشروع
          </p>
          <p className="text-[11px] text-[#42526E]">
            مثل إعداد قاعدة البيانات أو تهيئة الخادم السحابي.
          </p>
        </div>

        <div className="bg-white rounded-xl p-3.5 border-2 border-[#E2483D] shadow-2xs space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 rounded bg-[#FFECEB] text-[#C9372C] font-mono text-xs font-bold" dir="ltr">
              Bug (خلل برمجي)
            </span>
            <span className="font-mono text-xs text-[#626F86]" dir="ltr">SHOP-4</span>
          </div>
          <p className="text-xs font-bold text-[#172B4D]">
            عطل أو سلوك غير متوقع يتطلب إصلاحاً
          </p>
          <p className="text-[11px] text-[#42526E]">
            يُحدد له مستوى أولوية واضح (<span dir="ltr" className="font-mono">High / Highest</span>).
          </p>
        </div>
      </div>

      {/* Level 3: Sub-tasks */}
      <div className="bg-white/90 border border-dashed border-[#0052CC] rounded-xl p-3.5">
        <div className="text-xs font-bold text-[#0052CC] mb-2 flex items-center justify-between">
          <span>المستوى 3: المهام الفرعية (Sub-tasks) — تنقسم تحت الـ Story أو الـ Task</span>
          <span className="font-mono text-[11px]" dir="ltr">LEVEL 3 · SUB-TASKS</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div className="px-3 py-2 rounded bg-[#F4F5F7] border border-[#DFE1E6] flex items-center justify-between">
            <span className="font-semibold">1. تصميم واجهة الحقول (UI)</span>
            <span className="font-mono text-[11px] text-[#0052CC]" dir="ltr">Sub-task · SHOP-5</span>
          </div>
          <div className="px-3 py-2 rounded bg-[#F4F5F7] border border-[#DFE1E6] flex items-center justify-between">
            <span className="font-semibold">2. ربط التحقق من البريد وكلمة المرور</span>
            <span className="font-mono text-[11px] text-[#0052CC]" dir="ltr">Sub-task · SHOP-6</span>
          </div>
        </div>
      </div>
    </div>
  </figure>
);

/**
 * Module 3 & 4 Diagram:
 * Agile Lifecycle Flow Diagram (Product Backlog -> Sprint Planning -> To Do -> In Progress -> In Review -> Done -> Complete Sprint)
 */
export const Module3And4AgileLifecycleDiagram = () => (
  <figure
    data-testid="diagram-module-3-4"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        دورة حياة السبرنت الكاملة في Jira: من الـ Backlog حتى إغلاق السبرنت
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        Backlog → Sprint Planning → Active Board → Complete Sprint
      </span>
    </div>

    <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-4 border border-[#DFE1E6] space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white p-3 rounded-lg border border-[#DFE1E6] space-y-1">
          <span className="text-[11px] font-mono font-bold text-[#42526E]" dir="ltr">
            1. PRODUCT BACKLOG
          </span>
          <div className="text-xs font-bold text-[#172B4D]">ترتيب الأولويات والتقدير</div>
          <p className="text-[11px] text-[#42526E]">
            وضع المهام الحرجة في الأعلى وتقدير الجهد بـ <span dir="ltr" className="font-mono font-bold">Story Points (1, 2, 3, 5, 8)</span>.
          </p>
        </div>

        <div className="bg-white p-3 rounded-lg border border-[#0052CC] space-y-1">
          <span className="text-[11px] font-mono font-bold text-[#0052CC]" dir="ltr">
            2. SPRINT PLANNING
          </span>
          <div className="text-xs font-bold text-[#172B4D]">إنشاء السبرنت وكتابة الهدف</div>
          <p className="text-[11px] text-[#42526E]">
            سحب المهام المختارة إلى حاوية السبرنت وتحديد <span dir="ltr" className="font-mono font-bold">Sprint Goal</span> والمدة الزمنية.
          </p>
        </div>

        <div className="bg-[#DEEBFF] p-3 rounded-lg border border-[#0052CC] space-y-1">
          <span className="text-[11px] font-mono font-bold text-[#0052CC]" dir="ltr">
            3. ACTIVE SPRINT BOARD
          </span>
          <div className="text-xs font-bold text-[#172B4D]">تدفق العمل عبر الحالات</div>
          <p className="text-[11px] text-[#172B4D] font-mono" dir="ltr">
            To Do → In Progress → In Review → Done
          </p>
        </div>

        <div className="bg-[#E3FCEF] p-3 rounded-lg border border-[#006644] space-y-1">
          <span className="text-[11px] font-mono font-bold text-[#006644]" dir="ltr">
            4. COMPLETE SPRINT
          </span>
          <div className="text-xs font-bold text-[#006644]">أرشفة المنجز وترحيل المتبقي</div>
          <p className="text-[11px] text-[#006644]">
            تُحفظ مهام <span dir="ltr" className="font-mono font-bold">Done</span> في التقرير، وتعود غير المكتملة للـ <span dir="ltr" className="font-mono font-bold">Backlog</span>.
          </p>
        </div>
      </div>
    </div>
  </figure>
);

/**
 * Module 5 Diagram:
 * Annotated JQL Query Anatomy Diagram breaking down
 * project = "SHOP" AND type = Bug ORDER BY priority DESC
 */
export const Module5JqlAnatomyDiagram = () => (
  <figure
    data-testid="diagram-module-5"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        تشريح جملة استعلام JQL القياسية (Field + Operator + Value + Keyword)
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        JQL Syntax Anatomy
      </span>
    </div>

    {/* Visual Tokenized JQL Bar */}
    <div className="bg-[#172B4D] border border-slate-700 rounded-xl p-4 overflow-x-auto">
      <div className="flex items-center justify-center gap-2 min-w-max font-mono text-xs sm:text-sm" dir="ltr">
        <span className="px-2.5 py-1.5 rounded bg-blue-500/20 border border-blue-400 text-blue-300 font-bold">
          project
        </span>
        <span className="px-2 py-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-300 font-bold">
          =
        </span>
        <span className="px-2.5 py-1.5 rounded bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-bold">
          "SHOP"
        </span>
        <span className="px-2.5 py-1.5 rounded bg-purple-500/20 border border-purple-400 text-purple-300 font-bold">
          AND
        </span>
        <span className="px-2.5 py-1.5 rounded bg-blue-500/20 border border-blue-400 text-blue-300 font-bold">
          type
        </span>
        <span className="px-2 py-1.5 rounded bg-amber-500/20 border border-amber-400 text-amber-300 font-bold">
          =
        </span>
        <span className="px-2.5 py-1.5 rounded bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-bold">
          Bug
        </span>
        <span className="px-2.5 py-1.5 rounded bg-purple-500/20 border border-purple-400 text-purple-300 font-bold">
          ORDER BY
        </span>
        <span className="px-2.5 py-1.5 rounded bg-blue-500/20 border border-blue-400 text-blue-300 font-bold">
          priority
        </span>
        <span className="px-2.5 py-1.5 rounded bg-purple-500/20 border border-purple-400 text-purple-300 font-bold">
          DESC
        </span>
      </div>
    </div>

    {/* 4 Component Callouts */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
      <div className="bg-blue-950/40 border border-blue-500/40 rounded-xl p-3">
        <div className="font-mono font-bold text-blue-300 mb-1" dir="ltr">
          1. Field (الحقل)
        </div>
        <p className="text-slate-300 text-[11px] leading-relaxed">
          الخاصية التي تبحث داخلها مثل: <span dir="ltr" className="font-mono text-white">project, type, status, priority, assignee, fixVersion</span>.
        </p>
      </div>

      <div className="bg-amber-950/40 border border-amber-500/40 rounded-xl p-3">
        <div className="font-mono font-bold text-amber-300 mb-1" dir="ltr">
          2. Operator (المعامل)
        </div>
        <p className="text-slate-300 text-[11px] leading-relaxed">
          علاقة المقارنة مثل: <span dir="ltr" className="font-mono text-white">=, !=, IN, NOT IN, ~</span> (يحتوي على نص).
        </p>
      </div>

      <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-3">
        <div className="font-mono font-bold text-emerald-300 mb-1" dir="ltr">
          3. Value (القيمة)
        </div>
        <p className="text-slate-300 text-[11px] leading-relaxed">
          القيمة المطلوبة مثل: <span dir="ltr" className="font-mono text-white">"SHOP", Bug, Done, High, "v1.0"</span>.
        </p>
      </div>

      <div className="bg-purple-950/40 border border-purple-500/40 rounded-xl p-3">
        <div className="font-mono font-bold text-purple-300 mb-1" dir="ltr">
          4. Keyword (الكلمة المفتاحية)
        </div>
        <p className="text-slate-300 text-[11px] leading-relaxed">
          أدوات الربط والترتيب مثل: <span dir="ltr" className="font-mono text-white">AND, OR, NOT, ORDER BY, ASC, DESC</span>.
        </p>
      </div>
    </div>
  </figure>
);

/**
 * Module 6 Diagram:
 * Issue Dependency Links & Collaboration Graph (blocks vs is blocked by)
 */
export const Module6DependencyLinksDiagram = () => (
  <figure
    data-testid="diagram-module-6"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        مخطط إدارة الاعتماديات (Issue Links: blocks مقابل is blocked by)
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        Dependency Direction & @mentions
      </span>
    </div>

    <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-4 border border-[#DFE1E6] grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
      <div className="bg-white p-3.5 rounded-lg border-2 border-[#22A06B] space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold text-[#216E4E]" dir="ltr">SHOP-2 · Story</span>
          <span className="px-2 py-0.5 rounded bg-[#E9F2FF] text-[#0055CC] font-mono text-[10px] font-bold" dir="ltr">IN PROGRESS</span>
        </div>
        <div className="text-xs font-bold">بناء صفحة تسجيل الدخول</div>
        <div className="text-[11px] text-[#42526E]">يجب أن تكتمل أولاً قبل بدء اختبار الأمان.</div>
      </div>

      <div className="flex flex-col items-center justify-center text-center py-2 space-y-1.5">
        <span className="px-3 py-1 rounded-full bg-[#DEEBFF] text-[#0052CC] border border-[#0052CC] font-mono text-xs font-bold" dir="ltr">
          SHOP-2 blocks SHOP-6
        </span>
        <span className="text-[11px] text-[#42526E] font-bold">أو بالعكس من داخل المهمة الثانية:</span>
        <span className="px-3 py-1 rounded-full bg-[#FFECEB] text-[#C9372C] border border-[#C9372C] font-mono text-xs font-bold" dir="ltr">
          SHOP-6 is blocked by SHOP-2
        </span>
      </div>

      <div className="bg-white p-3.5 rounded-lg border-2 border-[#0C66E4] space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold text-[#0C66E4]" dir="ltr">SHOP-6 · Task</span>
          <span className="px-2 py-0.5 rounded bg-[#DFE1E6] text-[#44546F] font-mono text-[10px] font-bold" dir="ltr">TO DO</span>
        </div>
        <div className="text-xs font-bold">اختبار أمان صفحة الدخول</div>
        <div className="text-[11px] text-[#42526E]">تنتظر انتهاء البرمجة + إشعار <span dir="ltr" className="font-mono text-[#0052CC]">@qa_lead</span>.</div>
      </div>
    </div>
  </figure>
);

/**
 * Module 7 Diagram:
 * Timeline Roadmap (Gantt Bars) & Release Fix Version Packaging
 */
export const Module7TimelineReleaseDiagram = () => (
  <figure
    data-testid="diagram-module-7"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        العلاقة بين التخطيط الزمني للـ Epics (Timeline) وحزم الإصدارات (Releases / Fix Version)
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        Roadmap Gantt & Release Packaging
      </span>
    </div>

    <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-4 border border-[#DFE1E6] grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white p-3.5 rounded-lg border border-[#DFE1E6] space-y-2">
        <div className="text-xs font-bold text-[#172B4D] flex items-center justify-between">
          <span>1. المخطط الزمني (Timeline / Roadmap)</span>
          <span className="font-mono text-[10px] text-[#5E4DB2]" dir="ltr">Epic Start → Due Date</span>
        </div>
        <div className="space-y-1.5 text-[11px]">
          <div className="p-2 rounded bg-[#F7F8F9] border border-[#DFE1E6]">
            <div className="flex justify-between font-bold mb-1">
              <span>SHOP-1: نظام تسجيل الدخول</span>
              <span className="font-mono text-[10px]" dir="ltr">1 Mar → 15 Mar</span>
            </div>
            <div className="w-3/4 h-3 rounded-full bg-[#5E4DB2]" />
          </div>
          <div className="p-2 rounded bg-[#F7F8F9] border border-[#DFE1E6]">
            <div className="flex justify-between font-bold mb-1">
              <span>SHOP-7: سلة المشتريات والدفع</span>
              <span className="font-mono text-[10px]" dir="ltr">16 Mar → 30 Mar</span>
            </div>
            <div className="w-2/3 mr-auto h-3 rounded-full bg-[#0052CC]" />
          </div>
        </div>
      </div>

      <div className="bg-white p-3.5 rounded-lg border border-[#DFE1E6] space-y-2">
        <div className="text-xs font-bold text-[#172B4D] flex items-center justify-between">
          <span>2. حزمة الإصدار (Release / Fix Version)</span>
          <span className="px-2 py-0.5 rounded bg-[#E3FCEF] text-[#006644] font-mono text-[10px] font-bold" dir="ltr">
            Fix Version: v1.0
          </span>
        </div>
        <p className="text-[11px] text-[#42526E] leading-relaxed">
          كل مهمة (<span dir="ltr" className="font-mono">Story, Task, Bug</span>) تحمل الحقل <span dir="ltr" className="font-mono font-bold">Fix Version = v1.0</span> تدخل ضمن عداد جاهزية الإصدار، وعند اكتمالها جميعاً إلى <span dir="ltr" className="font-mono">Done</span> يُصبح الإصدار جاهزاً للإطلاق.
        </p>
      </div>
    </div>
  </figure>
);

/**
 * Module 8 Diagram:
 * Agile Metrics (Burndown vs Velocity) & Dashboard Gadgets
 */
export const Module8ReportsDashboardDiagram = () => (
  <figure
    data-testid="diagram-module-8"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        قراءة مخطط Burndown ومخطط Velocity وأدوات لوحة المعلومات (Dashboard Gadgets)
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        Agile Reports & Dashboards
      </span>
    </div>

    <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-4 border border-[#DFE1E6] grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-white p-3.5 rounded-lg border border-[#DFE1E6] space-y-2">
        <div className="text-xs font-bold text-[#0052CC]">مخطط احتراق السبرنت (Sprint Burndown Chart)</div>
        <svg viewBox="0 0 260 95" className="w-full h-auto bg-[#FAFBFC] rounded border border-[#DFE1E6] p-2">
          {/* Ideal Guideline */}
          <line x1="20" y1="15" x2="240" y2="80" stroke="#8590A2" strokeWidth="1.5" strokeDasharray="4 3" />
          {/* Actual Remaining Work Line */}
          <polyline fill="none" stroke="#E2483D" strokeWidth="2.5" points="20,15 75,20 130,45 185,48 240,80" />
          <text x="175" y="26" fontSize="8" fill="#E2483D" fontWeight="bold">العمل الفعلي المتبقي</text>
          <text x="65" y="72" fontSize="8" fill="#626F86">المسار المثالي</text>
        </svg>
        <p className="text-[11px] text-[#42526E]">
          إذا كان الخط الأحمر أعلى من الخط المتقطع، فهذا يعني أن الفريق متأخر عن الجدول المثالي للسبرنت.
        </p>
      </div>

      <div className="bg-white p-3.5 rounded-lg border border-[#DFE1E6] space-y-2">
        <div className="text-xs font-bold text-[#006644]">أدوات لوحة المعلومات (Dashboard Gadgets)</div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <div className="p-2.5 rounded bg-[#F7F8F9] border border-[#DFE1E6] text-center space-y-1">
            <div className="w-10 h-10 mx-auto rounded-full border-4 border-[#0052CC] border-t-[#22A06B] border-r-[#8590A2]" />
            <div className="text-[11px] font-bold">Pie Chart Gadget</div>
            <div className="text-[10px] text-[#626F86]">توزيع المهام حسب الحالة (Status)</div>
          </div>
          <div className="p-2.5 rounded bg-[#F7F8F9] border border-[#DFE1E6] space-y-1">
            <div className="text-[11px] font-bold">Filter Results Gadget</div>
            <div className="text-[10px] text-[#626F86]">تعرض جدول نتائج أي فلتر محفوظ تلقائياً.</div>
            <div className="px-1.5 py-0.5 bg-[#E3FCEF] text-[#006644] rounded font-mono text-[9px]" dir="ltr">
              Filter: الأخطاء المحلولة
            </div>
          </div>
        </div>
      </div>
    </div>
  </figure>
);

/**
 * Module 9 Diagram:
 * Jira Automation Rule Architecture Diagram (Trigger -> Condition -> Action)
 */
export const Module9AutomationDiagram = () => (
  <figure
    data-testid="diagram-module-9"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        الهندسة الثلاثية لقواعد الأتمتة في Jira (Trigger → Condition → Action)
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        No-Code Rule Engine Pipeline
      </span>
    </div>

    <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-4 border border-[#DFE1E6] grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="bg-white p-4 rounded-xl border-2 border-[#0052CC] space-y-1.5">
        <span className="px-2 py-0.5 rounded bg-[#DEEBFF] text-[#0052CC] font-mono text-xs font-bold" dir="ltr">
          1. WHEN: TRIGGER (المُشغّل)
        </span>
        <div className="text-xs font-bold text-[#172B4D]">الحدث الذي يطلق القاعدة</div>
        <p className="text-[11px] text-[#42526E]">
          مثال: عند إنشاء مهمة جديدة (<span dir="ltr" className="font-mono font-bold">Issue Created</span>) أو تغيّر حالة مهمة.
        </p>
      </div>

      <div className="bg-white p-4 rounded-xl border-2 border-amber-500 space-y-1.5">
        <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-mono text-xs font-bold" dir="ltr">
          2. IF: CONDITION (الشرط)
        </span>
        <div className="text-xs font-bold text-[#172B4D]">فلتر التحقق قبل التنفيذ</div>
        <p className="text-[11px] text-[#42526E]">
          مثال: أن يكون نوع المهمة <span dir="ltr" className="font-mono font-bold">Bug</span> ومستوى الأولوية <span dir="ltr" className="font-mono font-bold">High</span>.
        </p>
      </div>

      <div className="bg-white p-4 rounded-xl border-2 border-[#22A06B] space-y-1.5">
        <span className="px-2 py-0.5 rounded bg-[#DCFFF1] text-[#216E4E] font-mono text-xs font-bold" dir="ltr">
          3. THEN: ACTION (الإجراء)
        </span>
        <div className="text-xs font-bold text-[#172B4D]">التنفيذ التلقائي الفوري</div>
        <p className="text-[11px] text-[#42526E]">
          مثال: إسناد المهمة تلقائياً لـ <span dir="ltr" className="font-mono font-bold">qa_lead</span> وإضافة تعليق تنبيهي.
        </p>
      </div>
    </div>
  </figure>
);

/**
 * Module 10 Diagram:
 * Git Smart Commit to Jira Auto-Transition Flow Diagram
 */
export const Module10GitSmartCommitDiagram = () => (
  <figure
    data-testid="diagram-module-10"
    className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4"
  >
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
      <h3 className="text-sm font-bold text-white">
        مخطط التكامل بين Git / GitHub ومحاكي Jira عبر الـ Smart Commits
      </h3>
      <span className="text-xs font-mono text-[#60A5FA]" dir="ltr">
        Git Branch & Smart Commit → Auto Status Transition
      </span>
    </div>

    <div className="bg-[#F4F5F7] text-[#172B4D] rounded-xl p-4 border border-[#DFE1E6] grid grid-cols-1 md:grid-cols-3 gap-3">
      <div className="bg-[#172B4D] text-white p-3.5 rounded-xl space-y-1.5">
        <div className="text-[11px] font-mono text-[#60A5FA]" dir="ltr">
          1. GIT BRANCH NAMING
        </div>
        <div className="text-xs font-bold">تضمين مفتاح المهمة في اسم الفرع</div>
        <div className="px-2.5 py-1 rounded bg-slate-900 font-mono text-xs text-emerald-300" dir="ltr">
          feature/SHOP-2-login
        </div>
      </div>

      <div className="bg-[#172B4D] text-white p-3.5 rounded-xl space-y-1.5">
        <div className="text-[11px] font-mono text-amber-300" dir="ltr">
          2. SMART COMMIT / PR
        </div>
        <div className="text-xs font-bold">إرسال أمر الانتقال في الـ Commit</div>
        <div className="px-2.5 py-1 rounded bg-slate-900 font-mono text-xs text-amber-200" dir="ltr">
          SHOP-2 #in-review
        </div>
      </div>

      <div className="bg-white p-3.5 rounded-xl border-2 border-[#0052CC] space-y-1.5">
        <div className="text-[11px] font-mono font-bold text-[#0052CC]" dir="ltr">
          3. JIRA AUTO-TRANSITION
        </div>
        <div className="text-xs font-bold text-[#172B4D]">تحديث البطاقة تلقائياً في اللوحة</div>
        <div className="flex items-center gap-2 pt-0.5">
          <span className="px-2 py-0.5 rounded bg-[#DFE1E6] text-[#44546F] font-mono text-[10px] font-bold" dir="ltr">
            IN PROGRESS
          </span>
          <span className="font-bold text-[#0052CC]">←</span>
          <span className="px-2 py-0.5 rounded bg-[#E9F2FF] text-[#0055CC] font-mono text-[10px] font-bold" dir="ltr">
            IN REVIEW
          </span>
        </div>
      </div>
    </div>
  </figure>
);

/**
 * Dispatcher Component that renders the appropriate visual diagram(s) for a given diagramId or moduleId
 */
export const LessonDiagrams = ({ diagramId = '', moduleId = '' }) => {
  const key = diagramId || moduleId;
  switch (key) {
    case 'module-0-signup':
      return <Module0SignupFlowDiagram />;
    case 'module-0-anatomy':
      return <Module0InterfaceAnatomyDiagram />;
    case 'module-0':
    case 'unit-1':
      return (
        <div className="space-y-6">
          <Module0SignupFlowDiagram />
          <Module0InterfaceAnatomyDiagram />
        </div>
      );
    case 'module-1':
    case 'unit-2':
      return <Module1ScrumVsKanbanDiagram />;
    case 'module-2':
    case 'unit-3':
      return <Module2HierarchyTreeDiagram />;
    case 'module-3':
    case 'module-4':
    case 'module-3-4':
    case 'unit-4':
    case 'unit-5':
      return <Module3And4AgileLifecycleDiagram />;
    case 'module-5':
    case 'unit-6':
      return <Module5JqlAnatomyDiagram />;
    case 'module-6':
    case 'unit-7':
      return <Module6DependencyLinksDiagram />;
    case 'module-7':
    case 'unit-8':
      return <Module7TimelineReleaseDiagram />;
    case 'module-8':
    case 'unit-9':
      return <Module8ReportsDashboardDiagram />;
    case 'module-9':
    case 'unit-10':
      return <Module9AutomationDiagram />;
    case 'module-10':
    case 'unit-11':
      return <Module10GitSmartCommitDiagram />;
    default:
      return null;
  }
};
