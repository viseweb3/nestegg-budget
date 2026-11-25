// NestEgg data: the Marlowe household's real November figures, plus the
// five months before it for the trend chart. Everything lives in
// localStorage under one key, so edits survive a reload and never leave
// the browser.

export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', emoji: '🛒', color: '#2e7d52', budget: 720 },
  { id: 'housing', name: 'Housing & utilities', emoji: '🏠', color: '#3a6ea5', budget: 1980 },
  { id: 'transport', name: 'Transport', emoji: '🚗', color: '#d99a1f', budget: 420 },
  { id: 'dining', name: 'Eating out', emoji: '🍕', color: '#c0452f', budget: 260 },
  { id: 'kids', name: 'Kids & school', emoji: '🎒', color: '#7c5cd6', budget: 380 },
  { id: 'health', name: 'Health', emoji: '🩺', color: '#2a9d8f', budget: 210 },
  { id: 'fun', name: 'Fun & streaming', emoji: '🎬', color: '#c26a9b', budget: 150 },
  { id: 'other', name: 'Everything else', emoji: '🧺', color: '#8a8378', budget: 180 },
];

export const INCOME_SOURCES = [
  { id: 'maya', name: "Maya's salary — city library", amount: 4600 },
  { id: 'tom', name: "Tom's salary — bike shop", amount: 2150 },
  { id: 'side', name: 'Weekend market stall', amount: 100 },
];

export const MONTHS = ['2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11'];

// Spent per month, per category, June–October (history) plus November's
// live transactions below. Used by the Reports page.
export const MONTH_HISTORY = {
  '2026-06': { income: 6720, spent: { groceries: 688, housing: 1965, transport: 402, dining: 311, kids: 295, health: 96, fun: 148, other: 204 } },
  '2026-07': { income: 6850, spent: { groceries: 731, housing: 1980, transport: 388, dining: 244, kids: 512, health: 188, fun: 132, other: 167 } },
  '2026-08': { income: 6850, spent: { groceries: 702, housing: 1972, transport: 455, dining: 289, kids: 421, health: 74, fun: 171, other: 236 } },
  '2026-09': { income: 6850, spent: { groceries: 669, housing: 1980, transport: 371, dining: 198, kids: 288, health: 240, fun: 144, other: 129 } },
  '2026-10': { income: 6900, spent: { groceries: 714, housing: 1995, transport: 418, dining: 267, kids: 356, health: 132, fun: 158, other: 191 } },
};

const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', desc: 'Monthly rent', cat: 'housing', amount: -1650, note: 'Autopay, 1st of the month' },
  { id: 't02', date: '2026-11-01', desc: "Maya's salary", cat: 'income', amount: 4600, note: 'City library, direct deposit' },
  { id: 't03', date: '2026-11-02', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -142.60, note: 'Includes Thanksgiving pantry run' },
  { id: 't04', date: '2026-11-03', desc: 'Electric bill', cat: 'housing', amount: -128.40, note: 'October usage' },
  { id: 't05', date: '2026-11-05', desc: "Tom's salary", cat: 'income', amount: 2150, note: 'Bike shop, direct deposit' },
  { id: 't06', date: '2026-11-06', desc: 'Fuel — Shell', cat: 'transport', amount: -48.20, note: 'Family car' },
  { id: 't07', date: '2026-11-07', desc: 'School lunch money — June', cat: 'kids', amount: -45.00, note: 'Topped up for two weeks' },
  { id: 't08', date: '2026-11-08', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -118.35, note: '' },
  { id: 't09', date: '2026-11-09', desc: 'Pizza night — Luigi’s', cat: 'dining', amount: -38.50, note: 'Friday treat' },
  { id: 't10', date: '2026-11-10', desc: 'Internet & phone', cat: 'housing', amount: -112.00, note: 'Bundled plan' },
  { id: 't11', date: '2026-11-11', desc: 'Pharmacy — flu jabs x2', cat: 'health', amount: -64.00, note: 'Maya & Tom' },
  { id: 't12', date: '2026-11-12', desc: 'Bus passes — kids', cat: 'transport', amount: -60.00, note: 'Monthly, both children' },
  { id: 't13', date: '2026-11-13', desc: 'Weekend market stall', cat: 'income', amount: 100, note: 'Jam & chutney sales' },
  { id: 't14', date: '2026-11-14', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -131.80, note: '' },
  { id: 't15', date: '2026-11-15', desc: 'New winter coats — June & Leo', cat: 'kids', amount: -96.40, note: 'End-of-season sale' },
  { id: 't16', date: '2026-11-16', desc: 'Cinema — family film', cat: 'fun', amount: -42.00, note: 'Four tickets, matinee' },
  { id: 't17', date: '2026-11-17', desc: 'Water bill', cat: 'housing', amount: -54.75, note: 'Quarterly' },
  { id: 't18', date: '2026-11-18', desc: 'Fuel — Shell', cat: 'transport', amount: -51.90, note: 'Family car' },
  { id: 't19', date: '2026-11-19', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -124.55, note: '' },
  { id: 't20', date: '2026-11-20', desc: 'Dentist check-up — Leo', cat: 'health', amount: -58.00, note: 'Six-month check' },
  { id: 't21', date: '2026-11-21', desc: 'Takeaway Thai', cat: 'dining', amount: -46.80, note: 'Saturday night in' },
  { id: 't22', date: '2026-11-22', desc: 'Streaming — movies + music', cat: 'fun', amount: -24.98, note: 'Monthly plans' },
  { id: 't23', date: '2026-11-23', desc: 'School trip — June', cat: 'kids', amount: -38.00, note: 'Science museum' },
  { id: 't24', date: '2026-11-24', desc: 'GreenMart weekly shop', cat: 'groceries', amount: -127.40, note: 'Thanksgiving week' },
  { id: 't25', date: '2026-11-25', desc: 'Fuel — Shell', cat: 'transport', amount: -44.60, note: 'Family car' },
];

