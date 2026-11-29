// Tampilan DompetKeluarga: setiap halaman dibangun dari state buku kas yang sama.
// Semua nilai yang berasal dari data selalu di-escape sebelum masuk ke HTML.
// Grafik digambar sebagai SVG sebaris (tanpa pustaka luar): donat pengeluaran per kategori,
// batang arus kas 6 bulan, dan batang anggaran vs realisasi per amplop.

import { CATEGORIES, INCOME_CATS, FAMILY, HISTORY } from './data.js';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const rp = (n) => 'Rp ' + Math.round(n).toLocaleString('id-ID');
export const rpShort = (n) => {
  if (Math.abs(n) >= 1e6) return 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
  if (Math.abs(n) >= 1e3) return 'Rp ' + Math.round(n / 1e3) + ' rb';
  return rp(n);
};
const catOf = (id) => CATEGORIES.find((c) => c.id === id);
const incOf = (id) => INCOME_CATS.find((c) => c.id === id);

export function totals(state) {
  let income = 0, expense = 0;
  const perCat = {};
  for (const c of CATEGORIES) perCat[c.id] = 0;
  for (const t of state.transactions) {
    if (t.kind === 'in') income += t.amount;
    else { expense += t.amount; if (perCat[t.cat] !== undefined) perCat[t.cat] += t.amount; }
  }
  const budgetTotal = CATEGORIES.reduce((s, c) => s + c.budget, 0);
  return { income, expense, left: income - expense, perCat, budgetTotal };
}

// ---------- grafik SVG ----------

function donut(state, t) {
  const entries = CATEGORIES.map((c) => ({ c, v: t.perCat[c.id] })).filter((e) => e.v > 0)
    .sort((a, b) => b.v - a.v);
  const total = entries.reduce((s, e) => s + e.v, 0) || 1;
  const R = 84, C = 2 * Math.PI * R;
  let off = 0;
  const arcs = entries.map((e) => {
    const frac = e.v / total;
    const seg = `<circle r="${R}" cx="110" cy="110" fill="none" stroke="${e.c.color}" stroke-width="30"
      stroke-dasharray="${(frac * C).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off * C).toFixed(1)}"
      transform="rotate(-90 110 110)"><title>${esc(e.c.name)}: ${rp(e.v)} (${(frac * 100).toFixed(1)}%)</title></circle>`;
    off += frac;
    return seg;
  }).join('');
  const legend = entries.map((e) => `<li><span class="dot" style="background:${e.c.color}"></span>
    ${esc(e.c.name)} <b>${rpShort(e.v)}</b> <span class="muted">${(e.v / total * 100).toFixed(1)}%</span></li>`).join('');
  return `<div class="donut-wrap"><svg viewBox="0 0 220 220" class="donut" role="img" aria-label="Donat pengeluaran per kategori">${arcs}
    <text x="110" y="104" text-anchor="middle" class="donut-small">Total keluar</text>
    <text x="110" y="130" text-anchor="middle" class="donut-big">${rpShort(t.expense)}</text></svg>
    <ul class="legend">${legend}</ul></div>`;
}

