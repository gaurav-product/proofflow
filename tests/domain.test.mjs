import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, addChange, approveProject, createProject, projectStatus, recordDelivery, resolveChange } from '../src/domain.ts';

const input = { title: 'Landing page', client: 'Aster', scope: 'One page and a revision round.', milestone: 'Copy approval' };

test('creates a project with an immutable starting timeline event', () => {
  const result = createProject(input, '2026-12-05T09:00:00.000Z');
  assert.equal(result.project.title, 'Landing page');
  assert.equal(result.project.events.length, 1);
  assert.equal(result.project.events[0].type, EVENTS.projectCreated);
  assert.deepEqual(projectStatus(result.project), { label: 'Scope recorded', tone: 'neutral' });
});

test('rejects incomplete project records', () => {
  const result = createProject({ title: '', client: '', scope: '', milestone: '' });
  assert.equal(result.project, undefined);
  assert.equal(Object.keys(result.errors).length, 4);
});

test('requires delivery before approval and records a valid end-to-end journey', () => {
  const { project } = createProject(input, '2026-12-05T09:00:00.000Z');
  assert.equal(approveProject(project).error, 'Record delivery before confirming approval.');
  addChange(project, 'Add a case-study panel.', '2026-12-05T10:00:00.000Z');
  assert.equal(projectStatus(project).label, 'Change needs a decision');
  resolveChange(project, 'Approved as an additional section.', '2026-12-05T10:15:00.000Z');
  recordDelivery(project, 'Shared preview link.', '2026-12-05T11:00:00.000Z');
  assert.equal(projectStatus(project).label, 'Awaiting approval');
  approveProject(project, 'Client approved the milestone.', '2026-12-05T11:30:00.000Z');
  assert.equal(projectStatus(project).label, 'Approved');
  assert.equal(approveProject(project).error, 'This project is already approved.');
});

test('does not add blank timeline facts', () => {
  const { project } = createProject(input);
  assert.equal(addChange(project, '   ').error, 'Describe the requested change before saving it.');
  assert.equal(recordDelivery(project, '').error, 'Describe what was delivered.');
});
