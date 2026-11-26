// NestEgg views: one renderer per page. Each page is reached by a link,
// shows real figures from the store, and every control on it works.

import {
  CATEGORIES, INCOME_SOURCES, MONTHS, MONTH_HISTORY,
  monthTransactions, monthSpentByCategory, monthIncome, monthSpent,
  monthLabel, totalBudget,
} from './data.js';
import { money, moneyShort, niceDate, niceDateLong, daysUntil, escapeHtml } from './format.js';
import { donut, monthBars, rankBars } from './charts.js';

const TODAY = '2026-11-25';

function catById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { name: 'Other', emoji: '🧺', color: '#8a8378' };
}

function tagClass(id) {
  return { groceries: 'food', housing: 'home', transport: 'transport', dining: 'food', kids: 'fun', health: 'health', fun: 'fun', other: 'other', income: 'income' }[id] ?? 'other';
}

function transactionRows(txns) {
  return txns.map((t) => {
    const cat = t.amount > 0 ? { name: 'Income', emoji: '💰' } : catById(t.cat);
    return `<tr>
      <td><span class="desc">${escapeHtml(t.desc)}</span>${t.note ? `<div class="meta">${escapeHtml(t.note)}</div>` : ''}</td>
      <td class="hide-mobile">${niceDate(t.date)}</td>
      <td><span class="tag ${tagClass(t.cat)}">${cat.emoji} ${cat.name}</span></td>
      <td class="num ${t.amount < 0 ? 'neg' : 'pos'}">${money(t.amount, { sign: true })}</td>
      <td class="num hide-mobile"><button class="small danger" data-delete-txn="${t.id}" type="button">Delete</button></td>
    </tr>`;
  }).join('');
}

function budgetBar(cat, planned, spent) {
  const pct = planned > 0 ? Math.min(100, Math.round((spent / planned) * 100)) : 0;
  const over = spent > planned;
  const left = planned - spent;
  return `<div class="budget-row ${over ? 'over' : ''}">
    <div class="row-top"><span class="cat"><span class="emoji">${cat.emoji}</span>${cat.name}</span>
    <span class="amounts"><b>${money(spent)}</b> of ${money(planned)}</span></div>
    <div class="progress"><span class="${over ? 'red' : pct > 85 ? 'amber' : ''}" style="width:${pct}%"></span></div>
    <div class="left">${over ? `Over budget by ${money(-left)} — ${pct}% used` : `${money(left)} left · ${pct}% used`}</div>
  </div>`;
}

