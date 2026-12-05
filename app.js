'use strict';

const icons = {
  ledger: '<path d="M6 3h8l4 4v14H6zM14 3v5h4M9 11h6m-6 4h6m-6 3h4"/>',
  home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/>',
  accounts: '<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18m-14 5h4"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zm0 0v14"/>',
  check: '<path d="m5 13 4 4L19 7"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
  checklist: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2m-6 8 2 2 4-4"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2m0-15a3 3 0 0 1 0 6m2 3a4 4 0 0 1 4 4v2"/>',
  settings: '<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="8" cy="7" r="2" fill="var(--paper)"/><circle cx="15" cy="12" r="2" fill="var(--paper)"/><circle cx="10" cy="17" r="2" fill="var(--paper)"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  cloud: '<path d="M5 18h13a4 4 0 0 0 0-8h-1a6 6 0 0 0-11-1 4.5 4.5 0 0 0-1 9z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-4 3 3 4-5 5 6"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5"/>'
};
const icon = name => '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (icons[name] || icons.accounts) + '</svg>';
document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });

const pages = {
  overview: ['Overview', 'home'], accounts: ['Accounts', 'accounts'],
  guide: ['Policy guide', 'book'], readiness: ['Readiness', 'checklist'],
  review: ['Plan review', 'calendar'], contacts: ['Trusted contacts', 'people'], settings: ['Plan settings', 'settings']
};
const categories = ['Email', 'Cloud storage', 'Social media', 'Subscriptions', 'Financial', 'Other'];
const dispositions = ['Close account', 'Memorialize', 'Preserve', 'Request data', 'Transfer if permitted', 'Leave as is', 'Other'];
const statuses = ['Needs review', 'In progress', 'Ready'];
const generalTasks = [
  ['review-timing', 'Set a date to revisit your plan', 'Keep your accounts and wishes up to date.'],
  ['talk-contact', 'Talk with someone you trust', 'Tell them where to find your plan and what you would like them to do.'],
  ['keep-copy', 'Keep a copy of your plan', 'Export a copy and store it somewhere you can retrieve it.']
];
const planningSteps = {
  Email: [
    ['email-records', 'Identify messages or attachments to preserve'],
    ['email-recovery', 'Note which other accounts depend on this address'],
    ['email-wishes', 'Decide whether to retain or close the mailbox']
  ],
  'Cloud storage': [
    ['cloud-files', 'Identify the files and photo albums to preserve'],
    ['cloud-recipient', 'Decide who should receive a copy'],
    ['cloud-source', 'Check the provider’s legacy or export options']
  ],
  'Social media': [
    ['social-wishes', 'Choose whether to preserve, memorialize, or close the profile'],
    ['social-archive', 'Identify posts, photos, or messages to keep'],
    ['social-options', 'Check whether the provider offers a legacy contact']
  ],
  Subscriptions: [
    ['subscription-billing', 'Note when and where the subscription is billed'],
    ['subscription-shared', 'Check whether anyone else relies on the subscription'],
    ['subscription-end', 'Identify how to cancel or transfer it']
  ],
  Financial: [
    ['financial-beneficiary', 'Check whether the provider offers a beneficiary designation for this account'],
    ['financial-estate', 'Find the provider’s estate contact or claim instructions'],
    ['financial-records', 'Note where statements or related records are kept']
  ],
  Other: [
    ['other-records', 'Identify information or assets to preserve'],
    ['other-wishes', 'Decide what should happen to the account'],
    ['other-contact', 'Decide if someone needs to help']
  ]
};
const planningStepIds = new Set(Object.values(planningSteps).flat().map(([key]) => key));

const blank = () => ({accounts: [], contacts: [], tasks: [], policies: {}, savedPolicies: {}});
const sample = () => ({
  ...blank(),
  contacts: [{ id: 'demo-contact', name: 'Maya Rivera', role: 'Family member', email: '', notes: '' }],
  accounts: [
    { id: 'demo-google', name: 'Personal Google account', service: 'Google', policy: 'google', category: 'Email', disposition: 'Request data', status: 'Ready', contact: 'demo-contact', needsContact: true, notes: 'Keep a copy of important conversations and photos.', asset: 'Personal correspondence and photos', reviewed: 1 },
    { id: 'demo-apple', name: 'iCloud Photos', service: 'Apple iCloud', policy: 'apple', category: 'Cloud storage', disposition: 'Preserve', status: 'In progress', contact: '', needsContact: true, notes: 'Share the family photo albums with Maya.', asset: 'Family photo library', reviewed: 1 },
    { id: 'demo-facebook', name: 'Facebook profile', service: 'Facebook', policy: 'facebook', category: 'Social media', disposition: '', status: 'Needs review', contact: '', needsContact: false, notes: '', asset: '', reviewed: 0 }
  ]
});
const keys = { demo: 'dln.demo.v1', personal: 'dln.personal.v1', mode: 'dln.mode.v1' };
let mode = 'demo';
const APP_VERSION = '1.0.0-rc.2';
let storageError = '';
let loadedRaw = null;
let recoveryRaw = null;
let dialogRaw = null;
let state;
let page;
let menuOpen = false;
let storageRequest = false;
let installEvent;
let lastTrigger;
let toastTimer;
let restoreDraft;
const providerBatch = 6;
const filters = { a: '', category: '', status: '', p: '', policyCategory: '', onlySaved: false };
let visibleProviders = providerBatch;
const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const navigation = document.querySelector('#navigation');
const primaryNavigation = navigation.querySelector('#nav-primary');
const secondaryNavigation = navigation.querySelector('#nav-extra');
const menuToggle = navigation.querySelector('.menu-toggle');
const compactNavigation = window.matchMedia('(max-width: 760px)');
const primaryPages = ['overview', 'accounts', 'guide', 'review'];
const secondaryPages = ['readiness', 'contacts', 'settings'];
const compactLabels = {guide:'Guide', review:'Review'};

function load() {
  recoveryRaw = null;
  state = blank();
  try {
    loadedRaw = localStorage.getItem(keys[mode]);
    if (loadedRaw === null) {
      state = mode === 'demo' ? sample() : blank();
      return;
    }
    const saved = JSON.parse(loadedRaw);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) throw Error('Invalid plan');
    const version = saved.storageVersion ?? 1;
    if (version !== 1) throw Error('Unsupported storage version');
    // Version 1 predates the explicit storageVersion field.
    state = readBackupPlan({...blank(), ...saved, formatVersion:1,
      workspace:mode, exportedAt:new Date().toISOString()}, false).plan;
  } catch {
    recoveryRaw = loadedRaw;
    storageError = 'Your saved plan needs recovery. The original data has been preserved.';
  }
}
try { if (localStorage.getItem(keys.mode) === 'personal') mode = 'personal'; }
catch { storageError = 'Browser storage is unavailable.'; }
load();

async function commit(next, allowRecovery = false) {
  const workspace = mode;
  const expected = dialog.open ? dialogRaw : loadedRaw;
  const save = () => {
    try {
      if (mode !== workspace) throw Error('Workspace changed. Reopen this action.');
      if (recoveryRaw !== null && !allowRecovery) throw Error('Recover your saved plan before making changes.');
      if (localStorage.getItem(keys[workspace]) !== expected) {
        throw Error('This plan changed in another tab. Close this dialog and reopen it to use the latest plan.');
      }
      const serialized = JSON.stringify({...next, storageVersion:1});
      localStorage.setItem(keys[workspace], serialized);
      loadedRaw = serialized;
      recoveryRaw = null;
      state = next;
      storageError = '';
      return true;
    } catch (error) {
      storageError = error.name === 'QuotaExceededError' || error.name === 'SecurityError' ?
        'Your change could not be saved. Free some browser storage or check your browser settings, then try again.' : error.message;
      const formError = dialog.querySelector('.form-error');
      if (dialog.open && formError) formError.textContent = storageError;
      else { render(); announce(storageError); }
      return false;
    }
  };
  if (!navigator.locks) {
    announce('Saving requires a browser with Web Locks. Use a current browser on localhost or HTTPS.');
    return false;
  }
  return navigator.locks.request('afterfile:' + keys[workspace], save);
}
function changeMode(next) {
  try { localStorage.setItem(keys.mode, next); }
  catch { announce('The browser could not save your workspace preference.'); return; }
  mode = next;
  storageError = '';
  load();
  filters.a = filters.category = filters.status = filters.p = '';
  filters.policyCategory = '';
  filters.onlySaved = false;
  visibleProviders = providerBatch;
  go('overview');
  announce(next === 'personal' ? 'Personal plan opened.' : 'Sample plan opened.');
}

