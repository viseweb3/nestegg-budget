// NestEgg entrypoint: hash routing and every control's behaviour —
// forms, bill buttons, delete buttons and the CSV download.

import { loadStore, saveStore, resetStore } from './data.js';
import { dashboard, budget, transactions, goals, bills, reports } from './views.js';
import { money } from './format.js';

const view = document.getElementById('view');
let store = loadStore();
let filterQuery = {};

const ROUTES = {
  '': dashboard,
  budget,
  transactions: (s) => transactions(s, filterQuery),
  goals,
  bills,
  reports,
};

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '');
  return hash.split('?')[0];
}

function render() {
  const route = currentRoute();
  const renderFn = ROUTES[route] ?? dashboard;
  view.innerHTML = renderFn(store);
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route ?? '') === route);
  });
  document.title = {
    '': 'NestEgg — Household Budget',
    budget: 'Budget — NestEgg',
    transactions: 'Transactions — NestEgg',
    goals: 'Savings Goals — NestEgg',
    bills: 'Bills — NestEgg',
    reports: 'Reports — NestEgg',
  }[route] ?? 'NestEgg — Household Budget';
  window.scrollTo(0, 0);
}

function fillMonthPicker() { /* the header shows November 2026; past months live on the Reports page. */ }

function rerender() {
  saveStore(store);
  render();
}

function say(form, text) {
  const slot = form.querySelector('[data-form-message]');
  if (slot) slot.textContent = text;
}

function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}

// ---- Forms ---------------------------------------------------------------
view.addEventListener('submit', (event) => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const data = new FormData(form);
  const kind = form.dataset.form;

  if (kind === 'txn') {
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount === 0) { say(form, 'Enter an amount — negative for spending, positive for income.'); return; }
    store.transactions.push({
      id: uid('t'), date: String(data.get('date')), desc: String(data.get('desc')).trim(),
      cat: String(data.get('cat')), amount, note: String(data.get('note') ?? '').trim(),
    });
    rerender();
    say(view.querySelector('form[data-form="txn"]'), 'Added — the dashboard, budget and reports already include it.');
  }

  if (kind === 'filter') {
    filterQuery = { cat: String(data.get('cat') ?? ''), q: String(data.get('q') ?? '').trim() };
    render();
  }

  if (kind === 'budget') {
    const amount = Number(data.get('amount'));
    const cat = String(data.get('cat'));
    if (!Number.isFinite(amount) || amount < 0) { say(form, 'A limit needs a number, 0 or more.'); return; }
    store.budgets[cat] = amount;
    rerender();
    say(view.querySelector('form[data-form="budget"]'), `Saved — the new limit is ${money(amount)} a month.`);
  }

  if (kind === 'goal') {
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) { say(form, 'Enter an amount above $0.'); return; }
    const goal = store.goals.find((g) => g.id === form.dataset.goal);
    if (!goal) return;
    goal.saved = Math.min(goal.target, goal.saved + amount);
    rerender();
    say(view.querySelector(`form[data-form="goal"][data-goal="${goal.id}"]`),
      goal.saved >= goal.target ? `Done — ${goal.name} is fully funded! 🎉` : `Added ${money(amount)} to ${goal.name}.`);
  }

  if (kind === 'new-goal') {
    const target = Number(data.get('target'));
    const saved = Number(data.get('saved') || 0);
    if (!Number.isFinite(target) || target <= 0) { say(form, 'A goal needs a target above $0.'); return; }
    store.goals.push({
      id: uid('g'), name: String(data.get('name')).trim(), target,
      saved: Math.min(target, Math.max(0, saved)), note: String(data.get('note') ?? '').trim() || 'A new goal for the household.',
    });
    rerender();
  }

  if (kind === 'bill') {
    const amount = Number(data.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) { say(form, 'A bill needs an amount above $0.'); return; }
    store.bills.push({
      id: uid('b'), name: String(data.get('name')).trim(), amount,
      due: String(data.get('due')), recurring: String(data.get('recurring')), paid: false,
    });
    rerender();
  }
});

// ---- Buttons -------------------------------------------------------------
view.addEventListener('click', (event) => {
  const target = event.target.closest('[data-pay-bill], [data-unpay-bill], [data-delete-txn], [data-export-csv], [data-clear-filter]');
  if (!target) return;

  if (target.hasAttribute('data-pay-bill')) {
    const bill = store.bills.find((b) => b.id === target.dataset.payBill);
    if (bill) { bill.paid = true; rerender(); }
  }
  if (target.hasAttribute('data-unpay-bill')) {
    const bill = store.bills.find((b) => b.id === target.dataset.unpayBill);
    if (bill) { bill.paid = false; rerender(); }
  }
  if (target.hasAttribute('data-delete-txn')) {
    store.transactions = store.transactions.filter((t) => t.id !== target.dataset.deleteTxn);
    rerender();
  }
  if (target.hasAttribute('data-clear-filter')) {
    filterQuery = {};
    render();
  }
  if (target.hasAttribute('data-export-csv')) {
    const rows = [['Date', 'Description', 'Category', 'Amount', 'Note']];
    for (const t of store.transactions.filter((t) => t.date.startsWith(store.month))) {
      rows.push([t.date, t.desc, t.cat, t.amount.toFixed(2), t.note ?? '']);
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `nestegg-${store.month}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
});

// Reset link for testing: add ?reset=1 to the URL once to restore the seed.
if (new URLSearchParams(location.search).get('reset') === '1') {
  store = resetStore();
  history.replaceState(null, '', location.pathname + location.hash);
}

fillMonthPicker();
render();
window.addEventListener('hashchange', render);
