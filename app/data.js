// Data awal DompetKeluarga: satu bulan nyata milik Keluarga Pramudya (Yogyakarta) — November 2026.
// Semua angka di situs dihitung dari buku kas ini, jadi dasbor, amplop, tagihan, dan laporan tidak
// pernah selisih. Data ini hanya contoh pembuka: pengunjung bisa menambah, mengubah, dan menghapus
// transaksi, dan seluruh situs menghitung ulang dari buku kas yang sama.
//
// Struktur:
//   categories  — kategori pengeluaran dengan anggaran bulanannya (metode amplop)
//   incomeCats  — kategori pemasukan
//   transactions— buku kas November 2026 { id, date, kind: 'in'|'out', cat, note, amount }
//   goals       — tujuan tabungan { id, name, target, saved, due, note }
//   bills       — tagihan rutin { id, name, amount, due (tanggal), paid }
//   history     — arus kas 5 bulan sebelumnya (agregat, untuk grafik)

export const FAMILY = {
  name: 'Keluarga Pramudya',
  city: 'Yogyakarta',
  members: 'Bima (karyawan swasta), Sari (guru & penjual daring), Nadia (14), Raka (9)',
  monthLabel: 'November 2026',
  savingsTarget: 3800000,
};

export const CATEGORIES = [
  { id: 'dapur', name: 'Dapur & Belanja', icon: '🛒', budget: 3200000, color: '#e07a3f' },
  { id: 'transportasi', name: 'Transportasi', icon: '🛵', budget: 900000, color: '#4f7dd1' },
  { id: 'tagihan', name: 'Tagihan & Utilitas', icon: '💡', budget: 1450000, color: '#d1a94f' },
  { id: 'pendidikan', name: 'Pendidikan', icon: '🎓', budget: 1600000, color: '#7a5fd0' },
  { id: 'kesehatan', name: 'Kesehatan', icon: '🩺', budget: 600000, color: '#d14f6e' },
  { id: 'rumah', name: 'Rumah & Perawatan', icon: '🏠', budget: 750000, color: '#4fae8a' },
  { id: 'hiburan', name: 'Hiburan & Makan di Luar', icon: '🍜', budget: 800000, color: '#c65fd0' },
  { id: 'pribadi', name: 'Pakaian & Pribadi', icon: '👕', budget: 500000, color: '#5f9fd0' },
  { id: 'sosial', name: 'Sosial & Hadiah', icon: '🎁', budget: 400000, color: '#8aa84f' },
  { id: 'lainnya', name: 'Lainnya', icon: '📦', budget: 300000, color: '#8a8a8a' },
];

export const INCOME_CATS = [
  { id: 'gaji', name: 'Gaji' },
  { id: 'usaha', name: 'Usaha Sampingan' },
  { id: 'lain', name: 'Pemasukan Lain' },
];