function esc(value = '') {
  return String(value == null ? '' : value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character]);
}
const id = () => {
  if (globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
};
const options = (values, current, empty) => (empty === undefined ? '' : '<option value="">' + esc(empty) + '</option>') +
  values.map(entry => {
    const [value, label] = Array.isArray(entry) ? entry : [entry, entry];
    return '<option value="' + esc(value) + '"' + (current === value ? ' selected' : '') + '>' + esc(label) + '</option>';
  }).join('');
const action = (label, name, classes = 'button', graphic = '', value = '', accessibleLabel = '') =>
  '<button type="button" class="' + classes + '" data-action="' + name + '" data-id="' + esc(value) + '"' +
  (accessibleLabel ? ' aria-label="' + esc(accessibleLabel) + '"' : '') + '>' +
  (graphic ? icon(graphic) : '') + esc(label) + '</button>';
const link = (pageName, label, classes = 'button') => '<a class="' + classes + '" href="#' + pageName + '">' + esc(label) + '</a>';
const badge = (label, tone = '') => '<span class="badge ' + tone + '">' + esc(label) + '</span>';
const matches = (query, ...values) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase());
const plural = (number, name) => number + ' ' + name + (number === 1 ? '' : 's');
const tile = (graphic, tone = '') => '<span class="tile-icon ' + tone + '">' + icon(graphic) + '</span>';
const empty = (graphic, title, copy, control = '') => '<div class="empty">' + tile(graphic) + '<h3>' + esc(title) + '</h3><p>' + esc(copy) + '</p>' + control + '</div>';
const header = (title, control = '') => '<header class="page-head"><h1>' + esc(title) + '</h1>' + control + '</header>';
const panel = (title, content, control = '') => '<section class="card"><div class="panel-title"><h2>' + esc(title) + '</h2>' + control + '</div>' + content + '</section>';
const row = ({graphic, tone, title, subtitle, end = ''}) => '<li class="row">' + tile(graphic, tone) + '<div class="row-info"><strong>' + esc(title) + '</strong><small>' + esc(subtitle) + '</small></div>' + end + '</li>';
const list = rows => '<ul class="rows">' + rows.join('') + '</ul>';
const statusTone = status => status === 'Ready' ? 'done' : status === 'Needs review' ? 'pending' : '';
const categoryIcon = category => ({'Email':'mail','Cloud storage':'cloud','Social media':'people','Subscriptions':'accounts','Financial':'lock'})[category] || 'accounts';
const categoryTone = category => ({'Email':'blue','Cloud storage':'violet','Social media':'peach','Financial':'mint'})[category] || '';
function policyById(policyId) {
  const bundled = bundledPolicies.find(policy => policy.id === policyId);
  const local = (Object.hasOwn(state.policies, policyId) && state.policies[policyId]) ||
    (Object.hasOwn(state.savedPolicies, policyId) && state.savedPolicies[policyId]) || undefined;
  return !bundled || local?.version >= bundled.version ? local : bundled;
}
const providerNameOrder = new Intl.Collator('en', {sensitivity: 'base'});
const compareProviders = (a, b) => providerNameOrder.compare(a.name, b.name);

function catalog() {
  const ids = new Set([
    ...bundledPolicies.map(policy => policy.id),
    ...Object.keys(state.policies),
    ...Object.keys(state.savedPolicies)
  ]);
  return [...ids].map(policyById).sort(compareProviders);
}

function searchProviders(policies, query, includeTopics = false) {
  const term = query.trim().toLowerCase();
  if (!term) return policies;
  const results = [];
  for (const policy of policies) {
    const bundled = bundledPolicies.find(item => item.id === policy.id);
    const names = [policy.name, ...(policy.aliases || bundled?.aliases || [])].map(name => name.toLowerCase());
    if (names.includes(term)) results.push({policy, rank:0});
    else if (names.some(name => name.startsWith(term))) results.push({policy, rank:1});
    else if (names.some(name => name.includes(term))) results.push({policy, rank:2});
    else if (includeTopics && matches(term, policy.category, policy.accountType, policy.topics.join(' '))) results.push({policy, rank:3});
  }
  return results.sort((a, b) => a.rank - b.rank).map(result => result.policy);
}

const policyVersion = policyId => policyById(policyId)?.version;
const contactById = contactId => state.contacts.find(item => item.id === contactId);
const accountById = accountId => state.accounts.find(item => item.id === accountId);

function localReviewDate(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return String(date.getFullYear()).padStart(4, '0') + '-' + month + '-' + day;
}

function validReviewDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000-')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

const reviewDateFormat = new Intl.DateTimeFormat('en-US', {dateStyle:'medium', timeZone:'UTC'});
const reviewDateText = value => reviewDateFormat.format(new Date(value + 'T00:00:00Z'));

function audit() {
  const findings = [];
  let completed = 0;
  let checks = 0;
  for (const account of state.accounts) {
    const missing = [];
    const version = policyVersion(account.policy);
    const applicable = [
      ['Document what should happen', account.disposition, true],
      ['Assign a trusted contact', contactById(account.contact), account.needsContact],
      ['Review the provider guidance', account.reviewed === version, version, true],
      ['Mark the account ready', account.status === 'Ready', true]
    ];
    for (const [title, done, required, providerReview] of applicable) {
      if (!required) continue;
      checks += 1;
      if (done) completed += 1;
      else missing.push({title, providerReview});
    }
    if (missing.length) findings.push({account, missing});
  }
  return {findings, completed, checks};
}

function accountRow(account) {
  const name = '<div class="ledger-name">' + tile(categoryIcon(account.category), categoryTone(account.category)) +
    '<div class="row-info"><strong>' + esc(account.name) + '</strong><small>' + esc(account.category) + '</small></div></div>';
  const field = (style, label, value) => '<div class="ledger-field ' + style + '"><span class="ledger-label">' +
    label + '</span>' + esc(value) + '</div>';
  const detailsId = 'ledger-details-' + esc(account.id);
  return '<li class="ledger-row">' + name + badge(account.status, statusTone(account.status)) +
    '<button type="button" class="ledger-toggle" data-action="toggle-account-details" aria-expanded="false" aria-controls="' +
    detailsId + '" aria-label="Details for ' + esc(account.name) + '">' + icon('chevron') + '</button>' +
    '<div class="ledger-details" id="' + detailsId + '">' +
    field('ledger-action', 'Planned action', account.disposition || 'To be decided') +
    field('ledger-contact', 'Trusted contact', contactById(account.contact)?.name || 'Unassigned') +
    action('Edit', 'account', 'link-button', '', account.id, 'Edit ' + account.name) + '</div></li>';
}

function accountLedger(accounts) {
  return '<div class="ledger-columns" aria-hidden="true"><span>Account</span><span>Planned action</span>' +
    '<span>Trusted contact</span><span>Status</span><span></span></div>' + list(accounts.map(accountRow));
}

function findingRow({account, missing}, showEdit = true) {
  const hasPolicyReview = missing.some(item => item.providerReview);
  const canEdit = showEdit && missing.some(item => !item.providerReview);
  const review = hasPolicyReview ? '<button type="button" class="link-button" data-action="policy" data-id="' +
    esc(account.policy) + '" data-account="' + esc(account.id) + '" aria-label="Review policy for ' +
    esc(account.name) + '">Review policy</button>' : '';
  const edit = canEdit ? action('Edit account', 'account', 'link-button', '', account.id) : '';
  return '<li class="row finding">' + tile(categoryIcon(account.category), categoryTone(account.category)) +
    '<div class="row-info"><strong>' + esc(account.name) + '</strong><ul class="finding-items">' +
    missing.map(item => '<li>' + esc(item.title) + '</li>').join('') + '</ul></div>' +
    (edit || review ? '<div class="finding-actions">' + edit + review + '</div>' : '') + '</li>';
}

function readinessProgress(completed, checks) {
  return '<div class="readiness-progress"><label class="progress-label">' + completed + ' of ' + checks +
    ' account checks complete<progress value="' + completed + '" max="' + checks + '"></progress></label></div>';
}

