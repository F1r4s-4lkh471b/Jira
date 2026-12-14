import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SPACE_BACKGROUND_PRESETS,
  addPersonToSpaceCollections,
  buildSavedSpaceTemplate,
  computeAvatarInitials,
  getSpaceBackgroundPreset,
  getSpaceWorkspaceCanvasClasses,
  parsePersonInput,
  resolveSpaceMembersDisplay,
} from './spaceContextMenuHelpers';
import { JiraProject, JiraUser } from '../types/jira';

const SAMPLE_USERS: JiraUser[] = [
  {
    id: 'user-1',
    name: 'Firas Omar (You)',
    role: 'Product Owner / Developer',
    avatarInitials: 'FO',
  },
  {
    id: 'qa_lead',
    name: 'Sarah Al-Qahtani (qa_lead)',
    role: 'QA Lead',
    avatarInitials: 'SQ',
  },
];

const SAMPLE_PROJECT: JiraProject = {
  id: 'proj-1',
  name: 'E-Commerce Platform',
  key: 'DEMO',
  template: 'scrum',
  managementType: 'team-managed',
  lead: 'user-1',
  description: 'Core commerce storefront',
  background: 'ocean-blue',
  createdAt: '2026-12-01T10:00:00.000Z',
};

test('SPACE_BACKGROUND_PRESETS exposes 6 curated presets and falls back to Default safely', () => {
  assert.equal(SPACE_BACKGROUND_PRESETS.length, 6);
  assert.equal(getSpaceBackgroundPreset('ocean-blue').label, 'Ocean Blue');
  assert.equal(getSpaceBackgroundPreset('subtle-dots').label, 'Subtle Dots');
  assert.equal(getSpaceBackgroundPreset('unknown-bg').id, 'default');
  assert.ok(getSpaceWorkspaceCanvasClasses('emerald-mist').includes('dark:'));
});

test('parsePersonInput handles full names, emails, and computes initials accurately', () => {
  assert.deepEqual(parsePersonInput('Layla Mansour', 'layla@jira.io'), {
    name: 'Layla Mansour',
    email: 'layla@jira.io',
  });
  assert.deepEqual(parsePersonInput('omar.khalid@company.com'), {
    name: 'Omar Khalid',
    email: 'omar.khalid@company.com',
  });
  assert.equal(parsePersonInput('   '), null);
  assert.equal(computeAvatarInitials('Layla Mansour'), 'LM');
  assert.equal(computeAvatarInitials('Noor'), 'NO');
});

test('addPersonToSpaceCollections adds person to both Space members and workspace Assignee list without duplicates', () => {
  const first = addPersonToSpaceCollections(SAMPLE_USERS, undefined, {
    name: 'Layla Mansour',
    email: 'layla@company.com',
    role: 'Administrator',
  });

  assert.equal(first.nextUsers.length, 3);
  assert.equal(first.nextMembers.length, 1);
  assert.equal(first.addedMember.role, 'Administrator');
  assert.equal(first.addedMember.userId, first.addedUser.id);

  // Updating the same person's role updates member entry without creating duplicate user
  const second = addPersonToSpaceCollections(first.nextUsers, first.nextMembers, {
    name: 'layla mansour',
    role: 'Viewer',
  });
  assert.equal(second.nextUsers.length, 3);
  assert.equal(second.nextMembers.length, 1);
  assert.equal(second.nextMembers[0].role, 'Viewer');

  const displayMembers = resolveSpaceMembersDisplay(
    { ...SAMPLE_PROJECT, members: second.nextMembers },
    second.nextUsers
  );
  assert.equal(displayMembers.length, 3);
  assert.equal(displayMembers[0].name, 'Layla Mansour');
});

test('buildSavedSpaceTemplate preserves space template, managementType, and background', () => {
  const tpl = buildSavedSpaceTemplate(SAMPLE_PROJECT, {
    name: 'Storefront Blueprint',
    description: 'Reusable sprint template',
  });
  assert.equal(tpl.name, 'Storefront Blueprint');
  assert.equal(tpl.description, 'Reusable sprint template');
  assert.equal(tpl.template, 'scrum');
  assert.equal(tpl.background, 'ocean-blue');
  assert.equal(tpl.sourceProjectKey, 'DEMO');
});