const SEED_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4210, note: 'Three months of essentials, kept in the high-yield savings account.' },
  { id: 'g2', name: 'Summer holiday — coast trip', target: 2400, saved: 985, note: 'Cabin for a week in July. Booked once we hit $1,800.' },
  { id: 'g3', name: 'New washing machine', target: 850, saved: 620, note: 'The old one leaks. Replacing it beats another repair bill.' },
  { id: 'g4', name: "Leo's bike fund", target: 320, saved: 145, note: 'Leo saves $10 a week from pocket money; we match it.' },
];

const SEED_BILLS = [
  { id: 'b1', name: 'Rent', amount: 1650, due: '2026-12-01', recurring: 'Monthly', paid: false },
  { id: 'b2', name: 'Electric bill', amount: 128.40, due: '2026-12-03', recurring: 'Monthly', paid: false },
  { id: 'b3', name: 'Internet & phone', amount: 112, due: '2026-12-10', recurring: 'Monthly', paid: false },
  { id: 'b4', name: 'Home insurance', amount: 96.50, due: '2026-12-12', recurring: 'Monthly', paid: false },
  { id: 'b5', name: 'Car insurance', amount: 142, due: '2026-12-15', recurring: 'Monthly', paid: false },
  { id: 'b6', name: 'Streaming — movies + music', amount: 24.98, due: '2026-12-22', recurring: 'Monthly', paid: false },
  { id: 'b7', name: 'Water bill', amount: 54.75, due: '2026-12-17', recurring: 'Quarterly', paid: false },
  { id: 'b8', name: 'School lunch — June & Leo', amount: 90, due: '2026-12-05', recurring: 'Monthly', paid: true },
];

const STORAGE_KEY = 'nestegg-v1';

function seed() {
  return {
    month: '2026-11',
    transactions: SEED_TRANSACTIONS,
    goals: SEED_GOALS,
    bills: SEED_BILLS,
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  };
}

export function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions)) return parsed;
    }
  } catch { /* corrupted storage: fall back to the seed */ }
  return seed();
}

export function saveStore(store) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch { /* private mode */ }
}

export function resetStore() {
  localStorage.removeItem(STORAGE_KEY);
  return seed();
}

export function monthTransactions(store, month) {
  return store.transactions
    .filter((t) => t.date.startsWith(month))
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function monthSpentByCategory(store, month) {
  const spent = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of store.transactions) {
    if (t.date.startsWith(month) && t.amount < 0 && spent[t.cat] !== undefined) {
      spent[t.cat] += -t.amount;
    }
  }
  return spent;
}

export function monthIncome(store, month) {
  let total = 0;
  for (const t of store.transactions) {
    if (t.date.startsWith(month) && t.amount > 0) total += t.amount;
  }
  return total;
}

export function monthSpent(store, month) {
  let total = 0;
  for (const t of store.transactions) {
    if (t.date.startsWith(month) && t.amount < 0) total += -t.amount;
  }
  return total;
}

export function monthLabel(month) {
  const [y, m] = month.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function totalBudget(store) {
  return CATEGORIES.reduce((sum, c) => sum + (store.budgets[c.id] ?? c.budget), 0);
}
