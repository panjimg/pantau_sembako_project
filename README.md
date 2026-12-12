# PantauSembako

Dashboard pemantauan harga bahan pokok di Indonesia yang responsif dan mudah dibaca, dibangun dengan **TanStack Start**, **React 19**, **Tailwind CSS**, dan **shadcn/ui**.

> **Catatan Data:** Seluruh harga dan pergerakan komoditas pada aplikasi ini merupakan **data ilustrasi ("Pratinjau data")** dan belum terhubung ke sumber harga resmi pemerintah.

---

## Fitur Utama

- **Cakupan Wilayah Lengkap (49 Wilayah)**
  - **Nasional**: Rata-rata Nasional (`nasional`).
  - **38 Provinsi** yang dikelompokkan per pulau: Sumatera (10), Jawa (6), Bali & Nusa Tenggara (3), Kalimantan (5), Sulawesi (6), Maluku (2), dan Papua (6).
  - **10 Kota Besar**: Jakarta Selatan, Bandung, Surabaya, Semarang, Medan, Makassar, Denpasar, Balikpapan, Palembang, dan Jayapura (masing-masing terhubung ke provinsi induknya).
- **Pemilih Wilayah Responsif (`RegionCombobox`)**
  - Kolom pencarian instan dan pengelompokan per pulau menggunakan `Popover` + `Command` di desktop.
  - Otomatis tampil sebagai *bottom sheet* (`Drawer`) yang ramah sentuhan di perangkat mobile.
  - Menampilkan hingga **3 wilayah terakhir dipilih** di bagian atas (*"Terakhir dipilih"*), disimpan di `localStorage`.
- **Deteksi Lokasi ("Gunakan lokasi saya")**
  - Meminta izin lokasi peramban (`navigator.geolocation`) dan mencocokkan koordinat ke provinsi terdekat menggunakan formula Haversine.
  - Menangani kasus izin ditolak, *timeout*, atau peramban tidak mendukung dengan pesan status yang jelas.
- **Pemodelan Harga Per Komoditas × Wilayah (Lazy & Memoized)**
  - Dihitung dan di-*cache* hanya saat pasangan wilayah dan komoditas dibutuhkan (`factorCache` dan `priceCache`), tanpa menghasilkan seluruh kombinasi di awal.
  - Mempertimbangkan biaya logistik wilayah timur (Maluku, Papua, NTT) terutama untuk beras, minyak, dan daging, diskon daerah sentra produksi (seperti cabai di Jawa Barat/Jawa Tengah dan bawang merah di Jawa Tengah/NTB), serta variasi deterministik ter-seed.
- **Perbandingan Antarwilayah (`CompareDialog`)**
  - Bandingkan hingga **4 wilayah** sekaligus melalui combobox yang sama.
  - Tabel peringkat dari termurah ke termahal dengan penanda **Termurah** dan **Termahal**, lengkap dengan selisih terhadap rata-rata nasional.
  - Grafik garis multi-wilayah untuk rentang waktu aktif (`7 hari`, `30 hari`, `3 bulan`, `1 tahun`).
- **Peringkat Provinsi & Peta Harga Relatif Indonesia**
  - Menampilkan **5 Provinsi Termurah** dan **5 Provinsi Termahal** untuk komoditas yang dipilih.
  - Peta interaktif sederhana 38 provinsi yang diwarnai berdasarkan selisih harga relatif terhadap rata-rata nasional.
- **Daftar Harga, Pencarian, Filter & Kalkulator Belanja**
  - Filter berdasarkan status harga (`Semua`, `Naik`, `Turun`, `Stabil`, `Favorit`), kategori, kata kunci, dan pengurutan (`Nama A–Z`, `Termurah`, `Termahal`, `Kenaikan terbesar`, `Penurunan terbesar`).
  - Kalkulator belanja harian/mingguan beserta proyeksi tren 4 minggu.
- **Sinkronisasi URL**
  - Status dashboard disinkronkan ke query parameter URL menggunakan `id`/slug wilayah (tanpa spasi), misalnya `/?wilayah=jawa-barat&komoditas=cabai-merah`.

---

## Parameter URL

| Parameter | Contoh | Keterangan |
| --- | --- | --- |
| `wilayah` | `jawa-barat` | ID/slug wilayah aktif (default: `nasional`) |
| `komoditas` | `beras-medium` | ID komoditas terpilih pada grafik & peringkat provinsi |
| `rentang` | `30 hari` | Rentang grafik (`7 hari`, `30 hari`, `3 bulan`, `1 tahun`) |
| `filter` | `Naik` | Filter perubahan harga (`Semua`, `Naik`, `Turun`, `Stabil`, `Favorit`) |
| `kategori` | `Bumbu` | Filter kategori komoditas |
| `urutkan` | `Termurah` | Aturan pengurutan tabel harga |
| `q` | `cabai` | Kata kunci pencarian komoditas |

---

## Struktur Modul Utama

```text
src/
├── components/
│   ├── dashboard/
│   │   ├── RegionCombobox.tsx     # Combobox pencarian wilayah (Popover / mobile Drawer)
│   │   ├── ProvinceRankings.tsx   # 5 provinsi termurah/termahal & peta harga Indonesia
│   │   ├── CompareDialog.tsx      # Dialog perbandingan hingga 4 wilayah + grafik garis
│   │   ├── Header.tsx             # Header navigasi & pemilih wilayah desktop
│   │   ├── DashboardIntro.tsx     # Hero section, badge Pratinjau data & tombol lokasi
│   │   ├── TrendChart.tsx         # Grafik tren harga komoditas terpilih
│   │   ├── PriceTable.tsx         # Tabel komoditas dengan filter, pencarian & urutkan
│   │   ├── ShoppingCalculator.tsx # Kalkulator estimasi belanja
│   │   └── ...
│   └── ui/                        # Primitif shadcn/ui (popover, command, drawer, dialog, dll.)
├── hooks/
│   ├── use-recent-regions.ts      # Riwayat wilayah terakhir dipilih (localStorage)
│   ├── use-favorites.ts           # Daftar komoditas favorit
│   ├── use-shopping-list.ts       # Daftar item kalkulator belanja
│   └── use-mobile.tsx             # Deteksi viewport mobile
├── lib/
│   ├── regions.ts                 # 49 data wilayah + helper & jarak Haversine
│   ├── region-prices.ts           # Kalkulasi harga lazy & memoized per wilayah × komoditas
│   ├── market-data.ts             # Data komoditas ilustrasi & deret tren
│   ├── dashboard-search.ts        # Skema validasi query parameter URL (Zod)
│   ├── geolocation.ts             # Request lokasi & pencocokan provinsi terdekat
│   └── geolocation-messages.ts    # Pesan status geolocation
├── routes/
│   └── index.tsx                  # Halaman utama dashboard (/)
└── test/
    ├── regions.test.ts            # Uji 38 provinsi, keunikan ID, harga antarwilayah & URL
    ├── market-data.test.tsx       # Uji data pasar, filter, validasi URL & badge
    └── ...
```

---

## Pengembangan Lokal

Pastikan **Node.js** dan **npm** sudah terpasang.

```sh
# 1. Instal dependensi
npm install

# 2. Jalankan server pengembangan
npm run dev

# 3. Jalankan unit test (Vitest)
npm test

# 4. Pemeriksaan tipe TypeScript
npx tsc --noEmit

# 5. Build produksi
npm run build
```

### Skrip Lainnya

- `npm run lint` — menjalankan ESLint pada proyek.
- `npm run format` — memformat kode dengan Prettier.
- `npm run preview` — pratinjau hasil build produksi secara lokal.