function overview() {
  const {findings, completed, checks} = audit();
  const count = state.accounts.length;
  const ready = state.accounts.filter(account => account.status === 'Ready').length;
  const linkedPolicies = state.accounts.filter(account => policyVersion(account.policy));
  const reviewed = linkedPolicies.filter(account => account.reviewed === policyVersion(account.policy)).length;
  const accountSummary = '<p class="panel-summary">' + plural(count, 'account') + ' · ' + ready + ' ready · ' +
    plural(state.contacts.length, 'trusted contact') + '</p>';
  const accountsPanel = (count || state.contacts.length ? accountSummary : '') + (count ? accountLedger(state.accounts.slice(0, 3)) :
    empty('accounts', 'Your inventory is empty', 'Start with an email account, a photo library, or a subscription.'));
  const policySummary = linkedPolicies.length ? '<p class="panel-summary">' + reviewed + ' of ' + linkedPolicies.length +
    ' accounts with a reviewed policy</p>' : '';
  const findingsPanel = findings.length ? list(findings.slice(0, 3).map(item => findingRow(item, false))) :
    empty('checklist', count ? 'Your account checks are complete' : 'No accounts to review yet',
      count ? 'You can revisit your plan as your accounts and preferences change.' : 'Readiness checks appear after you add an account.');
  const controls = '<div class="actions">' +
    (mode === 'demo' ? action('Start personal plan', 'personal') : '') +
    action('Add an account', 'account', 'button primary', 'plus') + '</div>';
  return '<header class="page-head workspace-head"><div><h1>Estate overview</h1>' +
    (mode === 'demo' ? '<p>Sample plan</p>' : '') + '</div>' + controls + '</header>' +
    '<div class="overview-records">' +
    panel('Account inventory', accountsPanel, count ? link('accounts', 'View accounts', 'link-button') : '') +
    panel('Readiness', (checks ? '<div class="readiness-summary">' +
      readinessProgress(completed, checks) + policySummary + '</div>' : '') + findingsPanel,
      count ? link('readiness', 'View checklist', 'link-button') : '') +
    '</div>';
}

function searchField(label, name, value) {
  return '<label class="search"><span class="sr">' + esc(label) + '</span>' + icon('search') +
    '<input type="search" data-filter="' + name + '" placeholder="' + esc(label) + '" value="' + esc(value) + '"></label>';
}
function selectFilter(label, name, values, current) {
  return '<label><span class="sr">' + esc(label) + '</span><select data-filter="' + name + '">' + options(values, current, label) + '</select></label>';
}
function accounts() {
  const title = header('Account inventory', action('Add an account', 'account', 'button primary', 'plus'));
  if (!state.accounts.length) return title + '<div class="card">' +
    empty('accounts', 'Add your first account', 'Choose an account you would want someone to know about.') + '</div>';
  return title + '<div class="controls">' + searchField('Search accounts', 'a', filters.a) +
    selectFilter('All categories', 'category', categories, filters.category) +
    selectFilter('All statuses', 'status', statuses, filters.status) +
    '</div><div id="results"></div>';
}
function accountResults() {
  const shown = state.accounts.filter(account =>
    matches(filters.a, account.name, account.service, account.category, account.asset, account.tags) &&
    (!filters.category || filters.category === account.category) &&
    (!filters.status || filters.status === account.status));
  return '<p class="result-count" aria-live="polite">' + plural(shown.length, 'account') + '</p><div class="card">' +
    (shown.length ? accountLedger(shown) :
      empty('search', 'No matching accounts', 'Try a different search or clear your filters.', action('Clear filters', 'clear-accounts'))) +
    '</div>';
}

function guide() {
  const represented = new Set(catalog().map(policy => policy.category));
  return header('Policy guide', action('Refresh catalog', 'refresh')) +
    '<p class="notice">' + icon('info') + '<span>Confirm eligibility and procedures with the provider. This guide is for planning and does not provide legal advice.</span></p>' +
    '<div class="controls">' + searchField('Search providers', 'p', filters.p) +
    selectFilter('All categories', 'policyCategory', [...represented].sort(), filters.policyCategory) +
    '<label class="filter-check"><input type="checkbox" class="check" data-filter="onlySaved"' +
    (filters.onlySaved ? ' checked' : '') + '> Saved offline only</label></div>' +
    '<p class="result-count" id="policy-count" role="status"></p><div id="results"></div>';
}
function guideResults() {
  const eligible = catalog().filter(policy =>
    (!filters.policyCategory || filters.policyCategory === policy.category) &&
    (!filters.onlySaved || state.savedPolicies[policy.id]));
  const matchesFilters = searchProviders(eligible, filters.p, true).sort(compareProviders);
  const shown = matchesFilters.slice(0, visibleProviders);
  const remaining = matchesFilters.length - shown.length;
  const entries = shown.map(policy => '<article class="policy"><div class="policy-name"><span class="service-icon ' +
    esc(policy.color) + '" aria-hidden="true">' + esc(policy.initials) + '</span><h2>' + esc(policy.name) +
    '</h2></div><p>' + esc(policy.accountType || policy.topics.join(' · ')) + '</p><div class="policy-status">' +
    badge(policy.status, policy.status === 'Verified' ? 'done' : 'pending') +
    (state.savedPolicies[policy.id] ? badge('Saved offline', 'done') : '') + '</div>' +
    action('View guidance', 'policy', 'link-button', '', policy.id, 'View guidance for ' + policy.name) + '</article>');
  const count = remaining ? 'Showing ' + shown.length + ' of ' + plural(matchesFilters.length, 'provider') :
    plural(shown.length, 'provider');
  main.querySelector('#policy-count').textContent = shown.length ? count : '';
  if (shown.length) return '<div class="catalog">' + entries.join('') + '</div>' +
    (remaining ? '<div class="catalog-more">' + action('Show more providers', 'more-providers') + '</div>' : '');
  const savedEmpty = filters.onlySaved && !filters.p && !filters.policyCategory;
  const message = savedEmpty ? 'Open a provider and save its entry for offline reference.' :
    'Try another name or category. You can add a custom provider from the account editor.';
  return '<div class="card">' + empty('book', savedEmpty ? 'No saved guidance yet' : 'No matching provider', message,
    filters.p || filters.policyCategory ? action('Clear search and category', 'clear-guide') : '') + '</div>';
}

function readiness() {
  const {findings, completed, checks} = audit();
  const manual = generalTasks.map(([key, title, copy]) => '<li class="row"><label class="row-info task-check"><input class="check" type="checkbox" data-task="' +
    key + '"' + (state.tasks.includes(key) ? ' checked' : '') + '><span><strong>' + esc(title) + '</strong><small>' + esc(copy) + '</small></span></label></li>');
  const accountChecks = findings.length ? list(findings.map(item => findingRow(item))) :
    empty('checklist', checks ? 'Your account checks are complete' : 'No accounts to review yet',
      checks ? 'You can revisit your plan as your accounts and preferences change.' : 'Add an account to see which details your plan still needs.',
      checks ? '' : link('accounts', 'View accounts'));
  return header('Readiness checklist') +
    panel('Account checks', (checks ? readinessProgress(completed, checks) : '') + accountChecks) +
    '<div class="section">' + panel('Personal planning tasks', list(manual)) + '</div>';
}

function planReview() {
  const introduction = header('Plan review') +
    '<p class="review-intro">Revisit your account wishes, trusted contacts, and provider guidance. Set a date to check each account again.</p>';
  if (!state.accounts.length) return introduction + '<div class="card">' +
    empty('calendar', 'Add an account to start', 'See when each account was last reviewed and when it’s next due.',
      action('Add an account', 'account', 'button primary', 'plus')) + '</div>';
  const today = localReviewDate();
  const due = [];
  const upcoming = [];
  const unscheduled = [];
  for (const account of state.accounts) {
    const date = account.nextReviewDate;
    if (!validReviewDate(date || '')) unscheduled.push(account);
    else if (date <= today) due.push(account);
    else upcoming.push(account);
  }
  const byName = (a, b) => a.name.localeCompare(b.name);
  const byDate = (a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate) || byName(a, b);
  const groups = [
    ['Due for review', due.sort(byDate)],
    ['Upcoming', upcoming.sort(byDate)],
    ['Unscheduled', unscheduled.sort(byName)]
  ];
  const reviewRow = account => {
    const next = account.nextReviewDate;
    const isScheduled = validReviewDate(next || '');
    const dates = [validReviewDate(account.lastPlanReview || '') ?
      'Last reviewed ' + reviewDateText(account.lastPlanReview) : 'Not yet reviewed'];
    if (isScheduled) dates.push('Next review ' + reviewDateText(next));
    const timing = isScheduled && next <= today ?
      (next === today ? badge('Due today', 'pending') : badge('Overdue', 'overdue')) : '';
    return row({
      graphic:categoryIcon(account.category), tone:categoryTone(account.category),
      title:account.name, subtitle:dates.join(' · '),
      end:'<div class="review-row-actions">' + timing +
        action('Review account', 'plan-review', 'link-button', '', account.id) + '</div>'
    });
  };
  return introduction + '<div class="review-groups">' + groups.filter(([, accounts]) => accounts.length)
    .map(([title, accounts]) => panel(title, list(accounts.map(reviewRow)))).join('') + '</div>';
}

