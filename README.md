# Mylaundry Productivity

Web Aplikasi Manajemen Produktivitas dan Operasional Laundry (`mylaundry-productivity`).

## Fitur Utama

- **Ringkasan Produktivitas**: KPI volume harian (kg), batch aktif, utilisasi mesin, ketepatan SLA, dan panel prioritas/bottleneck.
- **Alur Produksi (Kanban 6 Tahap)**: Antrean → Cuci → Kering → Setrika & Lipat → Quality Check → Siap Diambil, lengkap dengan filter layanan, assignment staf, dan target SLA.
- **Manajemen Mesin & Utilisasi**: Monitoring Washer, Dryer, dan Boiler Setrika Uap beserta siklus dan status maintenance.
- **Tim, Shift & Checklist SOP**: Leaderboard produktivitas operator dan checklist SOP operasional harian.
- **Inventaris Bahan Habis Pakai**: Pemantauan stok deterjen, parfum, pelembut, dan kemasan dengan peringatan stok menipis.
- **Laporan & Export CSV**: Ringkasan volume per layanan dan unduh data produksi ke CSV.

## Environment Variables

Salin `.env.example` menjadi `.env.local`:

```env
AUTH_SECRET=ganti-dengan-random-string-minimal-32-karakter
MANAGER_PIN=123456
OPERATOR_PIN=112233
DATABASE_URL=
NEXT_PUBLIC_OUTLET_NAME=Mylaundry.id - Outlet Utama
```

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.