export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', kind: 'in', cat: 'gaji', note: 'Gaji Bima — November', amount: 8750000 },
  { id: 't02', date: '2026-11-01', kind: 'in', cat: 'gaji', note: 'Gaji Sari — November', amount: 4200000 },
  { id: 't03', date: '2026-11-02', kind: 'out', cat: 'dapur', note: 'Belanja bulanan di Superindo', amount: 865000 },
  { id: 't04', date: '2026-11-02', kind: 'out', cat: 'transportasi', note: 'BBM motor + mobil', amount: 300000 },
  { id: 't05', date: '2026-11-03', kind: 'out', cat: 'tagihan', note: 'Token listrik PLN', amount: 400000 },
  { id: 't06', date: '2026-11-04', kind: 'out', cat: 'dapur', note: 'Sayur & lauk Pasar Beringharjo', amount: 212000 },
  { id: 't07', date: '2026-11-05', kind: 'out', cat: 'pendidikan', note: 'Les matematika Nadia', amount: 350000 },
  { id: 't08', date: '2026-11-06', kind: 'out', cat: 'hiburan', note: 'Makan bakso keluarga di Malioboro', amount: 168000 },
  { id: 't09', date: '2026-11-07', kind: 'out', cat: 'rumah', note: 'Perbaiki keran & beli lampu', amount: 235000 },
  { id: 't10', date: '2026-11-08', kind: 'out', cat: 'dapur', note: 'Beras 25 kg + minyak goreng', amount: 428000 },
  { id: 't11', date: '2026-11-09', kind: 'out', cat: 'kesehatan', note: 'Vitamin & obat warung', amount: 96000 },
  { id: 't12', date: '2026-11-10', kind: 'out', cat: 'pendidikan', note: 'SPP Nadia', amount: 750000 },
  { id: 't13', date: '2026-11-10', kind: 'out', cat: 'pendidikan', note: 'SPP Raka', amount: 550000 },
  { id: 't14', date: '2026-11-11', kind: 'out', cat: 'transportasi', note: 'Servis motor + ganti oli', amount: 385000 },
  { id: 't15', date: '2026-11-12', kind: 'out', cat: 'dapur', note: 'Belanja mingguan', amount: 356000 },
  { id: 't16', date: '2026-11-13', kind: 'out', cat: 'pribadi', note: 'Seragam & sepatu Raka', amount: 289000 },
  { id: 't17', date: '2026-11-14', kind: 'out', cat: 'sosial', note: 'Kado ulang tahun keponakan', amount: 150000 },
  { id: 't18', date: '2026-11-15', kind: 'in', cat: 'usaha', note: 'Hasil jualan daring Sari', amount: 1350000 },
  { id: 't19', date: '2026-11-15', kind: 'out', cat: 'tagihan', note: 'Langganan streaming keluarga', amount: 186000 },
  { id: 't20', date: '2026-11-16', kind: 'out', cat: 'hiburan', note: 'Nonton bioskop berempat', amount: 220000 },
  { id: 't21', date: '2026-11-17', kind: 'out', cat: 'dapur', note: 'Belanja mingguan + buah', amount: 402000 },
  { id: 't22', date: '2026-11-18', kind: 'out', cat: 'transportasi', note: 'BBM + parkir', amount: 275000 },
  { id: 't23', date: '2026-11-19', kind: 'out', cat: 'kesehatan', note: 'Periksa gigi Raka', amount: 250000 },
  { id: 't24', date: '2026-11-20', kind: 'out', cat: 'tagihan', note: 'Listrik PLN pascabayar', amount: 285000 },
  { id: 't25', date: '2026-11-21', kind: 'out', cat: 'rumah', note: 'Gas LPG 2 tabung + galon', amount: 118000 },
  { id: 't26', date: '2026-11-22', kind: 'out', cat: 'hiburan', note: 'Jajan & kopi akhir pekan', amount: 134000 },
  { id: 't27', date: '2026-11-23', kind: 'out', cat: 'dapur', note: 'Belanja mingguan', amount: 341000 },
  { id: 't28', date: '2026-11-24', kind: 'out', cat: 'sosial', note: 'Iuran RT & arisan', amount: 200000 },
  { id: 't29', date: '2026-11-25', kind: 'out', cat: 'tagihan', note: 'Air PDAM', amount: 142000 },
  { id: 't30', date: '2026-11-26', kind: 'out', cat: 'transportasi', note: 'Tambal ban + BBM', amount: 168000 },
  { id: 't31', date: '2026-11-27', kind: 'out', cat: 'lainnya', note: 'Fotokopi & alat tulis anak', amount: 74000 },
  { id: 't32', date: '2026-11-28', kind: 'out', cat: 'pribadi', note: 'Potong rambut keluarga', amount: 120000 },
];

export const GOALS = [
  { id: 'g1', name: 'Dana Darurat', target: 30000000, saved: 18450000, due: 'Des 2027', note: 'Target 6× pengeluaran bulanan' },
  { id: 'g2', name: 'Liburan ke Bali', target: 12000000, saved: 4750000, due: 'Jun 2027', note: 'Berempat, 4 hari 3 malam' },
  { id: 'g3', name: 'Laptop Nadia', target: 6500000, saved: 5200000, due: 'Jan 2027', note: 'Untuk sekolah & les daring' },
  { id: 'g4', name: 'DP Rumah', target: 150000000, saved: 42000000, due: '2030', note: 'Tabungan jangka panjang' },
];

export const BILLS = [
  { id: 'b1', name: 'SPP Nadia', amount: 750000, due: 10, paid: true },
  { id: 'b2', name: 'SPP Raka', amount: 550000, due: 10, paid: true },
  { id: 'b3', name: 'Streaming keluarga', amount: 186000, due: 15, paid: true },
  { id: 'b4', name: 'Listrik PLN', amount: 685000, due: 20, paid: true },
  { id: 'b5', name: 'Air PDAM', amount: 142000, due: 25, paid: true },
  { id: 'b6', name: 'Cicilan motor', amount: 1150000, due: 27, paid: false },
  { id: 'b7', name: 'Internet rumah', amount: 349000, due: 28, paid: false },
  { id: 'b8', name: 'BPJS Kesehatan', amount: 420000, due: 30, paid: false },
];

// Arus kas lima bulan sebelumnya (agregat) — November dihitung langsung dari buku kas.
export const HISTORY = [
  { month: 'Jun', income: 12950000, expense: 9410000 },
  { month: 'Jul', income: 13100000, expense: 10280000 },
  { month: 'Agu', income: 13050000, expense: 9875000 },
  { month: 'Sep', income: 13800000, expense: 10120000 },
  { month: 'Okt', income: 13950000, expense: 9960000 },
];
