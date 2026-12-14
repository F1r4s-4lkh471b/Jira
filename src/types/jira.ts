export type ProjectTemplate = 'scrum' | 'kanban';
export type ProjectManagementType = 'team-managed' | 'company-managed';

export type SpaceBackgroundPresetId =
  | 'default'
  | 'ocean-blue'
  | 'soft-indigo'
  | 'emerald-mist'
  | 'warm-amber'
  | 'subtle-dots';

export type SpaceMemberRole = 'Administrator' | 'Member' | 'Viewer';

export interface SpaceMember {
  id: string;
  userId: string;
  name: string;
  email?: string;
  role: SpaceMemberRole;
  avatarInitials: string;
  addedAt: string;
}

export interface SavedSpaceTemplate {
  id: string;
  name: string;
  description: string;
  template: ProjectTemplate;
  managementType: ProjectManagementType;
  background: SpaceBackgroundPresetId;
  sourceProjectKey: string;
  createdAt: string;
}

export interface JiraProject {
  id: string;
  name: string;
  key: string;
  template: ProjectTemplate;
  managementType: ProjectManagementType;
  lead: string;
  description?: string;
  background?: SpaceBackgroundPresetId;
  members?: SpaceMember[];
  createdAt: string;
}

export type IssueType = 'Epic' | 'Story' | 'Task' | 'Bug' | 'Sub-task';
export type IssueStatus = 'To Do' | 'In Progress' | 'In Review' | 'Done';
export type IssuePriority = 'Highest' | 'High' | 'Medium' | 'Low' | 'Lowest';

export interface IssueComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface JiraIssue {
  id: string;
  key: string;
  projectId: string;
  type: IssueType;
  summary: string;
  description: string;
  status: IssueStatus;
  priority: IssuePriority;
  assignee: string | null;
  reporter: string;
  labels: string[];
  components: string[];
  storyPoints: number | null;
  epicId: string | null;
  parentId: string | null; // For Sub-task linking to Story/Task/Bug
  sprintId: string | null;
  fixVersion: string | null;
  order: number; // Position rank in Backlog/Sprint (smaller = higher priority)
  wasTopOfBacklog?: boolean; // Tracks if issue was ordered at #1 in Backlog
  returnedToBacklogFromSprint?: boolean; // Tracks if incomplete issue was returned to Backlog on Complete Sprint
  archivedInCompletedSprint?: boolean;
  startDate?: string | null;
  dueDate?: string | null;
  watchers: string[];
  comments: IssueComment[];
  gitBranches: string[];
  customFieldValues: Record<string, string>;
  createdAt: string;
  updatedAt?: string;
}

export type SprintStatus = 'planned' | 'active' | 'completed';

export interface JiraSprint {
  id: string;
  projectId: string;
  name: string;
  goal: string;
  durationWeeks: number;
  duration?: string;
  status: SprintStatus;
  startDate?: string;
  endDate?: string;
  completedAt?: string;
}

export interface UpdateSprintInput {
  name?: string;
  startDate?: string;
  endDate?: string;
  goal?: string;
  duration?: string;
  durationWeeks?: number;
}

export interface StartSprintPayload {
  name: string;
  duration: string;
  startDate: string;
  endDate: string;
  goal: string;
}

export type IssueLinkType = 'blocks' | 'is blocked by' | 'duplicates' | 'relates to';

export interface JiraIssueLink {
  id: string;
  sourceIssueId: string;
  targetIssueId: string;
  type: IssueLinkType;
}

export interface JiraFilter {
  id: string;
  name: string;
  jql: string;
  projectId?: string;
}

export interface JiraRelease {
  id: string;
  projectId: string;
  name: string;
  releaseDate?: string;
  status: 'unreleased' | 'released';
}

export interface JiraDashboardGadget {
  id: string;
  type: 'Pie Chart' | 'Filter Results' | 'Assigned to Me' | 'Sprint Burndown';
  title: string;
  config: Record<string, string>;
}

export interface JiraDashboard {
  id: string;
  name: string;
  gadgets: JiraDashboardGadget[];
}

export interface JiraAutomationRule {
  id: string;
  name: string;
  trigger: string;
  conditionType: IssueType | 'Any';
  conditionPriority: IssuePriority | 'Any';
  actionAssign: string | null;
  actionComment: string | null;
  enabled: boolean;
  executedCount?: number;
  lastExecutionLog?: string;
}

export interface JiraCustomField {
  id: string;
  name: string;
  options: string[];
}

export interface JiraUser {
  id: string;
  name: string;
  role: string;
  avatarInitials: string;
}

export type SwimlaneMode = 'none' | 'epic' | 'assignee' | 'priority';
export type ActiveJiraView = 'backlog' | 'board' | 'jql' | 'timeline' | 'dashboards' | 'automation' | 'settings';

export type JiraActivityAction =
  | 'created'
  | 'updated'
  | 'commented'
  | 'deleted'
  | 'subtask_added'
  | 'subtask_toggled'
  | 'sprint_started'
  | 'sprint_completed';

export interface JiraActivityItem {
  id: string;
  action: JiraActivityAction;
  issueId?: string;
  issueKey?: string;
  summary: string;
  detail?: string;
  projectId: string;
  actorName: string;
  timestamp: string;
}

export interface JiraToastMessage {
  id: string;
  message: string;
  issueId?: string;
  issueKey?: string;
  actionLabel?: string;
  tone?: 'success' | 'info' | 'warning';
}

export interface JiraState {
  currentUser: JiraUser;
  users: JiraUser[];
  projects: JiraProject[];
  activeProjectId: string | null;
  issues: JiraIssue[];
  sprints: JiraSprint[];
  links: JiraIssueLink[];
  filters: JiraFilter[];
  activeJqlQuery: string;
  releases: JiraRelease[];
  dashboards: JiraDashboard[];
  automationRules: JiraAutomationRule[];
  customFields: JiraCustomField[];
  recentActivity?: JiraActivityItem[];
  recentItemIds?: string[];
  recentProjectIds?: string[];
  starredProjectIds?: string[];
  savedTemplates?: SavedSpaceTemplate[];
  activeModuleId: string;
  activeView: ActiveJiraView;
  swimlaneMode: SwimlaneMode;
}

export interface ValidationRuleResult {
  key: string;
  label: string;
  passed: boolean;
}

export interface ModuleValidationSummary {
  moduleId: string;
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  rules: ValidationRuleResult[];
}
