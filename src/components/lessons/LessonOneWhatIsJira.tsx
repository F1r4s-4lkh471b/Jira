import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Eye,
  Layers,
  MessageSquare,
  Kanban,
  GanttChartSquare,
  ListFilter,
  BarChart3,
  Zap,
  GitBranch,
  ChevronDown,
  Play,
  Code2,
  Megaphone,
  Server,
  Compass,
  Briefcase,
  History,
  Sparkles,
  User,
  Link2,
  ArrowRight,
  HelpCircle,
} from 'lucide-react';
import { BilingualText } from '../common/BilingualText';

interface LessonOneWhatIsJiraProps {
  onLaunchSimulator?: () => void;
}

interface ComparisonDimension {
  id: string;
  dimension: string;
  dimensionEn: string;
  todoList: string;
  jira: string;
  jiraBadges: string[];
}

interface TeamUseCase {
  id: 'software' | 'marketing' | 'it' | 'product' | 'operations';
  labelAr: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  headline: string;
  summary: string;
  workflowSteps: string[];
  sampleTicket: {
    key: string;
    type: string;
    typeTone: 'story' | 'task' | 'epic';
    status: string;
    statusTone: 'todo' | 'inprogress' | 'inreview' | 'done';
    title: string;
    assignee: string;
    meta: string;
  };
  bullets: string[];
}

interface PillarItem {
  id: string;
  titleAr: string;
  titleEn: string;
  description: string;
  highlightBadge: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  iconColorClass: string;
  iconBgClass: string;
}