// ---- Dashboard ---------------------------------------------------------
export function dashboard(store) {
  const month = store.month;
  const income = monthIncome(store, month);
  const spent = monthSpent(store, month);
  const remaining = income - spent;
  const byCat = monthSpentByCategory(store, month);
  const parts = CATEGORIES.map((c) => ({ name: c.name, value: byCat[c.id], color: c.color }))
    .filter((p) => p.value > 0).sort((a, b) => b.value - a.value);
  const budgetTotal = totalBudget(store);
  const spentPct = budgetTotal > 0 ? Math.round((spent / budgetTotal) * 100) : 0;
  const recent = monthTransactions(store, month).slice(0, 6);
  const upcoming = store.bills.filter((b) => !b.paid && daysUntil(b.due, TODAY) >= 0)
    .sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4);
  const topGoal = [...store.goals].sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0];
  const monthDays = new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate();
  const daysLeft = monthDays - Number(TODAY.slice(8, 10));

  return `<div class="page-head">
    <h1>Good evening, Marlowe household</h1>
    <p>Here is ${monthLabel(month)} so far: what came in, what went out, and what is left for the last days of the month.</p>
  </div>
  <div class="grid cols-3">
    <div class="card stat good"><div class="label">Income in</div><div class="value">${money(income)}</div>
      <div class="note">${INCOME_SOURCES.map((s) => escapeHtml(s.name.split(' — ')[0])).join(' · ')}</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value">${money(spent)}</div>
      <div class="note">${spentPct}% of the ${money(budgetTotal)} monthly budget</div>
      <div class="progress"><span class="${spentPct > 95 ? 'red' : spentPct > 80 ? 'amber' : ''}" style="width:${Math.min(100, spentPct)}%"></span></div></div>
    <div class="card stat ${remaining >= 0 ? 'good' : 'warn'}"><div class="label">Left to spend</div><div class="value">${money(remaining)}</div>
      <div class="note">${remaining >= 0 ? 'On track — about ' + money(remaining / daysLeft) + ' a day for the last ' + daysLeft + ' days of the month' : 'Over budget this month'}</div></div>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <h2>Where the money went</h2>
      <p class="sub">Spending by category, ${monthLabel(month)}.</p>
      <div class="chart-wrap">
        ${donut(parts)}
        <ul class="legend">${parts.map((p) => `<li><span class="swatch" style="background:${p.color}"></span>${p.name}<span class="pct">${Math.round((p.value / spent) * 100)}%</span></li>`).join('')}</ul>
      </div>
      <a class="card-link" href="#/budget">Plan next month's budget →</a>
    </section>
    <section class="card">
      <h2>Bills coming up</h2>
      <p class="sub">Due before the end of the month. Tick one off when it is paid.</p>
      ${upcoming.map((b) => `<div class="bill ${daysUntil(b.due, TODAY) <= 5 ? 'due-soon' : ''}">
        <div><div class="bill-name"><strong>${escapeHtml(b.name)}</strong> — ${money(b.amount)}</div>
        <div class="when">Due ${niceDateLong(b.due)}${daysUntil(b.due, TODAY) === 0 ? ' · today' : daysUntil(b.due, TODAY) <= 5 ? ` · in ${daysUntil(b.due, TODAY)} days` : ''}</div></div>
        <button class="small secondary" data-pay-bill="${b.id}" type="button">Mark paid</button>
      </div>`).join('')}
      <a class="card-link" href="#/bills">See all bills →</a>
    </section>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <h2>Recent spending</h2>
      <p class="sub">The latest money out, newest first.</p>
      <table><thead><tr><th>What</th><th class="hide-mobile">Date</th><th>Category</th><th class="num">Amount</th><th class="num hide-mobile"></th></tr></thead>
      <tbody>${transactionRows(recent)}</tbody></table>
      <a class="card-link" href="#/transactions">All ${monthTransactions(store, month).length} transactions →</a>
    </section>
    <section class="card goal-card">
      <h2>Closest goal: ${escapeHtml(topGoal.name)}</h2>
      <p class="sub">${escapeHtml(topGoal.note)}</p>
      <div class="goal-top"><span class="goal-amount">${money(topGoal.saved)}</span><span class="goal-target">of ${money(topGoal.target)}</span></div>
      <div class="progress"><span style="width:${Math.round((topGoal.saved / topGoal.target) * 100)}%"></span></div>
      <p class="hint">${Math.round((topGoal.saved / topGoal.target) * 100)}% there — ${money(topGoal.target - topGoal.saved)} to go.</p>
      <a class="card-link" href="#/goals">All savings goals →</a>
    </section>
  </div>`;
}