function contacts() {
  const rows = state.contacts.map(contact => row({
    graphic: 'people', tone: 'violet', title: contact.name,
    subtitle: [contact.role, plural(state.accounts.filter(account => account.contact === contact.id).length, 'assigned account')].filter(Boolean).join(' · '),
    end: '<div class="row-actions">' + action('Edit', 'contact', 'link-button', '', contact.id) +
      (state.accounts.length ? action('Create handoff', 'handoff', 'link-button', '', contact.id) : '') + '</div>'
  }));
  return header('Trusted contacts', action('Add a contact', 'contact', 'button primary', 'plus')) +
    '<p class="notice">' + icon('info') + '<span>Naming someone here records your preference. Access to accounts and legal authority depend on the provider and applicable law.</span></p><div class="card">' +
    (rows.length ? list(rows) : empty('people', 'No contacts yet', 'After you add someone, you can assign them from an account’s details.')) + '</div>';
}

function settings() {
  const setting = (title, copy, controls) => '<div class="setting"><div><h3>' + title + '</h3><p class="panel-copy">' +
    copy + '</p></div><div class="actions">' + controls + '</div></div>';
  const workspace = setting('Current workspace', mode === 'demo' ? 'Sample plan' : 'Personal plan. This browser stores your plan without encryption. Keep passwords and recovery secrets out of it.',
    mode === 'demo' ? action('Open personal plan', 'personal') : action('Open sample plan', 'demo'));
  const exports = setting('Backup and restore', 'Plain JSON backups are unencrypted. Store them privately. Preview a backup before restoring it.',
    action('Encrypted backup', 'encrypted-export', 'button primary', 'download') + action('Download JSON', 'export') + action('Restore from JSON', 'restore') +
    action('Print summary', 'print'));
  const deletion = setting('Delete', 'Permanently remove this workspace’s planning records and saved guidance.',
    action('Delete this plan', 'delete-plan', 'button danger'));
  const storage = setting('Browser storage', 'Your plan is stored in this browser. Clearing site data can remove it. Use localhost or HTTPS for offline launches and installation.',
    action('Request persistent storage', 'persist') + (installEvent ? action('Install app', 'install') : ''));
  const guidance = setting('Saved policy guidance', 'Remove offline copies and downloaded catalog updates.',
    action('Clear saved guidance', 'clear-policies'));
  return header('Plan settings') + panel('Plan data', workspace + exports + deletion) +
    '<div class="section">' + panel('Offline and storage', storage + guidance) + '<p class="panel-copy">Afterfile ' + APP_VERSION + ' · <a href="PRIVACY.md">Privacy</a> · <a href="INSTALL.md">Installation and recovery</a></p>' + '</div>';
}

function textField(label, name, value, {required = false, wide = false, type = 'text'} = {}) {
  return '<label class="field' + (wide ? ' wide' : '') + '">' + esc(label) + '<input type="' + type +
    '" maxlength="160" name="' + name + '" value="' + esc(value) + '"' + (required ? ' required' : '') + '></label>';
}
function selectField(label, name, values, current, emptyLabel) {
  return '<label class="field">' + esc(label) + '<select name="' + name + '">' + options(values, current, emptyLabel) + '</select></label>';
}
function notesField(label, copy, value) {
  return '<label class="field wide">' + esc(label) + '<textarea name="notes" rows="3" maxlength="3000">' +
    esc(value) + '</textarea><small>' + esc(copy) + '</small></label>';
}
function openDialog(title, content, focusSelector = 'input:not([type=hidden]),select,.button') {
  if (!dialog.open) { lastTrigger = document.activeElement; dialogRaw = loadedRaw; }
  dialog.innerHTML = '<div class="dialog-head"><h2 id="dialog-title" tabindex="-1">' + esc(title) +
    '</h2><button type="button" class="icon-button" data-action="close" aria-label="Close dialog">' + icon('close') +
    '</button></div><div class="dialog-body">' + content + '</div>';
  if (!dialog.open) dialog.showModal();
  (dialog.querySelector(focusSelector) || dialog.querySelector('button')).focus();
}
function form(type, itemId, fields, removeLabel) {
  return '<form data-form="' + type + '" data-id="' + esc(itemId) + '"><div class="form-grid">' + fields +
    '</div><p class="form-error" role="alert"></p><div class="actions"><button class="button primary" type="submit">Save ' + type +
    '</button>' + action('Cancel', 'close') + (itemId ? action(removeLabel, 'delete-' + type, 'button danger', '', itemId) : '') + '</div></form>';
}
function providerOptions(query, selected) {
  const matches = searchProviders(catalog(), query);
  const shown = matches.slice(0, providerBatch);
  const current = policyById(selected);
  if (current && !shown.some(policy => policy.id === selected)) shown.push(current);
  return {
    choices: shown.sort(compareProviders).map(policy => [policy.id, policy.name]),
    message: !matches.length ? 'No matching providers. Use a custom name if needed.' :
      matches.length > providerBatch ? 'Showing ' + providerBatch + ' matches. Try a more specific name.' :
      matches.length + (matches.length === 1 ? ' match' : ' matches')
  };
}

function accountChecklist(account) {
  const saved = new Set(account.planningSteps || []);
  const groups = Object.entries(planningSteps).map(([category, steps]) =>
    '<fieldset class="planning-steps" data-planning-category="' + esc(category) + '"' +
    (category === account.category ? '' : ' hidden') + '><legend class="sr">' + esc(category) +
    ' planning checklist</legend>' + steps.map(([key, label]) =>
      '<label class="filter-check"><input type="checkbox" class="check" name="planningSteps" value="' + key + '"' +
      (saved.has(key) ? ' checked' : '') + '> <span>' + esc(label) + '</span></label>').join('') + '</fieldset>').join('');
  return '<details class="form-group account-checklist wide"><summary>Planning checklist <small>Optional</small></summary>' + groups + '</details>';
}

function accountForm(accountId) {
  const account = accountById(accountId) || {status: statuses[0], category: categories[0]};
  const provider = policyById(account.policy)?.id || '';
  const providers = providerOptions('', provider).choices;
  const group = (title, fields) => '<fieldset class="form-group wide"><legend>' + title +
    '</legend><div class="form-grid">' + fields + '</div></fieldset>';
  const details = textField('Account name', 'name', account.name, {required:true, wide:true}) +
    '<div class="provider-fields wide"><label class="field">Find a provider' +
    '<input type="search" data-provider-search placeholder="Search by name, e.g. Outlook" autocomplete="off" aria-describedby="provider-matches"></label>' +
    selectField('Provider', 'policy', providers, provider, 'Custom or unknown provider') +
    '<small id="provider-matches" role="status"></small></div>' +
    selectField('Category', 'category', categories, account.category) +
    '<div class="wide" data-custom-provider' + (provider ? ' hidden' : '') + '>' +
    textField('Custom provider name', 'service', provider ? '' : account.service) + '</div>' +
    textField('Tags (comma-separated)', 'tags', account.tags, {wide:true});
  const wishes = selectField('Planned action', 'disposition', dispositions, account.disposition, 'To be decided') +
    selectField('Planning status', 'status', statuses, account.status) +
    selectField('Trusted contact', 'contact', state.contacts.map(contact => [contact.id, contact.name]), account.contact, 'Unassigned') +
    '<label class="filter-check contact-required"><input class="check" type="checkbox" name="needsContact"' +
    (account.needsContact ? ' checked' : '') + '> Require a trusted contact</label>' +
    textField('Digital assets or items to preserve', 'asset', account.asset, {wide:true}) +
    notesField('Instructions', 'Keep passwords, recovery keys, and access codes out of this plan.', account.notes);
  openDialog(account.id ? 'Edit account' : 'Add an account',
    form('account', account.id, group('Account details', details) + group('Legacy wishes', wishes) +
      accountChecklist(account), 'Delete account'));
}
function contactForm(contactId) {
  const contact = contactById(contactId) || {};
  const fields = textField('Name', 'name', contact.name, {required:true, wide:true}) +
    textField('Role or relationship', 'role', contact.role) +
    textField('Email', 'email', contact.email, {type:'email'}) +
    notesField('Notes', 'Record any non-secret details that will help you reach this person.', contact.notes);
  openDialog(contact.id ? 'Edit trusted contact' : 'Add a trusted contact', form('contact', contact.id, fields, 'Delete contact'));
}
function policyGuidance(policy) {
  return '<p><strong>What to check with the provider</strong><br>' + esc(policy.topics.join(' · ')) + '</p>' +
    (policy.summary ? '<p>' + esc(policy.summary) + '</p>' : '<p>Ask the provider whether these options are available and what documentation is required.</p>') +
    '<a href="' + esc(policy.url) + '" target="_blank" rel="noopener noreferrer">' +
    (policy.restoredSource ? 'Open source from backup' : 'Open official provider help') + '</a>';
}

