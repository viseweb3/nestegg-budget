// NestEgg — the six pages. Each view returns an HTML string for #view; the
// router in main.js drops it in and then runs the page's after-render hook
// (drawing charts, wiring forms).

function statCard(label, value, sub, cls) {
  return '<div class="card"><div class="stat-label">' + esc(label) + '</div>' +
    '<div class="stat-value' + (cls ? ' ' + cls : '') + '">' + value + '</div>' +
    '<div class="stat-sub">' + sub + '</div></div>';
}

function progressBar(value, max) {
  const ratio = max > 0 ? Math.min(1, value / max) : 0;
  const cls = ratio >= 1 ? 'red' : ratio >= 0.85 ? 'amber' : '';
  return '<div class="bar"><span class="' + cls + '" style="width:' + Math.round(ratio * 100) + '%"></span></div>';
}

function categoryBar(db, key, name, spent, limit) {
  const left = limit - spent;
  const over = left < 0;
  return '<div style="margin-bottom:14px">' +
    '<div class="bar-row"><span><strong>' + esc(name) + '</strong></span>' +
    '<span>' + fmtMoney(spent) + ' of ' + fmtMoney(limit) + '</span></div>' +
    progressBar(spent, limit) +
    '<div class="bar-row"><span class="hint">' + pct(spent, limit) + '% used</span>' +
    (over
      ? '<span class="over">' + fmtMoney(-left) + ' over budget</span>'
      : '<span>' + fmtMoney(left) + ' left</span>') +
    '</div></div>';
}

function viewDashboard(db) {
  const key = db.household.month;
  const income = monthIncome(db, key);
  const spent = monthSpent(db, key);
  const left = income - spent;
  const leftInBudgets = remainingBudget(db, key);
  const days = daysLeft(key);
  const perDay = days > 0 ? leftInBudgets / days : 0;
  const byCat = spentByCategory(db, key);
  const cats = db.budgets
    .map((b) => ({ name: b.category, spent: byCat[b.category] || 0, limit: Number(b.limit) }))
    .sort((a, b) => b.spent - a.spent);
  const recent = db.transactions
    .slice()
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 5);
  const unpaid = db.bills.filter((b) => !b.paid);
  const paidCount = db.bills.filter((b) => b.paid).length;

  let html = '<div class="page-head"><h1>' + esc(monthName(key)) + ' — ' + esc(db.household.name) + '</h1>' +
    '<p>Three people, one pot. Maya and Dimas bring in ' + fmtMoney(income) + ' a month; here is where it goes, what is left, and what is still due before the month ends.</p></div>';

  html += '<div class="grid grid-4">' +
    statCard('Income this month', fmtMoney(income), db.income.sources.map((s) => esc(s.label)).join(' · '), 'good') +
    statCard('Spent so far', fmtMoney(spent), pct(spent, income) + '% of income', '') +
    statCard('Left to spend', fmtMoney(left), 'Income minus spending so far', left < 0 ? 'bad' : 'good') +
    (days > 0
      ? statCard('Safe to spend a day', fmtMoney(perDay), 'Budgets have ' + fmtMoney(leftInBudgets) + ' left for the last ' + days + (days === 1 ? ' day' : ' days') + ' of the month', leftInBudgets < 0 ? 'bad' : '')
      : statCard('Month closed', fmtMoney(leftInBudgets), 'Budgets ended ' + fmtMoney(leftInBudgets) + ' — see Reports for the wrap-up', leftInBudgets < 0 ? 'bad' : '')) +
    '</div>';

  html += '<div class="grid grid-main" style="margin-top:16px">' +
    '<div class="card"><h2>Where the money went</h2>' +
    cats.map((c) => categoryBar(db, key, c.name, c.spent, c.limit)).join('') +
    '<p class="hint"><a href="#/budget">See the full budget →</a></p></div>' +
    '<div class="grid" style="gap:16px; align-content:start">' +
    '<div class="card"><h2>Still to pay</h2>' +
    (unpaid.length
      ? '<ul class="list">' + unpaid.map((b) => '<li><span class="who">' + esc(b.name) + '<small>Due day ' + b.dueDay + ' of ' + esc(monthName(key)) + '</small></span><span class="amt">' + fmtMoney(b.amount) + '</span></li>').join('') + '</ul>'
      : '<p class="hint">Nothing left to pay this month — every bill is settled.</p>') +
    '<p class="hint">' + paidCount + ' of ' + db.bills.length + ' bills paid. <a href="#/bills">All bills →</a></p></div>' +
    '<div class="card"><h2>Savings goals</h2><ul class="list">' +
    db.goals.map((g) => '<li><span class="who">' + esc(g.name) + '<small>' + fmtMoney(g.saved) + ' of ' + fmtMoney(g.target) + '</small></span><span class="amt">' + pct(g.saved, g.target) + '%</span></li>').join('') +
    '</ul><p class="hint"><a href="#/goals">Grow a goal →</a></p></div>' +
    '</div></div>';

  html += '<div class="card" style="margin-top:16px"><h2>Latest spending</h2>' +
    '<ul class="list">' + recent.map((t) => '<li><span class="who">' + esc(t.label) + '<small>' + fmtDate(t.date) + ' · ' + esc(t.category) + '</small></span><span class="amt ' + (t.type === 'income' ? 'pos' : 'neg') + '">' + (t.type === 'income' ? '+' : '−') + fmtMoney(t.amount) + '</span></li>').join('') + '</ul>' +
    '<p class="hint"><a href="#/transactions">All ' + db.transactions.length + ' transactions →</a></p></div>';

  html += '<p style="margin-top:16px"><button class="ghost small" data-action="reset-data">Reset demo data</button></p>';
  return html;
}

