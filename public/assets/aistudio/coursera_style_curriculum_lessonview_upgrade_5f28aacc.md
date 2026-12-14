# Curriculum Alignment (Introduction to Jira) & Coursera-Style LessonView Upgrade

## Objective
1. Upgrade the **Learning Platform's `LessonView` and Course Sidebar** to adopt the clean, structured academic reading experience of **Coursera** (Reading Time metadata, Learning Objectives box, scannable sections, and Key Takeaways summary).
2. Structure the curriculum into **two clear progression tiers**:
   - **Tier 1 — المستوى التأسيسي (Foundational Level):** Modeled after the syllabus, flow, and modern Atlassian terminology of Coursera's official *Introduction to Jira* (2 focused modules).
   - **Tier 2 — المستوى المتوسط والمتقدم (Intermediate & Advanced Level):** Preserve ALL existing advanced units (Scrum/Backlog, Timeline, JQL, Issue Linking, Releases, Reports, Automation, Git/Smart Commits) and the **Dual-Mode Capstone Project**, retrofitting them with the same Coursera-style metadata.

---

## Critical Constraints (DO NOT BREAK)
- **Preserve Core Engine:** Do NOT break `JiraStateContext`, `ExerciseValidator`, `localStorage` persistence, manual lesson completion toggle, Sandbox Mode, Dark Mode, or the isolated English (`dir="ltr"`) Jira Simulator.
- **No Quizzes:** Keep Knowledge Checks (MCQs) removed as established previously.
- **Original Arabic Content:** Write all Arabic explanations in clear, natural, original instructional prose (never copy copyrighted text verbatim), while keeping official Atlassian Jira Cloud UI terms in `dir="ltr"` monospace badges.
- **Terminology Modernization:** Introduce Atlassian's modern term **`Work Items`** (عناصر العمل) alongside **`Issues`** so learners recognize both in real-world Jira Cloud environments.

---

## 1. Coursera-Style `LessonView` & Sidebar Enhancements
Upgrade `LessonView` (Arabic `dir="rtl"`) with a calm, structured academic layout:

1. **Lesson Header Metadata Strip:**
   - Display a subtle tier pill (e.g., `المستوى التأسيسي` or `المستوى المتقدم`), the module title, and an **Estimated Reading Time** badge with a small clock icon (e.g., `قراءة: 4 دقائق`).
2. **"أهداف هذا الدرس" (Learning Objectives Box):**
   - Placed immediately under the lesson title in a clean, minimal bordered card with a subtle accent icon.
   - Lists 2–3 crisp, actionable learning outcomes for the lesson.
3. **Structured Reading Body:**
   - Short, scannable paragraphs (`max-w-[740px]`), clear `H2`/`H3` subheadings, bulleted comparisons, and inline `dir="ltr"` badges for exact Jira UI elements (e.g., `+ Create`, `Board`, `Basic Search`).
4. **"خلاصة الدرس" (Key Takeaways Box):**
   - Placed at the end of the reading content (directly above the Simulator Launch CTA card).
   - Summarizes the 3 most important points to remember before jumping into the Jira Simulator.
5. **Tiered Course Sidebar:**
   - Group modules cleanly under two collapsible/labeled tier headers:
     - **`المستوى التأسيسي — Introduction to Jira`**
     - **`المستوى المتقدم والاحترافي`**
   - Show the subtle estimated reading time (e.g., `4 د`) next to each lesson item in the sidebar.

---

## 2. Tier 1 Content: Foundational Level (Modeled on *Introduction to Jira*)
Update/structure the first two modules in the curriculum data file to align with the core learning objectives of Atlassian's *Introduction to Jira*, directly paired with hands-on exercises in the built-in Jira Simulator:

### Module 1: البداية السريعة مع Jira (`Get started quickly with Jira`)
- **Lesson 1.1: المفاهيم الأساسية: عناصر العمل (`Work Items`)، المشاريع (`Projects`)، واللوحات (`Boards`)** *(4 دقائق)*
  - *Objectives:* Understand what Jira is used for, distinguish between `Work Items` (Issues), `Projects`, and `Boards`, and recognize how teams organize daily work.
  - *Content:* Clear explanation of the 3 core building blocks of Jira Cloud with a practical real-world software team example.
  - *Simulator Link:* Explore the project sidebar, horizontal tabs, and active `Board` inside the Jira Simulator.
- **Lesson 1.2: التنقل في واجهة Jira وإنشاء أول عنصر عمل (`Create Work Item`)** *(5 دقائق)*
  - *Objectives:* Navigate the modern Jira Cloud top bar and project tabs confidently, and create a well-structured `Work Item` using the `+ Create` button.
  - *Content:* Walkthrough of the global navigation bar, `Recent` menu, horizontal project tabs (`Summary`, `Board`, `Backlog`), and essential fields (`Summary`, `Work Type / Issue Type`, `Description`, `Assignee`, `Priority`).
  - *Simulator Link:* Create a new work item in the simulator and verify it appears on the board.

### Module 2: تتبّع عملك بفعالية (`Track your work effectively in Jira`)
- **Lesson 2.1: تتبّع التقدم وإدارة سير العمل (`Workflows & Board Tracking`)** *(4 دقائق)*
  - *Objectives:* Move work items across workflow statuses (`To Do` → `In Progress` → `In Review` → `Done`), update details, and collaborate using comments.
  - *Content:* Explain how statuses reflect real-time progress, how Drag & Drop updates the workflow, and best practices for keeping work items up to date for the team.
  - *Simulator Link:* Drag a work item across columns on the `Board` and open its detail drawer to update its priority or add a comment.
- **Lesson 2.2: البحث السريع والبحث الأساسي (`Quick Search` & `Basic Search`)** *(5 دقائق)*
  - *Objectives:* Locate specific work items, boards, and projects quickly using the top search bar (`/`) and filter lists using `Basic Search` in the `Issues` tab.
  - *Content:* Contrast `Quick Search` (top bar) vs. `Basic Search` (filtering by `Project`, `Type`, `Status`, `Assignee`), preparing the learner smoothly for advanced `JQL` in Tier 2.
  - *Simulator Link:* Use the search bar and `Issues` filters inside the simulator to find specific tasks.

---

## 3. Tier 2 Content: Preserving All Intermediate, Advanced & Capstone Units
- Keep ALL existing intermediate/advanced units intact (Scrum vs. Kanban, Backlog & Sprint Planning, Epics & Timeline, JQL, Issue Linking, Releases/Versions, Reports & Dashboards, No-Code Automation, Git/Smart Commits) and the **Dual-Mode Capstone Project**.
- Retrofit every existing Tier 2 lesson with:
  - Estimated Reading Time (`readingTime`)
  - 2–3 concise `learningObjectives`
  - 3 crisp `keyTakeaways`
- Ensure `ExerciseValidator` continues to validate all existing unit exercises without breaking any IDs or rules.

---

## 4. Final Verification Checklist
- [ ] Course Sidebar clearly separates **المستوى التأسيسي** (Modules 1–2) and **المستوى المتقدم والاحترافي** (existing advanced modules + Capstone).
- [ ] Every lesson in `LessonView` displays Reading Time, **أهداف هذا الدرس**, clean editorial content, and **خلاصة الدرس** above the Simulator CTA.
- [ ] Modern Atlassian terminology (`Work Items` / `Basic Search`) is integrated naturally alongside `Issues`.
- [ ] All existing `ExerciseValidator` checks, `JiraStateContext` features, Dark Mode, and Dual-Mode Capstone Project work with zero regressions.