// ---- Budget ------------------------------------------------------------
export function budget(store) {
  const month = store.month;
  const byCat = monthSpentByCategory(store, month);
  const total = totalBudget(store);
  const spent = monthSpent(store, month);
  const income = monthIncome(store, month);
  return `<div class="page-head">
    <h1>Budget for ${monthLabel(month)}</h1>
    <p>Set a limit for each category, then watch the bars fill as the month goes on. Limits are saved on this device — change one and the dashboard updates at once.</p>
  </div>
  <div class="callout"><b>Plan vs reality:</b> ${money(income)} came in and ${money(spent)} went out, so ${money(income - spent)} of this month's income is still unspent. The plan below totals ${money(total)}.</div>
  <div class="grid cols-2">
    <section class="card">
      <h2>Category limits</h2>
      <p class="sub">Spent so far against each limit.</p>
      ${CATEGORIES.map((c) => budgetBar(c, store.budgets[c.id] ?? c.budget, byCat[c.id])).join('')}
    </section>
    <section class="card">
      <h2>Change a limit</h2>
      <p class="sub">Pick a category and a new monthly limit. It applies from this month.</p>
      <form class="inline-form" data-form="budget">
        <label class="field">Category
          <select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.emoji} ${c.name}</option>`).join('')}</select>
        </label>
        <label class="field">New monthly limit ($)
          <input name="amount" type="number" min="0" step="5" value="720" required>
        </label>
        <div><button type="submit">Save limit</button></div>
        <p class="hint" data-form-message></p>
      </form>
      <h3 style="margin-top:22px">Income this month</h3>
      ${INCOME_SOURCES.map((s) => `<div class="bill"><div><strong>${escapeHtml(s.name)}</strong></div><span class="pos">${money(s.amount)}</span></div>`).join('')}
      <p class="hint">Income is recorded as transactions — add a payday on the Transactions page and it appears here.</p>
    </section>
  </div>`;
}

// ---- Transactions ------------------------------------------------------
export function transactions(store, query = {}) {
  const month = store.month;
  let txns = monthTransactions(store, month);
  if (query.cat) txns = txns.filter((t) => t.cat === query.cat || (query.cat === 'income' && t.amount > 0));
  if (query.q) {
    const q = query.q.toLowerCase();
    txns = txns.filter((t) => (t.desc + ' ' + (t.note ?? '')).toLowerCase().includes(q));
  }
  const spent = monthSpent(store, month);
  const income = monthIncome(store, month);
  return `<div class="page-head">
    <h1>Transactions — ${monthLabel(month)}</h1>
    <p>${txns.length} shown · ${money(income)} in, ${money(spent)} out. Add anything the family spends or earns and it counts everywhere at once.</p>
  </div>
  <div class="grid cols-2">
    <section class="card">
      <h2>Add a transaction</h2>
      <form class="inline-form" data-form="txn">
        <div class="row">
          <label class="field">What was it?
            <input name="desc" type="text" maxlength="80" placeholder="e.g. GreenMart weekly shop" required>
          </label>
          <label class="field">Amount ($) — negative for spending
            <input name="amount" type="number" step="0.01" placeholder="-45.00" required>
          </label>
        </div>
        <div class="row">
          <label class="field">Category
            <select name="cat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.emoji} ${c.name}</option>`).join('')}<option value="income">💰 Income</option></select>
          </label>
          <label class="field">Date
            <input name="date" type="date" value="2026-11-25" required>
          </label>
        </div>
        <label class="field">Note (optional)
          <input name="note" type="text" maxlength="120" placeholder="e.g. Includes the Thanksgiving pantry run">
        </label>
        <div><button type="submit">Add transaction</button></div>
        <p class="hint" data-form-message></p>
      </form>
    </section>
    <section class="card">
      <h2>Find it</h2>
      <p class="sub">Filter the list below without reloading the page.</p>
      <form class="inline-form" data-form="filter">
        <div class="row">
          <label class="field">Category
            <select name="cat"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${query.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}<option value="income" ${query.cat === 'income' ? 'selected' : ''}>Income</option></select>
          </label>
          <label class="field">Search
            <input name="q" type="search" value="${escapeHtml(query.q ?? '')}" placeholder="e.g. GreenMart">
          </label>
        </div>
        <div><button type="submit">Filter</button> <button class="secondary" type="button" data-clear-filter>Show all</button></div>
      </form>
      <p class="hint" style="margin-top:14px">Tip: deleting a transaction updates the dashboard, budget bars and reports immediately.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>All transactions</h2>
    <table><thead><tr><th>What</th><th class="hide-mobile">Date</th><th>Category</th><th class="num">Amount</th><th class="num hide-mobile"></th></tr></thead>
    <tbody>${txns.length ? transactionRows(txns) : '<tr><td colspan="5">Nothing matches — try a different search.</td></tr>'}</tbody></table>
  </section>`;
}

// ---- Goals -------------------------------------------------------------
export function goals(store) {
  const totalSaved = store.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = store.goals.reduce((s, g) => s + g.target, 0);
  return `<div class="page-head">
    <h1>Savings goals</h1>
    <p>${money(totalSaved)} saved toward ${money(totalTarget)} of goals. Add money to a goal whenever there is some to spare — it comes off the “left to spend” figure, so the dashboard stays honest.</p>
  </div>
  <div class="grid cols-2">
    ${store.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      return `<section class="card goal-card">
        <div class="goal-top"><h2>${escapeHtml(g.name)}</h2><span class="goal-amount">${money(g.saved)}</span></div>
        <p class="sub">${escapeHtml(g.note)}</p>
        <div class="progress"><span style="width:${Math.min(100, pct)}%"></span></div>
        <p class="hint">${pct}% of ${money(g.target)} · ${money(g.target - g.saved)} to go</p>
        <form class="inline-form" data-form="goal" data-goal="${g.id}">
          <div class="row">
            <label class="field">Add to this goal ($)
              <input name="amount" type="number" min="1" step="5" placeholder="50" required>
            </label>
            <div style="align-self:end"><button type="submit">Add money</button></div>
          </div>
          <p class="hint" data-form-message></p>
        </form>
      </section>`;
    }).join('')}
    <section class="card">
      <h2>Start a new goal</h2>
      <p class="sub">A holiday, a repair, a new bike — give it a name and a target.</p>
      <form class="inline-form" data-form="new-goal">
        <label class="field">Goal name
          <input name="name" type="text" maxlength="60" placeholder="e.g. Christmas presents" required>
        </label>
        <div class="row">
          <label class="field">Target ($)
            <input name="target" type="number" min="1" step="10" placeholder="500" required>
          </label>
          <label class="field">Already saved ($)
            <input name="saved" type="number" min="0" step="10" value="0">
          </label>
        </div>
        <label class="field">Why this goal? (optional)
          <input name="note" type="text" maxlength="120" placeholder="e.g. So December feels calm, not frantic">
        </label>
        <div><button type="submit">Create goal</button></div>
        <p class="hint" data-form-message></p>
      </form>
    </section>
  </div>`;
}

// ---- Bills -------------------------------------------------------------
export function bills(store) {
  const due = store.bills.filter((b) => !b.paid).sort((a, b) => a.due.localeCompare(b.due));
  const paid = store.bills.filter((b) => b.paid);
  const dueTotal = due.reduce((s, b) => s + b.amount, 0);
  return `<div class="page-head">
    <h1>Bills &amp; subscriptions</h1>
    <p>${money(dueTotal)} still to pay before the end of December's cycle. Mark a bill paid and it moves down the list — and off the dashboard's “coming up” card.</p>
  </div>
  <div class="grid cols-2">
    <section class="card">
      <h2>Still to pay (${due.length})</h2>
      <p class="sub">Sorted by due date, soonest first.</p>
      ${due.map((b) => `<div class="bill ${daysUntil(b.due, TODAY) <= 5 ? 'due-soon' : ''}">
        <div><div class="bill-name"><strong>${escapeHtml(b.name)}</strong> — ${money(b.amount)}</div>
        <div class="when">${b.recurring} · due ${niceDateLong(b.due)}${daysUntil(b.due, TODAY) <= 5 ? ` · in ${daysUntil(b.due, TODAY)} days` : ''}</div></div>
        <button class="small secondary" data-pay-bill="${b.id}" type="button">Mark paid</button>
      </div>`).join('') || '<p class="hint">Nothing due — every bill is paid.</p>'}
    </section>
    <section class="card">
      <h2>Paid (${paid.length})</h2>
      <p class="sub">Ticked off. Undo one if it was a mistake.</p>
      ${paid.map((b) => `<div class="bill paid">
        <div><div class="bill-name"><strong>${escapeHtml(b.name)}</strong> — ${money(b.amount)}</div>
        <div class="when">${b.recurring} · due ${niceDateLong(b.due)}</div></div>
        <button class="small secondary" data-unpay-bill="${b.id}" type="button">Undo</button>
      </div>`).join('') || '<p class="hint">No bills marked paid yet.</p>'}
      <h3 style="margin-top:22px">Add a bill</h3>
      <form class="inline-form" data-form="bill">
        <label class="field">Bill name
          <input name="name" type="text" maxlength="60" placeholder="e.g. Gym membership" required>
        </label>
        <div class="row">
          <label class="field">Amount ($)
            <input name="amount" type="number" min="0.01" step="0.01" placeholder="29.99" required>
          </label>
          <label class="field">Due date
            <input name="due" type="date" value="2026-12-01" required>
          </label>
        </div>
        <label class="field">How often?
          <select name="recurring"><option>Monthly</option><option>Quarterly</option><option>Yearly</option><option>One-off</option></select>
        </label>
        <div><button type="submit">Add bill</button></div>
        <p class="hint" data-form-message></p>
      </form>
    </section>
  </div>`;
}

// ---- Reports -----------------------------------------------------------
export function reports(store) {
  const month = store.month;
  const byCat = monthSpentByCategory(store, month);
  const spent = monthSpent(store, month);
  const income = monthIncome(store, month);
  const ranked = CATEGORIES.map((c) => ({ label: `${c.emoji} ${c.name}`, value: byCat[c.id] }))
    .sort((a, b) => b.value - a.value);
  const maxCat = ranked[0]?.value ?? 1;
  const bars = MONTHS.map((m) => {
    const label = monthLabel(m).split(' ')[0].slice(0, 3);
    if (m === month) return { label, income, spent };
    const h = MONTH_HISTORY[m];
    const spentTotal = Object.values(h.spent).reduce((s, v) => s + v, 0);
    return { label, income: h.income, spent: spentTotal };
  });
  const avgSpent = Math.round(bars.reduce((s, b) => s + b.spent, 0) / bars.length);
  const savingsRate = income > 0 ? Math.round(((income - spent) / income) * 100) : 0;
  const topCat = ranked[0];
  const insights = [
    `<b>${topCat.label}</b> is the biggest spend this month at ${money(topCat.value)} — ${Math.round((topCat.value / spent) * 100)}% of everything out.`,
    `The household saved <b>${money(income - spent)} (${savingsRate}% of income)</b> in ${monthLabel(month)} so far, against a six-month average spend of ${money(avgSpent)} a month.`,
    `Groceries are running <b>${money(byCat.groceries - MONTH_HISTORY['2026-09'].spent.groceries)}</b> above September's ${money(MONTH_HISTORY['2026-09'].spent.groceries)} — the Thanksgiving shop explains most of it, and the last week of the month is usually the cheapest.`,
    `Eating out is <b>${money((store.budgets.dining ?? 260) - byCat.dining)}</b> under its limit. One more takeaway still fits the plan.`,
    `If spending holds at the current pace, the month closes around <b>${money(Math.round(spent * 30 / 25))}</b> out — inside the ${money(totalBudget(store))} plan.`,
  ];
  return `<div class="page-head">
    <h1>Reports — six months in one glance</h1>
    <p>Income against spending, June to ${monthLabel(month)}, and what the numbers mean for the Marlowe household. Everything here is computed from the same transactions the other pages show.</p>
  </div>
  <div class="grid cols-3">
    <div class="card stat"><div class="label">Average monthly spend</div><div class="value small">${money(avgSpent)}</div><div class="note">June – ${monthLabel(month)}</div></div>
    <div class="card stat good"><div class="label">Savings rate</div><div class="value small">${savingsRate}%</div><div class="note">${money(income - spent)} kept this month</div></div>
    <div class="card stat"><div class="label">Biggest category</div><div class="value small">${topCat.label}</div><div class="note">${money(topCat.value)} · ${Math.round((topCat.value / spent) * 100)}% of spending</div></div>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <h2>Income vs spending, by month</h2>
      <p class="sub">Green is money in, amber is money out.</p>
      ${monthBars(bars)}
    </section>
    <section class="card">
      <h2>Where November's money went</h2>
      <p class="sub">Ranked categories, biggest first.</p>
      <div class="bars">${rankBars(ranked, maxCat)}</div>
      <p class="hint" style="margin-top:14px">Housing dominates because rent lands on the 1st. Groceries are the biggest day-to-day spend.</p>
    </section>
  </div>
  <section class="card" style="margin-top:16px">
    <h2>What the numbers say</h2>
    ${insights.map((i) => `<p class="insight">${i}</p>`).join('')}
    <p style="margin-top:14px"><button type="button" data-export-csv>Download November as CSV</button>
    <span class="hint"> — a plain spreadsheet of every transaction this month.</span></p>
  </section>`;
}
