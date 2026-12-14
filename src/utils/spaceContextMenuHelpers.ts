import {
  JiraProject,
  JiraUser,
  SavedSpaceTemplate,
  SpaceBackgroundPresetId,
  SpaceMember,
  SpaceMemberRole,
} from '../types/jira';

export interface SpaceBackgroundPreset {
  id: SpaceBackgroundPresetId;
  label: string;
  description: string;
  swatchClass: string;
  workspaceLightClass: string;
  workspaceDarkClass: string;
  patternType?: 'dots';
}

export const SPACE_BACKGROUND_PRESETS: SpaceBackgroundPreset[] = [
  {
    id: 'default',
    label: 'Default',
    description: 'Clean standard Jira surface',
    swatchClass:
      'bg-white dark:bg-[#1D2125] border border-[#DFE1E6] dark:border-slate-500',
    workspaceLightClass: 'bg-white',
    workspaceDarkClass: 'dark:bg-[#1D2125]',
  },
  {
    id: 'ocean-blue',
    label: 'Ocean Blue',
    description: 'Soft Atlassian sky tint',
    swatchClass:
      'bg-gradient-to-br from-[#DCEBFF] to-[#EDF5FF] dark:from-[#12263F] dark:to-[#19283B] border border-[#0C66E4]/35 dark:border-[#579DFF]/45',
    workspaceLightClass:
      'bg-gradient-to-b from-[#EEF5FF] via-[#F5F9FF] to-white',
    workspaceDarkClass:
      'dark:bg-gradient-to-b dark:from-[#132236] dark:via-[#18212E] dark:to-[#1D2125]',
  },
  {
    id: 'soft-indigo',
    label: 'Soft Indigo',
    description: 'Calm indigo studio wash',
    swatchClass:
      'bg-gradient-to-br from-[#E6E3FF] to-[#F3F1FF] dark:from-[#211B3A] dark:to-[#1D1E30] border border-[#6554C0]/35 dark:border-[#9F8FEF]/45',
    workspaceLightClass:
      'bg-gradient-to-b from-[#F2F0FF] via-[#F7F6FF] to-white',
    workspaceDarkClass:
      'dark:bg-gradient-to-b dark:from-[#1E1A32] dark:via-[#1C1D2A] dark:to-[#1D2125]',
  },
  {
    id: 'emerald-mist',
    label: 'Emerald Mist',
    description: 'Fresh muted mint canopy',
    swatchClass:
      'bg-gradient-to-br from-[#D7F5EA] to-[#ECFBF5] dark:from-[#122C24] dark:to-[#172623] border border-[#00875A]/35 dark:border-[#4BCE97]/45',
    workspaceLightClass:
      'bg-gradient-to-b from-[#EBF9F3] via-[#F4FCF8] to-white',
    workspaceDarkClass:
      'dark:bg-gradient-to-b dark:from-[#132922] dark:via-[#172421] dark:to-[#1D2125]',
  },
  {
    id: 'warm-amber',
    label: 'Warm Amber',
    description: 'Subtle warm sand glow',
    swatchClass:
      'bg-gradient-to-br from-[#FDECC8] to-[#FFF6E5] dark:from-[#322512] dark:to-[#262019] border border-[#D97706]/35 dark:border-[#F5CD47]/45',
    workspaceLightClass:
      'bg-gradient-to-b from-[#FFF6E6] via-[#FFFBF2] to-white',
    workspaceDarkClass:
      'dark:bg-gradient-to-b dark:from-[#2B2216] dark:via-[#221F1B] dark:to-[#1D2125]',
  },
  {
    id: 'subtle-dots',
    label: 'Subtle Dots',
    description: 'Architectural micro-dot grid',
    swatchClass:
      'bg-[#F7F8F9] dark:bg-[#1B2026] border border-[#C1C7D0] dark:border-slate-500 bg-[radial-gradient(#94A3B8_1px,transparent_1px)] dark:bg-[radial-gradient(#64748B_1px,transparent_1px)] [background-size:6px_6px]',
    workspaceLightClass:
      'bg-[#FAFBFD] bg-[radial-gradient(#CBD5E1_1px,transparent_1px)] [background-size:18px_18px]',
    workspaceDarkClass:
      'dark:bg-[#1A1F24] dark:bg-[radial-gradient(#334155_1px,transparent_1px)] dark:[background-size:18px_18px]',
    patternType: 'dots',
  },
];

export function isValidSpaceBackground(
  value: unknown
): value is SpaceBackgroundPresetId {
  return SPACE_BACKGROUND_PRESETS.some((preset) => preset.id === value);
}

export function getSpaceBackgroundPreset(
  presetId?: string | null
): SpaceBackgroundPreset {
  return (
    SPACE_BACKGROUND_PRESETS.find((preset) => preset.id === presetId) ||
    SPACE_BACKGROUND_PRESETS[0]
  );
}

export function getSpaceWorkspaceCanvasClasses(
  presetId?: SpaceBackgroundPresetId | null
): string {
  const preset = getSpaceBackgroundPreset(presetId);
  return `${preset.workspaceLightClass} ${preset.workspaceDarkClass}`;
}