function viewBudget(db) {
  const key = db.household.month;
  const byCat = spentByCategory(db, key);
  const totalLimit = budgetTotal(db);
  const spent = monthSpent(db, key);
  let html = '<div class="page-head"><h1>Budget — ' + esc(monthName(key)) + '</h1>' +
    '<p>Every dollar gets a job before the month starts. You have budgeted ' + fmtMoney(totalLimit) + ' and spent ' + fmtMoney(spent) + ' so far — ' + fmtMoney(remainingBudget(db, key)) + ' is still sitting in its envelopes.</p></div>';
  html += '<div class="grid grid-3" style="margin-bottom:16px">' +
    statCard('Budgeted', fmtMoney(totalLimit), db.budgets.length + ' envelopes', '') +
    statCard('Spent', fmtMoney(spent), pct(spent, totalLimit) + '% of the plan', spent > totalLimit ? 'bad' : '') +
    statCard('Still in envelopes', fmtMoney(remainingBudget(db, key)), 'Unspent budget across all categories', remainingBudget(db, key) < 0 ? 'bad' : 'good') +
    '</div>';
  html += '<div class="grid grid-2">' + db.budgets.map((b) => {
    const s = byCat[b.category] || 0;
    const left = Number(b.limit) - s;
    return '<div class="card"><h3>' + esc(b.category) + '</h3>' +
      '<div class="bar-row"><span>' + fmtMoney(s) + ' spent</span><span>of ' + fmtMoney(b.limit) + '</span></div>' +
      progressBar(s, Number(b.limit)) +
      '<div class="bar-row"><span class="hint">' + pct(s, Number(b.limit)) + '% used</span>' +
      (left < 0 ? '<span class="over">' + fmtMoney(-left) + ' over</span>' : '<span>' + fmtMoney(left) + ' left</span>') + '</div>' +
      '<form class="inline" data-form="edit-budget" data-id="' + esc(b.id) + '">' +
      '<label class="field">Monthly limit ($)<input type="number" name="limit" min="0" step="1" value="' + Number(b.limit) + '" required></label>' +
      '<button type="submit" class="small">Save limit</button></form></div>';
  }).join('') + '</div>';
  html += '<div class="card" style="margin-top:16px"><h2>Add a budget envelope</h2>' +
    '<form class="inline" data-form="add-budget">' +
    '<label class="field">Category<input type="text" name="category" placeholder="e.g. Pets" required maxlength="40"></label>' +
    '<label class="field">Monthly limit ($)<input type="number" name="limit" min="1" step="1" placeholder="100" required></label>' +
    '<button type="submit">Add envelope</button></form>' +
    '<p class="hint">A new envelope starts with $0 spent; add a transaction in that category and it fills up here.</p></div>';
  return html;
}

