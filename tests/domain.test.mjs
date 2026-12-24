import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, addChange, approveProject, createProject, invoiceReadiness, projectStatus, recordDelivery, resolveChange } from '../src/domain.ts';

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
  assert.equal(approveProject(project).error, 'Record delivery after the latest change before confirming approval.');
  addChange(project, 'Add a case-study panel.', '2026-12-05T10:00:00.000Z');
  assert.equal(projectStatus(project).label, 'Change needs a decision');
  resolveChange(project, 'Approved as an additional section.', '2026-12-05T10:15:00.000Z');
  recordDelivery(project, 'Shared preview link.', '2026-12-05T11:00:00.000Z');
  assert.equal(projectStatus(project).label, 'Awaiting approval');
  approveProject(project, 'Client approved the milestone.', '2026-12-05T11:30:00.000Z');
  assert.equal(projectStatus(project).label, 'Approved');
  assert.equal(approveProject(project).error, 'This project is already approved.');
});

test('keeps a newer change request open after an earlier change was resolved', () => {
  const { project } = createProject(input);
  addChange(project, 'First requested change.');
  resolveChange(project, 'First change resolved.');
  addChange(project, 'Second requested change.');
  assert.equal(projectStatus(project).label, 'Change needs a decision');
  assert.equal(recordDelivery(project, 'Preview shared.').error, 'Resolve the open change request before recording delivery.');
  project.events.push({ id: 'delivery', type: EVENTS.deliveryRecorded, at: new Date().toISOString(), note: 'Earlier delivery.' });
  assert.equal(approveProject(project).error, 'Resolve the open change request before recording approval.');
});

test('prevents orphan resolutions and later edits to an approved record', () => {
  const { project } = createProject(input);
  assert.equal(resolveChange(project, 'Nothing to resolve.').error, 'There is no open change request to resolve.');
  recordDelivery(project, 'Preview shared.');
  approveProject(project);
  assert.equal(addChange(project, 'A late request.').error, 'This project is approved and its record is closed.');
});

test('does not add blank timeline facts', () => {
  const { project } = createProject(input);
  assert.equal(addChange(project, '   ').error, 'Describe the requested change before saving it.');
  assert.equal(recordDelivery(project, '').error, 'Describe what was delivered.');
});

test('makes invoice readiness explainable rather than scoring payment risk', () => {
  const { project } = createProject(input);
  assert.deepEqual(invoiceReadiness(project), {
    ready: false,
    label: 'Record incomplete',
    blockers: ['Record delivery after the latest change.', 'Record the decision on the delivered milestone.']
  });
  recordDelivery(project, 'Preview shared.');
  approveProject(project, 'Milestone decision recorded.');
  assert.deepEqual(invoiceReadiness(project), { ready: true, label: 'Record ready', blockers: [] });
});

test('requires a new delivery after a change and prevents overlapping changes', () => {
  const { project } = createProject(input);
  recordDelivery(project, 'First delivery.');
  addChange(project, 'Change the scope.');
  assert.ok(addChange(project, 'Another change.').error);
  resolveChange(project, 'Agreed.');
  assert.equal(projectStatus(project).label, 'Scope recorded');
  assert.ok(approveProject(project).error);
  recordDelivery(project, 'Updated delivery.');
  assert.ok(approveProject(project).project);
});