function openPlanReview(accountId) {
  const account = accountById(accountId);
  if (!account) return;
  const contact = contactById(account.contact);
  const policy = policyById(account.policy);
  const wishes = '<p><strong>Planned action</strong> ' + esc(account.disposition || 'To be decided') + '</p>' +
    (account.asset ? '<p><strong>Assets to preserve</strong> ' + esc(account.asset) + '</p>' : '') +
    (account.notes ? '<p class="review-notes">' + esc(account.notes) + '</p>' : '');
  const guidance = policy ? '<div class="policy-status"><strong>' + esc(policy.name) + '</strong>' +
    badge(policy.status, policy.status === 'Verified' ? 'done' : 'pending') + '</div><p>' +
    (account.reviewed === policy.version ? 'Current version reviewed' : 'Current version needs review') + '</p>' +
    '<details class="review-guidance"><summary>Show provider guidance</summary>' + policyGuidance(policy) + '</details>' :
    '<p>No provider guidance linked.</p>';
  openDialog('Review ' + account.name,
    '<div class="review-detail"><section><h3>Legacy wishes</h3>' + wishes + '</section>' +
    '<section><h3>Trusted contact</h3><p>' +
    esc(contact ? [contact.name, contact.role].filter(Boolean).join(' · ') : 'Unassigned') + '</p></section>' +
    '<section><h3>Provider guidance</h3>' + guidance + '</section></div>' +
    '<div class="review-schedule">' +
    textField('Next review date', 'nextReviewDate', account.nextReviewDate, {type:'date'}) +
    '<p class="panel-copy">Leave the date blank to clear it. When marking reviewed, choose a future date to schedule another review.</p></div>' +
    '<p class="form-error" role="alert"></p><div class="actions">' +
    action('Mark reviewed', 'mark-plan-reviewed', 'button primary', 'check', account.id) +
    action('Save review date', 'save-review-date', 'button', '', account.id) +
    action('Edit account', 'account', 'link-button', '', account.id) + '</div>', '#dialog-title');
}

async function savePlanReview(accountId, markReviewed) {
  const account = accountById(accountId);
  if (!account) {
    finish('This account is no longer available.');
    return;
  }
  const dateInput = dialog.querySelector('[name="nextReviewDate"]');
  const date = dateInput.value;
  if (!dateInput.validity.valid || (date && !validReviewDate(date))) {
    dialog.querySelector('.form-error').textContent = 'Enter a valid review date.';
    dateInput.focus();
    return;
  }
  const today = localReviewDate();
  const updated = {
    ...account,
    nextReviewDate: markReviewed && date <= today ? '' : date,
    lastPlanReview: markReviewed ? today : account.lastPlanReview || ''
  };
  const accounts = state.accounts.map(item => item.id === accountId ? updated : item);
  if (await commit({...state, accounts})) finish(markReviewed ? 'Review recorded.' : date ? 'Review date saved.' : 'Review date cleared.');
}

function policyDialog(policyId, accountId) {
  const policy = policyById(policyId);
  if (!policy) return;
  const saved = state.savedPolicies[policyId];
  const account = accountById(accountId);
  const relevant = account ? [account] : state.accounts.filter(item => item.policy === policyId && item.reviewed !== policy.version);
  const reviewActions = relevant.map(item => item.reviewed === policy.version ? '<span>Reviewed for ' + esc(item.name) + '</span>' :
    action('Mark reviewed for ' + item.name, 'review-policy', 'button primary', 'check', item.id)).join('');
  openDialog(policy.name, '<p class="policy-status">' +
    badge(policy.status, policy.status === 'Verified' ? 'done' : 'pending') +
    (policy.verifiedAt ? '<span>Last checked ' + esc(policy.verifiedAt) + '</span>' : '') + '</p>' +
    (policy.accountType ? '<p>' + esc(policy.accountType) +
      (policy.jurisdiction ? ' · ' + esc(policy.jurisdiction) + ' guidance' : '') + '</p>' : '') +
    policyGuidance(policy) +
    '<div class="actions">' + action(saved ? 'Remove offline copy' : 'Save for offline', 'save-policy', 'button', 'download', policy.id) + reviewActions +
    '</div><p class="form-error" role="alert"></p>');
}
function confirmDialog(title, copy, confirmAction, itemId = '') {
  openDialog(title, '<p>' + esc(copy) + '</p><p class="form-error" role="alert"></p><div class="actions">' +
    action('Cancel', 'close') + action(title, confirmAction, 'button danger', '', itemId) + '</div>');
}
function finish(message) {
  if (dialog.open) dialog.close();
  render();
  main.focus({preventScroll:true});
  announce(message);
}
function announce(message) {
  const toast = document.querySelector('#toast');
  clearTimeout(toastTimer);
  toast.textContent = message;
  toastTimer = setTimeout(() => { toast.textContent = ''; }, 4000);
}
async function submit(event) {
  if (event.target.matches('[data-encrypt]')) {
    event.preventDefault();
    const element = event.target;
    const fields = new FormData(element);
    const password = fields.get('password');
    const error = element.querySelector('.form-error');
    if (password !== fields.get('confirmation')) { error.textContent = 'Passwords must match.'; return; }
    const button = element.querySelector('button[type=submit],button.primary');
    button.disabled = true;
    try {
      const encrypted = await backupCrypto.encrypt({formatVersion:1, exportedAt:new Date().toISOString(), workspace:mode, ...state}, password);
      if (!element.isConnected) return;
      saveFile(JSON.stringify(encrypted), 'afterfile-encrypted.json');
      finish('Encrypted backup prepared.');
    } catch { error.textContent = 'Backup could not be encrypted. Use a current browser on localhost or HTTPS.'; }
    finally { if (button.isConnected) button.disabled = false; }
    return;
  }

  const element = event.target.closest('[data-form]');
  if (!element) return;
  event.preventDefault();
  const fields = new FormData(element);
  const value = key => String(fields.get(key) || '').trim();
  if (!value('name')) {
    element.querySelector('.form-error').textContent = 'Enter a name before saving.';
    return;
  }
  const itemId = element.dataset.id || id();
  const isAccount = element.dataset.form === 'account';
  const old = isAccount ? accountById(itemId) : contactById(itemId);
  const provider = value('policy');
  const item = isAccount ? {
    id:itemId, name:value('name'), policy:provider,
    service:policyById(provider)?.name || value('service'), category:value('category'),
    disposition:value('disposition'), status:value('status'), contact:value('contact'),
    needsContact:fields.has('needsContact'), asset:value('asset'), tags:value('tags'), notes:value('notes'),
    reviewed:old?.policy === provider ? old?.reviewed || 0 : 0,
    planningSteps:fields.getAll('planningSteps').filter(key => planningStepIds.has(key)),
    nextReviewDate:old?.nextReviewDate || '', lastPlanReview:old?.lastPlanReview || ''
  } : {id:itemId, name:value('name'), role:value('role'), email:value('email'), notes:value('notes')};
  const collection = isAccount ? 'accounts' : 'contacts';
  const records = old ? state[collection].map(entry => entry.id === itemId ? item : entry) : [item, ...state[collection]];
  if (await commit({...state, [collection]:records})) finish(isAccount ? 'Account saved.' : 'Trusted contact saved.');
}
async function remove(type, itemId) {
  const changes = type === 'account' ? {accounts:state.accounts.filter(item => item.id !== itemId)} : {
    contacts:state.contacts.filter(item => item.id !== itemId),
    accounts:state.accounts.map(account => account.contact === itemId ? {...account, contact:''} : account)
  };
  if (await commit({...state, ...changes})) finish(type === 'account' ? 'Account removed.' : 'Trusted contact removed.');
}
async function togglePolicy(policyId) {
  const saved = {...state.savedPolicies};
  const removing = Boolean(saved[policyId]);
  if (removing) delete saved[policyId];
  else saved[policyId] = policyById(policyId);
  if (await commit({...state, savedPolicies:saved})) finish(removing ? 'Offline copy removed.' : 'Guidance saved for offline use.');
}
async function reviewPolicy(accountId) {
  const accounts = state.accounts.map(account => account.id === accountId ? {...account, reviewed:policyVersion(account.policy)} : account);
  if (await commit({...state, accounts})) finish('Policy review recorded.');
}
function saveFile(data, filename) {
  const url = URL.createObjectURL(new Blob([data], {type:'application/json'}));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function download() {
  const data = JSON.stringify({formatVersion:1, exportedAt:new Date().toISOString(), workspace:mode, ...state}, null, 2);
  saveFile(data, 'afterfile-' + mode + '.json');
  announce('JSON export prepared.');
}
function readBackupPlan(input, useCurrentPolicies = true) {
  const record = value => value && typeof value === 'object' && !Array.isArray(value);
  const validId = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,127}$/i.test(value);
  const requireShape = valid => {
    if (!valid) throw new Error('This file does not contain a valid Afterfile plan.');
  };
  const textFields = (entry, keys) => Object.fromEntries(keys.map(key => {
    const value = entry[key] ?? '';
    requireShape(typeof value === 'string');
    return [key, value];
  }));
  const records = (items, normalize) => {
    requireShape(Array.isArray(items));
    const seen = new Set();
    return items.map(item => {
      requireShape(record(item) && validId(item.id) && !seen.has(item.id));
      seen.add(item.id);
      return {id: item.id, ...normalize(item)};
    });
  };
  const checkedIds = (items, known) => {
    requireShape(Array.isArray(items) && items.every(item => known.has(item)));
    return [...new Set(items)];
  };
  const policies = entries => {
    requireShape(record(entries));
    return Object.fromEntries(Object.entries(entries).map(([key, policy]) => {
      requireShape(validId(key) && validPolicy(policy) && policy.id === key);
      const known = useCurrentPolicies ? policyById(key) : undefined;
      if (!useCurrentPolicies) return [key, policy];
      if (known && known.version >= policy.version) return [key, known];
      return [key, {
        id:key, name:policy.name, version:policy.version, topics:policy.topics, aliases:policy.aliases,
        ...textFields(policy, ['initials', 'color', 'accountType', 'jurisdiction', 'url']),
        category: policy.category || 'Other', status:'Unverified', verifiedAt:null, restoredSource:true
      }];
    }));
  };

  requireShape(record(input) && Object.hasOwn(input, 'formatVersion'));
  if (input.formatVersion !== 1) throw new Error('This backup uses a format version this app cannot restore.');
  requireShape(['personal', 'demo'].includes(input.workspace) && typeof input.exportedAt === 'string' &&
    Number.isFinite(Date.parse(input.exportedAt)));
  const contacts = records(input.contacts, item => {
    const fields = textFields(item, ['name', 'role', 'email', 'notes']);
    requireShape(fields.name.trim());
    return fields;
  });
  const contactIds = new Set(contacts.map(contact => contact.id));
  const accounts = records(input.accounts, item => {
    const fields = textFields(item, ['name', 'service', 'policy', 'category', 'status', 'disposition', 'contact',
      'asset', 'tags', 'notes', 'nextReviewDate', 'lastPlanReview']);
    const {name, policy, category, status, disposition, contact, nextReviewDate, lastPlanReview} = fields;
    const reviewed = item.reviewed ?? 0;
    const needsContact = item.needsContact ?? false;
    requireShape(name.trim() && categories.includes(category) && statuses.includes(status) &&
      (!policy || validId(policy)) && (!disposition || dispositions.includes(disposition)) &&
      (!contact || contactIds.has(contact)) && Number.isInteger(reviewed) && reviewed >= 0 && typeof needsContact === 'boolean' &&
      (!nextReviewDate || validReviewDate(nextReviewDate)) && (!lastPlanReview || validReviewDate(lastPlanReview)));
    return {...fields, reviewed, needsContact, planningSteps:checkedIds(item.planningSteps ?? [], planningStepIds)};
  });
  const tasks = checkedIds(input.tasks, new Set(generalTasks.map(([key]) => key)));
  return {
    workspace:input.workspace, exportedAt:input.exportedAt,
    plan:{accounts, contacts, tasks, policies:policies(input.policies), savedPolicies:policies(input.savedPolicies)}
  };
}

