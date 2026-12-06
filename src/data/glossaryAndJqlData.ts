export interface GlossaryTerm {
  term: string;
  arabicTitle: string;
  category: 'أساسيات المهام' | 'الأجايل واللوحات' | 'سير العمل والتقارير' | 'الإدارة والأتمتة';
  definition: string;
  example: string;
}

export interface JqlFieldRef {
  field: string;
  meaning: string;
  exampleValues: string;
}

export interface JqlOperatorRef {
  operator: string;
  meaning: string;
  usage: string;
}

export interface JqlExampleQuery {
  title: string;
  description: string;
  jql: string;
}

export const JIRA_GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Epic',
    arabicTitle: 'مبادرة أو ميزة كبرى',
    category: 'أساسيات المهام',
    definition:
      'حاوية عمل كبيرة تمثل ميزة رئيسية أو هدفاً استراتيجياً لا يمكن إنجازه في سبرنت واحد، ويُقسّم إلى مجموعة من القصص (Stories) والمهام (Tasks).',
    example: 'Epic: "نظام تسجيل الدخول والمصادقة" أو "سلة المشتريات v2.0".',
  },
  {
    term: 'Story',
    arabicTitle: 'قصة مستخدم (User Story)',
    category: 'أساسيات المهام',
    definition:
      'متطلب وظيفي يُصاغ من منظور المستخدم النهائي ليصف قيمة ملموسة يحصل عليها عند استخدام المنتج.',
    example: 'Story: "إنشاء صفحة تسجيل دخول بالبريد الإلكتروني".',
  },
  {
    term: 'Task',
    arabicTitle: 'مهمة تقنية أو تشغيلية',
    category: 'أساسيات المهام',
    definition:
      'عمل هندسي أو تشغيلي محدد يلزم إنجازه لدعم المشروع ولكنه لا يمثل ميزة مباشرة يراها المستخدم النهائي.',
    example: 'Task: "اختبار أمان صفحة الدخول" أو "إعداد خادم قاعدة البيانات".',
  },
  {
    term: 'Bug',
    arabicTitle: 'خلل أو خطأ برمجي',
    category: 'أساسيات المهام',
    definition:
      'مشكلة أو عيب في النظام يؤدي إلى سلوك غير متوقع أو تعطل وظيفة قائمة ويحتاج إلى إصلاح.',
    example: 'Bug: "زر الدخول لا يستجيب على الهاتف".',
  },
  {
    term: 'Sub-task',
    arabicTitle: 'مهمة فرعية',
    category: 'أساسيات المهام',
    definition:
      'خطوة تنفيذية صغيرة تتبع لمهمة أم (Story أو Task أو Bug) لتوزيع العمل اليومي بين أعضاء الفريق.',
    example: 'Sub-task: "تصميم واجهة الحقول" تحت قصة تسجيل الدخول.',
  },
  {
    term: 'Sprint',
    arabicTitle: 'دورة عمل زمنية قصيرة (سبرنت)',
    category: 'الأجايل واللوحات',
    definition:
      'فترة زمنية محددة وثابتة في منهجية Scrum (عادة من أسبوع إلى 4 أسابيع) يلتزم فيها الفريق بإنجاز حزمة منتقاة من المهام لتحقيق هدف واضح (Sprint Goal).',
    example: 'Sprint 1 لمدة أسبوعين بهدف إطلاق تسجيل الدخول.',
  },
  {
    term: 'Backlog',
    arabicTitle: 'سجل المنتج / قائمة الأعمال المؤجلة',
    category: 'الأجايل واللوحات',
    definition:
      'القائمة المرتبة حسب الأولوية لجميع المهام والقصص والأخطاء المقترحة للمشروع والتي لم تبدأ في السبرنت النشط بعد.',
    example: 'ترتيب الـ Bug الحرج في أعلى الـ Backlog ليُعالج أولاً.',
  },
  {
    term: 'Scrum',
    arabicTitle: 'إطار عمل سكروم الرشيق',
    category: 'الأجايل واللوحات',
    definition:
      'منهجية أجايل تعتمد على دورات زمنية محددة (Sprints)، وتقدير حجم العمل (Story Points)، والاجتماعات الدورية لتسليم زيادات منتج متكاملة.',
    example: 'استخدام قالب Scrum لبناء إصدارات متتالية من تطبيق المتجر.',
  },
  {
    term: 'Kanban',
    arabicTitle: 'لوحة التدفق المستمر (كانبان)',
    category: 'الأجايل واللوحات',
    definition:
      'منهجية رشيقة تركز على التدفق المستمر للعمل دون دورات زمنية مقفلة، مع ضبط سقف المهام الجارية في كل عمود (WIP Limits).',
    example: 'فرق الدعم الفني والعمليات التي تستقبل طلبات يومية مستمرة.',
  },
  {
    term: 'WIP Limit',
    arabicTitle: 'الحد الأقصى للعمل الجاري (Work In Progress Limit)',
    category: 'الأجايل واللوحات',
    definition:
      'قيد رقمي يُفرض على أعمدة اللوحة لمنع تراكم المهام المفتوحة في وقت واحد وكشف نقاط الاختناق مبكراً.',
    example: 'تحديد حد أقصى 3 مهام فقط في عمود In Progress.',
  },
  {
    term: 'Swimlane',
    arabicTitle: 'مسار أفقي للتجميع على اللوحة',
    category: 'الأجايل واللوحات',
    definition:
      'تقسيم أفقي للوحة المهام النشطة يصنف البطاقات حسب الـ Epic أو الأولوية (Priority) أو المسؤول (Assignee) لتسهيل المتابعة البصرية.',
    example: 'تفعيل Swimlanes حسب الـ Epics لرؤية تقدم كل ميزة على حدة.',
  },
  {
    term: 'Workflow',
    arabicTitle: 'مسار وسير العمل',
    category: 'سير العمل والتقارير',
    definition:
      'خريطة الحالات التي تمر بها المهمة منذ إنشائها وحتى إغلاقها (مثل: To Do -> In Progress -> In Review -> Done).',
    example: 'منع انتقال المهمة إلى Done قبل مرورها بمرحلة In Review.',
  },
  {
    term: 'Transition',
    arabicTitle: 'انتقال الحالة',
    category: 'سير العمل والتقارير',
    definition:
      'الحركة التي تنقل المهمة من حالة إلى أخرى داخل الـ Workflow، سواء بالسحب والإفلات على اللوحة أو تلقائياً عبر Git / Automation.',
    example: 'انتقال المهمة من In Progress إلى In Review عند ربط فرع الكود.',
  },
  {
    term: 'Story Points',
    arabicTitle: 'نقاط تقدير الجهد والتعقيد',
    category: 'سير العمل والتقارير',
    definition:
      'وحدة قياس نسبية (غالباً وفق متتالية فيبوناتشي: 1، 2، 3، 5، 8، 13) لتقدير حجم وتعقيد العمل بدلاً من الساعات الزمنية.',
    example: 'تقدير القصة بـ 5 نقاط والخطأ البرمجي البسيط بـ 2 نقطة.',
  },
  {
    term: 'Fix Version',
    arabicTitle: 'إصدار الإطلاق المستهدف (Release)',
    category: 'سير العمل والتقارير',
    definition:
      'حقل يربط المهمة أو الخطأ البرمجي برقم الإصدار الرسمي الذي سيتضمن هذا العمل عند نشره للعملاء.',
    example: 'ربط مهام سلة المشتريات بالإصدار Fix Version = v2.0.',
  },
  {
    term: 'Velocity',
    arabicTitle: 'سرعة إنجاز الفريق (Velocity)',
    category: 'سير العمل والتقارير',
    definition:
      'مجموع نقاط الـ Story Points للمهام المكتملة فعلياً (Done) في كل سبرنت، ويُستخدم للتنبؤ الواقعي بسعة الفريق في السبرنتات القادمة.',
    example: 'متوسط سرعة الفريق 25 نقطة في كل Sprint.',
  },
  {
    term: 'Burndown',
    arabicTitle: 'مخطط احتراق العمل المتبقي (Burndown Chart)',
    category: 'سير العمل والتقارير',
    definition:
      'رسم بياني يقارن يومياً بين حجم العمل المتبقي في السبرنت وبين خط الإنجاز المثالي لمعرفة ما إذا كان الفريق متقدماً أم متأخراً.',
    example: 'متابعة انخفاض النقاط المتبقية من 20 نقطة إلى الصفر في نهاية السبرنت.',
  },
  {
    term: 'Component',
    arabicTitle: 'مكوّن معماري في المشروع',
    category: 'الإدارة والأتمتة',
    definition:
      'تقسيم فرعي هيكلي داخل المشروع يمثل طبقة تقنية أو وحدة وظيفية، ويمكن تعيين قائد افتراضي لكل مكون.',
    example: 'Components: Frontend, Backend, Mobile, Database.',
  },
  {
    term: 'Label',
    arabicTitle: 'وسم مرن للتصنيف السريع',
    category: 'الإدارة والأتمتة',
    definition:
      'كلمة مفتاحية حرة تُضاف للمهام لتسهيل تصفيتها والبحث عنها عبر JQL دون الحاجة لإعداد مسبق من مدير المشروع.',
    example: 'Labels: mobile, security, urgent.',
  },
  {
    term: 'Automation',
    arabicTitle: 'قواعد الأتمتة الذكية بدون كود',
    category: 'الإدارة والأتمتة',
    definition:
      'محرك قواعد يتكون من مُشغّل (Trigger) وشرط (Condition) وإجراء (Action) لتنفيذ المهام المتكررة تلقائياً.',
    example: 'عند إنشاء Bug بأولوية High -> عيّنه تلقائياً إلى qa_lead.',
  },
];

