# Jira Simulator UI Cleanup & Interactivity Specification (Batch 1)

## Objective
Clean up the newly redesigned **Atlassian Jira Cloud Simulator** by removing unused/legacy UI elements from the Top Bar and Left Sidebar, wiring full interactivity to all remaining sidebar navigation items, and implementing an authentic interactive **`Recent`** dropdown/popover matching the attached official Jira screenshot.

---

## Critical Constraints (DO NOT BREAK)
- **State & Logic Preservation:** Do NOT break or alter `JiraStateContext`, `ExerciseValidator`, `localStorage` auto-save persistence, Sandbox Mode, Drag & Drop, or keyboard shortcuts (`c`, `/`, `Escape`).
- **Outer Platform Isolation:** Do NOT touch the outer Arabic (`dir="rtl"`) Learning Platform shell, LessonView, Course Sidebar, or the top **Simulator Context Bar**.
- **Language & Direction:** Keep the embedded Jira Simulator strictly in **English (`dir="ltr"`)**.
- **Theme Support:** Ensure all new/updated components (especially the `Recent` dropdown/popover) seamlessly support both **Official Atlassian Light Mode** and **Official Atlassian Dark Mode**.

---

## 1. Global Top Bar Cleanup
Remove the following unnecessary buttons from the Jira Simulator's global top navigation bar:
1. **App Switcher (`Switch apps`)** — remove the 4-square / 9-dot grid icon button.
2. **`See plans`** — remove the upgrade/plans button.
3. **Help (`?`)** — remove the help icon button.

Keep the remaining essential top bar controls (Jira logo, search bar, `+ Create` button, notifications/settings/avatar as appropriate) cleanly aligned with balanced spacing.

---

## 2. Left Sidebar Cleanup & Legacy Removal
1. **Remove Unused Sidebar Items:** Completely remove the following items from the Jira Simulator's left sidebar:
   - `For you`
   - `Apps`
   - `Plans`
2. **Remove All Legacy Tabs:** Inspect the simulator container, header, and sub-header, and completely remove any old/duplicate navigation tabs or leftover tab bars from previous versions of the project. There must be **ONLY ONE** unified Jira left sidebar controlling the simulator views.

---

## 3. Full Interactivity for Remaining Sidebar Items
Ensure every remaining item in the Jira Simulator's left sidebar is 100% interactive (`onClick`), updates the active view state cleanly, highlights the active item with Jira's official blue active indicator, and renders its corresponding functional view connected to `JiraStateContext`:

- **PLANNING:**
  - `Board` — Active Sprint Kanban/Scrum Board with Drag & Drop.
  - `Backlog` — Sprint planning, Create/Start Sprint, Backlog issue list.
  - `Timeline` — Roadmap & Epic date bars.
  - `Issues` — All Issues list, JQL search bar, and saved filters.
  - `Reports` — Burndown, Velocity, and Dashboard charts.
- **DEVELOPMENT:**
  - `Code` — Git branches, commits, and Smart Commit integration.
  - `Releases` — Fix Versions (e.g., `v1.0`, `v2.0`) and release progress.
- **SETTINGS:**
  - `Automation` — No-code Trigger → Condition → Action rule builder.
  - `Project settings` — Workflows, Issue Types, Custom Fields, Permissions.

Verify there are **zero dead or non-functional buttons** left in the sidebar.

---

## 4. Interactive `Recent` Dropdown / Popover (Match Attached Screenshot)
Make the **`Recent`** item in the sidebar/navigation fully interactive:
- **Trigger:** Clicking `Recent` opens a clean, elevated dropdown/popover menu (and clicking outside or pressing `Escape` closes it).
- **Visual Fidelity:** Match the exact layout, typography, spacing, icons, section headers, and hover states shown in the **attached official Jira screenshot**.
- **Dynamic Data (`JiraStateContext`):**
  - Display the list of recently accessed/active projects from `JiraStateContext` (showing each project's avatar/icon, name, key, and type, e.g., *Software project*).
  - If the screenshot includes recent boards/issues or a "View all projects" footer link, populate them dynamically from `JiraStateContext`.
  - Clicking any project in the `Recent` popover switches the active project context cleanly and closes the popover.

---

## 5. Final Verification Checklist
- [ ] `Switch apps`, `See plans`, and `Help` are completely gone from the top bar.
- [ ] `For you`, `Apps`, `Plans`, and all legacy tabs are completely gone.
- [ ] Every remaining sidebar button switches views smoothly with zero dead buttons.
- [ ] Clicking `Recent` opens the authentic Jira-style popover matching the attached screenshot and works in both Light Mode and Dark Mode.