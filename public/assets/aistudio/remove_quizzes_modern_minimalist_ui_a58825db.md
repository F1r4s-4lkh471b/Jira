# Remove Lesson Quizzes & Modern Minimalist UI Polish

## Objective
1. Completely **remove the Knowledge Check (MCQ) quizzes** from the end of every lesson so the learning flow is faster, cleaner, and focused strictly on understanding the concept and applying it directly in the Jira Simulator.
2. Elevate the **Learning Platform UI** (Header, Course Sidebar, and `LessonView`) to a **modern, minimalist, and visually captivating** aesthetic inspired by **Linear, Vercel, and Stripe Docs**.

---

## Critical Constraints (DO NOT BREAK)
- **Preserve All Core Logic:** Do NOT modify or break `JiraStateContext`, `ExerciseValidator`, `localStorage` persistence, manual lesson completion toggle, Sandbox Mode, Glossary Drawer, Dark Mode, or the isolated English (`dir="ltr"`) Jira Simulator.
- **Language & Direction:** Keep the Learning Platform strictly in **Arabic (`dir="rtl"`)** with seamless Light Mode and Dark Mode support.

---

## 1. Complete Removal of Knowledge Checks (MCQs)
- Remove the Knowledge Check / MCQ quiz section from `LessonView` (and any quiz UI components rendered at the bottom of lessons).
- Remove any quiz-related completion blockers or counters so lessons flow cleanly and directly from the reading content into the **Manual Completion Toggle** and the **"الانتقال إلى محاكي Jira"** CTA.
- Clean up any unused quiz state or imports to keep the codebase lean and error-free.

---

## 2. Modern, Minimalist & Captivating UI Upgrade
Apply high-craft design principles—**calm surfaces, crisp typography, generous whitespace, and one striking focal point per view**:

### A. Sleek Reading Progress & Frosted Header
- Add a razor-thin (`2px`), smooth **Reading Progress Bar** (`#0052CC` / `#579DFF`) fixed at the very top edge of `LessonView` that fills as the user scrolls through the lesson.
- Refine the Top Header to be ultra-clean (`h-14`), translucent (`backdrop-blur-md bg-white/80 dark:bg-[#0B0F19]/80`), with subtle `1px` bottom border and quiet, uncluttered icon/text controls.

### B. Minimalist Editorial Lesson Canvas
- Use a calm, distraction-free reading canvas (`max-w-[740px] mx-auto`) with generous vertical breathing room (`space-y-8`) and crisp `IBM Plex Sans Arabic` typography (`leading-[1.9]`).
- Replace heavy drop shadows and thick borders with ultra-subtle `1px` hairline borders (`border-slate-200/70 dark:border-slate-800/80`) and soft surface elevation.
- Style callouts ("مثال عملي" / "نصيحة") with a refined, minimal right-edge accent bar (`3px` RTL), subtle tinted background, and clean padding.

### C. One Striking Focal Point: The Bottom Action / Simulator CTA
- Since the quizzes are removed, make the bottom transition area of every lesson feel **intentional and visually magnetic**:
  - Design a sleek, modern **Simulator Launch Card** with a very subtle ambient gradient border or soft radial glow (tasteful, never loud), crisp title, short motivating line, and a high-contrast Atlassian Blue primary button (`#0052CC`) with a smooth arrow hover micro-interaction (`group-hover:-translate-x-1 transition-transform`).
  - Place the **Manual Lesson Completion** toggle and **Next/Previous Lesson** navigation cleanly alongside/below it with balanced alignment.

### D. Airy Course Sidebar & Micro-Interactions
- Keep the sidebar calm and scannable with smooth hover transitions (`transition-colors duration-150`), subtle active-state pill highlighting, and clean unit progress indicators.
- Ensure every interactive element (buttons, links, toggles, drawers) has crisp, subtle micro-interactions (`duration-150`–`200`) and zero jarring layout shifts.

---

## 3. Final Verification Checklist
- [ ] All MCQ / Knowledge Check quizzes are completely removed from every lesson.
- [ ] A smooth top reading progress bar works as the user scrolls through a lesson.
- [ ] The UI feels minimalist, spacious, and modern in both Light Mode and Dark Mode.
- [ ] The bottom Simulator CTA card stands out cleanly as the visual focal point of the lesson.
- [ ] The Jira Simulator, `JiraStateContext`, and `ExerciseValidator` remain 100% untouched and functional.