function openRestore() {
  restoreDraft = undefined;
  openDialog('Restore from JSON', '<p>Select an Afterfile backup to preview the contents.</p>' +
    '<label class="field">Backup file<input type="file" accept=".json,application/json" data-backup-file></label>' +
    '<label class="field">Password for encrypted backup<input type="password" name="backupPassword" autocomplete="current-password"><small>Leave blank for a plain JSON backup.</small></label>' +
    '<p class="form-error" role="alert"></p><div class="actions">' + action('Cancel', 'close') + '</div>');
}

async function selectBackup(input) {
  const file = input.files[0];
  if (!file) return;
  const error = dialog.querySelector('.form-error');
  error.textContent = '';
  try {
    if (file.size > 20000000) throw Error('Backup files must be smaller than 20 MB.');
    const password = dialog.querySelector('[name=backupPassword]').value;
    const source = await file.text();
    if (!input.isConnected || input.files[0] !== file) return;
    let decoded;
    try { decoded = JSON.parse(source); }
    catch { throw new Error('This file is not valid JSON. Choose a backup exported from the app.'); }
    if (Object.hasOwn(decoded, 'encryptedBackupVersion')) decoded = await backupCrypto.decrypt(decoded, password);
    if (!input.isConnected || input.files[0] !== file) return;
    previewRestore(readBackupPlan(decoded));
  } catch (failure) {
    if (input.isConnected && input.files[0] === file) {
      error.textContent = failure.message || 'The backup could not be read.';
      input.value = '';
    }
  }
}

function previewRestore(backup, updated = false) {
  restoreDraft = {backup, before: state};
  const {plan, workspace, exportedAt} = backup;
  const countMatches = (current, incoming) => {
    const ids = new Set(current.map(item => item.id));
    return incoming.filter(item => ids.has(item.id)).length;
  };
  const overlaps = countMatches(state.accounts, plan.accounts) + countMatches(state.contacts, plan.contacts);
  const savedCount = Object.keys(plan.savedPolicies).length;
  const activeLabel = mode === 'personal' ? 'Personal plan' : 'Sample plan';
  const emptyPlan = !state.accounts.length && !state.contacts.length && !state.tasks.length &&
    !Object.keys(state.policies).length && !Object.keys(state.savedPolicies).length;
  const previewNames = (records, noun) => records.length ? '<li>' +
    esc(plural(records.length, noun) + ' · ' + records.slice(0, 4).map(item => item.name).join(', ') +
      (records.length > 4 ? ' and ' + (records.length - 4) + ' more' : '')) + '</li>' : '<li>No ' + noun + 's</li>';
  openDialog('Preview backup', (updated ? '<p class="notice">This workspace changed. Review the updated preview before continuing.</p>' : '') +
    '<p>Backed up ' + esc(new Date(exportedAt).toLocaleString()) + ' from the ' +
    (workspace === 'personal' ? 'Personal plan' : 'Sample plan') + '.</p><ul class="backup-preview">' +
    previewNames(plan.accounts, 'account') + previewNames(plan.contacts, 'contact') +
    '<li>' + plural(plan.tasks.length, 'completed task') + '</li><li>' +
    (savedCount + (savedCount === 1 ? ' saved policy' : ' saved policies')) + '</li></ul>' +
    '<p>Destination · <strong>' + activeLabel + '</strong></p>' +
    (!emptyPlan ? '<p>Merge keeps existing records.' +
      (overlaps ? ' It leaves ' + plural(overlaps, 'matching record') + ' in this workspace as saved.' : '') +
      ' Replace uses the backup as the entire plan.</p>' : '') +
    '<p class="form-error" role="alert"></p><div class="actions">' +
    action(emptyPlan ? 'Restore backup' : 'Merge into plan', 'merge-backup', 'button primary') +
    (!emptyPlan ? action('Replace plan', 'replace-backup', 'button danger') : '') +
    action('Choose another file', 'restore') + action('Cancel', 'close') + '</div>');
}

async function restorePlan(replace) {
  if (!restoreDraft) return;
  const {backup, before} = restoreDraft;
  if (before !== state) {
    previewRestore(backup, true);
    return;
  }
  const plan = backup.plan;
  const merge = (current, incoming) => {
    const ids = new Set(current.map(item => item.id));
    return [...current, ...incoming.filter(item => !ids.has(item.id))];
  };
  const next = replace ? plan : {
    accounts:merge(state.accounts, plan.accounts),
    contacts:merge(state.contacts, plan.contacts),
    tasks:[...new Set([...state.tasks, ...plan.tasks])],
    policies:{...plan.policies, ...state.policies},
    savedPolicies:{...plan.savedPolicies, ...state.savedPolicies}
  };
  if (await commit(next, recoveryRaw !== null)) finish(replace ? 'Plan replaced from backup.' : 'Backup restored.');
}

const printDisclaimer = '<p class="print-notice"><strong>For planning and informational purposes only.</strong> ' +
  'This summary records the account owner’s preferences. Before accessing an account, requesting records, or transferring assets, ' +
  'confirm your authority under applicable law and follow the provider’s current process. ' +
  'Consult a qualified professional for legal, tax, or financial advice about your situation.</p>';

