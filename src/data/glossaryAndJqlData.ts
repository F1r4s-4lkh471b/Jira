export type GlossaryCategoryId =
  | 'core'
  | 'agile'
  | 'search-planning'
  | 'collaboration-automation';

export interface GlossaryCategoryMeta {
  id: GlossaryCategoryId;
  label: string;
  englishLabel: string;
}

export interface GlossaryRelatedLesson {
  moduleId: string;
  lessonId: string;
  lessonNumber: string;
  label: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  arabicTitle: string;
  categoryId: GlossaryCategoryId;
  categoryLabel: string;
  definition: string;
  example: string;
  exampleCode?: string;
  relatedLesson?: GlossaryRelatedLesson;
  keywords?: string[];
}

export const GLOSSARY_CATEGORIES: GlossaryCategoryMeta[] = [
  {
    id: 'core',
    label: 'الأساسيات والهيكل',
    englishLabel: 'Core Concepts',
  },
  {
    id: 'agile',
    label: 'أجايل والسبرنت',
    englishLabel: 'Agile & Delivery',
  },
  {
    id: 'search-planning',
    label: 'التنظيم والبحث والتقارير',
    englishLabel: 'Search, Planning & Reports',
  },
  {
    id: 'collaboration-automation',
    label: 'التعاون والأتمتة والتكامل',
    englishLabel: 'Collaboration & Automation',
  },
];

