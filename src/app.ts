import { EVENTS, addChange, approveProject, createProject, hasCurrentDelivery, hasPendingChange, invoiceReadiness, isApproved, projectStatus, recordDelivery, resolveChange } from './domain.js';

const storageKey = 'proofflow-projects-v1';
let projects = loadProjects();
let selectedId = projects[0]?.id || null;

function loadProjects() {
  try { return JSON.parse(localStorage.getItem(storageKey)) || []; } catch { return []; }
}
function save() { localStorage.setItem(storageKey, JSON.stringify(projects)); }
function selected() { return projects.find((project) => project.id === selectedId); }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]); }
function formatDate(value) { return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
function toast(message, kind = 'info') { const node = document.querySelector('#toast'); node.textContent = message; node.dataset.kind = kind; node.hidden = false; window.setTimeout(() => { node.hidden = true; }, 3800); }

function eventLabel(type) {
  return ({ [EVENTS.projectCreated]: 'Scope recorded', [EVENTS.changeRequested]: 'Change requested', [EVENTS.changeResolved]: 'Change resolved', [EVENTS.deliveryRecorded]: 'Delivery recorded', [EVENTS.approved]: 'Approval confirmed' })[type];
}
function renderProjectList() {
  const list = document.querySelector('#project-list');
  list.innerHTML = projects.length ? projects.map((project) => {
    const status = projectStatus(project);
    return `<button class="project-card ${project.id === selectedId ? 'selected' : ''}" data-project-id="${project.id}"><span>${escapeHtml(project.title)}</span><small>${escapeHtml(project.client)} · ${status.label}</small></button>`;
  }).join('') : '<p class="empty">No project yet. Start with a small, low-risk project.</p>';
  list.querySelectorAll('[data-project-id]').forEach((button) => button.addEventListener('click', () => { selectedId = button.dataset.projectId; render(); }));
}
function renderDetail() {
  const project = selected();
  const detail = document.querySelector('#project-detail');
  if (!project) {
    detail.innerHTML = `<section class="empty-state"><p class="eyebrow">Local-first prototype</p><h2>Create one shared record.</h2><p>Capture scope, changes, delivery and client confirmation in one calm timeline.</p><button class="primary" id="empty-create">Create a demo project</button></section>`;
    detail.querySelector('#empty-create').addEventListener('click', () => document.querySelector('#new-project').showModal());
    return;
  }
  const status = projectStatus(project);
  const deliveryExists = hasCurrentDelivery(project);
  const approved = isApproved(project);
  const pendingChange = hasPendingChange(project);
  const readiness = invoiceReadiness(project);
  detail.innerHTML = `<section class="detail-header"><div><p class="eyebrow">Shared project record</p><h2>${escapeHtml(project.title)}</h2><p class="muted">For ${escapeHtml(project.client)}</p></div><span class="badge ${status.tone}">${status.label}</span></section>
    <section class="scope"><h3>Agreed scope</h3><p>${escapeHtml(project.scope)}</p><div class="milestone"><span>Current milestone</span><strong>${escapeHtml(project.milestone)}</strong></div></section>
    <section class="readiness ${readiness.ready ? 'ready' : ''}"><div><p class="eyebrow">Before you invoice</p><h3>${readiness.label}</h3><p>${readiness.ready ? 'Your local record includes a delivery and a recorded decision.' : 'Complete these record checks before you start a payment follow-up:'}</p></div>${readiness.ready ? '<span class="check">✓</span>' : `<ul>${readiness.blockers.map((blocker) => `<li>${escapeHtml(blocker)}</li>`).join('')}</ul>`}<small>This is a workflow check, not payment, tax, or legal advice.</small></section>
    <section class="actions" aria-label="Record an update"><h3>Record the next fact</h3><div class="action-grid"><button data-action="change" ${pendingChange || approved ? 'disabled' : ''}>Log a change</button><button data-action="resolve" ${!pendingChange || approved ? 'disabled' : ''}>Resolve a change</button><button data-action="delivery" ${pendingChange || approved ? 'disabled' : ''}>Record delivery</button><button class="approve" data-action="approve" ${!deliveryExists || pendingChange || approved ? 'disabled' : ''}>Record approval</button></div><p class="helper">${approved ? 'This prototype record is now closed. It makes no legal or payment claim.' : pendingChange ? 'Resolve the open change before recording another change, delivery, or approval.' : 'Only record facts you are comfortable sharing with the client.'}</p></section>
    <section class="timeline"><h3>Timeline</h3><ol>${[...project.events].reverse().map((event) => `<li><div><strong>${eventLabel(event.type)}</strong><time>${formatDate(event.at)}</time><p>${escapeHtml(event.note)}</p></div></li>`).join('')}</ol></section>`;
  detail.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => openAction(button.dataset.action)));
}
function render() { renderProjectList(); renderDetail(); }
function openAction(action) {
  const labels = { change: ['Log a change request', 'What changed, or what did the client ask for?', 'Save change request'], resolve: ['Resolve a change request', 'What was agreed or declined?', 'Save resolution'], delivery: ['Record delivery', 'What did you deliver or share?', 'Record delivery'], approve: ['Record an approval', 'Who confirmed the milestone and what did they confirm?', 'Record approval'] };
  const [title, placeholder, submit] = labels[action];
  document.querySelector('#action-title').textContent = title;
  document.querySelector('#action-note').placeholder = placeholder;
  document.querySelector('#action-submit').textContent = submit;
  document.querySelector('#action-form').dataset.action = action;
  document.querySelector('#action-note').value = '';
  document.querySelector('#action-dialog').showModal();
}

