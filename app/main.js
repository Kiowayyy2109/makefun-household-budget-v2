// DompetKeluarga — Keluarga Pramudya: perute + state untuk situs anggaran rumah tangga.
// Buku kas hidup di satu state; setiap perubahan (tambah/ubah/hapus transaksi, setoran tujuan,
// tandai tagihan lunas) disimpan ke localStorage dan semua halaman menghitung ulang darinya.
//
//   #/            dasbor        #/transaksi   buku kas (CRUD)
//   #/amplop      metode amplop #/tujuan      tujuan tabungan
//   #/tagihan     tagihan       #/laporan     laporan bulanan siap cetak
//
// window.__shotReady false selama render, true setelah halaman tampil (untuk skrip tangkapan layar).

import { CATEGORIES, INCOME_CATS, TRANSACTIONS, GOALS, BILLS } from './data.js';
import { dashboard, transactionsPage, envelopesPage, goalsPage, billsPage, reportPage, missingPage, txRow, esc } from './views.js';

const KEY = 'dompetkeluarga-pramudya-v1';
const app = document.getElementById('app');

function seed() {
  return {
    transactions: structuredClone(TRANSACTIONS),
    goals: structuredClone(GOALS),
    bills: structuredClone(BILLS),
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed();
    const s = JSON.parse(raw);
    if (!Array.isArray(s.transactions) || !Array.isArray(s.goals) || !Array.isArray(s.bills)) return seed();
    return s;
  } catch {
    return seed();
  }
}

let state = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* mode privat */ } };

const routes = {
  '/': ['Dasbor', dashboard],
  '/transaksi': ['Buku Kas', transactionsPage],
  '/amplop': ['Amplop', envelopesPage],
  '/tujuan': ['Tujuan Tabungan', goalsPage],
  '/tagihan': ['Tagihan', billsPage],
  '/laporan': ['Laporan', reportPage],
};

function render() {
  window.__shotReady = false;
  const path = location.hash.replace(/^#/, '') || '/';
  const hit = routes[path];
  document.title = hit ? `${hit[0]} | DompetKeluarga — Keluarga Pramudya` : 'Tidak ditemukan | DompetKeluarga';
  app.innerHTML = hit ? hit[1](state) : missingPage();
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + path);
  });
  window.scrollTo(0, 0);
  if (path === '/transaksi') wireTransactions();
  if (path === '/tujuan') wireGoals();
  if (path === '/tagihan') wireBills();
  window.__shotReady = true;
}

// ---------- buku kas: CRUD + filter ----------

function wireTransactions() {
  const form = document.getElementById('tx-form');
  const kindSel = document.getElementById('f-kind');
  const catSel = document.getElementById('f-cat');
  const fillCats = () => {
    const list = kindSel.value === 'in' ? INCOME_CATS : CATEGORIES;
    catSel.innerHTML = list.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('');
  };
  kindSel.addEventListener('change', fillCats);

  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const id = document.getElementById('f-id').value;
    const item = {
      id: id || 'x' + Date.now().toString(36),
      date: document.getElementById('f-date').value,
      kind: kindSel.value,
      cat: catSel.value,
      note: document.getElementById('f-note').value.trim(),
      amount: Math.max(0, Math.round(Number(document.getElementById('f-amount').value) || 0)),
    };
    if (!item.note || item.amount <= 0) return;
    if (id) {
      const i = state.transactions.findIndex((t) => t.id === id);
      if (i >= 0) state.transactions[i] = item;
    } else {
      state.transactions.push(item);
    }
    save();
    render();
  });

  document.getElementById('f-cancel').addEventListener('click', () => render());

  document.getElementById('tx-body').addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-act]');
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.act === 'del') {
      state.transactions = state.transactions.filter((t) => t.id !== id);
      save();
      render();
    } else {
      const t = state.transactions.find((x) => x.id === id);
      if (!t) return;
      document.getElementById('f-id').value = t.id;
      document.getElementById('f-date').value = t.date;
      kindSel.value = t.kind;
      fillCats();
      catSel.value = t.cat;
      document.getElementById('f-note').value = t.note;
      document.getElementById('f-amount').value = t.amount;
      document.getElementById('f-submit').textContent = '💾 Simpan perubahan';
      document.getElementById('f-cancel').hidden = false;
      window.scrollTo(0, 0);
    }
  });

  const applyFilter = () => {
    const q = document.getElementById('tx-search').value.toLowerCase();
    const cat = document.getElementById('tx-filter').value;
    const kind = document.getElementById('tx-kind-filter').value;
    let visible = 0;
    document.querySelectorAll('#tx-body tr').forEach((tr) => {
      const ok = (!q || tr.dataset.note.includes(q)) && (!cat || tr.dataset.cat === cat) && (!kind || tr.dataset.kind === kind);
      tr.hidden = !ok;
      if (ok) visible++;
    });
    document.getElementById('tx-empty').hidden = visible > 0;
  };
  for (const id of ['tx-search', 'tx-filter', 'tx-kind-filter']) {
    document.getElementById(id).addEventListener('input', applyFilter);
    document.getElementById(id).addEventListener('change', applyFilter);
  }
}

// ---------- tujuan: setoran ----------

function wireGoals() {
  document.querySelectorAll('form.deposit').forEach((f) => {
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const g = state.goals.find((x) => x.id === f.dataset.goal);
      const amount = Math.max(0, Math.round(Number(f.querySelector('input').value) || 0));
      if (!g || amount <= 0) return;
      g.saved = Math.min(g.target, g.saved + amount);
      save();
      render();
    });
  });
}

// ---------- tagihan: tandai lunas ----------

function wireBills() {
  document.querySelectorAll('button[data-bill]').forEach((b) => {
    b.addEventListener('click', () => {
      const bill = state.bills.find((x) => x.id === b.dataset.bill);
      if (!bill) return;
      bill.paid = !bill.paid;
      save();
      render();
    });
  });
}

document.getElementById('reset-btn').addEventListener('click', () => {
  state = seed();
  save();
  render();
});

window.addEventListener('hashchange', render);
render();
