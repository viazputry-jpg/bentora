# Technical Audit — Bentora ThermoBox

## Executive verdict

**Status: conceptually coherent, but current energy configuration is not yet sufficient to support the full performance claim**

Kombinasi resmi internal saat ini:
- PTC 10–20 W
- baterai Li-Po 3,7 V ±2.500 mAh ≈ 9,25 Wh
- target suhu makanan 45–55°C
- target 10–15 menit
- target 3–5 sesi/pengisian

PRD sendiri sudah benar karena menyebut target tersebut belum tervalidasi dan energy budget perlu diuji

## Baseline calculation

Asumsi simulasi:
- makanan 400 g
- 25°C → 50°C
- cp makanan 3,3 kJ/kg·K sebagai asumsi kasar
- efisiensi 70% sebagai asumsi model

Energi ideal ke makanan:
`0,4 × 3,3 × 25 = 33 kJ = 9,17 Wh`

Estimasi energi input:
`9,17 / 0,70 = 13,10 Wh`

Baterai:
`3,7 V × 2,5 Ah = 9,25 Wh`

Maka secara model sederhana, satu full cycle 400 g dari 25°C ke 50°C saja membutuhkan energi lebih besar daripada nominal baterai

Model ini bahkan optimistis karena belum memasukkan thermal mass wadah/pelat, kehilangan ke udara, variasi kontak termal, degradasi baterai, dan penurunan daya PTC saat temperatur naik

## Heating-time test

20 W selama 15 menit = 5 Wh input
Dengan efisiensi 70% ≈ 3,5 Wh ke makanan

Estimasi suhu akhir 400 g makanan dari 25°C ≈ 34,5°C

Estimasi average power minimum untuk target 50°C:
- 15 menit ≈ 52,4 W
- 10 menit ≈ 78,6 W

Angka ini bukan sizing final hardware, tetapi cukup untuk menunjukkan bahwa target 10–20 W perlu diuji ulang

## Benchmark official manufacturer

HeatsBox GO:
- battery powered
- 54 Wh battery
- 100 W maximum heating power
- 1–2 meals/charge
- up to 500–600 g food
- official source: https://heatsbox.com/pages/faq

LunchEAZE Core:
- 59,2 Wh battery
- about 2.5 hours heating per charge / one meal
- official source: https://www.luncheaze.com/specifications/

Benchmark tidak dipakai untuk meng-copy desain Bentora, hanya sebagai plausibility check bahwa 9,25 Wh + 10–20 W adalah konfigurasi yang jauh lebih kecil

## Technical decision options

### Option A — Keep hardware, redefine promise
Gunakan positioning “maintain warmth / light reheating” dengan massa lebih kecil atau suhu awal lebih tinggi

### Option B — Keep 10–15 min promise
Butuh evaluasi heater power dan battery Wh yang lebih tinggi

### Option C — Keep portability aggressively
Turunkan food mass target, delta temperature, atau sessions/charge

### Recommendation for MVP digital
Untuk UAS, **jangan ubah hardware diam-diam**
Tampilkan simulator yang jujur dan biarkan hasilnya menunjukkan gap feasibility
Itu lebih kuat secara Product Development karena mendemonstrasikan hypothesis testing dan decision making

## What must be physically validated later
- actual heater power curve vs temperature
- actual battery usable Wh under load
- cell temperature
- BMS cutoff behavior
- NTC accuracy
- thermal cutoff trip
- fuse behavior
- food temperature curve at multiple masses
- bottom/top food temperature uniformity
- outer surface temperature
- leak/moisture ingress
- charging time and charge temperature
- repeat-cycle performance
