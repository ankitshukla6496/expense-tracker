const API = '/api/expenses';
let currentCat = 'all';
let expenses = [];

// ── Boot ──────────────────────────────────────────────────────────────────────

async function boot() {
  await loadCategories();
  await refresh();
}

// ── Load categories from API → populate select & filter tabs ─────────────────

async function loadCategories() {
  const cats = await fetch('/api/categories').then(r => r.json());
  const select = document.getElementById('category');
  const tabs   = document.getElementById('filter-tabs');

  cats.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = opt.textContent = cat;
    select.appendChild(opt);

    const btn = document.createElement('button');
    btn.className   = 'tab';
    btn.dataset.cat = cat;
    btn.textContent = cat;
    btn.addEventListener('click', () => setFilter(cat, btn));
    tabs.appendChild(btn);
  });
}

// ── Fetch expenses + summary ──────────────────────────────────────────────────

async function refresh() {
  const [expRes, sumRes] = await Promise.all([
    fetch(`${API}?category=${currentCat}`),
    fetch('/api/summary'),
  ]);
  expenses = await expRes.json();
  const summary = await sumRes.json();
  renderExpenses();
  renderSummary(summary);
}

// ── Render expense list ───────────────────────────────────────────────────────

function renderExpenses() {
  const list = document.getElementById('expense-list');
  if (!expenses.length) {
    list.innerHTML = '<li class="empty">No expenses yet.</li>';
    return;
  }
  list.innerHTML = expenses.map(e => `
    <li class="expense-item">
      <div class="expense-info">
        <div class="expense-title">${esc(e.title)}</div>
        <div class="expense-meta">
          ${esc(e.date)}
          ${e.note ? ' · ' + esc(e.note) : ''}
        </div>
      </div>
      <span class="cat-badge">${esc(e.category)}</span>
      <span class="expense-amount">$${(+e.amount).toFixed(2)}</span>
      <button class="btn-delete" onclick="deleteExpense(${e.id})">Delete</button>
    </li>
  `).join('');
}

// ── Render summary bar ────────────────────────────────────────────────────────

function renderSummary(summary) {
  document.getElementById('grand-total').textContent = `$${summary.grand_total.toFixed(2)}`;

  const pills = document.getElementById('category-summary');
  pills.innerHTML = summary.by_category.map(c => `
    <span class="cat-pill">${esc(c.category)}: <strong>$${(+c.total).toFixed(2)}</strong></span>
  `).join('');
}

// ── Add Expense ───────────────────────────────────────────────────────────────

document.getElementById('expense-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title:    document.getElementById('title').value.trim(),
    amount:   parseFloat(document.getElementById('amount').value),
    category: document.getElementById('category').value,
    date:     document.getElementById('date').value,
    note:     document.getElementById('note').value.trim(),
  };

  const res = await fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    e.target.reset();
    await refresh();
  }
});

// ── Delete Expense ────────────────────────────────────────────────────────────

async function deleteExpense(id) {
  await fetch(`${API}/${id}`, { method: 'DELETE' });
  await refresh();
}

// ── Filter ────────────────────────────────────────────────────────────────────

function setFilter(cat, btn) {
  currentCat = cat;
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  refresh();
}

document.querySelector('.tab[data-cat="all"]').addEventListener('click', function () {
  setFilter('all', this);
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function esc(str) {
  return String(str).replace(/[&<>"']/g, c =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}

// Init
boot();
