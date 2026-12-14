export interface JiraTermTooltipEntry {
  term: string;
  arabicTitle: string;
  definition: string;
  category: 'أساسي' | 'تخطيط' | 'لوحة وعرض' | 'بحث وتقارير' | 'متقدم';
}

/**
 * Curated Arabic micro-definitions for core Jira Cloud terminology.
 * Rendered interactively on hover, focus, or tap inside BilingualText.
 */
export const JIRA_TERM_TOOLTIPS: JiraTermTooltipEntry[] = [
  {
    term: 'Work Item',
    arabicTitle: 'عنصر العمل (المهمة)',
    definition:
      'أصغر وحدة عمل قابلة للتتبع في Jira (ميزة أو مهمة أو خلل برمجي) تحمل رقماً مرجعياً فريداً مثل SHOP-1.',
    category: 'أساسي',
  },
  {
    term: 'Issue',
    arabicTitle: 'بطاقة / عنصر عمل',
    definition:
      'التسمية التقليدية لـ Work Item في Jira؛ وتشمل القصص والمهام والأخطاء البرمجية والـ Epics.',
    category: 'أساسي',
  },
  {
    term: 'Project',
    arabicTitle: 'المشروع (مساحة العمل)',
    definition:
      'الحاوية التنظيمية الكبرى التي تجمع مهام وأعضاء ولوحات وإعدادات منتج أو فريق واحد في Jira.',
    category: 'أساسي',
  },
  {
    term: 'Board',
    arabicTitle: 'لوحة العمل البصرية',
    definition:
      'واجهة بأعمدة (مثل To Do وIn Progress وDone) تعرض تقدم بطاقات العمل لحظة بلحظة.',
    category: 'لوحة وعرض',
  },
  {
    term: 'Backlog',
    arabicTitle: 'قائمة الأعمال المؤجلة',
    definition:
      'القائمة المرتّبة حسب الأولوية لكل المهام والأفكار المستقبلية الجاهزة للتخطيط في السبرنتات القادمة.',
    category: 'تخطيط',
  },
  {
    term: 'Sprint',
    arabicTitle: 'دورة العمل (السبرنت)',
    definition:
      'فترة زمنية ثابتة (غالباً أسبوعان) يلتزم فيها فريق Scrum بإنجاز مجموعة محددة من المهام وتحقيق هدف واضح.',
    category: 'تخطيط',
  },
  {
    term: 'Epic',
    arabicTitle: 'المبادرة / الميزة الكبرى',
    definition:
      'عمل ضخم يتطلب عدة أسابيع ويُقسّم إلى مجموعة من القصص (Stories) والمهام (Tasks) المرتبطة به.',
    category: 'تخطيط',
  },
  {
    term: 'Story',
    arabicTitle: 'قصة المستخدم',
    definition:
      'متطلب أو ميزة مكتوبة من منظور المستخدم النهائي لتوضيح القيمة التي سيحصل عليها بعد التنفيذ.',
    category: 'أساسي',
  },
  {
    term: 'Task',
    arabicTitle: 'مهمة تقنية أو تشغيلية',
    definition:
      'عمل محدد مطلوب إنجازه داخل المشروع (مثل إعداد خادم أو مراجعة تصميم) دون أن يكون ميزة مباشرة للمستخدم.',
    category: 'أساسي',
  },
  {
    term: 'Bug',
    arabicTitle: 'خلل برمجي',
    definition:
      'مشكلة أو عطل في سلوك النظام يمنع الميزة من العمل كما هو متوقع ويتطلب فحصاً وإصلاحاً.',
    category: 'أساسي',
  },
  {
    term: 'Sub-task',
    arabicTitle: 'مهمة فرعية',
    definition:
      'خطوة تنفيذية صغيرة تندرج تحت عنصر عمل أب (Story أو Task أو Bug) لتسهيل توزيع العمل بين الأعضاء.',
    category: 'أساسي',
  },
  {
    term: 'Workflow',
    arabicTitle: 'سير العمل',
    definition:
      'تسلسل الحالات والانتقالات التي تمر بها البطاقة منذ إنشائها وحتى اكتمالها (مثل To Do ← In Progress ← Done).',
    category: 'لوحة وعرض',
  },
  {
    term: 'Scrum',
    arabicTitle: 'منهجية سكرم',
    definition:
      'إطار عمل Agile يعتمد على دورات قصيرة محددة المدة (Sprints) وتخطيط مسبق للـ Backlog ومراجعة دورية.',
    category: 'تخطيط',
  },
  {
    term: 'Kanban',
    arabicTitle: 'منهجية كانبان',
    definition:
      'أسلوب تدفّق عمل مستمر بدون Sprints ثابتة، يركز على تقليل العمل المتزامن (WIP) وتسليم المهام فور جاهزيتها.',
    category: 'لوحة وعرض',
  },
  {
    term: 'JQL',
    arabicTitle: 'لغة استعلام Jira',
    definition:
      'لغة بحث متقدمة تشبه SQL تتيح تصفية آلاف المهام بشروط مركّبة دقيقة مثل status وassignee وpriority.',
    category: 'بحث وتقارير',
  },
  {
    term: 'Summary',
    arabicTitle: 'ملخص المشروع / العنوان',
    definition:
      'يشير إلى العنوان المختصر لبطاقة العمل، أو إلى صفحة ملخص المشروع التي تعرض إحصائيات آخر 7 أيام والرسوم البيانية.',
    category: 'بحث وتقارير',
  },
  {
    term: 'List',
    arabicTitle: 'عرض القائمة الجدولية',
    definition:
      'عرض يشبه جداول البيانات يتيح التعديل السريع، التجميع، التصفية، التعديل الجماعي، وقواعد التمييز اللوني.',
    category: 'لوحة وعرض',
  },
  {
    term: 'Timeline',
    arabicTitle: 'الجدول الزمني (خارطة الطريق)',
    definition:
      'مخطط زمني يعرض تواريخ بداية ونهاية الـ Epics والتبعيات بينها لتخطيط الربع السنوي.',
    category: 'تخطيط',
  },
  {
    term: 'Dashboard',
    arabicTitle: 'لوحة القيادة والتقارير',
    definition:
      'صفحة مخصصة تجمع أدوات مرئية (Gadgets) لعرض مؤشرات الأداء وحالة المهام في الوقت الفعلي.',
    category: 'بحث وتقارير',
  },
  {
    term: 'Gadgets',
    arabicTitle: 'أدوات لوحة القيادة المرئية',
    definition:
      'بطاقات رسوم بيانية وقوائم (مثل Pie Chart وFilter Results) تُضاف داخل الـ Dashboard لعرض بيانات حية.',
    category: 'بحث وتقارير',
  },
  {
    term: 'Automation',
    arabicTitle: 'الأتمتة بدون كود',
    definition:
      'محرك قواعد ذكي (WHEN → IF → THEN) ينفّذ إجراءات تلقائية مثل نقل البطاقات أو إرسال التنبيهات دون تدخل يدوي.',
    category: 'متقدم',
  },
  {
    term: 'Smart Commits',
    arabicTitle: 'الالتزامات الذكية في Git',
    definition:
      'وسوم تُكتب في رسالة Git Commit (مثل SHOP-1 #done) لتحديث حالة البطاقة وإضافة تعليق في Jira تلقائياً.',
    category: 'متقدم',
  },
  {
    term: 'Fix Version',
    arabicTitle: 'إصدار التسليم',
    definition:
      'حقل يربط عناصر العمل بإصدار برمجي محدد (مثل v1.0 أو v2.0) لمتابعة جاهزية الإطلاق بدقة.',
    category: 'تخطيط',
  },
  {
    term: 'Release',
    arabicTitle: 'الإصدار البرمجي',
    definition:
      'حزمة من الميزات والإصلاحات المجدولة للنشر معاً للمستخدمين تحت رقم نسخة محدد.',
    category: 'تخطيط',
  },
  {
    term: 'Swimlanes',
    arabicTitle: 'مسارات تقسيم اللوحة',
    definition:
      'صفوف أفقية تقسّم اللوحة النشطة حسب المسؤول أو الـ Epic أو الأولوية لتسهيل قراءة العمل.',
    category: 'لوحة وعرض',
  },
  {
    term: 'Story Points',
    arabicTitle: 'نقاط القصة',
    definition:
      'مقياس نسبي يقدّر حجم الجهد والتعقيد وعدم اليقين للمهمة (غالباً بأرقام فيبوناتشي 1، 2، 3، 5، 8) بدلاً من الساعات.',
    category: 'تخطيط',
  },
  {
    term: 'Burndown Chart',
    arabicTitle: 'مخطط احتراق السبرنت',
    definition:
      'رسم بياني يتتبع العمل المتبقي يومياً مقارنة بالمسار المثالي لمعرفة هل سينهي الفريق السبرنت في موعده.',
    category: 'بحث وتقارير',
  },
  {
    term: 'Velocity',
    arabicTitle: 'سرعة الفريق',
    definition:
      'متوسط نقاط القصة (Story Points) التي ينجزها الفريق فعلياً في كل سبرنت للتنبؤ بسعة التخطيط المستقبلية.',
    category: 'بحث وتقارير',
  },
  {
    term: 'Confluence',
    arabicTitle: 'منصة التوثيق Confluence',
    definition:
      'أداة التوثيق الرسمية من Atlassian التي تتكامل مع Jira لربط مستندات المتطلبات والمواصفات مباشرة بعناصر العمل.',
    category: 'متقدم',
  },
  {
    term: 'Watchers',
    arabicTitle: 'المراقبون',
    definition:
      'الأشخاص المشتركون في متابعة بطاقة معينة لتصلهم إشعارات فورية عند أي تعديل أو تعليق عليها.',
    category: 'أساسي',
  },
  {
    term: 'Filter',
    arabicTitle: 'الفلتر المحفوظ',
    definition:
      'استعلام بحث (أساسي أو JQL) يُحفظ لإعادة استخدامه بسرعة ومشاركته مع الفريق أو ربطه بلوحة القيادة.',
    category: 'بحث وتقارير',
  },
  {
    term: 'Single Source of Truth',
    arabicTitle: 'مصدر موحّد للحقيقة',
    definition:
      'مرجع مركزي واحد يعتمد عليه جميع أعضاء الفريق لمعرفة أحدث حالة وبيانات المهام دون تضارب أو تشتت.',
    category: 'أساسي',
  },
  {
    term: 'Formatting rules',
    arabicTitle: 'قواعد التنسيق اللوني',
    definition:
      'قواعد شرطية في عرض القائمة (List) تلوّن الصفوف أو الخلايا تلقائياً لإبراز المهام العاجلة أو المميزة.',
    category: 'لوحة وعرض',
  },
  {
    term: 'Bulk actions',
    arabicTitle: 'الإجراءات الجماعية',
    definition:
      'تحديد عدة بطاقات عمل معاً لتغيير حالتها أو مسؤولها أو حذفها بضغطة واحدة بدلاً من تعديلها واحدة تلو الأخرى.',
    category: 'لوحة وعرض',
  },
  {
    term: 'To Do',
    arabicTitle: 'حالة: قيد الانتظار',
    definition:
      'بطاقة عمل جاهزة ومخططة لكن لم يبدأ العمل الفعلي عليها بعد.',
    category: 'لوحة وعرض',
  },
  {
    term: 'In Progress',
    arabicTitle: 'حالة: قيد التنفيذ',
    definition:
      'بطاقة عمل يعمل عليها أحد أعضاء الفريق حالياً بشكل نشط.',
    category: 'لوحة وعرض',
  },
  {
    term: 'In Review',
    arabicTitle: 'حالة: قيد المراجعة',
    definition:
      'عمل انتهى تنفيذه وينتظر مراجعة الكود (Code Review) أو اختبار الجودة (QA) قبل الإغلاق.',
    category: 'لوحة وعرض',
  },
  {
    term: 'Done',
    arabicTitle: 'حالة: مكتمل',
    definition:
      'المرحلة النهائية لبطاقة العمل بعد اكتمال تنفيذها ومراجعتها واستيفاء معايير الإنجاز.',
    category: 'لوحة وعرض',
  },
  {
    term: '+ Create',
    arabicTitle: 'زر الإنشاء السريع',
    definition:
      'الزر الأزرق الثابت في الشريط العلوي لإنشاء عنصر عمل جديد من أي مكان في Jira (اختصاره مفتاح C).',
    category: 'أساسي',
  },
  {
    term: 'Components',
    arabicTitle: 'المكونات الهيكلية',
    definition:
      'أقسام فرعية ثابتة داخل المشروع (مثل Backend أو Mobile أو Payments) لتنظيم المهام وتعيين قائد لكل مكون.',
    category: 'تخطيط',
  },
  {
    term: 'Labels',
    arabicTitle: 'الوسوم المرنة',
    definition:
      'كلمات مفتاحية حرة تُضاف للبطاقات لتسهيل تجميعها والبحث عنها عبر مشاريع متعددة.',
    category: 'أساسي',
  },
  {
    term: 'Custom Fields',
    arabicTitle: 'الحقول المخصصة',
    definition:
      'حقول بيانات إضافية ينشئها مدير المشروع (مثل Environment أو Customer ID) لتناسب احتياجات فريقه الخاصة.',
    category: 'متقدم',
  },
];

