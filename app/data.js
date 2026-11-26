// NestEgg — the household's numbers. Everything lives in localStorage under
// one key; the seed below is the Alvarez household's real November 2026
// figures, written here once and edited only through the site's own controls.

const KEY = 'nestegg-v1';

const CATEGORIES = [
  { name: 'Housing', color: '#14532d' },
  { name: 'Groceries', color: '#1e6b47' },
  { name: 'Utilities', color: '#4a7fa5' },
  { name: 'Transport', color: '#8a6d1b' },
  { name: 'Dining Out', color: '#c2701d' },
  { name: 'Kids & School', color: '#7c4a2d' },
  { name: 'Fun & Streaming', color: '#7e57c2' },
  { name: 'Health', color: '#b3382e' },
  { name: 'Home & Garden', color: '#5d6d7e' },
  { name: 'Income', color: '#1e6b47' },
];

function categoryColor(name) {
  const found = CATEGORIES.find((c) => c.name === name);
  return found ? found.color : '#6f6a5c';
}

const SEED = {
  household: { name: 'The Alvarez Household', members: ['Maya', 'Dimas', 'Sofia'], month: '2026-11' },
  income: {
    monthly: 6850,
    sources: [
      { label: 'Maya — salary', amount: 3900 },
      { label: 'Dimas — salary', amount: 2650 },
      { label: 'Tutoring — Saturday class', amount: 300 },
    ],
  },
  budgets: [
    { id: 'b1', category: 'Housing', limit: 1650 },
    { id: 'b2', category: 'Groceries', limit: 720 },
    { id: 'b3', category: 'Utilities', limit: 360 },
    { id: 'b4', category: 'Transport', limit: 310 },
    { id: 'b5', category: 'Dining Out', limit: 240 },
    { id: 'b6', category: 'Kids & School', limit: 220 },
    { id: 'b7', category: 'Fun & Streaming', limit: 180 },
    { id: 'b8', category: 'Health', limit: 150 },
    { id: 'b9', category: 'Home & Garden', limit: 140 },
  ],
  transactions: [
    { id: 't01', date: '2026-11-01', label: 'Rent — Alvarez Rentals', category: 'Housing', amount: 1650.00, type: 'expense' },
    { id: 't02', date: '2026-11-01', label: 'Maya — salary', category: 'Income', amount: 3900.00, type: 'income' },
    { id: 't03', date: '2026-11-01', label: 'Dimas — salary', category: 'Income', amount: 2650.00, type: 'income' },
    { id: 't04', date: '2026-11-02', label: 'GreenMart weekly shop', category: 'Groceries', amount: 148.20, type: 'expense' },
    { id: 't05', date: '2026-11-03', label: 'Fuel — Shell on 5th', category: 'Transport', amount: 42.00, type: 'expense' },
    { id: 't06', date: '2026-11-04', label: 'Taco truck lunch', category: 'Dining Out', amount: 32.40, type: 'expense' },
    { id: 't07', date: '2026-11-05', label: 'City Power — electric', category: 'Utilities', amount: 118.40, type: 'expense' },
    { id: 't08', date: '2026-11-06', label: 'School supplies', category: 'Kids & School', amount: 54.90, type: 'expense' },
    { id: 't09', date: '2026-11-07', label: 'GreenMart weekly shop', category: 'Groceries', amount: 96.45, type: 'expense' },
    { id: 't10', date: '2026-11-07', label: 'Movie night — Regal', category: 'Fun & Streaming', amount: 36.00, type: 'expense' },
    { id: 't11', date: '2026-11-08', label: 'FitLife gym', category: 'Health', amount: 45.00, type: 'expense' },
    { id: 't12', date: '2026-11-08', label: 'Pizza night', category: 'Dining Out', amount: 41.80, type: 'expense' },
    { id: 't13', date: '2026-11-09', label: 'Farmers market', category: 'Groceries', amount: 38.60, type: 'expense' },
    { id: 't14', date: '2026-11-10', label: 'Pharmacy', category: 'Health', amount: 28.40, type: 'expense' },
    { id: 't15', date: '2026-11-10', label: 'Fuel — Shell on 5th', category: 'Transport', amount: 38.50, type: 'expense' },
    { id: 't16', date: '2026-11-11', label: 'Hardware store', category: 'Home & Garden', amount: 62.30, type: 'expense' },
    { id: 't17', date: '2026-11-12', label: 'Water Co bill', category: 'Utilities', amount: 46.10, type: 'expense' },
    { id: 't18', date: '2026-11-12', label: 'Streaming bundle', category: 'Fun & Streaming', amount: 24.99, type: 'expense' },
    { id: 't19', date: '2026-11-13', label: 'Metro cards (2)', category: 'Transport', amount: 64.00, type: 'expense' },
    { id: 't20', date: '2026-11-14', label: 'GreenMart weekly shop', category: 'Groceries', amount: 122.80, type: 'expense' },
    { id: 't21', date: '2026-11-14', label: 'Tutoring — Saturday class', category: 'Income', amount: 300.00, type: 'income' },
    { id: 't22', date: '2026-11-15', label: 'FiberNet internet', category: 'Utilities', amount: 79.00, type: 'expense' },
    { id: 't23', date: '2026-11-15', label: 'Sushi dinner', category: 'Dining Out', amount: 58.20, type: 'expense' },
    { id: 't24', date: '2026-11-16', label: 'Corner Bakery', category: 'Groceries', amount: 24.30, type: 'expense' },
    { id: 't25', date: '2026-11-17', label: 'Piano lesson — Sofia', category: 'Kids & School', amount: 65.00, type: 'expense' },
    { id: 't26', date: '2026-11-18', label: 'Fuel — Shell on 5th', category: 'Transport', amount: 45.20, type: 'expense' },
    { id: 't27', date: '2026-11-19', label: 'Board game — Azul', category: 'Fun & Streaming', amount: 29.95, type: 'expense' },
    { id: 't28', date: '2026-11-20', label: 'Dentist copay', category: 'Health', amount: 45.00, type: 'expense' },
    { id: 't29', date: '2026-11-21', label: 'GreenMart weekly shop', category: 'Groceries', amount: 131.75, type: 'expense' },
    { id: 't30', date: '2026-11-21', label: 'Mobile plan — Tello', category: 'Utilities', amount: 96.00, type: 'expense' },
    { id: 't31', date: '2026-11-22', label: 'Coffee & brunch', category: 'Dining Out', amount: 27.60, type: 'expense' },
    { id: 't32', date: '2026-11-23', label: 'Kids shoes — Sofia', category: 'Kids & School', amount: 48.50, type: 'expense' },
    { id: 't33', date: '2026-11-24', label: 'GreenMart weekly shop', category: 'Groceries', amount: 87.40, type: 'expense' },
    { id: 't34', date: '2026-11-25', label: 'Ride share to airport', category: 'Transport', amount: 18.75, type: 'expense' },
    { id: 't35', date: '2026-11-26', label: 'Light bulbs & tools', category: 'Home & Garden', amount: 34.15, type: 'expense' },
  ],
  goals: [
    { id: 'g1', name: 'Emergency fund', target: 6000, saved: 4250, note: 'Six months of essentials, for peace of mind.' },
    { id: 'g2', name: 'Family holiday — Bali', target: 1800, saved: 950, note: 'Flights and a week by the beach, next summer.' },
    { id: 'g3', name: 'New laptop for Maya', target: 1400, saved: 620, note: 'Her old one is six years old and groaning.' },
  ],
  bills: [
    { id: 'p1', name: 'Rent — Alvarez Rentals', amount: 1650.00, dueDay: 1, category: 'Housing', paid: true },
    { id: 'p2', name: 'FitLife gym', amount: 45.00, dueDay: 8, category: 'Health', paid: true },
    { id: 'p3', name: 'City Power — electric', amount: 118.40, dueDay: 12, category: 'Utilities', paid: true },
    { id: 'p4', name: 'Streaming bundle', amount: 24.99, dueDay: 12, category: 'Fun & Streaming', paid: true },
    { id: 'p5', name: 'FiberNet internet', amount: 79.00, dueDay: 15, category: 'Utilities', paid: true },
    { id: 'p6', name: 'Water Co', amount: 46.10, dueDay: 18, category: 'Utilities', paid: true },
    { id: 'p7', name: 'Mobile plan — Tello', amount: 96.00, dueDay: 21, category: 'Utilities', paid: true },
    { id: 'p8', name: 'Home insurance', amount: 132.00, dueDay: 28, category: 'Home & Garden', paid: false },
  ],
  history: [
    { month: '2026-09', income: 6720, spent: { 'Housing': 1650, 'Groceries': 688, 'Dining Out': 212, 'Transport': 296, 'Utilities': 341, 'Fun & Streaming': 154, 'Health': 96, 'Kids & School': 187, 'Home & Garden': 118 } },
    { month: '2026-10', income: 6850, spent: { 'Housing': 1650, 'Groceries': 705, 'Dining Out': 186, 'Transport': 244, 'Utilities': 352, 'Fun & Streaming': 132, 'Health': 121, 'Kids & School': 205, 'Home & Garden': 96 } },
  ],
};

