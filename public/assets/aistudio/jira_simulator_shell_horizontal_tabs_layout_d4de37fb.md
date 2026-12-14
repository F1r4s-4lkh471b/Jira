# Jira Simulator Layout Overhaul: Shell & Horizontal Project Tabs (Phase 1)

## Objective
Restructure **ONLY the outer layout shell** of the embedded **Atlassian Jira Cloud Simulator** (Left Sidebar, Project Header, and Horizontal Navigation Tab Bar) to match the exact visual placement, proportions, and styling of the **attached official Jira Cloud screenshot**.

> **Scope Note:** Do **NOT** deeply redesign the internal content of each individual tab view (`Board`, `Backlog`, `Timeline`, `Issues`, `Reports`) in this step. Keep all existing views wired and working as they are—we will refine each tab's internal UI one by one in subsequent steps.

---

## Critical Constraints (DO NOT BREAK)
- **Preserve All Logic:** Do NOT modify or break `JiraStateContext`, `ExerciseValidator`, `localStorage` persistence, Sandbox Mode, Drag & Drop, or keyboard shortcuts (`c`, `/`, `Escape`).
- **Outer Platform Untouched:** Do NOT touch the outer Arabic (`dir="rtl"`) Learning Platform shell, Top Header, Course Sidebar, LessonView, or the top **Simulator Context Bar**.
- **Language & Direction:** Keep the embedded Jira Simulator strictly in **English (`dir="ltr"`)**.
- **Light & Dark Mode:** Ensure the updated shell, sidebar, project header, and horizontal tab bar cleanly support both **Official Atlassian Light Mode** and **Official Atlassian Dark Mode** (`#1D2125` / `#161A1D` surfaces, `#38414A` borders, `#579DFF` active accents).

---

## 1. Left Sidebar Cleanup (Remove `PLANNING` Section)
- Completely **REMOVE** the `PLANNING` section and all of its items (`Board`, `Backlog`, `Timeline`, `Issues`, `Reports`) from the Jira Simulator's left sidebar.
- Keep the remaining sidebar items (`Recent`, `Projects` switcher, `DEVELOPMENT` → `Code`, `Releases`, and `SETTINGS` → `Automation`, `Project settings`) cleanly styled and 100% interactive, matching the proportions and visual style of the attached screenshot.

---

## 2. Project Header & Horizontal Tab Bar (Match Attached Screenshot)
Inside the main workspace area of the Jira Simulator, arrange the top project header and horizontal navigation tabs to **match the exact placement, spacing, typography, and icons shown in the attached screenshot**:

1. **Project Header Area:**
   - Display the project breadcrumb / project icon + project title cleanly at the top of the workspace, matching the screenshot's exact alignment and spacing.
2. **Horizontal Project Navigation Tab Bar:**
   - Directly beneath the project header, render a full-width horizontal tab bar with a crisp bottom border (`1px solid #DFE1E6` in Light Mode / `#38414A` in Dark Mode).
   - Include these tabs in order with matching Jira icons:
     - **`Summary`**
     - **`Board`**
     - **`Backlog`**
     - **`Timeline`**
     - **`Issues`**
     - **`Reports`**
   - **Active Tab Styling:** Official Atlassian blue text (`#0C66E4` light / `#579DFF` dark) with a solid `2px` bottom blue indicator bar and subtle hover states on inactive tabs.

---

## 3. Clean Wiring to Existing Views
- Clicking any tab in the new horizontal bar must smoothly switch the active view rendered below it:
  - `Board`, `Backlog`, `Timeline`, `Issues`, and `Reports` → render their **existing** functional components connected to `JiraStateContext`.
  - `Summary` → render a clean, minimal placeholder container (e.g., showing the project name and basic issue count from `JiraStateContext`) so the tab works without errors while we prepare to build its full UI in the next step.
- Clicking sidebar items (`Code`, `Releases`, `Automation`, `Project settings`) must still switch cleanly to their respective views.

---

## 4. Verification Checklist
- [ ] `PLANNING` section is completely removed from the left sidebar.
- [ ] The Project Header and Horizontal Tab Bar (`Summary`, `Board`, `Backlog`, `Timeline`, `Issues`, `Reports`) match the attached screenshot's exact layout and placement.
- [ ] All existing simulator views and `ExerciseValidator` rules continue working without any errors.
- [ ] Both Light Mode and Dark Mode render cleanly with proper contrast.