function cashflow(state, t) {
  const rows = [...HISTORY, { month: 'Nov', income: t.income, expense: t.expense }];
  const max = Math.max(...rows.flatMap((r) => [r.income, r.expense])) * 1.1;
  const W = 640, H = 240, base = 200, bw = 30, gap = 46;
  const bars = rows.map((r, i) => {
    const x = 40 + i * (bw * 2 + gap);
    const hi = (r.income / max) * 160, he = (r.expense / max) * 160;
    return `<rect x="${x}" y="${base - hi}" width="${bw}" height="${hi}" rx="4" fill="#4fae8a"><title>${r.month}: masuk ${rp(r.income)}</title></rect>
    <rect x="${x + bw + 6}" y="${base - he}" width="${bw}" height="${he}" rx="4" fill="#e07a3f"><title>${r.month}: keluar ${rp(r.expense)}</title></rect>
    <text x="${x + bw + 3}" y="${base + 22}" text-anchor="middle" class="axis">${r.month}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Grafik arus kas enam bulan">
    <line x1="30" y1="${base}" x2="${W - 10}" y2="${base}" stroke="#ccc"/>${bars}</svg>
    <p class="chart-key"><span class="dot" style="background:#4fae8a"></span> Pemasukan
    <span class="dot" style="background:#e07a3f"></span> Pengeluaran</p>`;
}

function budgetBars(state, t) {
  return CATEGORIES.map((c) => {
    const used = t.perCat[c.id];
    const pct = Math.min(100, (used / c.budget) * 100);
    const over = used > c.budget;
    return `<div class="bbar">
      <div class="bbar-head"><span>${c.icon} ${esc(c.name)}</span>
      <span class="${over ? 'over' : 'muted'}">${rpShort(used)} / ${rpShort(c.budget)}${over ? ' — lewat anggaran!' : ''}</span></div>
      <div class="track"><div class="fill ${over ? 'fill-over' : ''}" style="width:${pct}%;background:${c.color}"></div></div>
    </div>`;
  }).join('');
}

// ---------- halaman ----------

export function dashboard(state) {
  const t = totals(state);
  const savedPct = t.income ? Math.max(0, Math.round((t.left / t.income) * 100)) : 0;
  const targetPct = Math.min(100, Math.round((t.left / FAMILY.savingsTarget) * 100));
  const nextBills = state.bills.filter((b) => !b.paid).sort((a, b) => a.due - b.due).slice(0, 3);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return `
  <section class="hero">
    <h1>Anggaran ${esc(FAMILY.monthLabel)}</h1>
    <p class="muted">${esc(FAMILY.name)} · ${esc(FAMILY.city)} — ${esc(FAMILY.members)}</p>
    <div class="cards">
      <div class="card"><span>Pemasukan</span><strong class="pos">${rp(t.income)}</strong></div>
      <div class="card"><span>Pengeluaran</span><strong class="neg">${rp(t.expense)}</strong></div>
      <div class="card"><span>Sisa Bulan Ini</span><strong>${rp(t.left)}</strong></div>
      <div class="card"><span>Rasio Tabungan</span><strong>${savedPct}%</strong>
        <div class="track"><div class="fill" style="width:${Math.min(100, savedPct)}%;background:#4fae8a"></div></div></div>
    </div>
    <div class="savings-note">Target tabungan bulan ini ${rp(FAMILY.savingsTarget)} — tercapai <b>${targetPct}%</b> dari sisa saat ini.
    ${t.left >= FAMILY.savingsTarget ? 'Target tercapai, kerja bagus! 🎉' : 'Terus pantau amplop yang mendekati batas.'}</div>
  </section>
  <section class="grid2">
    <div class="panel"><h2>Pengeluaran per Kategori</h2>${donut(state, t)}</div>
    <div class="panel"><h2>Arus Kas 6 Bulan</h2>${cashflow(state, t)}</div>
  </section>
  <section class="panel"><h2>Anggaran vs Realisasi</h2>${budgetBars(state, t)}</section>
  <section class="grid2">
    <div class="panel"><h2>Tagihan Berikutnya</h2>
      ${nextBills.length ? `<ul class="plain">${nextBills.map((b) => `<li>📅 ${esc(b.name)} — <b>${rp(b.amount)}</b> <span class="muted">jatuh tempo ${b.due} Nov</span></li>`).join('')}</ul>` : '<p>Semua tagihan lunas. 🎉</p>'}
      <p><a href="#/tagihan">Lihat semua tagihan →</a></p></div>
    <div class="panel"><h2>Transaksi Terakhir</h2>
      <ul class="plain">${recent.map((x) => `<li>${x.kind === 'in' ? '🟢' : '🔴'} ${esc(x.note)} — <b>${x.kind === 'in' ? '+' : '−'}${rp(x.amount)}</b></li>`).join('')}</ul>
      <p><a href="#/transaksi">Buka buku kas →</a></p></div>
  </section>`;
}

export function transactionsPage(state) {
  const rows = [...state.transactions].sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  const catOptions = (sel) => CATEGORIES.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  const incOptions = (sel) => INCOME_CATS.map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  return `<h1>Buku Kas — ${esc(FAMILY.monthLabel)}</h1>
  <p class="muted">Tambah, ubah, atau hapus transaksi; semua halaman lain menghitung ulang seketika. Perubahan tersimpan di peramban ini.</p>
  <form id="tx-form" class="tx-form">
    <input type="hidden" id="f-id">
    <label>Tanggal <input type="date" id="f-date" min="2026-11-01" max="2026-11-30" value="2026-11-29" required></label>
    <label>Jenis <select id="f-kind"><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>
    <label>Kategori <select id="f-cat">${catOptions('dapur')}</select></label>
    <label>Catatan <input type="text" id="f-note" placeholder="cth. Belanja mingguan" required maxlength="80"></label>
    <label>Jumlah (Rp) <input type="number" id="f-amount" min="1000" step="500" placeholder="50000" required></label>
    <button type="submit" id="f-submit">+ Tambah</button>
    <button type="button" id="f-cancel" class="ghost" hidden>Batal ubah</button>
  </form>
  <div class="tx-tools">
    <input type="search" id="tx-search" placeholder="Cari catatan…">
    <select id="tx-filter"><option value="">Semua kategori</option>${catOptions('')}${incOptions('')}</select>
    <select id="tx-kind-filter"><option value="">Semua jenis</option><option value="in">Pemasukan</option><option value="out">Pengeluaran</option></select>
  </div>
  <table class="tx-table"><thead><tr><th>Tanggal</th><th>Catatan</th><th>Kategori</th><th class="num">Jumlah</th><th></th></tr></thead>
  <tbody id="tx-body">${rows.map((x) => txRow(x)).join('')}</tbody></table>
  <p id="tx-empty" class="muted" hidden>Tidak ada transaksi yang cocok dengan filter.</p>`;
}

export function txRow(x) {
  const cat = x.kind === 'in' ? incOf(x.cat) : catOf(x.cat);
  return `<tr data-id="${x.id}" data-kind="${x.kind}" data-cat="${esc(x.cat)}" data-note="${esc(x.note.toLowerCase())}">
    <td>${esc(x.date.slice(8))} Nov</td><td>${esc(x.note)}</td><td>${x.kind === 'out' && catOf(x.cat) ? catOf(x.cat).icon + ' ' : ''}${esc(cat ? cat.name : x.cat)}</td>
    <td class="num ${x.kind === 'in' ? 'pos' : 'neg'}">${x.kind === 'in' ? '+' : '−'}${rp(x.amount)}</td>
    <td class="row-actions"><button data-act="edit" data-id="${x.id}" title="Ubah">✏️</button>
    <button data-act="del" data-id="${x.id}" title="Hapus">🗑️</button></td></tr>`;
}

export function envelopesPage(state) {
  const t = totals(state);
  const cards = CATEGORIES.map((c) => {
    const used = t.perCat[c.id];
    const left = c.budget - used;
    const pct = Math.min(100, Math.round((used / c.budget) * 100));
    const status = left < 0 ? 'Lewat anggaran' : pct >= 85 ? 'Hampir habis' : 'Aman';
    const cls = left < 0 ? 'env-over' : pct >= 85 ? 'env-warn' : 'env-ok';
    return `<article class="env ${cls}">
      <header><span class="env-icon">${c.icon}</span><h3>${esc(c.name)}</h3><span class="badge">${status}</span></header>
      <div class="track big"><div class="fill ${left < 0 ? 'fill-over' : ''}" style="width:${pct}%;background:${c.color}"></div></div>
      <p>Terpakai <b>${rp(used)}</b> dari ${rp(c.budget)}</p>
      <p class="${left < 0 ? 'over' : 'muted'}">${left < 0 ? 'Kelebihan ' + rp(-left) + ' — tutupi dari amplop Lainnya sesuai aturan keluarga.' : 'Sisa amplop ' + rp(left)}</p>
    </article>`;
  }).join('');
  return `<h1>Metode Amplop</h1>
  <p class="muted">Setiap kategori adalah satu amplop uang. Amplop yang hampir habis berubah warna; yang lewat anggaran ditandai merah dan ditutup dari amplop Lainnya — aturan yang disepakati ${esc(FAMILY.name)}.</p>
  <div class="env-grid">${cards}</div>`;
}

export function goalsPage(state) {
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    return `<article class="goal">
      <h3>🎯 ${esc(g.name)}</h3>
      <div class="track big"><div class="fill" style="width:${pct}%;background:#4f7dd1"></div></div>
      <p><b>${rp(g.saved)}</b> dari ${rp(g.target)} — <b>${pct}%</b></p>
      <p class="muted">${esc(g.note)} · target ${esc(g.due)} · kurang ${rp(g.target - g.saved)}</p>
      <form class="deposit" data-goal="${g.id}">
        <input type="number" min="1000" step="500" placeholder="Setor Rp…" required>
        <button type="submit">+ Setor</button>
      </form>
    </article>`;
  }).join('');
  return `<h1>Tujuan Tabungan</h1>
  <p class="muted">Empat tujuan yang dikejar ${esc(FAMILY.name)}. Setoran dicatat langsung di halaman ini dan tersimpan di peramban.</p>
  <div class="goal-grid">${cards}</div>`;
}