// Normalized lookup map (case-insensitive + common plural/spelling aliases)
const NORMALIZED_LOOKUP: Map<string, JiraTermTooltipEntry> = new Map();

for (const entry of JIRA_TERM_TOOLTIPS) {
  NORMALIZED_LOOKUP.set(entry.term.toLowerCase(), entry);
}

const TERM_ALIASES: Record<string, string> = {
  'work items': 'work item',
  'issues': 'issue',
  'projects': 'project',
  'boards': 'board',
  'sprints': 'sprint',
  'epics': 'epic',
  'stories': 'story',
  'tasks': 'task',
  'bugs': 'bug',
  'sub-tasks': 'sub-task',
  'subtask': 'sub-task',
  'subtasks': 'sub-task',
  'workflows': 'workflow',
  'dashboards': 'dashboard',
  'custom dashboards': 'dashboard',
  'gadget': 'gadgets',
  'releases': 'release',
  'filters': 'filter',
  'saved filters': 'filter',
  'swimlane': 'swimlanes',
  'watcher': 'watchers',
  'roadmap': 'timeline',
  'roadmaps': 'timeline',
  'list view': 'list',
  'project summary': 'summary',
  'jira automation': 'automation',
  'smart commit': 'smart commits',
  'component': 'components',
  'label': 'labels',
  'custom field': 'custom fields',
  'fix versions': 'fix version',
};

/**
 * Resolves a raw English token (including parenthetical tokens like "(Sprint)"
 * or plural forms like "Work Items") to its Arabic micro-definition if registered.
 */
export function lookupJiraTermDefinition(
  rawToken: string
): JiraTermTooltipEntry | null {
  if (!rawToken) return null;

  let normalized = rawToken.trim();
  // Strip outer parentheses or single quotes if present
  if (
    (normalized.startsWith('(') && normalized.endsWith(')')) ||
    (normalized.startsWith("'") && normalized.endsWith("'"))
  ) {
    normalized = normalized.slice(1, -1).trim();
  }

  const lower = normalized.toLowerCase();
  const direct = NORMALIZED_LOOKUP.get(lower);
  if (direct) return direct;

  const aliasTarget = TERM_ALIASES[lower];
  if (aliasTarget) {
    return NORMALIZED_LOOKUP.get(aliasTarget) || null;
  }

  return null;
}