function printDocument(heading, content, className) {
  const section = document.createElement('section');
  section.classList.add('print-summary');
  if (className) section.classList.add(className);
  section.innerHTML = heading + printDisclaimer + content;
  document.body.append(section);
  try { window.print(); }
  finally { section.remove(); }
}

function printSummary() {
  const records = state.accounts.map(account => '<article><h2>' + esc(account.name) + '</h2><p>' +
    esc([account.service, account.category, account.status].filter(Boolean).join(' · ')) + '</p><p>Planned action · ' +
    esc(account.disposition || 'To be decided') + '</p><p>Trusted contact · ' + esc(contactById(account.contact)?.name || 'Unassigned') +
    '</p>' + (account.asset ? '<p>Digital assets · ' + esc(account.asset) + '</p>' : '') +
    (account.notes ? '<p>Instructions · ' + esc(account.notes) + '</p>' : '') + '</article>').join('');
  const people = state.contacts.map(contact => '<article><h3>' + esc(contact.name) + '</h3><p>' +
    esc([contact.role, contact.email, contact.notes].filter(Boolean).join(' · ')) + '</p></article>').join('');
  printDocument('<h1>Afterfile</h1><p>' + (mode === 'demo' ? 'Sample plan' : 'Personal plan') +
    ' · ' + esc(new Date().toLocaleDateString()) + '</p>', (records || '<p>No accounts in this plan.</p>') +
    (people ? '<h2>Trusted contacts</h2>' + people : ''));
}

function handoff(contactId) {
  const contact = contactById(contactId);
  if (!contact || !state.accounts.length) return;
  const accounts = [...state.accounts].sort((a, b) => Number(b.contact === contactId) - Number(a.contact === contactId));
  const choices = accounts.map(account => {
    const hasInstructions = account.disposition || account.notes;
    return '<li class="handoff-choice"><label class="filter-check"><input class="check" type="checkbox" ' +
      'name="handoffAccount" value="' + esc(account.id) + '"> <span>' + esc(account.name) +
      (account.contact === contactId ? '<small>Assigned to ' + esc(contact.name) + '</small>' : '') + '</span></label>' +
      (hasInstructions ? '<label class="filter-check handoff-instructions"><input class="check" type="checkbox" ' +
        'name="handoffInstructions" value="' + esc(account.id) + '" disabled> Include planned action and instructions</label>' : '') + '</li>';
  }).join('');
  openDialog('Handoff for ' + contact.name, '<p>Choose the accounts to include and turn on instructions for each account that should share them.</p>' +
    '<ul class="rows handoff-list">' + choices + '</ul><p class="form-error" role="alert"></p><div class="actions">' +
    action('Print handoff', 'print-handoff', 'button primary', '', contact.id) + action('Cancel', 'close') + '</div>');
}

function printHandoff(contactId) {
  const contact = contactById(contactId);
  const selected = new Set([...dialog.querySelectorAll('[name="handoffAccount"]:checked')].map(input => input.value));
  const instructions = new Set([...dialog.querySelectorAll('[name="handoffInstructions"]:checked:not(:disabled)')].map(input => input.value));
  const accounts = state.accounts.filter(account => selected.has(account.id));
  if (!contact || !accounts.length) {
    dialog.querySelector('.form-error').textContent = contact ? 'Select at least one account.' : 'This contact is no longer available.';
    return;
  }
  const records = accounts.map(account => {
    const showInstructions = instructions.has(account.id);
    const metadata = [account.service, account.category].filter(Boolean).join(' · ');
    const wishes = showInstructions ? [
      account.disposition && '<div><dt>Planned action</dt><dd>' + esc(account.disposition) + '</dd></div>',
      account.notes && '<div><dt>Instructions</dt><dd>' + esc(account.notes) + '</dd></div>'
    ].filter(Boolean).join('') : '';
    return '<article class="handoff-print-account"><header><h3>' + esc(account.name) + '</h3>' +
      (metadata ? '<p>' + esc(metadata) + '</p>' : '') + '</header>' +
      (wishes ? '<dl class="handoff-print-wishes">' + wishes + '</dl>' : '') + '</article>';
  });
  dialog.querySelector('.form-error').textContent = '';
  const heading = '<header class="handoff-print-header"><h1>Digital legacy handoff</h1>' +
    '<p>Prepared for <strong>' + esc(contact.name) + '</strong></p></header>';
  printDocument(heading, '<section class="handoff-print-accounts"><h2>Accounts</h2>' +
    records.join('') + '</section>', 'print-handoff');
}

let refreshError = '';
let refreshing = false;
async function refresh() {
  if (refreshing) return;
  if (location.protocol === 'file:') {
    refreshError = 'Open the app from localhost to refresh the catalog. The bundled starter catalog is still available.';
    render();
    return;
  }
  refreshing = true;
  refreshError = '';
  render();
  try {
    const response = await fetch('policies.json', {cache:'no-store'});
    if (!response.ok) throw new Error('Catalog unavailable');
    const entries = await response.json();
    if (!Array.isArray(entries) || !entries.length || entries.some(policy => !validPolicy(policy))) throw new Error('Invalid catalog');
    const policies = {...state.policies};
    const savedPolicies = {...state.savedPolicies};
    for (const policy of entries) {
      if (policy.version > (policyById(policy.id)?.version || 0)) policies[policy.id] = policy;
      if (savedPolicies[policy.id] && policy.version > savedPolicies[policy.id].version) savedPolicies[policy.id] = policy;
    }
    if (await commit({...state, policies, savedPolicies})) announce('Catalog checked. Your guidance is up to date with this local catalog.');
  } catch {
    refreshError = 'The local catalog could not be refreshed. Existing guidance is still available.';
  } finally {
    refreshing = false;
    render();
  }
}
function validPolicy(policy) {
  return policy && typeof policy.id === 'string' && /^[a-z0-9-]+$/.test(policy.id) && !Object.hasOwn(Object.prototype, policy.id) &&
    typeof policy.name === 'string' && typeof policy.url === 'string' && policy.url.startsWith('https://') &&
    (policy.category === undefined || typeof policy.category === 'string') &&
    (policy.accountType === undefined || typeof policy.accountType === 'string') &&
    (policy.jurisdiction === undefined || typeof policy.jurisdiction === 'string') &&
    Number.isInteger(policy.version) && policy.version > 0 && Array.isArray(policy.topics) &&
    policy.topics.every(topic => typeof topic === 'string') &&
    (policy.aliases === undefined || (Array.isArray(policy.aliases) && policy.aliases.every(alias => typeof alias === 'string'))) &&
    ['Verified','Outdated','Unverified'].includes(policy.status) &&
    (policy.status === 'Unverified' || /^\d{4}-\d{2}-\d{2}$/.test(policy.verifiedAt));
}
async function persist() {
  if (storageRequest) return;
  storageRequest = true;
  try {
    const result = await navigator.storage?.persist?.();
    announce(result ? 'Persistent storage is enabled for this app.' : 'This browser did not grant persistent storage. You can still export a copy of your plan.');
  } catch { announce('This browser could not enable persistent storage.'); }
  finally { storageRequest = false; }
}
async function install() {
  if (!installEvent) return;
  const request = installEvent;
  installEvent = undefined;
  try { await request.prompt(); }
  catch { announce('The browser could not open its install prompt.'); }
  render();
}

const views = {overview, accounts, guide, readiness, review:planReview, contacts, settings};
function updateResults() {
  const results = document.querySelector('#results');
  if (results) results.innerHTML = page === 'accounts' ? accountResults() : guideResults();
}
function currentPage() {
  const route = location.hash.slice(1);
  return Object.hasOwn(pages, route) ? route : page || 'overview';
}
function setMenuOpen(open) {
  menuOpen = open;
  navigation.classList.toggle('open', menuOpen);
  menuToggle.setAttribute('aria-expanded', String(menuOpen));
}

function navigationLink(key) {
  const [name, graphic] = pages[key];
  const label = compactLabels[key] ?
    '<span class="nav-full">' + esc(name) + '</span><span class="nav-short">' + esc(compactLabels[key]) + '</span>' :
    '<span>' + esc(name) + '</span>';
  return '<a class="nav-item" href="#' + key + '" aria-label="' + esc(name) + '"' +
    (page === key ? ' aria-current="page"' : '') + '>' + icon(graphic) + label + '</a>';
}