interface CapabilityItem {
  id: string;
  titleAr: string;
  titleEn: string;
  description: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

interface MythItem {
  id: string;
  myth: string;
  realityLabel: string;
  answer: string;
  takeawayBadges: string[];
}

const COMPARISON_ROWS: ComparisonDimension[] = [
  {
    id: 'context',
    dimension: 'السياق والمسؤولية',
    dimensionEn: 'Context & Ownership',
    todoList:
      'سطر نصي مجرّد بلا سياق؛ يصعب معرفة من المسؤول عن التنفيذ، من طلب المهمة، أو ما مدى أولويتها.',
    jira:
      'كل عنصر عمل يحفظ المسؤول ومقدّم الطلب والأولوية وتاريخ الاستحقاق والملفات المرفقة في بطاقة واحدة.',
    jiraBadges: ['Assignee', 'Reporter', 'Priority', 'Due Date'],
  },
  {
    id: 'hierarchy',
    dimension: 'الهيكلية وربط الأهداف',
    dimensionEn: 'Work Hierarchy',
    todoList:
      'قائمة مسطّحة طويلة تختلط فيها المهام الصغيرة بالأهداف الكبرى دون ترابط أو رؤية واضحة للأثر.',
    jira:
      'بنية هرمية منظّمة تربط كل خطوة فرعية بالمهمة ثم بالميزة وحتى الهدف الاستراتيجي الكبير.',
    jiraBadges: ['Epic', 'Story / Task', 'Subtask'],
  },
  {
    id: 'workflow',
    dimension: 'مسار العمل',
    dimensionEn: 'Workflow',
    todoList:
      'حالتان فقط (مكتمل أو غير مكتمل)، ما يُخفي ما إذا كانت المهمة قيد التنفيذ أو بانتظار المراجعة.',
    jira:
      'مراحل شفافة وقابلة للتخصيص تعكس الواقع الفعلي لكل مهمة وتُظهر أين تتوقف الأعمال فوراً.',
    jiraBadges: ['To Do', 'In Progress', 'In Review', 'Done'],
  },
  {
    id: 'dependencies',
    dimension: 'الاعتماديات',
    dimensionEn: 'Dependencies',
    todoList:
      'لا توجد طريقة منهجية لإظهار أن مهمة معينة متوقفة بانتظار إنهاء مهمة أخرى لدى عضو آخر.',
    jira:
      'روابط صريحة بين البطاقات تكشف الترابطات مبكراً وتمنع تعثّر الجدول الزمني قبل موعد التسليم.',
    jiraBadges: ['blocks', 'is blocked by'],
  },
];

const TEAM_USE_CASES: TeamUseCase[] = [
  {
    id: 'software',
    labelAr: 'هندسة البرمجيات',
    labelEn: 'Software',
    icon: Code2,
    headline: 'تخطيط الميزات وإصلاح الأخطاء وتسليم الإصدارات بثبات',
    summary:
      'تدير فرق البرمجة دورة التطوير الكاملة داخل Jira: من تقسيم الميزات إلى مهام صغيرة، مروراً بمتابعة الـ Sprint اليومي، وحتى ربط الكود بالإصدارات.',
    workflowSteps: ['To Do', 'In Progress', 'In Review', 'Done'],
    sampleTicket: {
      key: 'DEV-142',
      type: 'Story',
      typeTone: 'story',
      status: 'In Progress',
      statusTone: 'inprogress',
      title: 'تفعيل تسجيل الدخول الثنائي (2FA) لحسابات العملاء',
      assignee: 'سارة (Backend)',
      meta: 'Sprint 4 · 5 Story Points',
    },
    bullets: [
      'تقسيم الميزات إلى Story وTask وتتبع الأخطاء كبطاقات Bug مستقلة.',
      'تنظيم عمل الأسبوعين داخل Sprints ومراقبة التقدم على Scrum Board.',
      'ربط كل بطاقة بفروع Git وPull Requests وتجميعها في Release واحد.',
    ],
  },
  {
    id: 'marketing',
    labelAr: 'التسويق',
    labelEn: 'Marketing',
    icon: Megaphone,
    headline: 'تنسيق الحملات الإعلانية ومراجعة المحتوى دون تضارب ملفات',
    summary:
      'تستخدم فرق التسويق Jira لمتابعة إطلاق الحملات الموسمية، وجدولة منشورات المحتوى، وأخذ موافقات التصميم والكتابة في مسار واحد واضح.',
    workflowSteps: ['Brief', 'Drafting', 'In Review', 'Published'],
    sampleTicket: {
      key: 'MKT-88',
      type: 'Task',
      typeTone: 'task',
      status: 'In Review',
      statusTone: 'inreview',
      title: 'إعداد صفحة الهبوط وإعلانات إطلاق النسخة الجديدة',
      assignee: 'ليلى (Content Lead)',
      meta: 'حملة Q3 · تسليم الخميس',
    },
    bullets: [
      'تجميع الحملة الكاملة تحت Epic واحد يضم التصميم والكتابة والإعلانات.',
      'مراجعة النسخ النهائية والتصاميم داخل التعليقات بدلاً من سلاسل البريد.',
      'عرض جدول النشر والمواعيد الحرجة بصرياً عبر Timeline موحّد.',
    ],
  },
  {
    id: 'it',
    labelAr: 'تقنية المعلومات',
    labelEn: 'IT',
    icon: Server,
    headline: 'استقبال الطلبات التقنية ومعالجة الحوادث وفق الأولوية',
    summary:
      'تعتمد فرق الـ IT والأمن السيبراني على Jira لتتبع أعطال الأنظمة، وتجهيز صلاحيات الموظفين، وإغلاق الثغرات الأمنية بسرعة وبسجل موثّق.',
    workflowSteps: ['Open', 'Investigating', 'Resolved', 'Closed'],
    sampleTicket: {
      key: 'IT-309',
      type: 'Task',
      typeTone: 'task',
      status: 'In Progress',
      statusTone: 'inprogress',
      title: 'تحديث شهادات SSL وترقية جدار الحماية للخادم الرئيسي',
      assignee: 'عمر (Systems Eng)',
      meta: 'Priority: High · SLA 4h',
    },
    bullets: [
      'فرز البلاغات العاجلة وتوجيهها تلقائياً للمختص باستخدام قواعد Automation.',
      'الاحتفاظ بسجل كامل لكل تغيير تقني يسهل الرجوع إليه عند التدقيق.',
      'متابعة زمن الاستجابة ونسبة التذاكر المغلقة عبر Summary وReports.',
    ],
  },
  {
    id: 'product',
    labelAr: 'إدارة المنتجات',
    labelEn: 'Product',
    icon: Compass,
    headline: 'ترتيب الأولويات وبناء خارطة طريق واضحة لأصحاب المصلحة',
    summary:
      'يستخدم مديرو المنتجات Jira لتحويل أفكار العملاء وأهداف الشركة إلى Backlog مرتّب، ومواءمة التوقعات بين الإدارة وفريق التنفيذ.',
    workflowSteps: ['Discovery', 'Backlog', 'In Delivery', 'Shipped'],
    sampleTicket: {
      key: 'PRD-54',
      type: 'Epic',
      typeTone: 'epic',
      status: 'To Do',
      statusTone: 'todo',
      title: 'إعادة تصميم تجربة الدفع السريع لتقليل التخلي عن السلة',
      assignee: 'طارق (Product Manager)',
      meta: 'Q4 Roadmap · 6 Linked Stories',
    },
    bullets: [
      'تجميع المبادرات الاستراتيجية في Epics مرئية على الجدول الزمني Timeline.',
      'ترتيب قائمة Backlog بحسب القيمة للأعمال قبل كل دورة تخطيط.',
      'قياس تقدّم الأهداف ربع السنوية مباشرة دون إعداد تقارير يدوية متكررة.',
    ],
  },
  {
    id: 'operations',
    labelAr: 'العمليات والموارد',
    labelEn: 'Operations',
    icon: Briefcase,
    headline: 'توحيد الإجراءات التشغيلية المتكررة وموافقات التوريد والتوظيف',
    summary:
      'تستفيد فرق العمليات والموارد البشرية من Jira لضمان عدم سقوط أي خطوة عند تهيئة موظف جديد، أو مراجعة عقود الموردين، أو إدارة مشاريع التوسع.',
    workflowSteps: ['Requested', 'In Progress', 'Approved', 'Done'],
    sampleTicket: {
      key: 'OPS-27',
      type: 'Task',
      typeTone: 'task',
      status: 'Done',
      statusTone: 'done',
      title: 'تهيئة انضمام الموظفين الجدد (العقد + البريد + الأجهزة)',
      assignee: 'نورة (Ops Coordinator)',
      meta: '4 Subtasks Completed',
    },
    bullets: [
      'تقسيم كل إجراء روتيني إلى Subtasks واضحة موزّعة على الأقسام المعنية.',
      'تتبع الموافقات الإدارية والمالية بوضوح مع تاريخ كل خطوة ومسؤولها.',
      'استخدام فلاتر List للبحث السريع عن الطلبات المعلّقة أو القريبة من الاستحقاق.',
    ],
  },
];

const THREE_PILLARS: PillarItem[] = [
  {
    id: 'transparency',
    titleAr: 'الشفافية الكاملة',
    titleEn: 'Transparency',
    description:
      'يرى كل عضو والمديرون في أي لحظة من يعمل على ماذا وأين وصلت كل مهمة، مما يُغني عن اجتماعات المتابعة المرهقة ورسائل السؤال المتكررة.',
    highlightBadge: 'Single Source of Truth',
    icon: Eye,
    iconColorClass: 'text-[#0052CC] dark:text-[#79B8FF]',
    iconBgClass:
      'bg-[#0052CC]/10 dark:bg-[#579DFF]/15 border-[#0052CC]/20 dark:border-[#579DFF]/30',
  },
  {
    id: 'efficiency',
    titleAr: 'التخطيط وتقسيم العمل',
    titleEn: 'Efficiency',
    description:
      'تحويل المشاريع الضخمة إلى وحدات صغيرة واضحة وقابلة للتقدير داخل Backlog وSprints متوازنة تمنع التشتت وتكشف العوائق مبكراً.',
    highlightBadge: 'Backlog & Sprints',
    icon: Layers,
    iconColorClass: 'text-emerald-700 dark:text-emerald-400',
    iconBgClass:
      'bg-emerald-500/10 dark:bg-emerald-500/15 border-emerald-500/20 dark:border-emerald-500/30',
  },
  {
    id: 'collaboration',
    titleAr: 'التعاون المركزي',
    titleEn: 'Collaboration',
    description:
      'تبقى التعليقات، والملفات، والقرارات، والإشارات السريعة عبر @Mentions مرتبطة مباشرة ببطاقة المهمة نفسها بدلاً من ضياعها في الدردشة والبريد.',
    highlightBadge: '@Mentions & Context',
    icon: MessageSquare,
    iconColorClass: 'text-violet-700 dark:text-violet-400',
    iconBgClass:
      'bg-violet-500/10 dark:bg-violet-500/15 border-violet-500/20 dark:border-violet-500/30',
  },
];

const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'boards',
    titleAr: 'لوحات العمل',
    titleEn: 'Scrum & Kanban Boards',
    description:
      'حرّك البطاقات بين الأعمدة لتتبع التدفق اليومي وإدارة الـ Sprints بوضوح بصري فوري.',
    icon: Kanban,
  },
  {
    id: 'timeline',
    titleAr: 'الجدول الزمني',
    titleEn: 'Timeline & Epics',
    description:
      'خطّط لخارطة الطريق وراقب المواعيد والـ Epics والاعتماديات على خط زمني متكامل.',
    icon: GanttChartSquare,
  },
  {
    id: 'list-jql',
    titleAr: 'عرض القائمة والبحث',
    titleEn: 'List & JQL',
    description:
      'فرّز عشرات المهام وعدّلها سريعاً، وابنِ استعلامات بحث دقيقة بلغة JQL الاحترافية.',
    icon: ListFilter,
  },
  {
    id: 'reports',
    titleAr: 'التقارير والمؤشرات',
    titleEn: 'Reports & Summary',
    description:
      'اقرأ لوحات الملخص ومخططات الإنجاز لقياس سرعة الفريق واتخاذ قرارات مبنية على البيانات.',
    icon: BarChart3,
  },
  {
    id: 'automation',
    titleAr: 'قواعد الأتمتة',
    titleEn: 'Automation',
    description:
      'أنشئ قواعد ذكية بدون كود تُحدّث الحالات أو تُسند المهام تلقائياً لتوفير ساعات من العمل اليدوي.',
    icon: Zap,
  },
  {
    id: 'dev-releases',
    titleAr: 'التكامل مع التطوير',
    titleEn: 'Development & Releases',
    description:
      'اربط فروع Git والـ Commits بالمهام واجمع الميزات المكتملة داخل إصدارات Releases منظّمة.',
    icon: GitBranch,
  },
];

