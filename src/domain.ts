export const EVENTS = {
  projectCreated: 'project_created',
  changeRequested: 'change_requested',
  changeResolved: 'change_resolved',
  deliveryRecorded: 'delivery_recorded',
  approved: 'approved'
};

export function validateProject(input) {
  const errors = {};
  if (!input.title?.trim()) errors.title = 'Enter a project name.';
  if (!input.client?.trim()) errors.client = 'Enter the client or team name.';
  if (!input.scope?.trim()) errors.scope = 'Describe the agreed scope.';
  if (!input.milestone?.trim()) errors.milestone = 'Add the first milestone.';
  return errors;
}

export function createProject(input, now = new Date().toISOString()) {
  const errors = validateProject(input);
  if (Object.keys(errors).length) return { errors };
  const project = {
    id: `pf-${crypto.randomUUID()}`,
    title: input.title.trim(),
    client: input.client.trim(),
    scope: input.scope.trim(),
    milestone: input.milestone.trim(),
    createdAt: now,
    events: []
  };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.projectCreated, at: now, note: 'Project record created.' });
  return { project };
}

export function addChange(project, request, now = new Date().toISOString()) {
  if (isApproved(project)) return { error: 'This project is approved and its record is closed.' };
  if (hasPendingChange(project)) return { error: 'Resolve the open change before recording another.' };
  if (!request?.trim()) return { error: 'Describe the requested change before saving it.' };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.changeRequested, at: now, note: request.trim() });
  return { project };
}

export function resolveChange(project, note, now = new Date().toISOString()) {
  if (isApproved(project)) return { error: 'This project is approved and its record is closed.' };
  if (!hasPendingChange(project)) return { error: 'There is no open change request to resolve.' };
  if (!note?.trim()) return { error: 'Record how the change was resolved.' };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.changeResolved, at: now, note: note.trim() });
  return { project };
}

export function recordDelivery(project, note, now = new Date().toISOString()) {
  if (isApproved(project)) return { error: 'This project is approved and its record is closed.' };
  if (hasPendingChange(project)) return { error: 'Resolve the open change request before recording delivery.' };
  if (!note?.trim()) return { error: 'Describe what was delivered.' };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.deliveryRecorded, at: now, note: note.trim() });
  return { project };
}

export function approveProject(project, note = 'Client confirmed the delivered milestone.', now = new Date().toISOString()) {
  if (isApproved(project)) return { error: 'This project is already approved.' };
  if (hasPendingChange(project)) return { error: 'Resolve the open change request before recording approval.' };
  if (!hasCurrentDelivery(project)) return { error: 'Record delivery after the latest change before confirming approval.' };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.approved, at: now, note });
  return { project };
}

export function projectStatus(project) {
  const eventTypes = project.events.map((event) => event.type);
  if (isApproved(project)) return { label: 'Approved', tone: 'success' };
  if (hasPendingChange(project)) return { label: 'Change needs a decision', tone: 'attention' };
  if (hasCurrentDelivery(project)) return { label: 'Awaiting approval', tone: 'warning' };
  return { label: 'Scope recorded', tone: 'neutral' };
}

export function isApproved(project) {
  return project.events.some((event) => event.type === EVENTS.approved);
}

export function hasPendingChange(project) {
  return project.events.reduce((pending, event) => {
    if (event.type === EVENTS.changeRequested) return true;
    if (event.type === EVENTS.changeResolved) return false;
    return pending;
  }, false);
}

export function hasCurrentDelivery(project) {
  let delivered = false;
  for (const event of project.events) {
    if (event.type === EVENTS.changeRequested) delivered = false;
    if (event.type === EVENTS.deliveryRecorded) delivered = true;
  }
  return delivered;
}

export function invoiceReadiness(project) {
  const blockers = [];
  if (hasPendingChange(project)) blockers.push('Resolve the latest change request.');
  if (!hasCurrentDelivery(project)) blockers.push('Record delivery after the latest change.');
  if (!isApproved(project)) blockers.push('Record the decision on the delivered milestone.');
  return blockers.length
    ? { ready: false, label: 'Record incomplete', blockers }
    : { ready: true, label: 'Record ready', blockers: [] };
}
