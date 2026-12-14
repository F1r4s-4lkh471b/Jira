export type MiniBoardStatus = 'To Do' | 'In Progress' | 'Done';

export interface MiniBoardCard {
  id: string;
  key: string;
  type: 'Story' | 'Bug' | 'Task';
  title: string;
  assignee: string;
  assigneeInitials: string;
  status: MiniBoardStatus;
  priority: 'High' | 'Medium';
}

export interface ChaosFeedItem {
  id: string;
  channel: string;
  sender: string;
  time: string;
  message: string;
  problemTag: string;
}

export interface RealWorldTeamRole {
  id: 'software' | 'cyber-it' | 'product';
  label: string;
  englishLabel: string;
  headline: string;
  summary: string;
  sampleTicket: {
    key: string;
    type: 'Story' | 'Bug' | 'Task';
    title: string;
    priority: string;
    owner: string;
    workflowSteps: string[];
    activeStepIndex: number;
  };
  realWorldImpact: string[];
}

export const CHAOS_FEED_ITEMS: ChaosFeedItem[] = [
  {
    id: 'chaos-1',
    channel: 'مجموعة واتساب الفريق',
    sender: 'سارة (المنتج)',
    time: '09:14 ص',
    message: 'يا جماعة، هل انتهى أحد من إصلاح خطأ الدفع الذي تكلمنا عنه يوم الثلاثاء؟',
    problemTag: 'لا يوجد مالك واضح للمهمة',
  },
  {
    id: 'chaos-2',
    channel: 'بريد إلكتروني (19 رداً)',
    sender: 'خالد (التطوير)',
    time: '10:02 ص',
    message: 'ظننت أن طارق يعمل عليه! أرسلت الملف المعدّل في رسالة أخرى أمس.. أين آخر نسخة؟',
    problemTag: 'تشتت المعلومات والملفات',
  },
  {
    id: 'chaos-3',
    channel: 'ملف Excel مشترك v4_FINAL2',
    sender: 'مدير المشروع',
    time: '11:45 ص',
    message: 'الجدول لم يُحدّث منذ أسبوع، وموعد التسليم للعميل غداً دون معرفة ما اكتمل فعلياً!',
    problemTag: 'تأخر التسليم وغياب الرؤية',
  },
];

export const INITIAL_MINI_BOARD_CARDS: MiniBoardCard[] = [
  {
    id: 'card-1',
    key: 'SHOP-12',
    type: 'Bug',
    title: 'إصلاح خطأ تأكيد الدفع عند استخدام البطاقة',
    assignee: 'خالد',
    assigneeInitials: 'خ',
    status: 'To Do',
    priority: 'High',
  },
  {
    id: 'card-2',
    key: 'SHOP-14',
    type: 'Story',
    title: 'إضافة إشعار فوري للعميل بعد إتمام الطلب',
    assignee: 'ريم',
    assigneeInitials: 'ر',
    status: 'In Progress',
    priority: 'Medium',
  },
  {
    id: 'card-3',
    key: 'SHOP-15',
    type: 'Task',
    title: 'تحديث وثائق واجهة البرمجة API للإصدار v1.2',
    assignee: 'طارق',
    assigneeInitials: 'ط',
    status: 'Done',
    priority: 'Medium',
  },
];

const STATUS_CYCLE: Record<MiniBoardStatus, MiniBoardStatus> = {
  'To Do': 'In Progress',
  'In Progress': 'Done',
  Done: 'To Do',
};

/**
 * Pure helper advancing a single mini-board card to the next workflow column.
 */
export function advanceSampleCardStatus(
  cards: MiniBoardCard[],
  cardId: string
): MiniBoardCard[] {
  return cards.map((card) =>
    card.id === cardId
      ? { ...card, status: STATUS_CYCLE[card.status] }
      : card
  );
}

/**
 * Pure helper counting cards per column for live progress summary.
 */
export function countCardsByStatus(
  cards: MiniBoardCard[]
): Record<MiniBoardStatus, number> {
  return cards.reduce(
    (acc, card) => {
      acc[card.status] += 1;
      return acc;
    },
    { 'To Do': 0, 'In Progress': 0, Done: 0 } as Record<MiniBoardStatus, number>
  );
}