const MYTH_ITEMS: MythItem[] = [
  {
    id: 'agile-myth',
    myth: 'هل يجب أن أتقن منهجية Agile قبل أن أبدأ باستخدام Jira؟',
    realityLabel: 'الحقيقة: ابدأ ببساطة وتدرّج',
    answer:
      'لا على الإطلاق. لا يشترط Jira معرفة مسبقة بأي منهجية معقّدة؛ يمكنك البدء اليوم بلوحة بسيطة من ثلاثة أعمدة فقط لتنظيم مهامك، ومع نمو عملك ستتعلم أدوات Scrum وKanban تدريجياً وبشكل عملي داخل Jira Lab.',
    takeawayBadges: ['To Do', 'In Progress', 'Done'],
  },
  {
    id: 'programmers-myth',
    myth: 'هل Jira مخصّص للمبرمجين والشركات التقنية الضخمة فقط؟',
    realityLabel: 'الحقيقة: أداة مرنة لكل الفرق',
    answer:
      'رغم أن Jira بدأ كأداة للمطورين، إلا أنه تطور ليصبح منصة شاملة تستخدمها فرق التسويق والعمليات والمنتجات وتقنية المعلومات. بل تستفيد منه الفرق الصغيرة المكوّنة من 3 إلى 5 أشخاص تماماً كما تستفيد منه المؤسسات الكبرى.',
    takeawayBadges: ['Marketing', 'Operations', 'IT', 'Small Teams'],
  },
  {
    id: 'complex-myth',
    myth: 'هل واجهة Jira معقّدة ومليئة بالأزرار الصعبة على المبتدئين؟',
    realityLabel: 'الحقيقة: 80% من العمل يدور حول 4 مفاهيم',
    answer:
      'كثرة الخيارات المتقدمة قد تبدو مربكة في أول دقيقة، لكن أكثر من 80% من استخدامك اليومي الفعلي يدور حول أربعة عناصر بسيطة فقط: مساحة العمل (Space)، وعنصر العمل (Work Item)، ولوحة المهام (Board)، وقائمة الأعمال المؤجلة (Backlog).',
    takeawayBadges: ['Space', 'Work Item', 'Board', 'Backlog'],
  },
];

