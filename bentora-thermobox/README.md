# Bentora ThermoBox — Web Interaktif

Landing page + 2 halaman interaktif untuk produk **Bentora ThermoBox** (self-heating lunch box):

- **Rakit & Bongkar** — viewer 3D (Three.js) untuk membedah tiap komponen.
- **Simulasi Pemanasan** — animasi cara kerja heater polyimide + progress bar suhu & waktu.

Situs ini **statis** (HTML/CSS/JS murni, tanpa build step). Three.js dan font Poppins/Inter sudah di-*vendor* di dalam repo, jadi tidak bergantung pada CDN.

## Struktur folder

```
bentora-thermobox/
├── index.html          # halaman utama (landing + viewer + simulasi)
├── css/styles.css      # seluruh style + @font-face
├── js/
│   ├── three.min.js    # library Three.js (r128)
│   ├── viewer.js       # scene 3D (model, explode/assemble, tooltip)
│   ├── scroll-hero.js  # homepage: ThermoBox muter + exploded mengikuti scroll
│   ├── GLTFLoader.js   # loader .glb (Three.js r128 examples)
│   ├── RoomEnvironment.js # lighting environment (Three.js r128 examples)
│   └── app.js          # navigasi halaman + logika simulasi
├── assets/             # gambar produk + bentora_thermobox.glb (model 3D dari Blender)
└── fonts/              # Poppins & Inter (.woff2)
```

## Menjalankan di lokal

Cukup buka `index.html` lewat sebuah server statis kecil (bukan klik dua kali, agar file JS/CSS termuat benar):

```bash
# salah satu saja
npx serve .
# atau
python -m http.server 8000
```
Lalu buka `http://localhost:8000`.

---

## 1) Push ke GitHub

Pastikan sudah install **Git** dan punya akun GitHub.

```bash
cd bentora-thermobox
git init
git add .
git commit -m "Bentora ThermoBox interactive site"
git branch -M main
```

Buat repository **kosong** baru di GitHub (tanpa README), salin URL-nya, lalu:

```bash
git remote add origin https://github.com/USERNAME/bentora-thermobox.git
git push -u origin main
```

> Lebih suka klik-klik? Pakai **GitHub Desktop**: File → Add Local Repository → pilih folder ini → Publish repository.

## 2) Deploy ke Vercel

1. Buka https://vercel.com dan **login pakai GitHub**.
2. Klik **Add New… → Project**.
3. **Import** repository `bentora-thermobox`.
4. Di halaman konfigurasi:
   - **Framework Preset:** `Other`
   - **Build Command:** kosongkan
   - **Output Directory:** kosongkan (biarkan default / `./`)
   - **Root Directory:** `./`
5. Klik **Deploy**. Tunggu beberapa detik → dapat URL `https://nama-proyek.vercel.app`.

Setelah ini, **setiap `git push` ke branch `main` akan otomatis men-deploy ulang** situsnya.

### Catatan
- Tidak perlu file konfigurasi (`vercel.json`) karena ini situs statis murni.
- Kalau mau domain sendiri: Project → Settings → Domains.
- Angka suhu/waktu pada simulasi adalah **estimasi model**, bukan hasil uji prototipe. Semua angka teknis ada di `js/params.js` (baseline: baterai 3S 11,1 V 5500 mAh = 61,05 Wh; heater film polyimide 12 V ±60 W).