export const REAL_WORLD_ROLES: RealWorldTeamRole[] = [
  {
    id: 'software',
    label: 'تطوير البرمجيات',
    englishLabel: 'Software Dev',
    headline: 'تخطيط الميزات وتتبع الأخطاء وربط الكود البرمجي مباشرة باللوحة',
    summary:
      'تستخدم فرق الهندسة Jira لتقسيم ميزات التطبيق إلى Stories وBugs، وتخطيطها في Sprints كل أسبوعين، وربط كل تعديل برمجي في GitHub مباشرة برقم البطاقة.',
    sampleTicket: {
      key: 'APP-204',
      type: 'Story',
      title: 'بناء تسجيل الدخول بالبصمة لتطبيق الهاتف',
      priority: 'High',
      owner: 'فريق تطبيقات الجوال',
      workflowSteps: ['Backlog', 'In Progress', 'Code Review', 'Done'],
      activeStepIndex: 2,
    },
    realWorldImpact: [
      'معرفة فورية بحالة كل ميزة ومن يعمل عليها دون اجتماعات مطوّلة.',
      'ربط تلقائي بين Git Commits والبطاقات لتوثيق سبب كل تعديل في الكود.',
      'قياس سرعة الفريق (Velocity) لتوقع مواعيد الإطلاق بدقة واقعية.',
    ],
  },
  {
    id: 'cyber-it',
    label: 'الأمن السيبراني و IT',
    englishLabel: 'Cybersecurity & IT',
    headline: 'إدارة الثغرات الأمنية، حوادث الأنظمة، وطلبات البنية التحتية',
    summary:
      'تعتمد فرق الأمن السيبراني وتقنية المعلومات على Jira لتصنيف الثغرات حسب الخطورة، وضمان معالجتها قبل انتهاء المهلة الزمنية (SLA) مع سجل تدقيق كامل.',
    sampleTicket: {
      key: 'SEC-89',
      type: 'Bug',
      title: 'إغلاق ثغرة تحديث صلاحيات الجلسة في بوابة الإدارة',
      priority: 'Critical',
      owner: 'فريق الاستجابة للحوادث SOC',
      workflowSteps: ['Triage', 'Investigating', 'Patching', 'Verified'],
      activeStepIndex: 1,
    },
    realWorldImpact: [
      'عدم ضياع أي بلاغ أمني أو عطل خادم وسط رسائل البريد اليومية.',
      'سجل تاريخي موثّق (Audit Trail) يوضح من عالج الثغرة ومتى تم التحقق منها.',
      'أتمتة التصعيد الفوري للحوادث الحرجة عبر قواعد Automation.',
    ],
  },
  {
    id: 'product',
    label: 'إدارة المنتجات والفرق',
    englishLabel: 'Product & Ops',
    headline: 'تحويل رؤية الشركة إلى خارطة طريق واضحة ومخرجات قابلة للقياس',
    summary:
      'يستخدم مديرو المنتجات وفرق التسويق والعمليات Jira لربط الأهداف الربع سنوية (Epics) بخطط التنفيذ الأسبوعية ومراقبة الإنجاز عبر لوحات Summary وTimeline.',
    sampleTicket: {
      key: 'GTM-41',
      type: 'Task',
      title: 'تجهيز خطة إطلاق النسخة v2.0 مع فرق التصميم والمبيعات',
      priority: 'High',
      owner: 'مدير المنتج + التسويق',
      workflowSteps: ['Planning', 'In Progress', 'Stakeholder Review', 'Launched'],
      activeStepIndex: 1,
    },
    realWorldImpact: [
      'مواءمة جميع الأقسام حول أولويات واضحة ومواعيد إطلاق مشتركة في Timeline.',
      'تقارير فورية للإدارة العليا حول نسب الإنجاز دون إعداد عروض يدوية متكررة.',
      'تعاون موحّد يربط مستندات Confluence مباشرة بمهام التنفيذ.',
    ],
  },
];
