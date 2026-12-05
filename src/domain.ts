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
  if (!request?.trim()) return { error: 'Describe the requested change before saving it.' };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.changeRequested, at: now, note: request.trim() });
  return { project };
}

export function resolveChange(project, note, now = new Date().toISOString()) {
  if (!note?.trim()) return { error: 'Record how the change was resolved.' };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.changeResolved, at: now, note: note.trim() });
  return { project };
}

export function recordDelivery(project, note, now = new Date().toISOString()) {
  if (!note?.trim()) return { error: 'Describe what was delivered.' };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.deliveryRecorded, at: now, note: note.trim() });
  return { project };
}

export function approveProject(project, note = 'Client confirmed the delivered milestone.', now = new Date().toISOString()) {
  if (project.events.some((event) => event.type === EVENTS.approved)) return { error: 'This project is already approved.' };
  if (!project.events.some((event) => event.type === EVENTS.deliveryRecorded)) return { error: 'Record delivery before confirming approval.' };
  project.events.push({ id: `ev-${crypto.randomUUID()}`, type: EVENTS.approved, at: now, note });
  return { project };
}

export function projectStatus(project) {
  const eventTypes = project.events.map((event) => event.type);
  if (eventTypes.includes(EVENTS.approved)) return { label: 'Approved', tone: 'success' };
  if (eventTypes.includes(EVENTS.deliveryRecorded)) return { label: 'Awaiting approval', tone: 'warning' };
  if (eventTypes.includes(EVENTS.changeRequested) && !eventTypes.includes(EVENTS.changeResolved)) return { label: 'Change needs a decision', tone: 'attention' };
  return { label: 'Scope recorded', tone: 'neutral' };
}