export function billsPage(state) {
  const unpaid = state.bills.filter((b) => !b.paid);
  const totalUnpaid = unpaid.reduce((s, b) => s + b.amount, 0);
  const t = totals(state);
  const rows = [...state.bills].sort((a, b) => a.due - b.due).map((b) => `
    <li class="bill ${b.paid ? 'bill-paid' : ''}">
      <span class="bill-main">🧾 <b>${esc(b.name)}</b> — ${rp(b.amount)} <span class="muted">jatuh tempo ${b.due} November</span></span>
      <button data-bill="${b.id}">${b.paid ? '↩️ Batalkan lunas' : '✅ Tandai lunas'}</button>
    </li>`).join('');
  return `<h1>Tagihan & Pengingat</h1>
  <p class="muted">Sisa tagihan belum lunas: <b>${rp(totalUnpaid)}</b> dari ${unpaid.length} tagihan.
  Sisa uang bulan ini ${rp(t.left)} — ${t.left >= totalUnpaid ? 'cukup untuk melunasi semuanya. ✅' : 'belum cukup, perlu penyesuaian! ⚠️'}</p>
  <ul class="bills">${rows}</ul>`;
}

export function reportPage(state) {
  const t = totals(state);
  const catRows = CATEGORIES.map((c) => {
    const used = t.perCat[c.id];
    const diff = c.budget - used;
    return `<tr><td>${c.icon} ${esc(c.name)}</td><td class="num">${rp(c.budget)}</td><td class="num">${rp(used)}</td>
      <td class="num ${diff < 0 ? 'neg' : 'pos'}">${diff < 0 ? '−' : '+'}${rp(Math.abs(diff))}</td></tr>`;
  }).join('');
  const goalRows = state.goals.map((g) => `<tr><td>${esc(g.name)}</td><td class="num">${rp(g.saved)}</td><td class="num">${rp(g.target)}</td><td class="num">${Math.round((g.saved / g.target) * 100)}%</td></tr>`).join('');
  return `<div class="report">
  <h1>Laporan Bulanan — ${esc(FAMILY.monthLabel)}</h1>
  <p>${esc(FAMILY.name)}, ${esc(FAMILY.city)} · ${esc(FAMILY.members)}</p>
  <button class="print-btn" onclick="window.print()">🖨️ Cetak / Simpan PDF</button>
  <h2>Ringkasan</h2>
  <table><tbody>
    <tr><td>Total pemasukan</td><td class="num">${rp(t.income)}</td></tr>
    <tr><td>Total pengeluaran</td><td class="num">${rp(t.expense)}</td></tr>
    <tr><td>Total anggaran pengeluaran</td><td class="num">${rp(t.budgetTotal)}</td></tr>
    <tr><td>Sisa</td><td class="num"><b>${rp(t.left)}</b></td></tr>
    <tr><td>Target tabungan</td><td class="num">${rp(FAMILY.savingsTarget)}</td></tr>
  </tbody></table>
  <h2>Anggaran vs Realisasi per Kategori</h2>
  <table><thead><tr><th>Kategori</th><th class="num">Anggaran</th><th class="num">Realisasi</th><th class="num">Selisih</th></tr></thead><tbody>${catRows}</tbody></table>
  <h2>Tujuan Tabungan</h2>
  <table><thead><tr><th>Tujuan</th><th class="num">Terkumpul</th><th class="num">Target</th><th class="num">Capaian</th></tr></thead><tbody>${goalRows}</tbody></table>
  <p class="muted">Dihasilkan dari buku kas DompetKeluarga — angka yang sama dengan dasbor, amplop, dan tagihan.</p>
  </div>`;
}

export function missingPage() {
  return `<h1>Tidak ditemukan</h1><p>Halaman ini tidak ada. <a href="#/">Kembali ke dasbor</a>.</p>`;
}