function getStatusLozengeClass(tone: TeamUseCase['sampleTicket']['statusTone']): string {
  switch (tone) {
    case 'done':
      return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'inprogress':
    case 'inreview':
      return 'bg-[#DEEBFF] text-[#0052CC] border-[#B3D4FF] dark:bg-[#579DFF]/15 dark:text-[#85B8FF] dark:border-[#579DFF]/30';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600';
  }
}

function getTypeBadgeClass(tone: TeamUseCase['sampleTicket']['typeTone']): string {
  switch (tone) {
    case 'story':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30';
    case 'epic':
      return 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30';
    default:
      return 'bg-sky-50 text-[#0052CC] border-sky-200 dark:bg-sky-500/10 dark:text-[#79B8FF] dark:border-sky-500/30';
  }
}

export const LessonOneWhatIsJira: React.FC<LessonOneWhatIsJiraProps> = ({
  onLaunchSimulator,
}) => {
  const [activeTeamId, setActiveTeamId] = useState<TeamUseCase['id']>('software');
  const [openMythIndex, setOpenMythIndex] = useState<number | null>(0);

  const activeTeam =
    TEAM_USE_CASES.find((team) => team.id === activeTeamId) || TEAM_USE_CASES[0];
  const ActiveTeamIcon = activeTeam.icon;

  return (
    <div dir="rtl" className="space-y-11" data-testid="lesson-one-five-pillars">
      {/* ================================================================
          SECTION 1: Jira vs. Regular To-Do List Comparison
         ================================================================ */}
      <section
        aria-labelledby="l1-sec1-heading"
        data-testid="l1-section-comparison"
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0052CC] dark:text-[#79B8FF]">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#0052CC]/10 dark:bg-[#579DFF]/15 font-mono text-[11px] tabular-nums">
              1
            </span>
            <span>الفرق الجوهري</span>
          </div>
          <h2
            id="l1-sec1-heading"
            className="text-[19px] sm:text-[21px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug"
          >
            منصة Jira مقابل قائمة المهام العادية (
            <span
              dir="ltr"
              className="inline-block font-mono text-[16px] sm:text-[17px] text-[#0052CC] dark:text-[#79B8FF]"
            >
              To-Do List
            </span>
            )
          </h2>
          <p className="text-[14.5px] text-slate-600 dark:text-slate-300 leading-[1.85]">
            قائمة المهام العادية ممتازة لتذكّر مشترياتك الشخصية، لكن عندما يعمل فريق كامل على هدف مشترك تظهر الفجوة فوراً في أربعة أبعاد أساسية:
          </p>
        </div>

        {/* Desktop & Tablet Structured Comparison Grid / Responsive Cards */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 overflow-hidden">
          {/* Table Header (Visible on sm+) */}
          <div className="hidden sm:grid sm:grid-cols-12 bg-slate-50/90 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-700 text-[12.5px] font-bold">
            <div className="col-span-3 px-4 py-3 text-slate-700 dark:text-slate-200">
              معيار المقارنة
            </div>
            <div className="col-span-4 px-4 py-3 text-slate-600 dark:text-slate-400 border-r border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
              <span className="whitespace-nowrap">قائمة مهام عادية</span>
              <span
                dir="ltr"
                className="font-mono text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400 whitespace-nowrap shrink-0"
              >
                To-Do List
              </span>
            </div>
            <div className="col-span-5 px-4 py-3 text-[#0052CC] dark:text-[#79B8FF] border-r border-slate-200 dark:border-slate-700 bg-[#0052CC]/[0.04] dark:bg-[#579DFF]/[0.08] flex flex-wrap items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0052CC] dark:text-[#79B8FF] shrink-0" />
              <span className="whitespace-nowrap">منصة Jira</span>
              <span
                dir="ltr"
                className="font-mono text-[10.5px] font-semibold px-1.5 py-0.5 rounded bg-[#0052CC]/10 dark:bg-[#579DFF]/20 text-[#0052CC] dark:text-[#85B8FF] whitespace-nowrap shrink-0"
              >
                Jira Cloud
              </span>
            </div>
          </div>

          {/* 4 Concrete Comparison Rows */}
          <div className="divide-y divide-slate-200 dark:divide-slate-700">
            {COMPARISON_ROWS.map((row, idx) => (
              <div
                key={row.id}
                data-testid={`l1-comparison-row-${row.id}`}
                className="grid grid-cols-1 sm:grid-cols-12 text-[13.5px] leading-[1.8]"
              >
                {/* Dimension Column */}
                <div className="sm:col-span-3 px-4 py-3.5 bg-slate-50/50 dark:bg-slate-900/40 sm:bg-transparent sm:dark:bg-transparent flex sm:flex-col items-center sm:items-start justify-between sm:justify-start gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white text-[13.5px]">
                      {row.dimension}
                    </span>
                  </div>
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] text-slate-500 dark:text-slate-400 sm:pr-7"
                  >
                    {row.dimensionEn}
                  </span>
                </div>

                {/* To-Do List Column */}
                <div className="sm:col-span-4 px-4 py-3.5 sm:border-r border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400">
                  <div className="sm:hidden inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    <XCircle className="w-3 h-3" />
                    <span>قائمة مهام عادية (To-Do List)</span>
                  </div>
                  <p>{row.todoList}</p>
                </div>

                {/* Jira Column */}
                <div className="sm:col-span-5 px-4 py-3.5 sm:border-r border-slate-200 dark:border-slate-700 bg-[#0052CC]/[0.025] dark:bg-[#579DFF]/[0.05] text-slate-800 dark:text-slate-200 space-y-2">
                  <div className="sm:hidden inline-flex items-center gap-1 text-[11px] font-semibold text-[#0052CC] dark:text-[#79B8FF] mb-0.5">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>منصة Jira</span>
                  </div>
                  <p>
                    <BilingualText text={row.jira} />
                  </p>
                  {row.id === 'workflow' ? (
                    <div
                      dir="ltr"
                      className="flex flex-wrap items-center justify-end gap-1 pt-0.5"
                    >
                      {row.jiraBadges.map((badge, bIdx) => (
                        <span
                          key={badge}
                          className="inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span className="font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-[#0052CC] dark:text-[#85B8FF]">
                            {badge}
                          </span>
                          {bIdx < row.jiraBadges.length - 1 && (
                            <ArrowRight
                              className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0"
                              strokeWidth={2}
                            />
                          )}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div
                      dir="ltr"
                      className="flex flex-wrap items-center justify-end sm:justify-start gap-1.5 pt-0.5"
                    >
                      {row.jiraBadges.map((badge) => (
                        <span
                          key={badge}
                          className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-[#0052CC] dark:text-[#85B8FF]"
                        >
                          {row.id === 'dependencies' && (
                            <Link2 className="w-2.5 h-2.5 opacity-75" />
                          )}
                          {badge}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 2: Origin Strip + Interactive 5-Team Use-Case Switcher
         ================================================================ */}
      <section
        aria-labelledby="l1-sec2-heading"
        data-testid="l1-section-teams"
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0052CC] dark:text-[#79B8FF]">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#0052CC]/10 dark:bg-[#579DFF]/15 font-mono text-[11px] tabular-nums">
              2
            </span>
            <span>التطوّر والاستخدامات الحقيقية</span>
          </div>
          <h2
            id="l1-sec2-heading"
            className="text-[19px] sm:text-[21px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug"
          >
            كيف تطوّر Jira؟ ومن يستخدمه اليوم؟
          </h2>
        </div>

        {/* Sharp 2-Line Origin Strip */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/70 px-4 py-3.5 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#0052CC]/10 dark:bg-[#579DFF]/15 border border-[#0052CC]/20 dark:border-[#579DFF]/30 text-[#0052CC] dark:text-[#79B8FF] flex items-center justify-center shrink-0 mt-0.5">
            <History className="w-4 h-4" strokeWidth={1.9} />
          </div>
          <p className="text-[13.5px] sm:text-[14px] text-slate-700 dark:text-slate-300 leading-[1.85]">
            انطلق Jira عام{' '}
            <span
              dir="ltr"
              className="inline-block font-mono font-bold text-[13px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-900 dark:text-white mx-0.5"
            >
              2002
            </span>{' '}
            كأداة متخصصة لتتبّع الأخطاء البرمجية (
            <span
              dir="ltr"
              className="inline-block font-mono text-[12px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-[#0052CC] dark:text-[#79B8FF] mx-0.5"
            >
              Bug Tracking
            </span>
            )، ثم تطوّر تدريجياً ليصبح مساحة عمل مرنة تعتمد عليها كل أقسام المؤسسة الحديثة. اختر أي فريق أدناه لمعاينة كيف يطبّقه يومياً:
          </p>
        </div>

        {/* Interactive 5-Team Use-Case Switcher */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 overflow-hidden">
          {/* Team Tabs */}
          <div
            role="tablist"
            aria-label="أمثلة استخدام Jira حسب الفريق"
            className="flex flex-wrap items-center gap-1.5 p-2.5 bg-slate-50/90 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-700"
          >
            {TEAM_USE_CASES.map((team) => {
              const Icon = team.icon;
              const isActive = team.id === activeTeam.id;
              return (
                <button
                  key={team.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`l1-team-panel-${team.id}`}
                  data-testid={`l1-team-tab-${team.id}`}
                  onClick={() => setActiveTeamId(team.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12.5px] font-semibold border transition-colors duration-150 cursor-pointer ${
                    isActive
                      ? 'bg-[#0052CC] text-white border-[#0052CC] dark:bg-[#0052CC] dark:text-white dark:border-[#579DFF]'
                      : 'bg-white dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.9} />
                  <span>{team.labelAr}</span>
                  <span
                    dir="ltr"
                    className={`font-mono text-[10.5px] px-1 py-0.5 rounded ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {team.labelEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Active Team Detail Panel */}
          <div
            id={`l1-team-panel-${activeTeam.id}`}
            role="tabpanel"
            data-testid="l1-team-active-panel"
            className="p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#0052CC]/10 dark:bg-[#579DFF]/15 text-[#0052CC] dark:text-[#79B8FF] flex items-center justify-center shrink-0">
                    <ActiveTeamIcon className="w-4 h-4" strokeWidth={1.9} />
                  </span>
                  <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                    {activeTeam.headline}
                  </h3>
                </div>
                <p className="text-[14px] text-slate-600 dark:text-slate-300 leading-[1.85]">
                  <BilingualText text={activeTeam.summary} />
                </p>
              </div>
            </div>

            {/* Realistic Mini Work Item Preview Card */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div dir="ltr" className="flex items-center gap-2">
                  <span className="font-mono text-[12px] font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-600">
                    {activeTeam.sampleTicket.key}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border ${getTypeBadgeClass(
                      activeTeam.sampleTicket.typeTone
                    )}`}
                  >
                    {activeTeam.sampleTicket.type}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className={`font-mono text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded border ${getStatusLozengeClass(
                    activeTeam.sampleTicket.statusTone
                  )}`}
                >
                  {activeTeam.sampleTicket.status}
                </span>
              </div>

              <p className="text-[14.5px] font-semibold text-slate-900 dark:text-white">
                {activeTeam.sampleTicket.title}
              </p>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/80 dark:border-slate-700 text-[12px] text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>{activeTeam.sampleTicket.assignee}</span>
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-[11.5px] text-slate-500 dark:text-slate-400"
                >
                  {activeTeam.sampleTicket.meta}
                </span>
              </div>
            </div>

            {/* Workflow Strip + Daily Uses */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start pt-1">
              <ul className="md:col-span-8 space-y-2 text-[13.5px] text-slate-700 dark:text-slate-300 leading-[1.8]">
                {activeTeam.bullets.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2
                      className="w-4 h-4 text-[#0052CC] dark:text-[#79B8FF] shrink-0 mt-1"
                      strokeWidth={2}
                    />
                    <span>
                      <BilingualText
                        text={item}
                        badgeClassName="font-mono text-[12px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-600 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                      />
                    </span>
                  </li>
                ))}
              </ul>

              <div className="md:col-span-4 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 p-3 space-y-2">
                <span className="block text-[11.5px] font-semibold text-slate-500 dark:text-slate-400">
                  مسار العمل النموذجي (
                  <span dir="ltr" className="font-mono">
                    Workflow
                  </span>
                  )
                </span>
                <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                  {activeTeam.workflowSteps.map((step, sIdx) => (
                    <span
                      key={step}
                      className="inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-200">
                        {step}
                      </span>
                      {sIdx < activeTeam.workflowSteps.length - 1 && (
                        <ArrowRight className="w-3 h-3 text-slate-400 shrink-0" />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 3: Why Teams Rely on Jira (The 3 Pillars)
         ================================================================ */}
      <section
        aria-labelledby="l1-sec3-heading"
        data-testid="l1-section-pillars"
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0052CC] dark:text-[#79B8FF]">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#0052CC]/10 dark:bg-[#579DFF]/15 font-mono text-[11px] tabular-nums">
              3
            </span>
            <span>القيمة العملية للفريق</span>
          </div>
          <h2
            id="l1-sec3-heading"
            className="text-[19px] sm:text-[21px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug"
          >
            لماذا تعتمد عليه الفرق؟ (الركائز الثلاث)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {THREE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.id}
                data-testid={`l1-pillar-${pillar.id}`}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-600 transition-colors duration-150"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center ${pillar.iconBgClass} ${pillar.iconColorClass}`}
                    >
                      <Icon className="w-4.5 h-4.5" strokeWidth={1.9} />
                    </div>
                    <span
                      dir="ltr"
                      className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400"
                    >
                      {pillar.titleEn}
                    </span>
                  </div>

                  <h3 className="text-[16px] font-bold text-slate-950 dark:text-white">
                    {pillar.titleAr}
                  </h3>

                  <p className="text-[13.5px] text-slate-600 dark:text-slate-300 leading-[1.85]">
                    <BilingualText
                      text={pillar.description}
                      badgeClassName="font-mono text-[12px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                    />
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-700/80">
                  <span
                    dir="ltr"
                    className="inline-block font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-600 text-slate-700 dark:text-slate-300"
                  >
                    {pillar.highlightBadge}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================================================================
          SECTION 4: Quick Tour of Jira Capabilities + Direct Simulator CTA
         ================================================================ */}
      <section
        aria-labelledby="l1-sec4-heading"
        data-testid="l1-section-capabilities"
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0052CC] dark:text-[#79B8FF]">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#0052CC]/10 dark:bg-[#579DFF]/15 font-mono text-[11px] tabular-nums">
              4
            </span>
            <span>خريطة أدواتك في Jira Lab</span>
          </div>
          <h2
            id="l1-sec4-heading"
            className="text-[19px] sm:text-[21px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug"
          >
            نظرة سريعة على قدرات Jira (والتي ستطبّقها بيدك في{' '}
            <span
              dir="ltr"
              className="inline-block font-mono text-[17px] text-[#0052CC] dark:text-[#79B8FF]"
            >
              Jira Lab
            </span>
            )
          </h2>
        </div>

        {/* 6-Card Compact Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.id}
                data-testid={`l1-capability-${cap.id}`}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60 p-4 space-y-2.5 hover:border-[#0052CC]/40 dark:hover:border-slate-500 transition-colors duration-150"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-[#0052CC]/[0.08] dark:bg-[#579DFF]/[0.14] border border-[#0052CC]/15 dark:border-[#579DFF]/25 text-[#0052CC] dark:text-[#79B8FF] flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" strokeWidth={1.9} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[14px] font-bold text-slate-900 dark:text-white leading-tight">
                      {cap.titleAr}
                    </h3>
                    <span
                      dir="ltr"
                      className="block font-mono text-[10.5px] leading-tight text-[#0052CC] dark:text-[#79B8FF] mt-0.5"
                    >
                      {cap.titleEn}
                    </span>
                  </div>
                </div>
                <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-[1.8]">
                  <BilingualText
                    text={cap.description}
                    badgeClassName="font-mono text-[11.5px] px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                  />
                </p>
              </div>
            );
          })}
        </div>

        {/* Sleek Callout Bar Directly Underneath */}
        <div className="rounded-xl border border-[#0052CC]/25 dark:border-slate-600 bg-[#0052CC]/[0.04] dark:bg-slate-900/80 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-[#0052CC] text-white flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4" strokeWidth={2} />
            </div>
            <div className="space-y-0.5">
              <p className="text-[14.5px] font-bold text-slate-900 dark:text-white">
                كل هذه القدرات جاهزة للتجربة العملية الآن
              </p>
              <p className="text-[13px] text-slate-600 dark:text-slate-300 leading-[1.7]">
                تصفّح اللوحات، وأنشئ المهام، وجرّب الفلاتر والأتمتة بحرية تامة داخل البيئة التفاعلية المدمجة.
              </p>
            </div>
          </div>

          <button
            type="button"
            data-testid="l1-launch-simulator-btn"
            onClick={onLaunchSimulator}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0052CC] hover:bg-[#0747A6] text-white text-[13px] font-semibold border border-[#0052CC] dark:border-[#579DFF]/50 transition-colors duration-150 shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0052CC]/50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>جرّب هذه الأدوات الآن في محاكي Jira</span>
          </button>
        </div>
      </section>

      {/* ================================================================
          SECTION 5: Busting the Top 3 Myths (Interactive Accordion)
         ================================================================ */}
      <section
        aria-labelledby="l1-sec5-heading"
        data-testid="l1-section-myths"
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#0052CC] dark:text-[#79B8FF]">
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-[#0052CC]/10 dark:bg-[#579DFF]/15 font-mono text-[11px] tabular-nums">
              5
            </span>
            <span>قبل أن ننطلق</span>
          </div>
          <h2
            id="l1-sec5-heading"
            className="text-[19px] sm:text-[21px] font-bold tracking-tight text-slate-950 dark:text-white leading-snug"
          >
            تصحيح أشهر 3 مفاهيم خاطئة لدى المبتدئين
          </h2>
          <p className="text-[14px] text-slate-600 dark:text-slate-300 leading-[1.8]">
            اضغط على أي سؤال أدناه لتصحيح التصوّر الشائع والانطلاق بثقة:
          </p>
        </div>

        <div className="space-y-2.5">
          {MYTH_ITEMS.map((item, idx) => {
            const isOpen = openMythIndex === idx;
            const panelId = `l1-myth-panel-${idx}`;
            return (
              <div
                key={item.id}
                className={`rounded-xl border transition-colors duration-150 overflow-hidden ${
                  isOpen
                    ? 'border-[#0052CC]/35 dark:border-slate-600 bg-white dark:bg-slate-900/80'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/50 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  data-testid={`l1-myth-toggle-${idx}`}
                  onClick={() => setOpenMythIndex(isOpen ? null : idx)}
                  className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0052CC]/40"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        isOpen
                          ? 'bg-[#0052CC] text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-600'
                      }`}
                    >
                      <HelpCircle className="w-3.5 h-3.5" strokeWidth={2} />
                    </span>
                    <span className="text-[14.5px] sm:text-[15px] font-bold text-slate-900 dark:text-white leading-snug">
                      <BilingualText text={item.myth} disableTooltips />
                    </span>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#0052CC] dark:text-[#79B8FF]' : ''
                    }`}
                    strokeWidth={2}
                  />
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    data-testid={`l1-myth-panel-${idx}`}
                    className="px-4 sm:px-5 pb-4 pt-1 border-t border-slate-100 dark:border-slate-700/80 space-y-3"
                  >
                    <div className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 px-2.5 py-1 rounded-md mt-2">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.realityLabel}</span>
                    </div>

                    <p className="text-[14px] text-slate-700 dark:text-slate-300 leading-[1.9]">
                      <BilingualText
                        text={item.answer}
                        badgeClassName="font-mono text-[12px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-600 text-[#0052CC] dark:text-[#79B8FF] inline-block mx-0.5"
                      />
                    </p>

                    <div
                      dir="ltr"
                      className="flex flex-wrap items-center justify-end gap-1.5 pt-0.5"
                    >
                      {item.takeawayBadges.map((badge) => (
                        <span
                          key={badge}
                          className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
