# Peta Gaji Dunia: Gaji 322 Pekerjaan di 163 Negara

[English](README.md) · **Bahasa Indonesia**

Dashboard interaktif untuk siapa saja yang ingin tahu berapa gaji sebuah pekerjaan di negara lain, atau bagaimana gaji di satu negara dibandingkan dengan negara lain. Isinya 322 pekerjaan dalam 19 sektor di 163 negara yang punya data gaji resmi, ditambah 19 negara yang hanya melaporkan upah minimum. Setiap angka bisa ditampilkan per bulan atau per tahun, dalam dolar AS, dolar PPP (daya beli), atau mata uang negara itu sendiri.

**[Buka dashboard](https://febrianggi.github.io/world-salary-map/)**

![Tampilan ringkasan: peta dunia bertitik (dithered) rata-rata gaji bulanan](docs/screenshot.png)

## Temuan utama

- Dari 153 negara dengan data tahun 2015 ke atas, median **rata-rata gaji bulanan karyawan adalah US$ 638**.
- Median per benua berkisar dari **US$ 206 di Afrika** (38 negara) sampai **US$ 2.629 di Eropa** (40 negara), hampir 13 kali lipat. Amerika Utara & Tengah US$ 896, Oseania US$ 731, Amerika Selatan US$ 563, dan Asia US$ 501.
- Dokter spesialis berada di puncak median estimasi antarnegara: dokter spesialis jantung (US$ 3.294 per bulan), radiologi (US$ 3.016), dan bedah (US$ 2.986). Tukang roti (US$ 338), petugas laundry (US$ 339), dan petugas housekeeping (US$ 354) berada di bawah.
- Median **kesenjangan gaji pria dan wanita** (tanpa penyesuaian) antarnegara adalah **16,7%**.
- **Indonesia:** rata-rata gaji karyawan Rp 2,86 juta per bulan pada 2024 (ILO, dari Sakernas); pria Rp 3,09 juta, wanita Rp 2,42 juta, selisih 21,7%. BPS mencatat Rp 3,42 juta untuk Agustus 2026.
- **UMP 2027** berkisar dari Rp 2.602.441 (Nusa Tenggara Timur) sampai Rp 6.136.941 (DKI Jakarta). Di 26 dari 38 provinsi, UMP 2027 lebih tinggi daripada rata-rata upah buruh nasional Agustus 2026.

## Isi dashboard

| Tab | Isi |
|---|---|
| **Ringkasan** | Angka utama wilayah terpilih, satu kalimat ringkasan, peta dunia (**Rata-rata**, **Per pekerjaan**, atau **Upah minimum**), pekerjaan bergaji tertinggi dan terendah, gaji per kelompok jabatan ISCO-08, serta median per benua, negara, atau sektor |
| **Pekerjaan** | Tabel 322 pekerjaan dengan pencarian (nama Indonesia atau Inggris), filter (**Sektor**, **Kelompok ISCO**, **Pendidikan (AS)**, **Tren & AI**), pengurutan, dan unduhan **CSV**. Klik baris untuk membuka panel detail |
| Panel detail | Deskripsi, kode ISCO-08 dan SOC, angka gaji beserta rentangnya, **Cara angka ini dihitung**, **Perbandingan antarnegara**, **Data resmi acuan** (sebaran resmi AS dan Inggris), proyeksi AS 2025–35, pendidikan dan pelatihan tipikal, paparan AI, tag tren WEF, dan keterampilan |
| **Negara** | Tabel semua negara yang bisa diurutkan (rata-rata gaji, upah minimum, rasio upah minimum terhadap rata-rata, kesenjangan gender, metode), lalu profil per negara |
| **Sektor** | 19 kartu sektor dengan median gaji pekerjaannya, daftar pekerjaan sektor terpilih, dan rata-rata gaji per sektor ekonomi ISIC Rev.4 |
| **Indonesia** | UMP 2027 di 38 provinsi dibandingkan rata-rata upah BPS, gaji per kelompok jabatan dan per sektor dalam Rupiah, serta 20 estimasi tertinggi |
| **Metodologi & Sumber** | Rumus estimasi, keterbatasan, sumber dan lisensi, serta tautan file data |

Filter di bagian atas berlaku untuk semua tab: **Benua**, **Negara**, **Periode** (**Bulanan**, **Tahunan**), dan **Mata uang** (**USD**, **PPP $**, atau **Lokal** setelah memilih satu negara). Tombol **Salin tautan** menyalin tautan yang membuka tampilan yang sama.

## Cara membaca grafik dan indikator

- **Batang penuh adalah data resmi; batang bertitik (dithered) adalah estimasi model.** Kunci di atas grafik batang mengulang aturan ini, dan lencana **Resmi BLS**, **Resmi ONS**, **Estimasi**, serta **Median estimasi** menandai setiap angka di panel detail.
- **Di peta, makin rapat titiknya, makin tinggi nilainya.** Tujuh tingkat itu adalah kelompok kuantil berukuran sama di area yang ditampilkan; arahkan kursor ke negara untuk nilai persisnya, dan klik untuk membuka profilnya. Abu-abu terang berarti tidak ada data.
- **Angka wilayah adalah median antarnegara** yang punya data tahun 2015 ke atas, bukan rata-rata tertimbang penduduk.
- Rentang **P25 sampai P75** adalah posisi separuh pekerja di tengah, diambil dari sebaran pekerjaan yang sama di AS dan Inggris.
- Lencana **Data 20xx** menunjukkan tahun survei negara itu; tahun sebelum 2018 ditandai sebagai data lama.
- **USD** memakai kurs pasar tahun data; **PPP $** (paritas daya beli 2021) lebih tepat untuk membandingkan daya beli.
- Di tab Indonesia, garis putus-putus menandai rata-rata upah buruh nasional dari BPS.
- Setiap grafik punya tombol **Tabel** untuk beralih ke tabel biasa.

## Sumber data dan pembaruan

| Sumber | Dipakai untuk | Lisensi |
|---|---|---|
| [ILOSTAT](https://ilostat.ilo.org/data/) (`EAR_EMTA_SEX_OCU_CUR_NB_A`, `EAR_EMTM_SEX_OCU_CUR_NB_A`, `EAR_EMTA_SEX_CUR_NB_A`, `EAR_EMTA_SEX_ECO_CUR_NB_A`, `EAR_INEE_CUR_NB_A`) | Rata-rata dan median gaji bulanan per kelompok ISCO-08, per jenis kelamin, dan per sektor ISIC; rata-rata nasional terbaru; upah minimum | CC BY 4.0 |
| [BLS OEWS, Mei 2025](https://www.bls.gov/oes/) | Rata-rata, median, persentil, dan jumlah pekerja per pekerjaan di AS | Domain publik |
| [BLS Employment Projections 2025–35](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm) | Proyeksi pertumbuhan, lowongan per tahun, pendidikan dan pelatihan tipikal | Domain publik |
| [Kategori paparan AI BLS](https://www.bls.gov/emp/publications/ai-exposure-categories.htm) | Paparan relatif terhadap AI (rendah sampai sangat tinggi) | Domain publik |
| [ONS ASHE 2026 (sementara), Table 14.7a](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/occupation4digitsoc2010ashetable14) | Gaji tahunan pekerja penuh waktu per pekerjaan (SOC 2020) di Inggris | Open Government Licence v3.0 |
| [WEF Future of Jobs Report 2025](https://www.weforum.org/publications/the-future-of-jobs-report-2025/) | Pekerjaan yang tumbuh dan menurun paling cepat, 2025–2030 | Dikutip |
| [BPS, Sakernas](https://www.bps.go.id/) | Rata-rata upah buruh Indonesia (Agustus 2025, Mei 2026, Agustus 2026) | Dikutip |
| [UMP 2027](https://katadata.co.id/berita/industri/6b18ec5e7995c/dki-jakarta-pimpin-ump-2027-ini-daftar-upah-minimum-di-38-provinsi) | SK Gubernur 38 provinsi, dihimpun Katadata (9 Des 2026) | Dikutip |

Cara memperbarui: ganti file di `data/raw/` dengan rilis terbaru berkolom sama (daftar kolom ada di bagian atas `scripts/build_data.py`), lalu jalankan `python scripts/build_data.py`. Skrip ini menulis ulang `data/data.js` dan semua file di `data/export/`. `python scripts/verify_checksums.py` memeriksa checksum per baris pada data mentah.

## Menjalankan di komputer sendiri

Dari folder utama repo:

```bash
python -m http.server 8000
# lalu buka http://localhost:8000
```

Untuk membangun ulang data atau membuat salinan dashboard dalam satu file:

```bash
python scripts/build_data.py          # data/raw -> data/data.js + data/export/
python scripts/verify_checksums.py    # baris terakhir: SEMUA COCOK
python scripts/make_standalone.py     # -> dist/peta-gaji-dunia.html
```

Cukup Python 3; tidak perlu paket tambahan.

## Struktur repo

```
index.html                   halaman dashboard
assets/css/style.css         token desain dan tata letak (tema terang dan gelap)
assets/js/app.js             logika dashboard (JavaScript biasa)
assets/fonts/                Open Sans, Space Grotesk, IBM Plex Mono (disimpan lokal, OFL)
assets/vendor/               d3 7.9.2, topojson-client 3.1.0, world-atlas 2.0.2 (1:110m)
data/data.js                 dataset yang dipakai halaman (hasil build)
data/export/                 unduhan CSV dan JSON, termasuk semua estimasi negara x pekerjaan
data/raw/                    ekstrak data mentah dari sumber resmi
scripts/build_data.py        membangun data.js dan ekspor dari data/raw
scripts/catalog_rows.py      katalog pekerjaan: sektor, kode ISCO-08 dan SOC, nama
scripts/catalog_text.py      deskripsi, keterampilan, padanan SOC 2020 Inggris, tag WEF, sektor ISIC
scripts/make_standalone.py   versi satu file HTML
scripts/verify_checksums.py  pemeriksaan checksum data/raw
docs/screenshot.png          gambar untuk README
```

## Catatan teknis

**Estimasi.** Data gaji resmi per pekerjaan yang rinci hanya ada di sedikit negara. Untuk negara lain, ILOSTAT menyediakan rata-rata gaji bulanan untuk sembilan kelompok besar ISCO-08, dan setiap pekerjaan diestimasi sebagai:

```
gaji(pekerjaan, negara) = rata-rata kelompok ISCO pekerjaan itu di negara tersebut (ILO)
                          x posisi gaji pekerjaan itu di dalam kelompoknya
                          x premi sektor yang diredam

posisi gaji = rata-rata geometrik (gaji pekerjaan / rata-rata kelompoknya) di AS (BLS) dan Inggris (ONS)
premi sektor = [(gaji sektor / rata-rata nasional di negara itu) / (rasio yang sama di AS dan Inggris)] ^ 0,5,
               dibatasi 0,75 sampai 1,35
```

Tampilan AS dan Inggris memakai angka BLS dan ONS secara langsung. Jika rincian jabatan suatu negara lebih lama daripada rata-rata nasional terbarunya, nilai disesuaikan ke tahun terbaru (hanya bila pertumbuhan tahunannya antara -20% dan +30%). Ada 14 negara tanpa rincian jabatan (misalnya Jepang, China, dan Selandia Baru) yang memakai median struktur kelompok dari negara pembanding, dengan label "struktur estimasi".

**Keterbatasan.** Estimasi menggambarkan rata-rata nasional semua karyawan, termasuk usaha kecil dan daerah, sehingga biasanya lebih rendah daripada angka lowongan di kota besar. Profesi berpasar global (pilot, dokter spesialis) cenderung ter-estimasi rendah di negara berpenghasilan rendah dan menengah. Definisi gaji (bersih atau bruto) dan tahun survei berbeda antarnegara. Proyeksi, pendidikan, dan paparan AI berasal dari data AS dan menggambarkan profesi secara umum.

**Desain.** Tampilan mengikuti sistem desain "dithered" dari typeui.sh: satu warna data di atas latar putih, dither terurut (Bayer 4x4) untuk tingkat peta dan nilai estimasi, Space Grotesk untuk judul dan angka utama, Open Sans untuk teks, dan IBM Plex Mono untuk angka. Kontras teks memenuhi WCAG AA di kedua tema, semua kontrol bisa dipakai dengan keyboard dan punya cincin fokus yang terlihat, tombol dan isian formulir setinggi minimal 44 px di layar sentuh, dan halaman tidak bergeser ke samping di lebar 390 px.

## Lisensi

Kode berlisensi MIT (lihat `LICENSE`). Data mengikuti lisensi sumbernya: ILOSTAT CC BY 4.0, BLS domain publik, ONS Open Government Licence v3.0; angka WEF, BPS, dan UMP dikutip dengan menyebut sumbernya. Font berlisensi SIL Open Font License dan pustaka di `assets/vendor/` mengikuti lisensinya masing-masing. Saat mengutip angka estimasi, tulis "Peta Gaji Dunia (World Salary Map), estimasi model berbasis ILOSTAT, BLS OEWS, dan ONS ASHE".