export const JIRA_GLOSSARY_TERMS: GlossaryTerm[] = [
  // =========================================================================
  // 1) الأساسيات والهيكل (Core Concepts) — 9 Terms
  // =========================================================================
  {
    id: 'space-project',
    term: 'Space / Project',
    arabicTitle: 'مساحة العمل / المشروع',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'الحاوية الرئيسية التي تجمع عناصر العمل واللوحات والسبرنتات والإصدارات الخاصة بفريق أو منتج واحد، وتظهر في واجهة Jira Cloud الحديثة باسم Space أو Project.',
    example:
      'مشروع «تطبيق المتجر» بمفتاح SHOP يضم كل مهام الواجهة والمدفوعات والإصدارات.',
    exampleCode: 'Space: تطبيق المتجر (SHOP)',
    relatedLesson: {
      moduleId: 'module-1',
      lessonId: '2.1',
      lessonNumber: '3.1',
      label: 'الدرس 3.1: مفهوم المشروع ومفتاح الاختصار',
    },
    keywords: ['project', 'space', 'workspace', 'key', 'مشروع', 'مساحة'],
  },
  {
    id: 'work-item-issue',
    term: 'Work Item / Issue',
    arabicTitle: 'عنصر العمل / المهمة',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'الوحدة الأساسية لتتبّع أي عمل داخل Jira Cloud (سواء كان ميزة أو مهمة تقنية أو خللاً برمجياً)، وتحمل عنواناً وحالة وأولوية ومسؤولاً وتاريخ نشاط كامل.',
    example:
      'تسجيل «بناء صفحة تسجيل الدخول بالبريد الإلكتروني» كعنصر عمل واحد يتابعه الفريق حتى الإنجاز.',
    exampleCode: 'Work Item · Status: In Progress',
    relatedLesson: {
      moduleId: 'module-0',
      lessonId: '1.1',
      lessonNumber: '1.2',
      label: 'الدرس 1.2: عناصر العمل والمشاريع واللوحات',
    },
    keywords: ['issue', 'work item', 'ticket', 'card', 'بطاقة', 'تذكرة', 'عنصر عمل'],
  },
  {
    id: 'issue-key',
    term: 'Issue Key',
    arabicTitle: 'المعرّف الفريد للبطاقة',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'رمز مرجعي فريد يتكوّن من مفتاح المشروع متبوعاً برقم تسلسلي تلقائي، ويُستخدم للإشارة الدقيقة إلى أي عنصر عمل في البحث أو التعليقات أو فروع Git.',
    example:
      'استخدام المعرّف SHOP-14 في رسالة Git Commit أو تعليق الفريق للرجوع الفوري للبطاقة نفسها.',
    exampleCode: 'SHOP-14',
    relatedLesson: {
      moduleId: 'module-1',
      lessonId: '2.1',
      lessonNumber: '3.1',
      label: 'الدرس 3.1: مفتاح المشروع والمعرّفات',
    },
    keywords: ['key', 'id', 'project key', 'SHOP-14', 'DEMO-1', 'معرف', 'مفتاح'],
  },
  {
    id: 'epic',
    term: 'Epic',
    arabicTitle: 'مبادرة أو ميزة كبرى',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'عنصر عمل عالي المستوى يمثل هدفاً أو ميزة ضخمة تمتد عبر عدة سبرنتات، ويُقسّم عملياً إلى مجموعة من القصص (Stories) والمهام (Tasks) المرتبطة به.',
    example:
      'مبادرة «بوابة الدفع والبطاقات البنكية» التي تجمع تحتها 6 قصص ومهام فرعية على الخارطة الزمنية.',
    exampleCode: 'Epic: DEMO-1 → 6 child items',
    relatedLesson: {
      moduleId: 'module-2',
      lessonId: '3.1',
      lessonNumber: '4.1',
      label: 'الدرس 4.1: التسلسل الهرمي لعناصر العمل',
    },
    keywords: ['epic', 'parent', 'hierarchy', 'initiative', 'مبادرة', 'ميزة كبرى'],
  },
  {
    id: 'story',
    term: 'Story',
    arabicTitle: 'قصة مستخدم',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'متطلب وظيفي يُكتب من منظور المستخدم النهائي ليوضّح القيمة العملية المرجوّة من الميزة، ويمكن تقدير حجمه بنقاط القصة وإنجازه داخل سبرنت واحد.',
    example:
      '«كمتسوّق، أريد حفظ بطاقتي البنكية بشكل آمن لإتمام الطلبات المستقبلية بنقرة واحدة».',
    exampleCode: 'Type: Story · 5 Story Points',
    relatedLesson: {
      moduleId: 'module-2',
      lessonId: '3.1',
      lessonNumber: '4.1',
      label: 'الدرس 4.1: التسلسل الهرمي لعناصر العمل',
    },
    keywords: ['story', 'user story', 'feature', 'قصة مستخدم', 'ميزة'],
  },
  {
    id: 'task',
    term: 'Task',
    arabicTitle: 'مهمة تقنية أو تشغيلية',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'عمل هندسي أو إداري أو تشغيلي محدد يدعم بناء المشروع وصيانته، دون أن يكون بالضرورة ميزة يراها المستخدم النهائي مباشرةً.',
    example:
      'إعداد مفاتيح تشفير Webhook على بيئة الإنتاج أو تهيئة النسخ الاحتياطي لقاعدة البيانات.',
    exampleCode: 'Type: Task · Component: Backend',
    relatedLesson: {
      moduleId: 'module-2',
      lessonId: '3.1',
      lessonNumber: '4.1',
      label: 'الدرس 4.1: التسلسل الهرمي لعناصر العمل',
    },
    keywords: ['task', 'technical', 'chore', 'مهمة', 'تقنية'],
  },
  {
    id: 'bug',
    term: 'Bug',
    arabicTitle: 'خلل برمجي',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'عطل أو سلوك غير متوقع في ميزة قائمة يخالف المتطلبات المتفق عليها، ويُسجّل عادةً مع خطوات إعادة الإنتاج ومستوى الأولوية لتسريع إصلاحه.',
    example:
      'احتساب ضريبة القيمة المضافة مرتين عند تطبيق كوبون خصم بنسبة 15% في صفحة الدفع.',
    exampleCode: 'Type: Bug · Priority: Highest',
    relatedLesson: {
      moduleId: 'module-2',
      lessonId: '3.1',
      lessonNumber: '4.1',
      label: 'الدرس 4.1: التسلسل الهرمي لعناصر العمل',
    },
    keywords: ['bug', 'defect', 'error', 'خلل', 'خطأ', 'عطل'],
  },
  {
    id: 'subtask',
    term: 'Subtask',
    arabicTitle: 'مهمة فرعية',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'خطوة تنفيذية صغيرة تتفرّع مباشرةً أسفل Story أو Task أو Bug لتجزئة العمل إلى مهام يومية واضحة يمكن إسناد كل منها لعضو مختلف في الفريق.',
    example:
      'تقسيم قصة صفحة الدخول إلى مهمتين فرعيتين: «تصميم الحقول» و«ربط التحقق من كلمة المرور».',
    exampleCode: 'Parent: SHOP-2 → Subtasks: 2/2 Done',
    relatedLesson: {
      moduleId: 'module-2',
      lessonId: '3.1',
      lessonNumber: '4.1',
      label: 'الدرس 4.1: التسلسل الهرمي لعناصر العمل',
    },
    keywords: ['subtask', 'sub-task', 'child', 'مهمة فرعية', 'فرعية'],
  },
  {
    id: 'custom-field',
    term: 'Custom Field',
    arabicTitle: 'حقل مخصص',
    categoryId: 'core',
    categoryLabel: 'الأساسيات والهيكل',
    definition:
      'حقل إضافي يُنشئه مدير المشروع لتخزين بيانات خاصة بطبيعة عمل الفريق (مثل بيئة التشغيل أو رقم العميل) إلى جانب الحقول الافتراضية في البطاقة.',
    example:
      'إضافة حقل مخصص باسم Environment بقائمة اختيارات: Dev وStaging وProd لتحديد مكان ظهور الخلل.',
    exampleCode: 'Custom Field: Environment = Staging',
    relatedLesson: {
      moduleId: 'module-10',
      lessonId: '11.2',
      lessonNumber: '12.3',
      label: 'الدرس 12.3: إضافة الحقول المخصصة',
    },
    keywords: ['custom field', 'schema', 'field', 'حقل مخصص', 'حقول'],
  },

  // =========================================================================
  // 2) أجايل والسبرنت (Agile & Delivery) — 9 Terms
  // =========================================================================
  {
    id: 'scrum',
    term: 'Scrum',
    arabicTitle: 'منهجية سكروم',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'إطار عمل أجايل يعتمد على دورات زمنية ثابتة (Sprints) وتخطيط دوري لقائمة الأعمال (Backlog) بهدف تسليم زيادات منتج قابلة للإطلاق بوتيرة منتظمة.',
    example:
      'فريق تطبيق المتجر يخطط سبرنت مدته أسبوعان، يلتزم بـ 21 نقطة، ويراجع الإنجاز عند إغلاقه.',
    exampleCode: 'Template: Scrum · 2-Week Sprints',
    relatedLesson: {
      moduleId: 'module-1',
      lessonId: '2.2',
      lessonNumber: '3.2',
      label: 'الدرس 3.2: مقارنة Scrum مقابل Kanban',
    },
    keywords: ['scrum', 'agile', 'framework', 'سكروم', 'أجايل'],
  },
  {
    id: 'kanban',
    term: 'Kanban',
    arabicTitle: 'منهجية كانبان للتدفق المستمر',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'أسلوب عمل رشيق يركّز على التدفق المستمر للمهام عبر اللوحة دون دورات زمنية مقفلة، مع ضبط سقف العمل الجاري (WIP Limit) لمنع التكدّس.',
    example:
      'فريق دعم تقني يعالج التذاكر الواردة يومياً بحد أقصى 3 مهام مفتوحة في عمود In Progress.',
    exampleCode: 'Template: Kanban · WIP Limit: 3',
    relatedLesson: {
      moduleId: 'module-1',
      lessonId: '2.2',
      lessonNumber: '3.2',
      label: 'الدرس 3.2: مقارنة Scrum مقابل Kanban',
    },
    keywords: ['kanban', 'wip', 'continuous flow', 'كانبان', 'تدفق مستمر'],
  },
  {
    id: 'backlog',
    term: 'Backlog',
    arabicTitle: 'قائمة الأعمال المرتّبة',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'المستودع المرتّب حسب الأولوية لجميع المهام والقصص والأخطاء المستقبلية في المشروع، ومنه ينتقي الفريق المهام الجاهزة لإدراجها في السبرنت القادم.',
    example:
      'رفع خطأ الدفع الحرج إلى أعلى الـ Backlog ثم سحبه إلى حاوية Sprint 2 قبل بدء التخطيط.',
    exampleCode: 'Backlog (12 items) → Drag to Sprint 2',
    relatedLesson: {
      moduleId: 'module-3',
      lessonId: '4.1',
      lessonNumber: '5.1',
      label: 'الدرس 5.1: تنقيح قائمة الأعمال وترتيب الأولويات',
    },
    keywords: ['backlog', 'refinement', 'prioritize', 'قائمة الأعمال', 'سجل المنتج'],
  },
  {
    id: 'sprint',
    term: 'Sprint',
    arabicTitle: 'دورة عمل زمنية (سبرنت)',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'فترة زمنية محددة (غالباً من أسبوع إلى 4 أسابيع) يلتزم خلالها الفريق بإنجاز حزمة منتقاة من المهام لتحقيق هدف واضح يُسمّى Sprint Goal.',
    example:
      'إطلاق Sprint 1 لمدة 14 يوماً بهدف إنهاء تدفق الدفع الإلكتروني وإغلاق أخطاء الضريبة.',
    exampleCode: 'Sprint 1 · 14 days · Status: Active',
    relatedLesson: {
      moduleId: 'module-3',
      lessonId: '4.3',
      lessonNumber: '5.3',
      label: 'الدرس 5.3: تخطيط السبرنت وإطلاقه',
    },
    keywords: ['sprint', 'iteration', 'sprint goal', 'complete sprint', 'سبرنت', 'دورة عمل'],
  },
  {
    id: 'board',
    term: 'Board',
    arabicTitle: 'لوحة متابعة العمل',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'المساحة البصرية التي تعرض عناصر العمل كبطاقات موزّعة على أعمدة الحالات، مع إمكانية السحب والإفلات والتصفية وتجميع البطاقات في مسارات أفقية (Swimlanes).',
    example:
      'سحب بطاقة DEMO-6 من عمود TO DO إلى IN PROGRESS ثم تصفية اللوحة حسب المسؤول أو الأولوية.',
    exampleCode: 'Board: TO DO | IN PROGRESS | IN REVIEW | DONE',
    relatedLesson: {
      moduleId: 'module-0b',
      lessonId: 'f2.1',
      lessonNumber: '2.1',
      label: 'الدرس 2.1: تتبّع التقدم على اللوحة',
    },
    keywords: ['board', 'columns', 'swimlanes', 'drag and drop', 'لوحة', 'أعمدة'],
  },
  {
    id: 'workflow-statuses',
    term: 'Workflow & Statuses',
    arabicTitle: 'سير العمل وحالات البطاقة',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'المسار المنظّم للمراحل التي تمر بها كل بطاقة من البداية حتى الإغلاق عبر حالات قياسية: To Do (للتنفيذ)، In Progress (قيد التنفيذ)، In Review (قيد المراجعة)، وDone (مكتمل).',
    example:
      'انتقال القصة تلقائياً من In Progress إلى In Review فور فتح طلب دمج، ثم إلى Done بعد الاختبار.',
    exampleCode: 'To Do → In Progress → In Review → Done',
    relatedLesson: {
      moduleId: 'module-4',
      lessonId: '5.1',
      lessonNumber: '6.1',
      label: 'الدرس 6.1: سير العمل وانتقال البطاقات',
    },
    keywords: [
      'workflow',
      'status',
      'transition',
      'to do',
      'in progress',
      'in review',
      'done',
      'سير العمل',
      'الحالات',
    ],
  },
  {
    id: 'story-points',
    term: 'Story Points',
    arabicTitle: 'نقاط تقدير الجهد والتعقيد',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'مقياس نسبي يعبّر عن حجم العمل وتعقيده والمخاطر المرتبطة به باستخدام متتالية فيبوناتشي (1، 2، 3، 5، 8، 13) بدلاً من التخمين بالساعات.',
    example:
      'تقدير إصلاح نصي بسيط بـ 1 نقطة، وبناء تدفق الدفع ثلاثي الأبعاد بـ 5 نقاط.',
    exampleCode: 'Estimate: 5 Story Points (1, 2, 3, 5, 8, 13)',
    relatedLesson: {
      moduleId: 'module-3',
      lessonId: '4.2',
      lessonNumber: '5.2',
      label: 'الدرس 5.2: تقدير الجهد بـ Story Points',
    },
    keywords: ['story points', 'estimate', 'fibonacci', 'نقاط القصة', 'تقدير'],
  },
  {
    id: 'velocity',
    term: 'Velocity',
    arabicTitle: 'سرعة إنجاز الفريق',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'مجموع نقاط القصة (Story Points) للعناصر التي اكتملت فعلياً (Done) في كل سبرنت، ويساعد الفريق على التنبؤ الواقعي بسعة السبرنتات القادمة.',
    example:
      'إذا أنجز الفريق 18 ثم 22 ثم 20 نقطة في آخر 3 سبرنتات، فمتوسط سرعته الواقعية هو 20 نقطة.',
    exampleCode: 'Avg Velocity: 20 pts / Sprint',
    relatedLesson: {
      moduleId: 'module-8',
      lessonId: '9.1',
      lessonNumber: '10.1',
      label: 'الدرس 10.1: مخطط Burndown وسرعة الفريق',
    },
    keywords: ['velocity', 'capacity', 'sprint report', 'سرعة الفريق', 'التنبؤ'],
  },
  {
    id: 'burndown-chart',
    term: 'Burndown Chart',
    arabicTitle: 'مخطط احتراق السبرنت',
    categoryId: 'agile',
    categoryLabel: 'أجايل والسبرنت',
    definition:
      'رسم بياني يتتبّع مقدار العمل المتبقي يومياً مقارنةً بالمسار المثالي حتى نهاية السبرنت، لكشف أي تأخير أو تضخّم في النطاق مبكراً.',
    example:
      'انخفاض الخط الفعلي من 24 نقطة في اليوم الأول إلى 0 نقطة قبل يوم إغلاق Sprint 1.',
    exampleCode: 'Remaining: 12 pts → Ideal Guideline: 10 pts',
    relatedLesson: {
      moduleId: 'module-8',
      lessonId: '9.1',
      lessonNumber: '10.1',
      label: 'الدرس 10.1: قراءة مخطط Burndown',
    },
    keywords: ['burndown', 'chart', 'report', 'مخطط احتراق', 'تقارير'],
  },

  // =========================================================================
  // 3) التنظيم والبحث والتقارير (Search, Planning & Reports) — 6 Terms
  // =========================================================================
  {
    id: 'basic-search',
    term: 'Basic Search',
    arabicTitle: 'البحث الأساسي بالقوائم',
    categoryId: 'search-planning',
    categoryLabel: 'التنظيم والبحث والتقارير',
    definition:
      'واجهة تصفية مرئية سريعة في صفحة Issues تتيح فلترة البطاقات عبر قوائم منسدلة (المشروع، النوع، الحالة، المسؤول، الأولوية، السبرنت) دون كتابة أي كود.',
    example:
      'اختيار Type = Bug وPriority = High من القوائم المنسدلة لاستعراض الأخطاء الحرجة فوراً.',
    exampleCode: 'Filters: Type = Bug · Priority = High',
    relatedLesson: {
      moduleId: 'module-0b',
      lessonId: 'f2.2',
      lessonNumber: '2.2',
      label: 'الدرس 2.2: البحث السريع والبحث الأساسي',
    },
    keywords: ['basic search', 'search', 'filter', 'issues', 'بحث أساسي', 'تصفية'],
  },
  {
    id: 'jql',
    term: 'JQL (Jira Query Language)',
    arabicTitle: 'لغة استعلامات Jira المتقدمة',
    categoryId: 'search-planning',
    categoryLabel: 'التنظيم والبحث والتقارير',
    definition:
      'لغة بحث نصية دقيقة تبني شروطاً مركّبة باستخدام الحقول والمعاملات (مثل = و!= وIN وAND وORDER BY) لاستخراج أي مجموعة مهام بدقة عالية.',
    example:
      'كتابة استعلام يجلب جميع الأخطاء المكتملة في مشروع SHOP مرتّبة حسب الأولوية تنازلياً.',
    exampleCode: 'project = SHOP AND type = Bug AND status = Done ORDER BY priority DESC',
    relatedLesson: {
      moduleId: 'module-5',
      lessonId: '6.2',
      lessonNumber: '8.2',
      label: 'الدرس 8.2: قواعد كتابة جملة JQL',
    },
    keywords: ['jql', 'query', 'advanced search', 'order by', 'استعلام', 'بحث متقدم'],
  },
  {
    id: 'saved-filter',
    term: 'Saved Filter',
    arabicTitle: 'الفلتر المحفوظ',
    categoryId: 'search-planning',
    categoryLabel: 'التنظيم والبحث والتقارير',
    definition:
      'استعلام JQL أو بحث أساسي يُحفظ باسم واضح لإعادة استخدامه بنقرة واحدة، ومشاركته مع الفريق، وتغذية أدوات لوحات المعلومات (Dashboard Gadgets) تلقائياً.',
    example:
      'حفظ فلتر باسم «الأخطاء المحلولة» ليظهر دائماً في القائمة الجانبية ويُستخدم داخل لوحة القيادة.',
    exampleCode: 'Filter: "الأخطاء المحلولة" → Shared with Team',
    relatedLesson: {
      moduleId: 'module-5',
      lessonId: '6.3',
      lessonNumber: '8.3',
      label: 'الدرس 8.3: حفظ الفلاتر والمشاركة',
    },
    keywords: ['saved filter', 'filter', 'filters', 'فلتر محفوظ', 'فلاتر'],
  },
  {
    id: 'timeline-roadmap',
    term: 'Timeline (Roadmap)',
    arabicTitle: 'الخارطة الزمنية للمشروع',
    categoryId: 'search-planning',
    categoryLabel: 'التنظيم والبحث والتقارير',
    definition:
      'عرض جانت (Gantt) تفاعلي يخطط تواريخ البداية والنهاية للـ Epics وعناصرها الفرعية على مستوى الأسابيع أو الأشهر أو الأرباع لمتابعة الالتزامات الزمنية.',
    example:
      'جدولة Epic «بوابة الدفع» من 1 مارس إلى 31 مارس ومراقبة نسبة إنجاز مهامه الفرعية مباشرةً.',
    exampleCode: 'Timeline: Mar 1 → Mar 31 · 2/4 Done',
    relatedLesson: {
      moduleId: 'module-7',
      lessonId: '8.1',
      lessonNumber: '9.1',
      label: 'الدرس 9.1: تخطيط الخارطة الزمنية للـ Epics',
    },
    keywords: ['timeline', 'roadmap', 'gantt', 'schedule', 'خارطة طريق', 'الجدول الزمني'],
  },
  {
    id: 'release-fix-version',
    term: 'Release / Fix Version',
    arabicTitle: 'الإصدار وحقل نسخة الإطلاق',
    categoryId: 'search-planning',
    categoryLabel: 'التنظيم والبحث والتقارير',
    definition:
      'حزمة إطلاق رسمية للمنتج (مثل v1.0 أو v2.0) تُربط بها البطاقات عبر حقل Fix Version لتتبّع جاهزية النشر وإصدار ملاحظات التحديث تلقائياً.',
    example:
      'تعيين Fix Version = v2.0 لجميع مهام سلة المشتريات للتحقق من اكتمالها قبل النشر للعملاء.',
    exampleCode: 'fixVersion = "v2.0" · Status: Unreleased',
    relatedLesson: {
      moduleId: 'module-7',
      lessonId: '8.2',
      lessonNumber: '9.2',
      label: 'الدرس 9.2: إدارة الإصدارات وFix Version',
    },
    keywords: ['release', 'fix version', 'version', 'deployment', 'إصدار', 'إطلاق'],
  },
  {
    id: 'dashboard-gadgets',
    term: 'Dashboard & Gadgets',
    arabicTitle: 'لوحة المعلومات والأدوات المرئية',
    categoryId: 'search-planning',
    categoryLabel: 'التنظيم والبحث والتقارير',
    definition:
      'صفحة قيادة مخصّصة تجمع عدة أدوات مرئية حيّة (Gadgets) مثل المخطط الدائري وجدول نتائج الفلتر لمراقبة صحة المشروع في لمحة واحدة.',
    example:
      'إنشاء لوحة «تقرير الإدارة الأسبوعي» تحتوي على Pie Chart للحالات وFilter Results للأخطاء.',
    exampleCode: 'Dashboard: Pie Chart + Filter Results Gadget',
    relatedLesson: {
      moduleId: 'module-8',
      lessonId: '9.2',
      lessonNumber: '10.2',
      label: 'الدرس 10.2: تصميم لوحات المعلومات والأدوات',
    },
    keywords: ['dashboard', 'gadget', 'pie chart', 'summary', 'لوحة معلومات', 'تقارير'],
  },

  // =========================================================================
  // 4) التعاون والأتمتة والتكامل (Collaboration & Automation) — 6 Terms
  // =========================================================================
  {
    id: 'assignee-reporter',
    term: 'Assignee & Reporter',
    arabicTitle: 'المسؤول والمُبلّغ عن البطاقة',
    categoryId: 'collaboration-automation',
    categoryLabel: 'التعاون والأتمتة والتكامل',
    definition:
      'يحدّد Assignee الشخص المسؤول حالياً عن تنفيذ البطاقة (شخص واحد فقط لمنع تشتّت المسؤولية)، بينما يوثّق Reporter من أنشأ البطاقة أو أبلغ عنها.',
    example:
      'تُبلّغ سارة (QA) كـ Reporter عن خلل الدفع وتُسنده إلى ريم (Backend) كـ Assignee لإصلاحه.',
    exampleCode: 'Assignee: Reem · Reporter: Sarah (qa_lead)',
    relatedLesson: {
      moduleId: 'module-2',
      lessonId: '3.2',
      lessonNumber: '4.2',
      label: 'الدرس 4.2: الحقول الأساسية للبطاقة',
    },
    keywords: ['assignee', 'reporter', 'owner', 'المسؤول', 'المبلغ'],
  },
  {
    id: 'watcher',
    term: 'Watcher',
    arabicTitle: 'مراقب البطاقة',
    categoryId: 'collaboration-automation',
    categoryLabel: 'التعاون والأتمتة والتكامل',
    definition:
      'عضو يشترك في متابعة تحديثات بطاقة محددة دون أن يكون المسؤول عن تنفيذها، فيصله إشعار تلقائي عند تغيير حالتها أو إضافة تعليق جديد.',
    example:
      'إضافة مدير المنتج كـ Watcher على خطأ حرج ليتابع لحظة انتقاله إلى Done فوراً.',
    exampleCode: 'Watching: 2 team members',
    relatedLesson: {
      moduleId: 'module-6',
      lessonId: '7.3',
      lessonNumber: '7.3',
      label: 'الدرس 7.3: نظام المراقبين والمتابعة',
    },
    keywords: ['watcher', 'watch', 'notifications', 'مراقب', 'متابعة', 'إشعارات'],
  },
  {
    id: 'mentions',
    term: '@Mentions',
    arabicTitle: 'الإشارات داخل التعليقات',
    categoryId: 'collaboration-automation',
    categoryLabel: 'التعاون والأتمتة والتكامل',
    definition:
      'كتابة الرمز @ متبوعاً باسم زميلك داخل التعليقات أو الوصف لتوجيه تنبيه مباشر له وتوثيق النقاش في سياق البطاقة بدلاً من ضياعه في الدردشة.',
    example:
      'كتابة «@qa_lead تم رفع الإصلاح على بيئة Staging، يرجى إعادة الاختبار» داخل تعليقات DEMO-6.',
    exampleCode: '@qa_lead Ready for verification on Staging',
    relatedLesson: {
      moduleId: 'module-6',
      lessonId: '7.2',
      lessonNumber: '7.2',
      label: 'الدرس 7.2: التعليقات والإشارات (@mentions)',
    },
    keywords: ['mention', '@mentions', 'comment', 'collaboration', 'إشارة', 'تعليق'],
  },
  {
    id: 'issue-links',
    term: 'Issue Links',
    arabicTitle: 'روابط الاعتمادية بين البطاقات',
    categoryId: 'collaboration-automation',
    categoryLabel: 'التعاون والأتمتة والتكامل',
    definition:
      'علاقات صريحة تربط عنصري عمل لتوضيح الاعتماديات والمخاطر بينها، وأشهرها علاقة blocks (يُعطّل) ومقابلها العكسي is blocked by (مُعطّل بسبب).',
    example:
      'ربط مهمة اختبار الأمان بعلاقة is blocked by مع قصة بناء صفحة الدخول حتى لا يبدأ الاختبار مبكراً.',
    exampleCode: 'SHOP-2 blocks SHOP-6 · SHOP-6 is blocked by SHOP-2',
    relatedLesson: {
      moduleId: 'module-6',
      lessonId: '7.1',
      lessonNumber: '7.1',
      label: 'الدرس 7.1: ربط عناصر العمل والاعتماديات',
    },
    keywords: ['issue links', 'blocks', 'is blocked by', 'relates to', 'dependency', 'ربط', 'اعتمادية'],
  },
  {
    id: 'automation-rule',
    term: 'Automation Rule',
    arabicTitle: 'قاعدة الأتمتة بدون كود',
    categoryId: 'collaboration-automation',
    categoryLabel: 'التعاون والأتمتة والتكامل',
    definition:
      'قاعدة ذكية تتكوّن من مُشغّل (WHEN: Trigger) وشرط (IF: Condition) وإجراء (THEN: Action) لتنفيذ المهام المتكررة تلقائياً دون تدخل بشري.',
    example:
      'عند إنشاء Bug بأولوية High ← إسناده تلقائياً إلى قائد الجودة وإضافة تعليق تنبيهي فوري.',
    exampleCode: 'WHEN Issue Created → IF Type = Bug → THEN Assign to qa_lead',
    relatedLesson: {
      moduleId: 'module-9',
      lessonId: '10.1',
      lessonNumber: '11.1',
      label: 'الدرس 11.1: معمارية قواعد الأتمتة',
    },
    keywords: ['automation', 'trigger', 'condition', 'action', 'rule', 'أتمتة', 'قواعد'],
  },
  {
    id: 'git-branch-integration',
    term: 'Git Branch Integration',
    arabicTitle: 'التكامل مع فروع Git وSmart Commits',
    categoryId: 'collaboration-automation',
    categoryLabel: 'التعاون والأتمتة والتكامل',
    definition:
      'ربط مستودعات الكود (مثل GitHub وBitbucket) ببطاقات Jira عبر تضمين Issue Key في اسم الفرع أو رسالة الـ Commit لتحديث حالة البطاقة تلقائياً.',
    example:
      'إنشاء فرع باسم feature/SHOP-2-login وإرسال Commit يحمل SHOP-2 #in-review لنقل البطاقة آلياً.',
    exampleCode: 'feature/SHOP-2-login · git commit -m "SHOP-2 #in-review"',
    relatedLesson: {
      moduleId: 'module-10',
      lessonId: '11.3',
      lessonNumber: '12.1',
      label: 'الدرس 12.1: التكامل مع Git وSmart Commits',
    },
    keywords: ['git', 'github', 'branch', 'smart commit', 'devops', 'كود', 'فرع'],
  },
];
