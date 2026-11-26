// NestEgg — the router and the wiring. One hash route per page; every button
// and form on a page is handled here, then the page re-renders from the store.

let DB = loadStore();
let reportMonth = DB.household.month;
let txnFilter = { q: '', category: '', type: '' };

const ROUTES = {
  dashboard: () => viewDashboard(DB),
  budget: () => viewBudget(DB),
  transactions: () => viewTransactions(DB, txnFilter),
  goals: () => viewGoals(DB),
  bills: () => viewBills(DB),
  reports: () => viewReports(DB, reportMonth),
};

function route() {
  const hash = (location.hash || '#/dashboard').replace(/^#\//, '');
  return ROUTES[hash] ? hash : 'dashboard';
}

function render() {
  const name = route();
  const view = document.getElementById('view');
  const result = ROUTES[name]();
  if (typeof result === 'string') {
    view.innerHTML = result;
  } else {
    view.innerHTML = result.html;
    const canvas = document.getElementById('report-chart');
    if (canvas) drawBarChart(canvas, result.chartRows);
  }
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-route') === name);
  });
  bindForms();
}

function bindForms() {
  document.querySelectorAll('form[data-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const kind = form.getAttribute('data-form');
      if (kind === 'add-txn') {
        const amount = Number(data.get('amount'));
        if (!data.get('label') || !(amount > 0)) return;
        DB.transactions.push({
          id: newId('t'),
          date: String(data.get('date') || '2026-11-27'),
          label: String(data.get('label')).trim(),
          category: String(data.get('category')),
          amount: Math.round(amount * 100) / 100,
          type: String(data.get('type')),
        });
      } else if (kind === 'add-budget') {
        const limit = Number(data.get('limit'));
        const category = String(data.get('category')).trim();
        if (!category || !(limit > 0)) return;
        if (!CATEGORIES.some((c) => c.name === category)) CATEGORIES.push({ name: category, color: '#6f6a5c' });
        DB.budgets.push({ id: newId('b'), category: category, limit: limit });
      } else if (kind === 'edit-budget') {
        const limit = Number(data.get('limit'));
        const found = DB.budgets.find((b) => b.id === form.getAttribute('data-id'));
        if (found && limit >= 0) found.limit = limit;
      } else if (kind === 'contribute') {
        const amount = Number(data.get('amount'));
        const found = DB.goals.find((g) => g.id === form.getAttribute('data-id'));
        if (found && amount > 0) found.saved = Math.min(Number(found.target), Number(found.saved) + amount);
      } else if (kind === 'add-goal') {
        const target = Number(data.get('target'));
        if (!data.get('name') || !(target > 0)) return;
        DB.goals.push({
          id: newId('g'),
          name: String(data.get('name')).trim(),
          target: target,
          saved: 0,
          note: String(data.get('note') || '').trim() || 'A new dream for the household.',
        });
      } else if (kind === 'add-bill') {
        const amount = Number(data.get('amount'));
        const dueDay = Number(data.get('dueDay'));
        if (!data.get('name') || !(amount > 0) || !(dueDay >= 1 && dueDay <= 31)) return;
        DB.bills.push({
          id: newId('p'),
          name: String(data.get('name')).trim(),
          amount: Math.round(amount * 100) / 100,
          dueDay: dueDay,
          category: String(data.get('category')),
          paid: false,
        });
      }
      saveStore(DB);
      render();
    });
  });
  // Enter in the search box applies the filter, like clicking Filter.
  const search = document.getElementById('f-q');
  if (search) {
    search.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        txnFilter = {
          q: search.value.trim(),
          category: (document.getElementById('f-cat') || { value: '' }).value,
          type: (document.getElementById('f-type') || { value: '' }).value,
        };
        render();
      }
    });
  }
}

function downloadCsv() {
  const header = 'date,label,category,type,amount\n';
  const lines = DB.transactions.map((t) => [t.date, '"' + t.label.replace(/"/g, '""') + '"', t.category, t.type, t.amount.toFixed(2)].join(','));
  const blob = new Blob([header + lines.join('\n') + '\n'], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'nestegg-transactions.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.addEventListener('click', (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.getAttribute('data-action');
  if (action === 'delete-txn') {
    DB.transactions = DB.transactions.filter((t) => t.id !== target.getAttribute('data-id'));
    saveStore(DB);
    render();
  } else if (action === 'toggle-bill') {
    const found = DB.bills.find((b) => b.id === target.getAttribute('data-id'));
    if (found) found.paid = !found.paid;
    saveStore(DB);
    render();
  } else if (action === 'pick-month') {
    reportMonth = target.getAttribute('data-month');
    render();
  } else if (action === 'apply-filter') {
    txnFilter = {
      q: (document.getElementById('f-q') || { value: '' }).value.trim(),
      category: (document.getElementById('f-cat') || { value: '' }).value,
      type: (document.getElementById('f-type') || { value: '' }).value,
    };
    render();
  } else if (action === 'export-csv') {
    downloadCsv();
  } else if (action === 'reset-data') {
    if (window.confirm('Reset NestEgg to the original November 2026 figures? Your edits will be lost.')) {
      DB = freshCopy(SEED);
      saveStore(DB);
      reportMonth = DB.household.month;
      txnFilter = { q: '', category: '', type: '' };
      render();
    }
  }
});

window.addEventListener('hashchange', render);
render();