function render() {
  page = currentPage();
  setMenuOpen(menuOpen);
  primaryNavigation.innerHTML = primaryPages.map(navigationLink).join('');
  secondaryNavigation.innerHTML = secondaryPages.map(navigationLink).join('');
  menuToggle.classList.toggle('has-current', secondaryPages.includes(page));
  const notes = [
    storageError,
    mode === 'personal' && !state.accounts.length ? 'Your personal plan is stored in this browser without encryption. Keep credentials out of it and create private backups in Plan settings.' : '',
    !navigator.onLine ? 'You’re offline. Changes to your plan still save in this browser.' : '',
    page === 'guide' && refreshing ? 'Checking the local catalog…' : '',
    page === 'guide' ? refreshError : ''
  ].filter(Boolean);
  if (recoveryRaw !== null) {
    main.innerHTML = header('Recover your plan') +
      '<p class="notice" role="alert">' + esc(storageError) + '</p>' +
      '<p>Download the preserved data before restoring a known good backup or deleting this workspace. A recovery file may require technical help to repair.</p><div class="actions">' +
      action('Download preserved data', 'recovery-export') + action('Restore backup', 'restore') +
      action('Delete this plan', 'delete-plan', 'button danger') +
      action(mode === 'demo' ? 'Open personal plan' : 'Open sample plan', mode === 'demo' ? 'personal' : 'demo') + '</div>';
    return;
  }
  main.innerHTML = notes.map(note => '<p class="notice" role="status">' + icon('info') + '<span>' + esc(note) + '</span></p>').join('') + views[page]();
  updateResults();
  document.title = page === 'overview' ? 'Afterfile' : pages[page][0] + ' · Afterfile';
}
function go(next) {
  if (currentPage() === next && location.hash !== '#main') { render(); return; }
  location.hash = next;
}

const commands = {
  'recovery-export': () => saveFile(recoveryRaw, 'afterfile-recovery.json'),
  account: accountForm,
  'toggle-account-details': (_, button) => {
    button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
  },
  'plan-review': openPlanReview,
  'mark-plan-reviewed': itemId => savePlanReview(itemId, true),
  'save-review-date': itemId => savePlanReview(itemId, false),
  contact: contactForm,
  handoff,
  'print-handoff': printHandoff,
  policy: (itemId, button) => policyDialog(itemId, button.dataset.account),
  close: () => dialog.close(),
  personal: () => changeMode('personal'),
  demo: () => changeMode('demo'),
  menu: () => setMenuOpen(!menuOpen),
  'clear-accounts': () => { filters.a = filters.category = filters.status = ''; render(); },
  'clear-guide': () => {
    filters.p = filters.policyCategory = '';
    visibleProviders = providerBatch;
    render();
    main.querySelector('[data-filter="p"]').focus();
  },
  'more-providers': () => {
    const firstNew = visibleProviders;
    visibleProviders += providerBatch;
    updateResults();
    main.querySelectorAll('.policy [data-action="policy"]')[firstNew]?.focus();
  },
  'save-policy': togglePolicy,
  'review-policy': reviewPolicy,
  'clear-policies': () => confirmDialog('Clear saved guidance', 'Remove downloaded guidance and policy updates from this workspace.', 'confirm-clear-policies'),
  'confirm-clear-policies': async () => {
    if (await commit({...state, savedPolicies:{}, policies:{}})) finish('Saved guidance cleared.');
  },
  'delete-plan': () => confirmDialog('Delete this plan', 'Permanently clear the accounts, contacts, tasks, and saved guidance in the current workspace?', 'confirm-delete-plan'),
  'confirm-delete-plan': async () => { if (await commit(blank(), true)) finish('Plan deleted.'); },
  'delete-account': itemId => confirmDialog('Delete account', 'Remove this account and its saved wishes from your inventory?', 'confirm-delete-account', itemId),
  'delete-contact': itemId => confirmDialog('Delete contact', 'Remove this contact and clear their assignments from any linked accounts?', 'confirm-delete-contact', itemId),
  'confirm-delete-account': itemId => remove('account', itemId),
  'confirm-delete-contact': itemId => remove('contact', itemId),
  'encrypted-export': () => openDialog('Encrypted backup',
    '<p>Choose a password of at least 12 characters. Keep it somewhere safe. A lost password cannot be recovered.</p>' +
    '<form data-encrypt><label class="field">Backup password<input name="password" type="password" minlength="12" required autocomplete="new-password"></label>' +
    '<label class="field">Confirm password<input name="confirmation" type="password" minlength="12" required autocomplete="new-password"></label>' +
    '<p class="form-error" role="alert"></p><div class="actions"><button class="button primary">Download encrypted backup</button>' + action('Cancel','close') + '</div></form>'),
  export: download,
  restore: openRestore,
  'merge-backup': () => restorePlan(false),
  'replace-backup': () => confirmDialog('Replace this plan',
    'Replace the accounts, contacts, tasks, and saved guidance in the current workspace with this backup?', 'confirm-replace-backup'),
  'confirm-replace-backup': () => restorePlan(true),
  print: printSummary,
  refresh,
  persist,
  install
};
document.addEventListener('submit', submit);
document.addEventListener('click', event => {
  if (menuOpen && !navigation.contains(event.target)) setMenuOpen(false);
  const target = event.target.closest('[data-action], .bottom-nav a');
  if (!target) return;
  if (target.matches('.bottom-nav a')) {
    if (menuOpen) {
      const retainFocus = secondaryNavigation.contains(target) && target.hash === location.hash;
      setMenuOpen(false);
      if (retainFocus) menuToggle.focus();
    }
    return;
  }
  commands[target.dataset.action]?.(target.dataset.id, target);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuOpen) {
    event.preventDefault();
    setMenuOpen(false);
    menuToggle.focus();
  }
});
compactNavigation.addEventListener('change', () => setMenuOpen(false));
document.addEventListener('input', event => {
  const filter = event.target.dataset.filter;
  if (filter && event.target.type === 'search') {
    filters[filter] = event.target.value;
    if (filter === 'p') visibleProviders = providerBatch;
    updateResults();
  }
  if (event.target.hasAttribute('data-provider-search')) {
    const select = dialog.querySelector('[name="policy"]');
    const query = event.target.value.trim();
    const selected = select.value;
    const {choices, message} = providerOptions(query, selected);
    select.innerHTML = options(choices, selected, 'Custom or unknown provider');
    dialog.querySelector('#provider-matches').textContent = query ? message : '';
  }
});
document.addEventListener('change', async event => {
  const {filter, task} = event.target.dataset;
  if (event.target.hasAttribute('data-backup-file')) {
    selectBackup(event.target);
    return;
  }
  if (event.target.name === 'policy') {
    dialog.querySelector('[data-custom-provider]').hidden = Boolean(event.target.value);
  }
  if (event.target.name === 'category') {
    for (const group of dialog.querySelectorAll('[data-planning-category]')) {
      group.hidden = group.dataset.planningCategory !== event.target.value;
    }
  }
  if (event.target.name === 'handoffAccount') {
    const instructions = event.target.closest('li').querySelector('[name="handoffInstructions"]');
    if (instructions) {
      instructions.disabled = !event.target.checked;
      if (instructions.disabled) instructions.checked = false;
    }
  }
  if (filter && event.target.type !== 'search') {
    filters[filter] = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    if (page === 'guide') visibleProviders = providerBatch;
    updateResults();
  }
  if (task) {
    const tasks = event.target.checked ? [...new Set([...state.tasks, task])] : state.tasks.filter(item => item !== task);
    if (await commit({...state, tasks})) announce('Checklist updated.');
    else event.target.checked = state.tasks.includes(task);
  }
});
dialog.addEventListener('close', () => {
  // A close event can arrive after the dialog has already been reopened.
  if (dialog.open) return;
  restoreDraft = undefined;
  if (lastTrigger?.isConnected) lastTrigger.focus();
  else main.focus({preventScroll:true});
});
window.addEventListener('hashchange', () => {
  if (location.hash === '#main') return;
  setMenuOpen(false);
  render();
  main.scrollTop = 0;
  window.scrollTo(0, 0);
  main.focus({preventScroll:true});
});
window.addEventListener('online', render);
window.addEventListener('offline', render);
window.addEventListener('beforeinstallprompt', event => {
  event.preventDefault();
  installEvent = event;
  if (page === 'settings') render();
});
window.addEventListener('storage', event => {
  if (event.key === keys[mode] || event.key === null) {
    load();
    render();
    if (dialog.open) {
      const error = dialog.querySelector('.form-error');
      if (error) error.textContent = 'This plan changed in another tab. Close and reopen this dialog before saving.';
    }
  }
});
if ('serviceWorker' in navigator && ['http:', 'https:'].includes(location.protocol)) {
  navigator.serviceWorker.register('sw.js').catch(() => {
    if (page === 'settings') announce('The browser could not enable offline launches.');
  });
}
render();
