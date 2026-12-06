export interface CopyableSnippet {
  id: string;
  label: string;
  value: string;
  isMonospace?: boolean;
}

export interface TroubleshootingItem {
  question: string;
  answer: string;
}

export interface RealWorldCapstoneStep {
  id: string;
  stepNumber: number;
  title: string;
  uiPath: string[];
  description: string;
  copyables: CopyableSnippet[];
  verificationCheck: string;
  troubleshooting: TroubleshootingItem[];
}

export const CAPSTONE_REALWORLD_STORAGE_KEY =
  'jira_academy_capstone_realworld_v1';

export const CAPSTONE_REALWORLD_STEPS: RealWorldCapstoneStep[] = [
  {
    id: 'rw-step-1',
    stepNumber: 1,
    title: 'إنشاء مشروع Scrum جديد على موقع Jira Cloud الرسمي',
    uiPath: [
      'Projects',
      'Create project',
      'Software development',
      'Scrum',
      'Use template',
      'Select a team-managed project',
    ],
    description:
      'افتح موقع Jira Cloud الرسمي في تبويب متصفح آخر، ومن شريط التنقل العلوي أنشئ مشروع Scrum جديداً مداراً بواسطة الفريق (Team-managed) باستخدام الاسم والمفتاح القياسيين التاليين:',
    copyables: [
      {
        id: 'copy-proj-name',
        label: 'اسم المشروع (Project Name)',
        value: 'تطبيق المتجر',
        isMonospace: false,
      },
      {
        id: 'copy-proj-key',
        label: 'مفتاح المشروع (Project Key)',
        value: 'SHOP',
        isMonospace: true,
      },
    ],
    verificationCheck:
      'تظهر لوحة المشروع الجديد وفي القائمة الجانبية يظهر اسم "تطبيق المتجر" مع أقسام Timeline و Backlog و Board.',
    troubleshooting: [
      {
        question: 'لم أجد خيار Backlog أو زر بدء السبرنت بعد إنشاء المشروع؟',
        answer:
          'تأكد أنك اخترت قالب Scrum وليس Kanban أثناء الإنشاء. إذا كنت قد اخترت Kanban، يمكنك تفعيل قائمة الأعمال من Project settings → Features → Backlog.',
      },
      {
        question: 'هل أختار Team-managed أم Company-managed؟',
        answer:
          'اختر Team-managed لأنه يمنحك صلاحية تفعيل الميزات (مثل Releases و Estimation) وتخصيص الأعمدة مباشرة دون الحاجة لصلاحيات مسؤول النظام العام.',
      },
    ],
  },
  {
    id: 'rw-step-2',
    stepNumber: 2,
    title: 'إنشاء Epic ("سلة المشتريات") وتحديد تواريخه في Timeline',
    uiPath: [
      'Project Sidebar',
      'Timeline',
      '+ Create Epic',
      'Set Start date & Due date',
    ],
    description:
      'انتقل إلى قسم الجدول الزمني Timeline من القائمة الجانبية، وأنشئ Epic جديداً يمثّل ميزة الإصدار الثاني، ثم انقر على الشبكة الزمنية بجانبه لرسم شريطه الزمني وتحديد تاريخ البداية وتاريخ الانتهاء:',
    copyables: [
      {
        id: 'copy-epic-summary',
        label: 'عنوان الـ Epic (Summary)',
        value: 'سلة المشتريات',
        isMonospace: false,
      },
      {
        id: 'copy-epic-desc',
        label: 'وصف الـ Epic (Description)',
        value:
          'تطوير منظومة سلة المشتريات المتكاملة وحفظ عناصر المتسوق وإصلاح أخطاء الأسعار في الإصدار v2.0',
        isMonospace: false,
      },
    ],
    verificationCheck:
      'يظهر Epic باسم "سلة المشتريات" في صفحة Timeline وبجانبه شريط زمني ملوّن يمتد بين تاريخ البداية وتاريخ الاستحقاق.',
    troubleshooting: [
      {
        question: 'لا يظهر الشريط الزمني الملوّن بجانب الـ Epic في Timeline؟',
        answer:
          'مرّر مؤشر الفأرة على صف الـ Epic داخل مساحة التقويم وانقر نقرة واحدة لوضع الشريط، أو افتح تفاصيل الـ Epic واملأ حقلَي Start date و Due date.',
      },
    ],
  },
  {
    id: 'rw-step-3',
    stepNumber: 3,
    title:
      'إنشاء المهام الثلاث (Story, Task, Bug بأولوية Highest) وربطها بالـ Epic',
    uiPath: [
      'Top Bar',
      '+ Create',
      'Issue Type: Story / Task / Bug',
      'Parent: سلة المشتريات',
      'Priority: Highest (for Bug)',
    ],
    description:
      'اضغط على زر + Create الأزرق في الشريط العلوي، وأنشئ ثلاث مهام: قصة مستخدم (Story)، ومهمة تقنية (Task)، وخطأ برمجي (Bug) بأولوية Highest، مع ربط المهام الثلاث بالـ Epic ("سلة المشتريات") عبر حقل Parent:',
    copyables: [
      {
        id: 'copy-story-summary',
        label: 'عنوان الـ Story (Summary)',
        value: 'واجهة عرض وتعديل عناصر سلة المشتريات',
        isMonospace: false,
      },
      {
        id: 'copy-task-summary',
        label: 'عنوان الـ Task (Summary)',
        value: 'بناء واجهة برمجة حفظ السلة Cart API في الخادم',
        isMonospace: false,
      },
      {
        id: 'copy-bug-summary',
        label: 'عنوان الـ Bug (Summary — Priority: Highest)',
        value: 'خطأ في تصفير إجمالي السلة عند تحديث الصفحة',
        isMonospace: false,
      },
    ],
    verificationCheck:
      'عند فتح صفحة Backlog، تشاهد المهام الثلاث مدرجة وبجانب كل مهمة شارة ملوّنة تحمل اسم الـ Epic ("سلة المشتريات")، مع رمز الأولوية القصوى Highest بجانب مهمة الـ Bug.',
    troubleshooting: [
      {
        question: 'لم أجد حقل Epic Link داخل نافذة إنشاء المهمة؟',
        answer:
          'في تحديثات Jira Cloud الحديثة لمشاريع Team-managed، تم استبدال مسمى Epic Link بحقل موحّد اسمه Parent. اختر "سلة المشتريات" من قائمة Parent.',
      },
    ],
  },
  {
    id: 'rw-step-4',
    stepNumber: 4,
    title:
      'ربط الـ Task بالـ Story بعلاقة blocks وتقدير النقاط (Story point estimate)',
    uiPath: [
      'Backlog',
      'Open Task Issue',
      'Link issue',
      'blocks',
      'Select Story',
      'Story point estimate',
    ],
    description:
      'افتح تفاصيل مهمة الـ Task، واضغط على أيقونة الربط Link issue، واختر العلاقة blocks ثم حدّد مهمة الـ Story. بعد ذلك، أدخل تقدير النقاط (Story point estimate) للمهام الثلاث:',
    copyables: [
      {
        id: 'copy-sp-story',
        label: 'تقدير نقاط الـ Story (Story point estimate)',
        value: '5',
        isMonospace: true,
      },
      {
        id: 'copy-sp-task',
        label: 'تقدير نقاط الـ Task (Story point estimate)',
        value: '3',
        isMonospace: true,
      },
      {
        id: 'copy-sp-bug',
        label: 'تقدير نقاط الـ Bug (Story point estimate)',
        value: '2',
        isMonospace: true,
      },
    ],
    verificationCheck:
      'داخل تفاصيل الـ Task يظهر قسم Linked issues وتحته علاقة blocks تشير إلى الـ Story، وفي صفحة Backlog تظهر شارات النقاط (5، 3، 2) على يمين/يسار المهام.',
    troubleshooting: [
      {
        question:
          'الحقل في موقع Jira الرسمي اسمه Story point estimate وليس Story Points؟',
        answer:
          'هذا صحيح؛ مشاريع Team-managed تسمّي الحقل Story point estimate افتراضياً بينما مشاريع Company-managed تسمّيه Story Points. كلاهما يؤدي نفس الوظيفة في حساب السرعة Velocity.',
      },
      {
        question: 'حقل تقدير النقاط غير ظاهر داخل تفاصيل المهمة؟',
        answer:
          'انتقل إلى Project settings → Features وتأكد من تفعيل مفتاح Estimation.',
      },
    ],
  },
  {
    id: 'rw-step-5',
    stepNumber: 5,
    title:
      'إنشاء الإصدار v2.0 في Releases وربط المهام الثلاث به عبر حقل Fix versions',
    uiPath: [
      'Project Sidebar',
      'Releases',
      'Create version',
      'Version name: v2.0',
      'Issue Detail → Fix versions',
    ],
    description:
      'افتح قسم Releases من القائمة الجانبية، واضغط Create version لإنشاء الإصدار v2.0، ثم افتح كلاً من المهام الثلاث (Story, Task, Bug) وأضف v2.0 داخل حقل Fix versions:',
    copyables: [
      {
        id: 'copy-release-name',
        label: 'اسم الإصدار (Version name)',
        value: 'v2.0',
        isMonospace: true,
      },
      {
        id: 'copy-release-desc',
        label: 'وصف الإصدار (Version description)',
        value: 'إطلاق ميزة سلة المشتريات المتكاملة ومعالجة الأخطاء الحرجة',
        isMonospace: false,
      },
    ],
    verificationCheck:
      'في صفحة Releases يظهر الإصدار v2.0 بحالة UNRELEASED وعند النقر عليه يظهر أن 3 مهام مرتبطة به.',
    troubleshooting: [
      {
        question:
          'قسم Releases لا يظهر في القائمة الجانبية وحقل Fix versions مخفي داخل المهام؟',
        answer:
          'في مشاريع Team-managed تكون ميزة الإصدارات معطّلة افتراضياً في بعض القوالب. لتفعيلها فوراً انتقل إلى Project settings → Features وفعّل مفتاح Releases.',
      },
    ],
  },
  {
    id: 'rw-step-6',
    stepNumber: 6,
    title:
      'إنشاء Sprint 2 في Backlog وسحب المهام الثلاث إليه والضغط على Start sprint',
    uiPath: [
      'Project Sidebar',
      'Backlog',
      'Create sprint',
      'Drag 3 Issues into Sprint',
      'Start sprint',
    ],
    description:
      'انتقل إلى صفحة Backlog، وأنشئ حاوية سبرنت باسم Sprint 2، ثم اسحب المهام الثلاث (Story, Task, Bug) إلى داخل السبرنت مع ترتيب الـ Bug في أعلى القائمة، واضغط Start sprint لبدء التنفيذ:',
    copyables: [
      {
        id: 'copy-sprint-name',
        label: 'اسم السبرنت (Sprint name)',
        value: 'Sprint 2',
        isMonospace: true,
      },
      {
        id: 'copy-sprint-goal',
        label: 'هدف السبرنت (Sprint goal)',
        value: 'إطلاق ميزة سلة المشتريات v2.0 وإغلاق الأخطاء الحرجة',
        isMonospace: false,
      },
    ],
    verificationCheck:
      'ينقلك Jira Cloud مباشرة إلى شاشة اللوحة النشطة Board وتظهر البطاقات الثلاث داخل عمود TO DO.',
    troubleshooting: [
      {
        question: 'زر Start sprint رمادي وغير قابل للنقر؟',
        answer:
          'تأكد من سحب المهام الثلاث من قسم Backlog السفلي إلى داخل صندوق السبرنت العلوي؛ لا يسمح Jira ببدء سبرنت فارغ من المهام.',
      },
    ],
  },
  {
    id: 'rw-step-7',
    stepNumber: 7,
    title:
      'تحريك الـ Bug والـ Task إلى Done، وإبقاء الـ Story في In Review، وإغلاق السبرنت وتشغيل استعلام JQL النهائي',
    uiPath: [
      'Board',
      'Move Bug & Task → DONE',
      'Complete sprint (Move open issues to Backlog)',
      'Filters → View all issues → Switch to JQL',
    ],
    description:
      'على اللوحة النشطة Board، اسحب بطاقتَي الـ Bug والـ Task إلى عمود DONE، وأبقِ بطاقة الـ Story في عمود IN REVIEW (أو IN PROGRESS)، ثم اضغط Complete sprint واختر إعادة المهام غير المكتملة إلى Backlog. أخيراً، افتح صفحة البحث المتقدم وشغّل استعلام JQL النهائي:',
    copyables: [
      {
        id: 'copy-final-jql',
        label: 'استعلام JQL النهائي لمهام الإصدار v2.0',
        value: 'project = "SHOP" AND fixVersion = "v2.0" ORDER BY priority DESC',
        isMonospace: true,
      },
      {
        id: 'copy-done-jql',
        label: 'استعلام JQL للمهام المكتملة فقط في الإصدار v2.0',
        value:
          'project = "SHOP" AND fixVersion = "v2.0" AND status = "Done" ORDER BY priority DESC',
        isMonospace: true,
      },
    ],
    verificationCheck:
      'يعرض جدول البحث في Jira Cloud المهام الثلاث المرتبطة بالإصدار v2.0 مرتبة من الأعلى أولوية (Highest)، وتظهر حالتا الـ Bug والـ Task مكتملتين (DONE) بينما تظهر الـ Story مرحّلة في الـ Backlog.',
    troubleshooting: [
      {
        question: 'لوحة مشروعي لا تحتوي على عمود باسم IN REVIEW؟',
        answer:
          'لوحة Scrum الافتراضية تبدأ بثلاثة أعمدة (TO DO, IN PROGRESS, DONE). يمكنك إضافة عمود IN REVIEW من أيقونة (+) بجانب الأعمدة أو من Board settings → Columns، أو ترك الـ Story في عمود IN PROGRESS قبل الضغط على Complete sprint.',
      },
      {
        question: 'أين أضع كود JQL في موقع Jira Cloud الرسمي؟',
        answer:
          'من الشريط العلوي اضغط Filters → View all issues (أو اضغط Enter داخل شريط البحث العلوي)، ثم اضغط على زر JQL في أقصى يسار/يمين شريط الفلاتر للصق الاستعلام.',
      },
    ],
  },
];
