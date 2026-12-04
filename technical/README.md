# Bentora ThermoBox — Technical Research Handoff

## Tujuan paket
Paket ini adalah single source of truth untuk Anggota Technical Research → Web Integrator

Web tidak boleh hardcode angka teknis yang berbeda dari `params.json`

## File
- `params.json` — angka dan status parameter
- `params.schema.json` — kontrak validasi struktur JSON
- `simulator.js` — engine simulasi transparan
- `validation_cases.json` — test cases untuk QA
- `DATA_DICTIONARY.csv` — kamus angka untuk tim
- `AUDIT_CONFLICTS.csv` — konflik angka yang harus dihindari
- `TECHNICAL_AUDIT.md` — reasoning dan rekomendasi

## Aturan tampilan wajib
1. Semua target yang belum diuji diberi badge **Target**
2. Semua nilai model diberi badge **Estimasi Simulasi**
3. Jangan menampilkan “3–5 sesi/charge” sebagai hasil performa
4. Jangan menampilkan “10–15 menit tercapai” sebagai hasil pengujian
5. Jika model tidak feasible, UI harus menunjukkan warning bukan menyembunyikannya
6. Disclaimer simulator harus terlihat tanpa scroll sesuai acceptance criteria dokumen kelompok

## Kontrak ke web integrator
Pseudo flow:

```js
const params = await fetch('/params.json').then(r => r.json())
const result = simulateHeating({
  ...params.simulation_default,
  battery_wh: params.hardware.battery_wh
})
```

Panel user boleh mengubah:
- food mass
- start temperature
- target temperature
- heater power
- duration

Panel advanced:
- efficiency
- specific heat
- ambient temperature

Hardware baseline dari PRD tidak diedit diam-diam oleh web

## Acceptance criteria
- JSON load tanpa error
- struktur lolos schema
- output BASE_CURRENT sesuai `validation_cases.json`
- warning muncul untuk konfigurasi baseline saat target tidak didukung
- label target/asumsi/estimasi terlihat
- tidak ada klaim physical validation

## Engineering × Finance layer
Tambahan:
- `COST_FEASIBILITY_AUDIT.md` — hubungan perubahan spesifikasi dengan COGS
- `ENGINEERING_FINANCE_DECISION_MATRIX.csv` — opsi keputusan produk
- `web_ui_contract.json` — badge, warning, dan disclaimer wajib untuk web

Prinsip penting: **engineering change = financial revalidation**