function freshCopy(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadStore() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.budgets)) return parsed;
    }
  } catch (e) { /* corrupted storage: fall through to the seed */ }
  const seed = freshCopy(SEED);
  try { localStorage.setItem(KEY, JSON.stringify(seed)); } catch (e) { /* private mode */ }
  return seed;
}

function saveStore(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* private mode */ }
}

function monthOf(dateStr) {
  return String(dateStr).slice(0, 7);
}

function daysInMonth(key) {
  const parts = key.split('-');
  return new Date(Number(parts[0]), Number(parts[1]), 0).getDate();
}

// Days left in the budget month, counted from today. Once the month is over
// it is 0 and the dashboard says so instead of dividing by nothing.
function daysLeft(key) {
  const now = new Date();
  const parts = key.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  if (now.getFullYear() !== year || now.getMonth() + 1 !== month) return 0;
  return Math.max(0, daysInMonth(key) - now.getDate());
}

function txnsInMonth(db, key) {
  return db.transactions.filter((t) => monthOf(t.date) === key);
}

function monthIncome(db, key) {
  return txnsInMonth(db, key)
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

function monthSpent(db, key) {
  return txnsInMonth(db, key)
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

function spentByCategory(db, key) {
  const out = {};
  txnsInMonth(db, key)
    .filter((t) => t.type === 'expense')
    .forEach((t) => { out[t.category] = (out[t.category] || 0) + Number(t.amount); });
  return out;
}

function budgetTotal(db) {
  return db.budgets.reduce((sum, b) => sum + Number(b.limit), 0);
}

function remainingBudget(db, key) {
  return budgetTotal(db) - monthSpent(db, key);
}

function historySpent(entry) {
  return Object.values(entry.spent).reduce((sum, v) => sum + Number(v), 0);
}

function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}