function viewTransactions(db, filter) {
  const key = db.household.month;
  let list = db.transactions.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const q = (filter.q || '').toLowerCase();
  if (q) list = list.filter((t) => t.label.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  if (filter.category) list = list.filter((t) => t.category === filter.category);
  if (filter.type) list = list.filter((t) => t.type === filter.type);
  const totalIn = list.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalOut = list.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

  let html = '<div class="page-head"><h1>Transactions — ' + esc(monthName(key)) + '</h1>' +
    '<p>Every dollar in and out, newest first. Search, filter, add one, or take a row out if it was a mistake.</p></div>';
  html += '<div class="card"><div class="toolbar">' +
    '<label class="field">Search<input type="search" id="f-q" placeholder="GreenMart, fuel…" value="' + esc(filter.q || '') + '"></label>' +
    '<label class="field">Category<select id="f-cat"><option value="">All categories</option>' +
    CATEGORIES.map((c) => '<option value="' + esc(c.name) + '"' + (filter.category === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<label class="field">Type<select id="f-type"><option value="">Both</option><option value="expense"' + (filter.type === 'expense' ? ' selected' : '') + '>Spending</option><option value="income"' + (filter.type === 'income' ? ' selected' : '') + '>Income</option></select></label>' +
    '<button class="ghost" data-action="apply-filter">Filter</button>' +
    '<button class="ghost" data-action="export-csv">Download CSV</button>' +
    '</div>';
  html += '<table><thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th><span class="hide-phone">Remove</span></th></tr></thead><tbody>' +
    list.map((t) => '<tr><td>' + fmtDate(t.date) + '</td><td>' + esc(t.label) + '</td><td>' + esc(t.category) + '</td>' +
      '<td class="num ' + (t.type === 'income' ? 'pos' : 'neg') + '">' + (t.type === 'income' ? '+' : '−') + fmtMoney(t.amount) + '</td>' +
      '<td><button class="danger" data-action="delete-txn" data-id="' + esc(t.id) + '">Delete</button></td></tr>').join('') +
    '</tbody><tfoot><tr class="total"><td colspan="3">Showing ' + list.length + ' of ' + db.transactions.length + ' — in ' + fmtMoney(totalIn) + ' · out ' + fmtMoney(totalOut) + '</td><td class="num">' + signed(totalIn - totalOut) + '</td><td></td></tr></tfoot></table></div>';
  html += '<div class="card" style="margin-top:16px"><h2>Add a transaction</h2>' +
    '<form class="inline" data-form="add-txn">' +
    '<label class="field">Date<input type="date" name="date" value="2026-11-27" required></label>' +
    '<label class="field">What<input type="text" name="label" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></label>' +
    '<label class="field">Category<select name="category">' + CATEGORIES.map((c) => '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="25.00" required></label>' +
    '<label class="field">Type<select name="type"><option value="expense">Spending</option><option value="income">Income</option></select></label>' +
    '<button type="submit">Add transaction</button></form></div>';
  return html;
}

function viewGoals(db) {
  const totalSaved = db.goals.reduce((s, g) => s + Number(g.saved), 0);
  const totalTarget = db.goals.reduce((s, g) => s + Number(g.target), 0);
  let html = '<div class="page-head"><h1>Savings goals</h1>' +
    '<p>' + fmtMoney(totalSaved) + ' saved toward ' + fmtMoney(totalTarget) + ' of dreams. Small, steady contributions beat grand plans — add a little to any goal whenever the month leaves room.</p></div>';
  html += '<div class="grid grid-3">' + db.goals.map((g) => {
    const p = pct(g.saved, g.target);
    return '<div class="card"><h3>' + esc(g.name) + '</h3>' +
      '<div class="stat-value">' + fmtMoney(g.saved) + '</div>' +
      '<div class="stat-sub">of ' + fmtMoney(g.target) + ' · ' + p + '% there · ' + fmtMoney(Number(g.target) - Number(g.saved)) + ' to go</div>' +
      progressBar(Number(g.saved), Number(g.target)) +
      '<p class="hint">' + esc(g.note) + '</p>' +
      '<form class="inline" data-form="contribute" data-id="' + esc(g.id) + '">' +
      '<label class="field">Add ($)<input type="number" name="amount" min="1" step="1" placeholder="50" required></label>' +
      '<button type="submit" class="small">Contribute</button></form></div>';
  }).join('') + '</div>';
  html += '<div class="card" style="margin-top:16px"><h2>Start a new goal</h2>' +
    '<form class="inline" data-form="add-goal">' +
    '<label class="field">Goal<input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>' +
    '<label class="field">Target ($)<input type="number" name="target" min="1" step="1" placeholder="800" required></label>' +
    '<label class="field">Why it matters<input type="text" name="note" placeholder="One line to keep you going" maxlength="90"></label>' +
    '<button type="submit">Add goal</button></form></div>';
  return html;
}

function viewBills(db) {
  const key = db.household.month;
  const total = db.bills.reduce((s, b) => s + Number(b.amount), 0);
  const paid = db.bills.filter((b) => b.paid).reduce((s, b) => s + Number(b.amount), 0);
  const unpaid = db.bills.filter((b) => !b.paid);
  const due = unpaid.reduce((s, b) => s + Number(b.amount), 0);
  const sorted = db.bills.slice().sort((a, b) => a.dueDay - b.dueDay);
  let html = '<div class="page-head"><h1>Bills — ' + esc(monthName(key)) + '</h1>' +
    '<p>' + fmtMoney(total) + ' of bills this month. ' + fmtMoney(paid) + ' already paid; ' + fmtMoney(due) + ' still to pay. Tick a bill off the moment you pay it, so the dashboard stops nagging you.</p></div>';
  if (unpaid.length) {
    html += '<div class="notice">Next up: <strong>' + esc(unpaid[0].name) + '</strong> — ' + fmtMoney(unpaid[0].amount) + ' due day ' + unpaid[0].dueDay + ' of ' + esc(monthName(key)) + '.</div>';
  } else {
    html += '<div class="notice green">Every bill this month is paid. Nice work — nothing is hanging over the household.</div>';
  }
  html += '<div class="card"><table><thead><tr><th>Bill</th><th>Category</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>' +
    sorted.map((b) => '<tr><td>' + esc(b.name) + '</td><td>' + esc(b.category) + '</td>' +
      '<td class="num">' + fmtMoney(b.amount) + '</td><td>Day ' + b.dueDay + '</td>' +
      '<td>' + (b.paid ? '<span class="pill">Paid</span>' : '<span class="pill amber">To pay</span>') + '</td>' +
      '<td><button class="ghost small" data-action="toggle-bill" data-id="' + esc(b.id) + '">' + (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>').join('') +
    '</tbody></table></div>';
  html += '<div class="card" style="margin-top:16px"><h2>Add a bill</h2>' +
    '<form class="inline" data-form="add-bill">' +
    '<label class="field">Bill<input type="text" name="name" placeholder="e.g. Gym" required maxlength="60"></label>' +
    '<label class="field">Amount ($)<input type="number" name="amount" min="0.01" step="0.01" placeholder="45.00" required></label>' +
    '<label class="field">Due day<input type="number" name="dueDay" min="1" max="31" step="1" placeholder="15" required></label>' +
    '<label class="field">Category<select name="category">' + CATEGORIES.filter((c) => c.name !== 'Income').map((c) => '<option value="' + esc(c.name) + '">' + esc(c.name) + '</option>').join('') + '</select></label>' +
    '<button type="submit">Add bill</button></form></div>';
  return html;
}

function viewReports(db, reportMonth) {
  const key = reportMonth || db.household.month;
  const months = ['2026-09', '2026-10', '2026-11'];
  const byCat = spentByCategory(db, key);
  const spent = monthSpent(db, key);
  const income = monthIncome(db, key);
  const histEntry = db.history.find((h) => h.month === key);
  const spentMap = histEntry ? histEntry.spent : byCat;
  const prevKey = key === '2026-11' ? '2026-10' : key === '2026-10' ? '2026-09' : null;
  const prevEntry = prevKey ? db.history.find((h) => h.month === prevKey) : null;
  const prevSpent = prevEntry ? historySpent(prevEntry) : null;

  const rows = Object.keys(spentMap)
    .map((name) => ({ label: name, value: Number(spentMap[name]), color: categoryColor(name) }))
    .sort((a, b) => b.value - a.value);

  let html = '<div class="page-head"><h1>Reports</h1>' +
    '<p>Three months of the household, side by side. Pick a month to see where the money went, then compare it with the month before — the story is usually in the difference.</p></div>';
  html += '<div class="toolbar" role="group" aria-label="Month">' +
    months.map((m) => '<button class="' + (m === key ? '' : 'ghost') + '" data-action="pick-month" data-month="' + m + '">' + esc(monthName(m)) + '</button>').join('') +
    '</div>';
  html += '<div class="grid grid-3">' +
    statCard('Spent in ' + monthShort(key), fmtMoney(spent), prevSpent == null ? 'No earlier month to compare' : (spent <= prevSpent ? fmtMoney(prevSpent - spent) + ' less than ' + monthShort(prevKey) : fmtMoney(spent - prevSpent) + ' more than ' + monthShort(prevKey)), spent <= (prevSpent == null ? spent : prevSpent) ? 'good' : 'warn') +
    statCard('Income in ' + monthShort(key), fmtMoney(income), 'Take-home pay plus tutoring', 'good') +
    statCard('Saved', fmtMoney(income - spent), pct(income - spent, income) + '% of income kept', (income - spent) >= 0 ? 'good' : 'bad') +
    '</div>';
  html += '<div class="card" style="margin-top:16px"><h2>Spending by category — ' + esc(monthName(key)) + '</h2>' +
    '<canvas class="chart" id="report-chart" aria-label="Bar chart of spending by category"></canvas>' +
    '<div class="legend">' + rows.map((r) => '<span style="--sw:' + r.color + '">' + esc(r.label) + ' ' + fmtMoney(r.value) + '</span>').join('') + '</div></div>';
  html += '<div class="grid grid-2" style="margin-top:16px"><div class="card"><h2>Against ' + (prevKey ? esc(monthName(prevKey)) : '—') + '</h2>' +
    (prevEntry
      ? '<table><thead><tr><th>Category</th><th class="num">' + esc(monthShort(key)) + '</th><th class="num">' + esc(monthShort(prevKey)) + '</th><th class="num">Change</th></tr></thead><tbody>' +
        rows.map((r) => {
          const prev = Number(prevEntry.spent[r.label] || 0);
          const diff = r.value - prev;
          return '<tr><td>' + esc(r.label) + '</td><td class="num">' + fmtMoney(r.value) + '</td><td class="num">' + fmtMoney(prev) + '</td><td class="num ' + (diff <= 0 ? 'pos' : 'neg') + '">' + signed(diff) + '</td></tr>';
        }).join('') + '</tbody></table>'
      : '<p class="hint">September is the earliest month on file, so there is nothing before it to compare with.</p>') +
    '</div><div class="card"><h2>What the numbers say</h2><ul class="list">' +
    '<li><span class="who">Biggest spend<small>Rent is fixed; after it, groceries lead the month.</small></span><span class="amt">' + esc(rows[1] ? rows[1].label : rows[0].label) + '</span></li>' +
    '<li><span class="who">Groceries vs ' + (prevKey ? esc(monthShort(prevKey)) : '—') + '<small>Weekly shops, four of them, plus the farmers market.</small></span><span class="amt">' + (prevEntry ? signed(Number(spentMap['Groceries'] || 0) - Number(prevEntry.spent['Groceries'] || 0)) : '—') + '</span></li>' +
    '<li><span class="who">Daily average spend<small>Total spending divided by the days of the month.</small></span><span class="amt">' + fmtMoney(spent / daysInMonth(key)) + '</span></li>' +
    '<li><span class="who">Best-controlled envelope<small>Furthest under its budget, in dollars.</small></span><span class="amt">' + esc(bestEnvelope(db, key)) + '</span></li>' +
    '</ul></div></div>';
  html += '<div class="card" style="margin-top:16px"><h2>Three-month history</h2><table><thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th></tr></thead><tbody>' +
    months.map((m) => {
      const inc = m === '2026-11' ? monthIncome(db, m) : (db.history.find((h) => h.month === m) || { income: 0 }).income;
      const sp = m === '2026-11' ? monthSpent(db, m) : historySpent(db.history.find((h) => h.month === m));
      return '<tr><td>' + esc(monthName(m)) + '</td><td class="num">' + fmtMoney(inc) + '</td><td class="num">' + fmtMoney(sp) + '</td><td class="num pos">' + fmtMoney(inc - sp) + '</td></tr>';
    }).join('') + '</tbody></table></div>';
  return { html: html, chartRows: rows };
}

function bestEnvelope(db, key) {
  const byCat = spentByCategory(db, key);
  let best = null;
  let bestLeft = -Infinity;
  db.budgets.forEach((b) => {
    const left = Number(b.limit) - (byCat[b.category] || 0);
    if (left > bestLeft) { bestLeft = left; best = b.category; }
  });
  return best || '—';
}