export function computeAvatarInitials(name: string): string {
  const clean = name.trim();
  if (!clean) return 'U';
  const words = clean.split(/[\s._-]+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

export interface ParsedPersonInput {
  name: string;
  email?: string;
}

/**
 * Parses a required "Name or Email" field (plus an optional explicit email field).
 * If the user enters an email address directly into the primary field (e.g. "layla.hassan@team.io"),
 * derives a clean readable display name ("Layla Hassan") and preserves the email address.
 */
export function parsePersonInput(
  nameOrEmail: string,
  optionalEmail?: string
): ParsedPersonInput | null {
  const primary = nameOrEmail.trim();
  if (!primary) return null;

  const explicitEmail = optionalEmail?.trim() || undefined;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (emailRegex.test(primary)) {
    const localPart = primary.split('@')[0] || primary;
    const derivedName = localPart
      .split(/[._-]+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
    return {
      name: derivedName || primary,
      email: explicitEmail || primary.toLowerCase(),
    };
  }

  return {
    name: primary,
    email: explicitEmail && emailRegex.test(explicitEmail)
      ? explicitEmail.toLowerCase()
      : explicitEmail,
  };
}

export interface AddPersonToSpaceResult {
  nextUsers: JiraUser[];
  nextMembers: SpaceMember[];
  addedMember: SpaceMember;
  addedUser: JiraUser;
}

/**
 * Adds a person to a Space's member list AND guarantees they exist in workspace `users`
 * so they immediately become selectable as an Assignee across Board/Backlog/Detail Modal.
 */
export function addPersonToSpaceCollections(
  existingUsers: JiraUser[],
  existingMembers: SpaceMember[] | undefined,
  input: { name: string; email?: string; role: SpaceMemberRole },
  nowIso: string = new Date().toISOString()
): AddPersonToSpaceResult {
  const parsed = parsePersonInput(input.name, input.email);
  const cleanName = parsed?.name || input.name.trim();
  const cleanEmail = parsed?.email;
  const normalizedTarget = cleanName.toLowerCase();

  const matchedUser = existingUsers.find(
    (u) => u.name.trim().toLowerCase() === normalizedTarget
  );

  const initials = computeAvatarInitials(cleanName);
  const addedUser: JiraUser =
    matchedUser || {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName,
      role: input.role,
      avatarInitials: initials,
    };

  const nextUsers = matchedUser
    ? existingUsers
    : [...existingUsers, addedUser];

  const baseMembers = Array.isArray(existingMembers) ? existingMembers : [];
  const existingMemberIdx = baseMembers.findIndex(
    (m) =>
      m.userId === addedUser.id ||
      m.name.trim().toLowerCase() === normalizedTarget
  );

  const addedMember: SpaceMember = {
    id:
      existingMemberIdx >= 0
        ? baseMembers[existingMemberIdx].id
        : `member-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: addedUser.id,
    name: addedUser.name,
    email: cleanEmail || (existingMemberIdx >= 0 ? baseMembers[existingMemberIdx].email : undefined),
    role: input.role,
    avatarInitials: addedUser.avatarInitials || initials,
    addedAt:
      existingMemberIdx >= 0 ? baseMembers[existingMemberIdx].addedAt : nowIso,
  };

  const nextMembers =
    existingMemberIdx >= 0
      ? baseMembers.map((m, idx) => (idx === existingMemberIdx ? addedMember : m))
      : [addedMember, ...baseMembers];

  return {
    nextUsers,
    nextMembers,
    addedMember,
    addedUser,
  };
}

/**
 * Returns the complete display list of people in a Space, combining explicit Space members
 * with the Space lead and default workspace collaborators without duplicating entries.
 */
export function resolveSpaceMembersDisplay(
  project: JiraProject,
  workspaceUsers: JiraUser[]
): SpaceMember[] {
  const explicit = Array.isArray(project.members) ? project.members : [];
  const seenUserIds = new Set(explicit.map((m) => m.userId));
  const seenNames = new Set(explicit.map((m) => m.name.trim().toLowerCase()));

  const inherited: SpaceMember[] = [];
  for (const user of workspaceUsers) {
    if (seenUserIds.has(user.id) || seenNames.has(user.name.trim().toLowerCase())) {
      continue;
    }
    inherited.push({
      id: `default-member-${user.id}`,
      userId: user.id,
      name: user.name,
      role: user.id === project.lead ? 'Administrator' : 'Member',
      avatarInitials: user.avatarInitials || computeAvatarInitials(user.name),
      addedAt: project.createdAt,
    });
  }

  return [...explicit, ...inherited];
}

export function buildSavedSpaceTemplate(
  project: JiraProject,
  input: { name: string; description?: string },
  nowIso: string = new Date().toISOString()
): SavedSpaceTemplate {
  const cleanName = input.name.trim() || `${project.name} Template`;
  return {
    id: `tpl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    description:
      (input.description || '').trim() ||
      project.description?.trim() ||
      `Reusable ${project.template === 'scrum' ? 'Scrum' : 'Kanban'} space template created from ${project.name}.`,
    template: project.template,
    managementType: project.managementType,
    background: isValidSpaceBackground(project.background)
      ? project.background
      : 'default',
    sourceProjectKey: project.key,
    createdAt: nowIso,
  };
}