document.querySelector('#new-project-form').addEventListener('submit', (event) => {
  if (event.submitter?.value === 'cancel') return;
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const result = createProject(Object.fromEntries(form));
  const error = document.querySelector('#project-error');
  if (result.errors) { error.textContent = Object.values(result.errors)[0]; return; }
  projects.unshift(result.project); selectedId = result.project.id; save(); event.currentTarget.reset(); document.querySelector('#new-project').close(); toast('Project record created.', 'success'); render();
});
document.querySelector('#action-form').addEventListener('submit', (event) => {
  if (event.submitter?.value === 'cancel') return;
  event.preventDefault(); const form = event.currentTarget; const note = new FormData(form).get('note'); const project = selected(); const action = form.dataset.action;
  const result = action === 'change' ? addChange(project, note) : action === 'resolve' ? resolveChange(project, note) : action === 'delivery' ? recordDelivery(project, note) : approveProject(project, note || undefined);
  const error = document.querySelector('#action-error');
  if (result.error) { error.textContent = result.error; return; }
  save(); document.querySelector('#action-dialog').close(); toast('Timeline updated.', 'success'); render();
});
document.querySelector('#open-new-project').addEventListener('click', () => document.querySelector('#new-project').showModal());
document.querySelector('#load-demo').addEventListener('click', () => {
  const result = createProject({ title: 'Website refresh', client: 'Northstar Studio', scope: 'Refresh the homepage, services page and mobile navigation. Two revision rounds included.', milestone: 'Homepage design review' }, '2026-12-05T09:00:00.000Z');
  addChange(result.project, 'Please add a testimonials section to the homepage.', '2026-12-05T10:30:00.000Z');
  resolveChange(result.project, 'Added as a separate section; content to be supplied by the client.', '2026-12-05T11:00:00.000Z');
  projects.unshift(result.project); selectedId = result.project.id; save(); toast('Loaded safe demonstration data.', 'success'); render();
});
document.querySelector('#clear-local').addEventListener('click', () => { if (!window.confirm('Clear all ProofFlow records stored in this browser?')) return; projects = []; selectedId = null; save(); toast('Local records cleared.'); render(); });
render();
