# Peta Gaji Dunia: Gaji 322 Pekerjaan di 163 Negara dan Risiko AI Menuju 2029

[English](README.md) · **Bahasa Indonesia**

Dashboard terbuka dua bahasa (Indonesia dan Inggris) untuk siapa pun yang ingin tahu berapa gaji sebuah pekerjaan di negara lain, bagaimana gaji di satu negara dibanding dunia, dan pekerjaan mana yang paling dan paling kecil kemungkinannya diambil alih mesin dan AI hingga 2029. Cakupannya 322 pekerjaan dalam 19 sektor dan 163 negara yang memiliki data gaji resmi, ditambah 19 negara lain yang hanya melaporkan upah minimum. Setiap angka gaji bisa ditampilkan per bulan atau per tahun, dalam dolar AS, dolar PPP (daya beli), atau mata uang negara itu sendiri.

- **Dashboard interaktif (ID/EN):** https://gregopradana-ship-it.github.io/World-Salary-Map/
- **Repositori:** https://github.com/gregopradana-ship-it/World-Salary-Map

![Ringkasan Peta Gaji Dunia dalam bahasa Indonesia: peta dunia bertitik untuk rata-rata gaji bulanan](docs/screenshot.png)

## Mengapa analisis ini dibuat

Perbandingan gaji di internet biasanya berasal dari iklan lowongan atau survei isian sendiri di segelintir negara kaya. Statistik resmi mencakup jauh lebih banyak negara, tetapi hanya untuk kelompok jabatan yang luas. Di saat yang sama, perbincangan publik tentang AI penuh klaim yakin seperti "pertanian dan kesehatan tidak akan pernah tergantikan AI" yang jarang diuji dengan data.

Repositori ini menggabungkan statistik gaji resmi dengan ukuran risiko otomatisasi dari jurnal bereviu sejawat untuk menjawab lima pertanyaan:

1. Berapa gaji 322 pekerjaan di 163 negara, dan bagaimana perbandingannya antarbenua?
2. Pekerjaan mana yang berpeluang tinggi (> 70%) terkomputerisasi, dan apakah bukti terbaru 2025 sampai 2035 mendukungnya?
3. Pekerjaan mana yang kecil kemungkinannya tergantikan AI hingga 2029, dan apa buktinya?
4. Apakah klaim publik bahwa seluruh sektor (pertanian, kesehatan, pendidikan, kreatif) aman dari AI didukung data?
5. Seberapa cemas pekerja di Indonesia dan negara lain, dan apakah publik sepakat dengan pakar AI?

### Landasan jurnal bereviu sejawat

Bagian AI dashboard ini bertumpu pada delapan artikel di jurnal berindeks internasional:

- **Mengapa memakai ambang > 70% dan peluang per pekerjaan:** Frey & Osborne (2017) memperkirakan peluang komputerisasi 702 pekerjaan di AS dan menyebut pekerjaan di atas 0,70 sebagai berisiko tinggi, dengan cakrawala satu sampai dua dekade sejak 2013, sehingga mencakup 2029 ([Technological Forecasting and Social Change, 114, 254-280](https://doi.org/10.1016/j.techfore.2016.08.019)).
- **Mengapa AI generatif diukur terpisah:** Eloundou dkk. (2024) menilai seberapa banyak pekerjaan dalam tiap jabatan yang bisa dipercepat model bahasa besar ([Science, 384(6702), 1306-1308](https://doi.org/10.1126/science.adj0998)). Ukuran paparan ini melengkapi Frey & Osborne yang disusun sebelum ada AI generatif.
- **Mengapa "risiko tinggi" tidak dibaca sebagai "pasti hilang":** Arntz, Gregory & Zierahn (2017) menunjukkan ukuran tingkat pekerjaan melebih-lebihkan risiko dibanding ukuran tingkat tugas ([Economics Letters, 159, 157-160](https://doi.org/10.1016/j.econlet.2017.07.001)). Autor (2015) menjelaskan mengapa otomatisasi juga melengkapi kerja manusia ([Journal of Economic Perspectives, 29(3), 3-30](https://doi.org/10.1257/jep.29.3.3)), Acemoglu & Restrepo (2019) menunjukkan teknologi menciptakan tugas baru sambil menggusur tugas lama ([Journal of Economic Perspectives, 33(2), 3-30](https://doi.org/10.1257/jep.33.2.3)), dan Brynjolfsson, Mitchell & Rock (2018) menemukan hampir setiap pekerjaan punya sebagian tugas yang bisa dipelajari mesin, tetapi jarang seluruhnya ([AEA Papers and Proceedings, 108, 43-47](https://doi.org/10.1257/pandp.20181019)).
- **Mengapa pertanian dan kesehatan diberi konteks sendiri:** Marinoudi dkk. (2019) menunjukkan bahwa robot dan mesin, bukan AI generatif, yang mengubah kerja di ladang ([Biosystems Engineering, 184, 111-121](https://doi.org/10.1016/j.biosystemseng.2019.06.013)). Topol (2019) menggambarkan AI di kedokteran sebagai alat bantu membaca citra dan data klinis, sementara keputusan dan perawatan tetap pada tenaga kesehatan ([Nature Medicine, 25(1), 44-56](https://doi.org/10.1038/s41591-018-0300-7)).

## Temuan utama

### Gaji

- Di 153 negara yang punya data tahun 2015 ke atas, median **rata-rata gaji bulanan karyawan adalah US$ 638**.
- Median per benua berkisar dari **US$ 206 di Afrika** sampai **US$ 2.629 di Eropa**, hampir 13 kali lipat. Amerika Utara dan Tengah US$ 896, Oseania US$ 731, Amerika Selatan US$ 563, dan Asia US$ 501.
- Dokter spesialis berada di puncak median estimasi antarnegara: dokter spesialis jantung (US$ 3.294 per bulan), radiologi (US$ 3.016), dan bedah (US$ 2.986). Tukang roti (US$ 338), petugas laundry (US$ 339), dan petugas housekeeping (US$ 354) berada di urutan terbawah.
- Median **kesenjangan gaji gender yang belum disesuaikan** antarnegara adalah **16,7%**.
- **Indonesia:** rata-rata gaji karyawan Rp 2,86 juta per bulan pada 2024 (ILO, dari Sakernas); pria Rp 3,09 juta, wanita Rp 2,42 juta, selisih 21,7%. BPS mencatat Rp 3,42 juta untuk Agustus 2026. **UMP 2027** berkisar dari Rp 2.602.441 (Nusa Tenggara Timur) sampai Rp 6.136.941 (DKI Jakarta), dan di 26 dari 38 provinsi UMP 2027 lebih tinggi dari rata-rata upah buruh nasional Agustus 2026.

### Risiko AI menuju 2029

- **97 dari 319 pekerjaan yang punya padanan (30%) berpeluang terkomputerisasi di atas 70%.** Pekerjaan ini menampung 40,8% dari 122 juta pekerjaan AS dalam katalog ini. Yang tertinggi adalah underwriter asuransi, konsultan pajak, petugas entri data, telemarketer, dan agen kargo (semuanya 99%).
- **25 dari 97 pekerjaan itu didukung minimal dua bukti terkini** (proyeksi BLS 2025-35 turun, tag "menurun" WEF 2025, atau paparan AI tinggi). Sebagian besar adalah pekerjaan kantor, administrasi, dan penjualan: petugas entri data, underwriter, telemarketer, sekretaris hukum, analis kredit, penilai klaim asuransi, teller bank, staf pembukuan, kasir, staf penggajian, sekretaris, resepsionis, akuntan, paralegal, dan pramuniaga, di antaranya. Daftar lengkapnya ada di [`data/export/risiko_ai_pekerjaan.csv`](data/export/risiko_ai_pekerjaan.csv).
- **20 pekerjaan lolos keempat uji ketahanan AI** (peluang < 30%, paparan LLM < 30%, paparan AI BLS rendah atau sedang, dan proyeksi lapangan kerja AS tidak turun): dokter spesialis bedah, dokter spesialis anestesi, dokter gigi, asisten dokter, perawat vokasi, optometris, radiografer, paramedis, mandor konstruksi, teknisi listrik bangunan, teknisi jaringan listrik, pilot, nakhoda, kepala koki, petugas pemadam kebakaran, pelatih olahraga, instruktur kebugaran, penata rambut, ahli perawatan kulit, dan teknisi elektromedis. Kesamaannya: kerja fisik di tempat yang tidak teratur, keputusan cepat dengan risiko keselamatan, atau sentuhan langsung dengan orang.

### Benarkah sektor "kebal AI" itu kebal?

Tiap sektor dinilai dengan tiga sinyal terpisah dari median pekerjaannya: paparan AI generatif, peluang otomatisasi, dan permintaan tenaga kerja sampai 2035. Klaim **didukung** bila minimal dua sinyal baik dan tidak ada sinyal buruk, dan **tidak didukung** bila minimal dua sinyal buruk. Tabel berikut memuat sektor yang disebut aman dari AI oleh judul media Indonesia.

| Sektor | Judul yang menyebut aman (dari 25) | AI generatif | Otomatisasi | Permintaan s.d. 2035 | Kesimpulan |
|---|---:|---|---|---|---|
| Kesehatan & Medis | 11 | sedang (30%) | rendah (median 0,9%) | naik (AS +11,4%) | **Didukung data** |
| Media, Seni & Industri Kreatif | 11 | sedang (43%) | rendah (4%) | melemah (AS +1,4%, WEF menurun) | Sebagian benar |
| Pendidikan | 8 | sedang (37%) | rendah (1%) | naik (WEF tumbuh) | **Didukung data** |
| Teknik & Rekayasa | 3 | tinggi (46%) | rendah (3%) | naik (AS +6,6%) | Sebagian benar |
| Hukum, Pemerintahan & Keamanan | 3 | sedang (36%) | rendah (26%) | melemah (AS +1,7%, WEF menurun) | Sebagian benar |
| Layanan Sosial & Keagamaan | 3 | sedang (36%) | rendah (2%) | naik (AS +9,1%) | **Didukung data** |
| Pertanian, Kehutanan & Perikanan | 2 | rendah (7%) | tinggi (87%) | campuran (AS -2,3%, WEF tumbuh) | Sebagian benar |
| Teknologi Informasi & Digital | 1 | tinggi (56%) | rendah (21%) | naik (AS +7,9%) | Sebagian benar |
| Bisnis, Manajemen & Administrasi | 1 | tinggi (50%) | sedang (39%) | melemah (AS +0,8%, WEF menurun) | **Tidak didukung** |
| Sains & Riset | 1 | tinggi (52%) | rendah (7%) | naik (AS +8,7%) | Sebagian benar |
| Jasa Perorangan & Kebersihan | 1 | rendah (9%) | sedang (68%) | naik (AS +3,5%) | **Didukung data** |

Klaim bahwa pertanian tidak akan tergantikan AI benar untuk AI generatif, tetapi pekerjaan ladangnya rawan mesin: 6 dari 8 pekerjaannya di atas 70%. Kesehatan adalah sektor yang paling jelas didukung data, dengan AI sebagai alat bantu. Delapan sektor lainnya, termasuk keuangan (tidak didukung: 13 dari 19 pekerjaan di atas 70%), ada di dashboard.

### Sentimen publik

- **Pew Research Center (2025):** publik AS dan pakar AI umumnya sepakat soal kasir (73% dan 73% memperkirakan jumlahnya berkurang dalam 20 tahun), tetapi publik meremehkan risiko sopir truk (33% berbanding 62% pakar) dan pengacara (23% berbanding 38%) serta lebih cemas soal guru (43% berbanding 31%).
- **Ipsos AI Monitor 2026:** 56% pekerja Indonesia memperkirakan AI akan menggantikan pekerjaan mereka dalam lima tahun, dibanding rata-rata 32 negara 35%, padahal 87% juga memperkirakan AI akan mengubah cara mereka bekerja.
- **Media Indonesia:** 18 dari 25 judul yang dikumpulkan pada 15 Desember 2026 menyebut suatu pekerjaan atau sektor aman dari AI, 4 menyebutnya berubah tetapi tidak hilang, dan 3 campuran. Pengklasifikasi kata kunci yang ditulis di Python cocok dengan pengodean manual pada 84% judul.

**Arti "menuju 2029".** Tidak ada studi di jurnal berindeks yang memberi peluang per pekerjaan khusus untuk tahun 2029. Dashboard ini memakai peluang Frey & Osborne yang cakrawalanya mencakup 2029, lalu memeriksanya dengan bukti resmi terbaru (proyeksi BLS 2025-2035 dan WEF Future of Jobs Report 2025). Peluang tinggi berarti layak secara teknis, bukan ramalan PHK.

## Cara membaca dashboard

Dashboard terbuka dalam bahasa browser. **ID / EN** di kanan atas mengganti seluruh tampilan, termasuk nama dan deskripsi pekerjaan serta nama negara, dan pilihannya diingat. Tombol bulan sabit mengganti tema terang dan gelap, dan **Salin tautan** menyalin tautan yang membuka tampilan yang sama, termasuk bahasanya.

Bilah filter berlaku untuk semua tab: **Benua**, **Negara**, **Periode** (**Bulanan**, **Tahunan**), dan **Mata uang** (**USD**, **PPP $**, atau **Lokal** setelah satu negara dipilih). Di bawah angka utama pada **Ringkasan**, tiga langkah bernomor menjelaskan cara memakai halaman.

| Tab | Isi | Cara memakai |
|---|---|---|
| **Ringkasan** | Angka gaji utama wilayah terpilih beserta ringkasannya, peta dunia, pekerjaan bergaji tertinggi dan terendah, gaji per kelompok jabatan ISCO-08, dan median per benua, negara, atau sektor | Ganti peta antara **Rata-rata**, **Per pekerjaan**, dan **Upah minimum**. Klik negara untuk membuka profilnya, atau **Lihat tab AI** untuk melompat ke hasil AI. |
| **Pekerjaan** | Ke-322 pekerjaan dengan gaji, rentang P25-P75, proyeksi AS, dan kolom **Risiko AI** (peluang beserta tag **Risiko tinggi** atau **Tahan AI**) | Cari dalam bahasa mana pun, saring dengan **Sektor**, **Kelompok ISCO**, **Pendidikan (AS)**, dan **AI & tren** (termasuk **Risiko otomatisasi > 70%** dan **Tahan AI (4 uji bukti)**), urutkan per kolom, dan unduh tabel sebagai **CSV**. Klik baris untuk panel detail. |
| **AI & Masa Depan** | Pekerjaan berisiko tinggi beserta bukti terkininya, diagram sebar otomatisasi terhadap AI generatif, 20 pekerjaan tahan AI beserta buktinya, uji klaim sektor, dan sentimen publik | Pakai **Semua > 70%** atau **Didukung ≥ 2 bukti** di atas daftar risiko. Klik batang, titik, atau kartu mana pun untuk membuka pekerjaan atau daftar pekerjaan sektornya. **Tampilkan 8 sektor lain yang tidak disebut media** membuka kartu sisanya, dan **Lihat 25 judul media** menampilkan korpus beserta tautannya. |
| **Negara** | Semua negara dengan rata-rata gaji, upah minimum, rasio upah minimum terhadap rata-rata, kesenjangan gender, dan metode | Urutkan per kolom dan klik baris untuk profil negara. |
| **Sektor** | 19 kartu sektor dengan median gaji pekerjaannya dan rata-rata gaji per kegiatan ekonomi ISIC Rev.4 | Klik kartu untuk melihat pekerjaannya dibanding rata-rata gaji wilayah. |
| **Indonesia** | UMP 2027 di 38 provinsi dibanding rata-rata upah buruh BPS, gaji per kelompok jabatan dan sektor dalam rupiah, serta 20 estimasi tertinggi | **Lihat semua pekerjaan dalam Rupiah** membuka tab Pekerjaan untuk Indonesia dalam rupiah. |
| **Metodologi & Sumber** | Metode, batasan, sumber data, daftar rujukan, glosarium, unduhan, dan lisensi | Pakai tautan di bagian atas untuk melompat ke tiap bagian. |

Panel detail pekerjaan menampilkan gaji dengan **Cara angka ini dihitung**, bagian **AI & masa depan (menuju 2029)** dengan kedua ukuran, **Tanda menurun** dan **Tanda bertahan**, perbandingan antarnegara, sebaran resmi AS dan Inggris, prospek dan persyaratan di AS, serta keterampilan. Tutup dengan tombol × atau `Esc`.

Tips membaca:

- **Isian penuh berarti data resmi; isian titik (dither) berarti estimasi model.** Keterangan di atas grafik batang mengulangi hal ini, dan lencana seperti **Resmi BLS**, **Resmi ONS**, **Estimasi**, dan **Median estimasi** menandai tiap angka.
- **Di peta, makin rapat titiknya makin tinggi nilainya.** Ketujuh tingkat adalah kelompok berukuran sama di area yang ditampilkan. Arahkan kursor ke negara untuk angka persisnya; abu-abu muda berarti tidak ada data.
- **Di diagram sebar AI,** makin ke kanan makin mudah diotomatisasi mesin atau perangkat lunak rutin, dan makin ke atas makin banyak tugas yang bisa dipercepat model bahasa. Titik biru penuh berarti risiko tinggi, cincin hijau berarti tahan AI, titik abu-abu sisanya, dan garis putus-putus menandai 70% dan 50%.
- **Di grafik opini publik,** cincin adalah publik AS dan kotak biru adalah pakar AI; garis di antaranya menunjukkan seberapa jauh beda keduanya.
- Angka wilayah adalah median antarnegara dengan data tahun 2015 ke atas, bukan rata-rata tertimbang penduduk.
- Setiap grafik punya tombol **Tabel** untuk beralih ke tabel biasa.

## Data dan metode

### Sumber data

| Kelompok | Sumber | Dipakai untuk | Lisensi |
|---|---|---|---|
| Gaji | [ILOSTAT](https://ilostat.ilo.org/data/) (`EAR_EMTA_SEX_OCU_CUR_NB_A`, `EAR_EMTM_SEX_OCU_CUR_NB_A`, `EAR_EMTA_SEX_CUR_NB_A`, `EAR_EMTA_SEX_ECO_CUR_NB_A`, `EAR_INEE_CUR_NB_A`) | Rata-rata dan median gaji bulanan per kelompok ISCO-08, per jenis kelamin, dan per sektor ISIC; rata-rata nasional terbaru; upah minimum | CC BY 4.0 |
| Gaji | [BLS OEWS, Mei 2025](https://www.bls.gov/oes/) | Rata-rata, median, persentil, dan jumlah pekerja per pekerjaan di AS | Domain publik |
| Gaji | [ONS ASHE 2026 sementara, Tabel 14.7a](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/occupation4digitsoc2010ashetable14) | Gaji tahunan pekerja penuh waktu per pekerjaan (SOC 2020) di Inggris | Open Government Licence v3.0 |
| Gaji | [BPS, Sakernas](https://www.bps.go.id/) dan [UMP 2027](https://katadata.co.id/berita/industri/6b18ec5e7995c/dki-jakarta-pimpin-ump-2027-ini-daftar-upah-minimum-di-38-provinsi) | Rata-rata upah buruh Indonesia (Agu 2025, Mei 2026, Agu 2026); SK Gubernur 38 provinsi, dihimpun Katadata (9 Des 2026) | Dikutip |
| AI | [Frey & Osborne (2017)](https://doi.org/10.1016/j.techfore.2016.08.019) | Peluang komputerisasi 702 pekerjaan | Dikutip (lampiran makalah) |
| AI | [Eloundou dkk. (2024), data GPTs-are-GPTs](https://github.com/openai/GPTs-are-GPTs) | Paparan LLM per pekerjaan (beta, penilai manusia) | MIT |
| AI | [Proyeksi Lapangan Kerja BLS 2025-35](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm) dan [kategori paparan AI BLS](https://www.bls.gov/emp/publications/ai-exposure-categories.htm) | Pertumbuhan, lowongan, pendidikan tipikal di AS; paparan AI relatif | Domain publik |
| AI | [WEF Future of Jobs Report 2025](https://www.weforum.org/publications/the-future-of-jobs-report-2025/) | Pekerjaan yang tumbuh dan menurun tercepat, 2025-2030 | Dikutip |
| Publik | [Pew Research Center (2025)](https://www.pewresearch.org/internet/2025/04/03/public-and-expert-predictions-for-ais-next-20-years/) | Publik AS (n = 5.410) dan pakar AI (n = 1.013) tentang pekerjaan yang akan berkurang karena AI | Dikutip |
| Publik | [Ipsos AI Monitor 2026](https://www.ipsos.com/en/ipsos-ai-monitor) | Pekerja di 32 negara (n = 23.532) tentang AI mengganti atau mengubah pekerjaan | Dikutip |
| Publik | [`data/raw/public_claims_media_id.csv`](data/raw/public_claims_media_id.csv) | 25 judul media daring Indonesia tentang pekerjaan dan AI, beserta kode sikap | Judul dan tautan saja |
| Peta | [Natural Earth via world-atlas](https://github.com/topojson/world-atlas) | Bentuk negara (1:110m) | Domain publik |

Ekstrak mentah ada di `data/raw/`. File ILO, BLS, dan ONS memiliki checksum per baris; 16 nilai Frey & Osborne dicek ke lampiran makalah yang terbit.

### Ringkasan alur analisis

Semua langkah berjalan di Python hanya dengan pustaka standar, di [`scripts/build_data.py`](scripts/build_data.py) dan [`scripts/ai_analysis.py`](scripts/ai_analysis.py):

1. **Data gaji resmi:** membaca rata-rata ILOSTAT untuk sembilan kelompok ISCO-08, per sektor dan jenis kelamin, serta upah minimum, dalam mata uang lokal, US$, dan PPP$.
2. **Estimasi per pekerjaan:** gaji = rata-rata kelompok ISCO di negara itu × gaji relatif pekerjaan di dalam kelompoknya (rata-rata geometrik rasio AS dari BLS dan rasio Inggris dari ONS) × premi sektor yang diredam (pangkat 0,5, dibatasi 0,75 sampai 1,35). Tampilan AS dan Inggris memakai angka BLS dan ONS langsung.
3. **Penyesuaian tahun:** bila rincian jabatan suatu negara lebih lama dari rata-rata nasional terbarunya, nilai disesuaikan ke tahun terbaru hanya jika pertumbuhan tahunannya antara -20% dan +30%. 14 negara tanpa rincian jabatan memakai struktur median negara pembanding.
4. **Agregasi wilayah:** angka benua dan dunia adalah median antarnegara dengan data tahun 2015 ke atas.
5. **Risiko otomatisasi:** setiap pekerjaan dipadankan ke 702 pekerjaan Frey & Osborne lewat tabel padanan SOC 2018 yang dicek manual (beberapa kode dirata-ratakan bila satu pekerjaan berpadanan lebih dari satu). Peluang di atas 0,70 berarti risiko tinggi. Bukti terkini: proyeksi BLS 2025-35 turun, tag menurun WEF 2025, dan paparan AI tinggi (beta LLM ≥ 0,50 atau kategori BLS tinggi atau sangat tinggi).
6. **Ketahanan AI:** pekerjaan disebut tahan AI bila peluangnya di bawah 0,30, paparan LLM (penilai manusia) di bawah 0,30, kategori AI BLS rendah atau sedang, dan proyeksi lapangan kerja AS tidak turun.
7. **Uji klaim sektor:** AI generatif rendah bila di bawah 0,30, sedang sampai 0,45, dan tinggi di atasnya (median paparan LLM); otomatisasi rendah bila di bawah 0,30 dan tinggi bila median minimal 0,70 atau minimal separuh pekerjaannya di atas 0,70; permintaan naik bila +2% atau lebih, melemah bila di bawah -2% dan WEF tidak punya pekerjaan yang tumbuh, campuran bila di bawah -2% tetapi WEF punya pekerjaan yang tumbuh, dan selain itu ditentukan oleh banyaknya pekerjaan tumbuh atau menurun menurut WEF.
8. **Sentimen publik:** angka Pew dan Ipsos disalin dari laporan resminya ke `data/raw/`. Ke-25 judul dikodekan manual (aman, berubah, campuran, terancam), lalu pengklasifikasi kata kunci di `scripts/ai_analysis.py` mengodekan ulang sebagai uji konsistensi.

## Batasan

- Estimasi gaji per pekerjaan menggambarkan rata-rata nasional semua karyawan, termasuk usaha kecil dan daerah, sehingga biasanya lebih rendah dari angka lowongan di kota besar.
- Profesi berpasar global (pilot, dokter spesialis) cenderung ter-estimasi rendah di negara berpenghasilan rendah dan menengah.
- Definisi gaji (bersih atau bruto) dan tahun survei berbeda antarnegara; data sebelum 2018 ditandai sebagai data lama.
- Peluang Frey & Osborne mengukur kelayakan teknis, bukan jumlah pekerjaan yang benar-benar hilang. Angkanya disusun pada 2013, sebelum AI generatif, dengan cakrawala satu sampai dua dekade.
- Tidak ada studi berindeks yang memberi peluang per pekerjaan khusus tahun 2029. Label "menuju 2029" berarti peluang Frey & Osborne (cakrawalanya mencakup 2029) yang diperiksa dengan bukti 2025-2035 dari BLS dan WEF.
- Ukuran tingkat pekerjaan cenderung melebih-lebihkan risiko karena tugas di dalam satu pekerjaan beragam (Arntz dkk. 2017).
- Paparan LLM bisa berarti membantu, bukan menggantikan. Angka tinggi menandai tugas yang berubah paling banyak.
- Semua ukuran AI dibangun dari tugas pekerjaan di AS (O*NET). Di Indonesia, banyak pekerjaan (misalnya pertanian) lebih sedikit memakai mesin, sehingga otomatisasi nyata bisa lebih lambat.
- Padanan kode SOC 2018 ke daftar Frey & Osborne kadang memakai kode gabungan; misalnya semua dokter spesialis memakai satu nilai "Physicians and Surgeons". Tiga pekerjaan (asisten perawat, pemasang panel surya, teknisi turbin angin) tidak punya padanan.
- Persepsi publik berasal dari survei AS (Pew) dan panel daring 32 negara (Ipsos; sampel Indonesia lebih urban dan berpendidikan). Korpus media hanya 25 judul, dikumpulkan lewat mesin pencari, dan tidak mewakili seluruh opini publik.

## Glosarium

| Istilah | Arti |
|---|---|
| ISCO-08 | Klasifikasi baku jabatan internasional dari ILO; di Indonesia padanannya KBJI 2014. Dashboard memakai 9 kelompok besarnya. |
| SOC | Standard Occupational Classification, kode pekerjaan AS (SOC 2018) dan Inggris (SOC 2020). |
| Rata-rata (mean) | Jumlah semua gaji dibagi jumlah pekerja; mudah tertarik oleh gaji yang sangat tinggi. |
| Median | Nilai tengah: separuh berada di atasnya dan separuh di bawahnya. Angka wilayah memakai median antarnegara. |
| P25 sampai P75 | Rentang tempat separuh pekerja di tengah berada (persentil ke-25 sampai ke-75). |
| PPP $ (paritas daya beli) | Dolar internasional yang menyesuaikan perbedaan harga antarnegara, sehingga daya beli bisa dibandingkan. |
| Upah minimum / UMP | Batas bawah upah yang ditetapkan pemerintah; di Indonesia ditetapkan per provinsi (UMP). |
| Kesenjangan gaji gender | Selisih rata-rata gaji pria dan wanita dibagi rata-rata pria, belum disesuaikan dengan jabatan atau jam kerja. |
| Estimasi model | Angka yang dihitung dari data resmi kelompok jabatan, bukan hasil survei langsung untuk pekerjaan itu. Ditampilkan dengan isian titik. |
| Faktor relatif | Perbandingan gaji suatu pekerjaan dengan rata-rata kelompok ISCO-nya di AS dan Inggris. |
| Premi sektor | Penyesuaian kecil saat sektor tempat pekerjaan berada membayar lebih tinggi atau lebih rendah dari rata-rata negara. |
| Kuantil | Pembagian data menjadi kelompok berukuran sama; peta memakai 7 kelompok. |
| Dither | Teknik pola titik untuk meniru gradasi dengan sedikit warna. Di peta, makin rapat makin tinggi; di grafik batang, titik berarti estimasi. |
| Peluang komputerisasi | Peluang (0 sampai 1) bahwa tugas sebuah pekerjaan secara teknis dapat dikerjakan komputer atau mesin, menurut Frey & Osborne (2017). |
| Risiko tinggi (> 70%) | Pekerjaan dengan peluang komputerisasi di atas 0,70, ambang yang dipakai Frey & Osborne untuk kategori high risk. |
| Paparan LLM (beta) | Porsi tugas pekerjaan yang bisa dipercepat setidaknya 50% dengan model bahasa besar (Eloundou dkk. 2024). Paparan tidak sama dengan tergantikan. |
| Paparan AI (BLS) | Kategori resmi BLS (Rendah sampai Sangat tinggi) tentang seberapa besar AI dapat memengaruhi tugas pekerjaan. |
| Tahan AI | Pekerjaan yang lolos empat syarat bukti sekaligus: peluang komputerisasi < 0,30, paparan LLM < 0,30, kategori AI BLS Rendah/Sedang, dan proyeksi lapangan kerja tidak turun. |
| Proyeksi BLS 2025-35 | Perkiraan resmi perubahan jumlah lapangan kerja di AS dari 2025 ke 2035. |
| Future proof | Sebutan untuk sektor atau pekerjaan yang diperkirakan tetap dibutuhkan; di sini diuji dengan data, bukan diasumsikan. |
| Analisis sikap (stance) | Mengelompokkan pernyataan publik menjadi aman, berubah, campuran, atau terancam; dilakukan manual lalu dicek dengan aturan kata kunci di Python. |

## Daftar rujukan

1. Frey, C. B., & Osborne, M. A. (2017). The future of employment: How susceptible are jobs to computerisation? *Technological Forecasting and Social Change, 114*, 254-280. https://doi.org/10.1016/j.techfore.2016.08.019
2. Eloundou, T., Manning, S., Mishkin, P., & Rock, D. (2024). GPTs are GPTs: Labor market impact potential of LLMs. *Science, 384*(6702), 1306-1308. https://doi.org/10.1126/science.adj0998
3. Arntz, M., Gregory, T., & Zierahn, U. (2017). Revisiting the risk of automation. *Economics Letters, 159*, 157-160. https://doi.org/10.1016/j.econlet.2017.07.001
4. Autor, D. H. (2015). Why are there still so many jobs? The history and future of workplace automation. *Journal of Economic Perspectives, 29*(3), 3-30. https://doi.org/10.1257/jep.29.3.3
5. Acemoglu, D., & Restrepo, P. (2019). Automation and new tasks: How technology displaces and reinstates labor. *Journal of Economic Perspectives, 33*(2), 3-30. https://doi.org/10.1257/jep.33.2.3
6. Brynjolfsson, E., Mitchell, T., & Rock, D. (2018). What can machines learn, and what does it mean for occupations and the economy? *AEA Papers and Proceedings, 108*, 43-47. https://doi.org/10.1257/pandp.20181019
7. Marinoudi, V., Sørensen, C. G., Pearson, S., & Bochtis, D. (2019). Robotics and labour in agriculture. A context consideration. *Biosystems Engineering, 184*, 111-121. https://doi.org/10.1016/j.biosystemseng.2019.06.013
8. Topol, E. J. (2019). High-performance medicine: The convergence of human and artificial intelligence. *Nature Medicine, 25*(1), 44-56. https://doi.org/10.1038/s41591-018-0300-7

## Struktur repositori

```text
.
├── index.html                      halaman dashboard
├── assets/
│   ├── css/style.css               token desain dan tata letak (tema terang dan gelap)
│   ├── js/app.js                   logika dashboard dan kedua bahasa (JavaScript biasa)
│   ├── fonts/                      Open Sans, Space Grotesk, IBM Plex Mono (lokal, OFL)
│   └── vendor/                     d3 7.9.2, topojson-client 3.1.0, world-atlas 2.0.2 (1:110m)
├── data/
│   ├── data.js                     dataset yang dipakai halaman (hasil build)
│   ├── export/                     unduhan CSV dan JSON, termasuk tabel risiko AI dan uji klaim
│   └── raw/                        ekstrak dari sumber resmi, studi, dan survei
├── scripts/
│   ├── build_data.py               membangun data.js dan semua ekspor dari data/raw
│   ├── ai_analysis.py              risiko otomatisasi, ketahanan AI, uji klaim sektor, sentimen
│   ├── catalog_rows.py             katalog pekerjaan: sektor, kode ISCO-08 dan SOC, nama
│   ├── catalog_text.py             deskripsi bahasa Indonesia, keterampilan, padanan SOC 2020 Inggris, tag WEF
│   ├── catalog_text_en.py          deskripsi dan label bahasa Inggris
│   ├── method_content.py           daftar rujukan, glosarium, dan batasan (dua bahasa)
│   ├── make_standalone.py          versi satu file HTML
│   └── verify_checksums.py         cek checksum data/raw
├── docs/
│   ├── screenshot-en.png           tangkapan layar bahasa Inggris untuk README.md
│   └── screenshot.png              tangkapan layar bahasa Indonesia untuk README ini
└── LICENSE                         Lisensi MIT untuk kode
```

## Cara mereproduksi dan menjalankan secara lokal

Jalankan semua perintah dari folder utama repositori. Python 3 sudah cukup; tidak perlu paket tambahan.

### 1. Buka dashboard

```bash
python -m http.server 8000
```

Lalu buka http://localhost:8000.

### 2. Bangun ulang data dan analisis

```bash
python scripts/build_data.py          # data/raw -> data/data.js + data/export/
python scripts/verify_checksums.py    # baris terakhir: SEMUA COCOK
python scripts/make_standalone.py     # opsional: dist/peta-gaji-dunia.html, satu file yang bisa dibuka offline
```

Untuk memperbarui sumber, ganti filenya di `data/raw/` dengan rilis terbaru berkolom sama (didokumentasikan di bagian atas `scripts/build_data.py` dan `scripts/ai_analysis.py`), lalu jalankan build lagi.

### 3. Terbitkan dengan GitHub Pages

Di pengaturan repositori, buka **Pages**, pilih **Deploy from a branch**, lalu branch `main` dan folder `/ (root)`. Halaman ini tidak butuh proses build di GitHub.

## Lisensi

Kode di repositori ini dirilis dengan [Lisensi MIT](LICENSE). Data mengikuti lisensi sumbernya: ILOSTAT CC BY 4.0, BLS domain publik, ONS Open Government Licence v3.0, dan data Eloundou dkk. MIT; Frey & Osborne, WEF, Pew, Ipsos, BPS, dan angka upah minimum dikutip beserta sumbernya. Huruf memakai SIL Open Font License dan pustaka di `assets/vendor/` mengikuti lisensinya masing-masing. Saat mengutip angka estimasi, tulis "Peta Gaji Dunia (World Salary Map), estimasi model berbasis ILOSTAT, BLS OEWS, ONS ASHE, Frey & Osborne (2017), dan Eloundou dkk. (2024)".