export const JQL_FIELDS_REF: JqlFieldRef[] = [
  {
    field: 'project',
    meaning: 'تصفية المهام حسب مفتاح المشروع (Project Key)',
    exampleValues: "'SHOP', 'DEMO'",
  },
  {
    field: 'type',
    meaning: 'نوع المهمة (Issue Type)',
    exampleValues: 'Epic, Story, Task, Bug, Sub-task',
  },
  {
    field: 'status',
    meaning: 'حالة المهمة الحالية في سير العمل',
    exampleValues: "'To Do', 'In Progress', 'In Review', Done",
  },
  {
    field: 'priority',
    meaning: 'درجة أهمية وأولوية المهمة',
    exampleValues: 'Highest, High, Medium, Low',
  },
  {
    field: 'assignee',
    meaning: 'الشخص المسؤول عن تنفيذ المهمة',
    exampleValues: "'user-1', 'qa_lead', EMPTY",
  },
  {
    field: 'fixVersion',
    meaning: 'رقم الإصدار المرتبط بالمهمة',
    exampleValues: "'v1.0', 'v2.0'",
  },
];

export const JQL_OPERATORS_REF: JqlOperatorRef[] = [
  {
    operator: '=',
    meaning: 'يساوي تماماً القيمة المحددة',
    usage: "type = Bug",
  },
  {
    operator: '!=',
    meaning: 'لا يساوي القيمة المحددة',
    usage: "status != Done",
  },
  {
    operator: 'IN',
    meaning: 'يطابق أي قيمة ضمن قائمة قيم متعددة',
    usage: "status IN ('In Progress', 'In Review')",
  },
  {
    operator: 'AND',
    meaning: 'تحقق الشرطين معاً (تقاطع الشروط)',
    usage: "project = 'SHOP' AND type = Bug",
  },
  {
    operator: 'OR',
    meaning: 'تحقق أحد الشرطين على الأقل',
    usage: "priority = High OR priority = Highest",
  },
  {
    operator: 'ORDER BY',
    meaning: 'ترتيب النتائج تصاعدياً (ASC) أو تنازلياً (DESC)',
    usage: 'ORDER BY priority DESC',
  },
];

export const JQL_EXAMPLE_QUERIES: JqlExampleQuery[] = [
  {
    title: 'الأخطاء المحلولة في مشروع المتجر',
    description: 'يستخرج جميع الأخطاء البرمجية التي اكتمل إصلاحها في مشروع SHOP.',
    jql: "project = 'SHOP' AND type = Bug AND status = Done",
  },
  {
    title: 'المهام الحرجة المفتوحة',
    description: 'يعرض المهام ذات الأولوية العالية في المشروع التجريبي.',
    jql: "project = 'DEMO' AND priority = High",
  },
  {
    title: 'مهام الإصدار الثاني المكتملة',
    description: 'يتحقق من جميع المهام المنجزة ضمن إصدار الإطلاق v2.0.',
    jql: "fixVersion = 'v2.0' AND status = Done",
  },
  {
    title: 'قصص المستخدم قيد التنفيذ',
    description: 'يستعرض القصص الجاري العمل عليها حالياً.',
    jql: "type = Story AND status = 'In Progress'",
  },
];
