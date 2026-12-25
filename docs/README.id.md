# World Salary Map | Gaji, risiko penggantian oleh AI, dan prospek pekerjaan hingga 2029

[English](../README.md) · **Bahasa Indonesia**

Bandingkan 322 profesi dalam 19 sektor di 168 negara dengan data gaji. Katalog memuat semua 193 anggota PBB dan delapan wilayah lain: 20 negara hanya melaporkan upah minimum dan 13 tidak melaporkan keduanya, dan halaman tiap negara itu menjelaskan alasannya. Pilih satu profesi untuk melihat gaji, tugas yang dapat dikerjakan GenAI, dan prospek tenaga kerja kelompoknya.

- **Website (ID/EN):** https://gregopradana-ship-it.github.io/World-Salary-Map/
- **Dashboard:** https://gregopradana-ship-it.github.io/World-Salary-Map/dashboard/

## Temuan utama

**50 dari 322 profesi** mencapai skor paparan tugas GenAI minimal 50/100. Petugas entri data mendapat 70/100. Skor mengukur kemampuan teknis AI atas tugas. Peluang PHK individu belum dapat dihitung.

Di Kanada, 6,3% perusahaan pengguna AI melaporkan pengurangan pekerja dan 89,4% melaporkan jumlah pekerja tetap pada kuartal II 2025. Di AS, 85 dari 173 profesi yang kehilangan pangsa pada 2021–2025 tetap menambah pekerja. Kedua indikator menjawab pertanyaan berbeda.

**Cara membaca hasil 2029**

Filter **Dua sinyal** memilih profesi dengan skor tugas global minimal 50/100 dan peluang jumlah pekerja kelompoknya di negara terpilih turun minimal 50% hingga 2029. Ambang ini dibuat untuk eksplorasi. Di Indonesia, bila batas peluang diubah dari 40% ke 50% lalu 60%, dengan batas paparan tetap, hasilnya 4, 1, lalu 0 profesi. Hasil nol belum membuktikan pekerjaan aman.

Setiap negara punya prospek 2029 dari salah satu dari dua sumber. **Riwayat negara ini** menandai 92 negara yang punya seri survei terbaru sendiri. **Acuan kawasan** menandai 109 negara lain. Di sana angkanya menggambarkan kelompok pekerjaan yang sama di negara dengan kawasan, pendapatan, dan pengangguran yang mirip. Filter dua sinyal hanya memakai riwayat negara.

### Gaji

- Di 156 negara yang punya data tahun 2015 ke atas, median **rata-rata gaji bulanan karyawan adalah US$ 643**.
- Median per benua berkisar dari **US$ 206 di Afrika** sampai **US$ 2.624 di Eropa**, hampir 13 kali lipat. Amerika Utara dan Tengah US$ 896, Oseania US$ 731, Amerika Selatan US$ 563, dan Asia US$ 534.
- Dokter spesialis berada di puncak median estimasi antarnegara: dokter spesialis jantung (US$ 3.302 per bulan), radiologi (US$ 3.024), dan bedah (US$ 2.993). Tukang roti (US$ 339), petugas laundry (US$ 340), dan petugas housekeeping (US$ 354) berada di urutan terbawah.
- Median **kesenjangan gaji gender yang belum disesuaikan** antarnegara adalah **16,8%**.
- **Indonesia:** rata-rata gaji karyawan Rp 2,86 juta per bulan pada 2024 (ILO, dari Sakernas); pria Rp 3,09 juta, wanita Rp 2,42 juta, selisih 21,7%. Setelah kenaikan harga diperhitungkan, daya beli rata-rata itu 3,2% lebih rendah daripada tahun 2017. BPS mencatat Rp 3,42 juta untuk Agustus 2026. **UMP 2027** berkisar dari Rp 2.602.441 (Nusa Tenggara Timur) sampai Rp 6.136.941 (DKI Jakarta), dan di 26 dari 38 provinsi UMP 2027 lebih tinggi dari rata-rata upah buruh nasional Agustus 2026.

### Risiko teknis otomatisasi

- **97 dari 319 pekerjaan yang punya padanan (30%) berpeluang terkomputerisasi di atas 70%.** Pekerjaan ini menampung 40,8% dari 122 juta pekerjaan AS dalam katalog ini. Yang tertinggi adalah underwriter asuransi, konsultan pajak, petugas entri data, telemarketer, dan agen kargo (semuanya 99%).
- **25 dari 97 pekerjaan itu didukung minimal dua bukti terkini** (proyeksi BLS 2025-35 turun, tag "menurun" WEF 2025, atau AI exposure tinggi). Sebagian besar adalah pekerjaan kantor, administrasi, dan penjualan. Daftar lengkapnya ada di [`data/export/automation_risk.csv`](../data/export/automation_risk.csv).
- **20 pekerjaan lolos keempat uji ketahanan AI** (peluang < 30%, LLM exposure < 30%, AI exposure BLS rendah atau sedang, dan proyeksi lapangan kerja AS tidak turun): dokter spesialis bedah, dokter spesialis anestesi, dokter gigi, asisten dokter, perawat vokasi, optometris, radiografer, paramedis, mandor konstruksi, teknisi listrik bangunan, teknisi jaringan listrik, pilot, nakhoda, kepala koki, petugas pemadam kebakaran, pelatih olahraga, instruktur kebugaran, penata rambut, ahli perawatan kulit, dan teknisi elektromedis. Kesamaannya: kerja fisik di tempat yang tidak teratur, keputusan cepat dengan risiko keselamatan, atau sentuhan langsung dengan orang.

![Dashboard World Salary Map dalam bahasa Indonesia: panel miring, dok tab di bawah, dan globe 3D yang tinggi negaranya menunjukkan rata-rata gaji bulanan](screenshot.png)

## Cara memakai website

Halaman depan dibuka dengan globe-nya sendiri yang berputar, sekali per sesi browser; **Lewati**, menggulir, atau tombol apa pun mengakhirinya lebih awal. Di halaman depan, ganti profesi dan negara pada kalimat **Sebagai**. Globe menunjukkan perkiraan gaji profesi itu di tiap negara, dan mengklik negara akan memilihnya. **Bagikan sebagai gambar** menyimpan jawabannya sebagai gambar untuk media sosial. Garis menuju lima negara dengan daya beli tertinggi untuk profesi itu. **Profil pekerjaan ini** membuka bukti untuk pilihan itu. Filter atas mengatur periode dan mata uang. Pilih negara untuk melihat proyeksi lokal.

| Tab (label di dok) | Isi | Cara memakai |
|---|---|---|
| **Ringkasan** | Gaji, cakupan, dan globe 3D | Salinan globe yang buram di belakang setiap tab berputar ke negara yang dipilih. Tinggi dan warna negara menunjukkan ukuran yang dipilih. Seret untuk memutar, pakai **+** dan **−** untuk memperbesar, dan klik negara untuk menaikkan negara itu saja. **3D** menaikkan semua negara atau meratakannya. Globe di halaman depan punya tombol yang sama. Dengan papan ketik: panah, tambah, kurang, dan Enter. |
| **Pekerjaan** | Gaji, P25–P75, proyeksi AS, dan skor GenAI | Buka baris lalu **Tugas mana yang bisa diambil alih AI?** atau **Cara angka ini dihitung**. **Bandingkan dengan pekerjaan lain** menampilkan dua pekerjaan berdampingan. Bila negara dipilih, grafik menampilkan jumlah pekerja kelompok profesi itu menurut survei dan rentang 2029-nya. |
| **Cari Karier** | Pekerjaan yang cocok dengan minat, jurusan, dan negara | Pilih sampai tiga minat, satu jurusan, atau keduanya. Pilih titik awal di **Yang paling penting**, lalu geser empat penggeser untuk menentukan bobotmu sendiri. Buka pekerjaan untuk profil lengkapnya. **Di negara mana?** mengurutkan negara untuk satu pekerjaan menurut daya beli, menggambarnya di globe, dan menghitung gaji yang setara dengan gajimu di sana. **Atur ulang** mengembalikannya ke awal. **Pindah ke mana?** berangkat dari pekerjaanmu sekarang dan menampilkan pekerjaan serupa yang gajinya lebih tinggi atau paparan AI-nya lebih rendah. |
| **AI & Masa Depan 2029** | Paparan, jumlah, dan pangsa | Bandingkan **Dua sinyal**, **20 teratas**, dan **Tabel**. Buka uji kepekaan ambang. |
| **Negara** | Tahun gaji, upah minimum, selisih gender, dan daya beli dari tahun ke tahun | Urutkan kolom atau pilih negara. **Apakah kenaikan gaji mengimbangi kenaikan harga?** membandingkan gaji rata-rata dengan harga konsumen di 61 negara. **Bandingkan dengan negara lain** menampilkan dua negara berdampingan. Rasio upah minimum memakai tahun yang sama dan mengecualikan acuan DKI. |
| **Sektor** | Gaji menurut sektor | Pilih sektor untuk membandingkan profesi. |
| **Negara Anda** | Posisi gajimu, daya beli dari tahun ke tahun, dan estimasi paparan | Ketik gajimu di **Di mana posisi gajimu?**; angkanya tetap di browsermu. Periksa cakupan, sumber, serta panel upah provinsi Indonesia. |
| **Metodologi & Sumber** | Uji model, glosarium, dan berkas | Buka **Kinerja model ramalan** atau **Unduh data & lisensi**. |

Batang bertitik menandai estimasi. P25–P75 menggambarkan separuh tengah distribusi upah, sering kali memakai rasio AS dan Inggris. Rentang galat historis terpisah menunjukkan ketidakpastian pertumbuhan kelompok. Deteksi zona waktu berlangsung lokal. Penggunaan lokasi opsional.

### Kenalan dengan SaMi, asisten data

<img src="../assets/img/sami-160.webp" alt="Maskot SaMi: bola dunia sian yang tersenyum dan sekaligus celengan, melirik koin emas di kepalanya" width="80" align="left">

**SaMi** (**Sa**lary **M**ap **I**ntelligence) menjawab pertanyaan tentang angka di website ini. Maskotnya dunia kecil dengan koin di kepala, karena semua angka di sini tentang gaji di seluruh dunia. Buka lewat tombol **SaMi** di dok dashboard atau maskot di bagian bawah halaman depan, lalu ketik pertanyaan atau pilih salah satu saran.

Pertanyaan dikirim ke layanan AI (Gemini atau Groq) bersama angka yang sesuai dari proyek ini, dan modelnya diminta hanya memakai angka tersebut. Jika layanan itu tidak bisa dihubungi, SaMi menjawab dari data di peramban dan menyebutkan bahwa tidak ada AI yang terlibat. Jangan menulis data pribadi.

<br clear="left">

### Benarkah sektor "kebal AI" itu kebal?

Tiap sektor dinilai dengan tiga sinyal terpisah dari median pekerjaannya: generative AI exposure, peluang otomatisasi, dan permintaan tenaga kerja sampai 2035. Klaim **didukung** bila minimal dua sinyal baik dan tidak ada sinyal buruk, dan **tidak didukung** bila minimal dua sinyal buruk. Tabel berikut memuat sektor yang disebut aman dari AI oleh judul media Indonesia.

| Sektor | Judul yang menyebut aman (dari 25) | generative AI | Otomatisasi | Permintaan s.d. 2035 | Kesimpulan |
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


Pertanian menggabungkan paparan LLM yang rendah dengan paparan mekanisasi yang tinggi. Kesimpulan sektor merangkum indikator terpilih. Belum ada jaminan suatu profesi aman.

### Sentimen publik

- **Pew Research Center (2025):** publik AS dan pakar AI umumnya sepakat soal kasir (73% dan 73% memperkirakan jumlahnya berkurang dalam 20 tahun), tetapi publik meremehkan risiko sopir truk (33% berbanding 62% pakar) dan pengacara (23% berbanding 38%) serta lebih cemas soal guru (43% berbanding 31%).
- **Ipsos AI Monitor 2026:** 56% pekerja Indonesia memperkirakan AI akan menggantikan pekerjaan mereka dalam lima tahun, dibandingkan dengan rata-rata 32 negara 35%, padahal 87% juga memperkirakan AI akan mengubah cara mereka bekerja.
- **Media Indonesia:** 18 dari 25 judul yang dikumpulkan pada 15 Desember 2026 menyebut suatu pekerjaan atau sektor aman dari AI, 4 menyebutnya berubah tetapi tidak hilang, dan 3 campuran. Pengklasifikasi kata kunci yang ditulis di Python cocok dengan pengodean manual pada 84% judul.

## Data dan metode

### Sumber data

| Kelompok | Sumber | Dipakai untuk | Lisensi |
|---|---|---|---|
| Gaji | [ILOSTAT](https://ilostat.ilo.org/data/) (`EAR_EMTA_SEX_OCU_CUR_NB_A`, `EAR_EMTM_SEX_OCU_CUR_NB_A`, `EAR_EMTA_SEX_CUR_NB_A`, `EAR_EMTA_SEX_ECO_CUR_NB_A`, `EAR_INEE_CUR_NB_A`) | Rata-rata dan median gaji bulanan per kelompok ISCO-08, per jenis kelamin, dan per sektor ISIC; rata-rata nasional terbaru; upah minimum | CC BY 4.0 |
| Gaji | [BLS OEWS, Mei 2025](https://www.bls.gov/oes/) | Rata-rata, median, persentil, dan jumlah pekerja per pekerjaan di AS | Domain publik |
| Gaji | [ONS ASHE 2026 sementara, Tabel 14.7a](https://www.ons.gov.uk/employmentandlabourmarket/peopleinwork/earningsandworkinghours/datasets/occupation4digitsoc2010ashetable14) | Gaji tahunan pekerja penuh waktu per pekerjaan (SOC 2020) di Inggris | Open Government Licence v3.0 |
| Gaji | [BPS, Sakernas](https://www.bps.go.id/) dan [UMP 2027](https://katadata.co.id/berita/industri/6b18ec5e7995c/dki-jakarta-pimpin-ump-2027-ini-daftar-upah-minimum-di-38-provinsi) | Rata-rata upah buruh Indonesia (Agu 2025, Mei 2026, Agu 2026); SK Gubernur 38 provinsi, dihimpun Katadata (9 Des 2026) | Dikutip |
| Gaji | [DGBAS lewat Bank Sentral Taiwan (2025)](https://www.cbc.gov.tw/dl-225835-da0bec44ff0f495693da7a6a72a3849e.html) dan [Belstat (2025)](https://www.belstat.gov.by/upload/iblock/2d2/iotagk0izrm0ml29ar75z7rf8seyrgv1.pdf) | Rata-rata gaji nasional Taiwan dan Belarus | Dikutip |
| Riwayat | [BLS OEWS 2021](https://www.bls.gov/oes/) | Pembanding jumlah pekerja | Domain publik |
| Panel | [ILOSTAT](https://ilostat.ilo.org/data/bulk/) dan [Bank Dunia](https://databank.worldbank.org/source/world-development-indicators) | Upah dan pekerja ISCO-08, CPI, PDB per kapita PPP dan pengangguran | CC BY 4.0 |
| Gaji | [Eurostat SES 2022](https://ec.europa.eu/eurostat/databrowser/view/earn_ses22_21/default/table) | Bruto per bulan dalam EUR, 10+ pekerja, sektor B–S kecuali O | Eurostat |
| AI | [ILO–NASK](https://github.com/pgmyrek/2025_GenAI_scores_ISCO08) | 3.265 skor tugas untuk 427 kode ISCO | CC BY 4.0 |
| AI | [Statistics Canada](https://doi.org/10.25318/3310100601-eng) | Perusahaan pengguna AI kuartal II 2024 dan 2025 | Open Licence |
| AI | [Frey & Osborne (2017)](https://doi.org/10.1016/j.techfore.2016.08.019) | Probability of computerisation 702 pekerjaan | Dikutip (lampiran makalah) |
| AI | [Eloundou dkk. (2024), data GPTs-are-GPTs](https://github.com/openai/GPTs-are-GPTs) | LLM exposure per pekerjaan (beta, penilai manusia) | MIT |
| AI | [Proyeksi Lapangan Kerja BLS 2025-35](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm) dan [kategori AI exposure BLS](https://www.bls.gov/emp/publications/ai-exposure-categories.htm) | Pertumbuhan, lowongan, pendidikan tipikal di AS; AI exposure relatif; uji eksternal ramalan | Domain publik |
| AI | [WEF Future of Jobs Report 2025](https://www.weforum.org/publications/the-future-of-jobs-report-2025/) | Pekerjaan yang tumbuh dan menurun tercepat, 2025-2030 | Dikutip |
| Karier | [O*NET 30.2 Database](https://www.onetcenter.org/database.html) (USDOL/ETA) | Profil minat RIASEC per pekerjaan | CC BY 4.0 |
| Karier | [NCES/BLS CIP 2020 to SOC 2018 crosswalk](https://nces.ed.gov/ipeds/cipcode/post3.aspx?y=56) | Menghubungkan jurusan dengan pekerjaan | Domain publik |
| Publik | [Pew Research Center (2025)](https://www.pewresearch.org/internet/2025/04/03/public-and-expert-predictions-for-ais-next-20-years/) | Publik AS (n = 5.410) dan pakar AI (n = 1.013) tentang pekerjaan yang akan berkurang karena AI | Dikutip |
| Publik | [Ipsos AI Monitor 2026](https://www.ipsos.com/en/ipsos-ai-monitor) | Pekerja di 32 negara (n = 23.532) tentang AI mengganti atau mengubah pekerjaan | Dikutip |
| Publik | [`data/raw/public_claims_media_id.csv`](../data/raw/public_claims_media_id.csv) | 25 judul media daring Indonesia tentang pekerjaan dan AI, beserta kode sikap | Judul dan tautan saja |
| Peta | [Natural Earth via world-atlas](https://github.com/topojson/world-atlas) dan [IANA tz database](https://www.iana.org/time-zones) (`zone.tab`) | Bentuk negara (1:110m); padanan zona waktu ke negara, untuk menebak negara pengunjung | Domain publik |

### Ringkasan alur analisis

Dari 54.096 pasangan negara dan profesi, 321 memakai rata-rata BLS dan 273 memakai rata-rata Inggris yang dilaporkan. Lima rata-rata Inggris lain memakai rasio mean terhadap median kelompok. ASHE 2026 sementara untuk pekerja penuh waktu memakai kurs 2025. Sebanyak 53.497 nilai lain memakai gaji kelompok × rata-rata geometrik faktor relatif AS/Inggris yang tersedia × penyesuaian sektor (akar kuadrat, dibatasi 0,75–1,35). Tahun survei, acuan, dan kurs dicatat terpisah. Jika data sektor kosong, faktornya satu.

Penyesuaian tahun gaji kelompok dibatasi pada pertumbuhan nasional −20% sampai +30% per tahun. Ridge mengestimasi log rasio kelompok terhadap nasional dari wilayah dan suku kuadrat log gaji nasional. Uji dengan menyembunyikan seluruh kelompok satu negara bergiliran menghasilkan median galat absolut relatif 29,8% untuk rata-rata nasional, 12,2% untuk median regional, 12,0% untuk sepuluh tetangga, 11,5% untuk Ridge, dan 11,7% untuk regresi Bayesian berantai (1.326 nilai). Persentil ke-90 galat Ridge mencapai 38,9%.

Posisi sebuah profesi di dalam kelompoknya diuji dengan menebak gaji Inggris dari faktor AS dan sebaliknya, untuk 277 profesi yang ada di keduanya. Median galatnya 12,9% dari AS ke Inggris dan 12,4% untuk arah sebaliknya, dibandingkan 16,0% tanpa faktor profesi; persentil ke-90 adalah 39,3% dan 31,2%. Galat di negara lain belum bisa diukur dan mungkin lebih besar.

Gaji setahun harus berada di antara 0,1 dan 10 kali PDB per kapita (PPP). Dua catatan ILOSTAT gagal dan tidak dipakai: Madagaskar 0,1 dolar per bulan dan Liberia 23 kali PDB per kapita. Seri ILOSTAT untuk Palestina, Sierra Leone, Zimbabwe, dan Uni Emirat Arab, serta statistik nasional untuk Taiwan dan Belarus, mengisi kekosongan ekstrak utama ([`pay_additions.csv`](../data/raw/pay_additions.csv)).

Daya beli dari tahun ke tahun dihitung dengan membagi gaji rata-rata dengan indeks harga konsumen, lalu dinyatakan dalam harga tahun terakhir. Tiap negara memakai satu survei dengan sedikitnya lima tahun data, jeda paling lama dua tahun, dan tahun terakhir 2018 atau sesudahnya: 61 negara memenuhi syarat. Deret diputus bila daya beli berubah lebih dari 25% dalam setahun saat inflasi di bawah 20%, karena lompatan seperti itu biasanya berasal dari perubahan survei (misalnya Jerman pada 2020). Batas ini pilihan redaksi. Negara yang surveinya melaporkan gaji dalam euro, bukan mata uangnya sendiri, tidak dihitung, kecuali Denmark yang mata uangnya dipatok ke euro ([`pay_history.csv`](../data/export/pay_history.csv)).

Skor global memakai rata-rata resmi tiap kode ISCO empat digit dikalikan 100. Rata-rata negara menggunakan bobot tenaga kerja ILO dan proporsi katalog AS di dalam kelompok. Rata-rata disembunyikan jika cakupan di bawah 50%. Paparan AI tidak digunakan sebagai prediktor historis tenaga kerja.

### Kinerja model

Panel mencakup 2009–2025. Proyeksi dari riwayat negara membutuhkan catatan berurutan tanpa penanda masalah dari satu survei, tahun dasar 2024 atau 2025, serta minimal 5.000 pekerja dan 0,5% tenaga kerja di kelompok itu: 2.279 seri dua digit dan 810 kelompok utama di 92 negara, ditambah 597 acuan upah riil di 67 negara. Prediktor meliputi pertumbuhan sebelumnya, ukuran kelompok relatif terhadap total, horizon, indikator makro tahun sebelumnya, wilayah, dan kelompok profesi. Acuan kawasan membuang semua prediktor yang butuh riwayat lokal dan mencakup 109 negara lain. Imputasi indikator makro dan standardisasi hanya memakai data latih.

Ridge memperkirakan perubahan log jumlah pekerja dan logistic regression memperkirakan peluang perubahan itu negatif. Peluang logistic dibaca sebagai perkiraan kedua atas perubahan, lalu keduanya dirata-ratakan dengan bobot sama (Bates & Granger 1969). Galat pada negara yang disembunyikan menentukan bentuk dan lebar sebaran tiap baris. Perubahan dan peluang turun berasal dari satu sebaran ini, sehingga tidak bisa bertentangan. Pangsa dihitung dengan cara yang sama.

Lima tahun awal uji 2017–2021 menggunakan hasil latih yang sudah berakhir sebelum tiap tahun awal. Jendela tumpang tindih dan revisi data membuat hasil ini retrospektif. Acuan kawasan diuji pada negara yang belum pernah dilihat model. Model kelompok belum mengidentifikasi pengaruh adopsi AI.

| Uji, tahun awal 2017–2021 | Kasus | AUC | Brier (angka dasar) | Galat terhadap asumsi tetap |
|---|---:|---:|---:|---:|
| Riwayat negara, kelompok dua digit | 11.373 | 0,643 | 0,229 (0,244) | −6,2% (−8,9% sampai −4,1%) |
| Riwayat negara, kelompok utama | 4.237 | 0,651 | 0,220 (0,240) | −9,0% (−12,1% sampai −5,6%) |
| Acuan kawasan, kelompok dua digit | 11.373 | 0,625 | 0,232 (0,245) | −5,7% (−8,3% sampai −3,7%) |
| Upah riil | 2.676 | – | – | −0,8% (−10,9% sampai +9,1%) |

Rentangnya berasal dari pengambilan ulang seluruh negara. Perbaikannya nyata tetapi kecil, dan riwayat sebuah negara hanya sedikit menambah informasi dari kawasan, pendapatan, dan kelompok pekerjaan.

Untuk upah setelah koreksi CPI, tidak ada model yang jelas mengalahkan asumsi tetap, sehingga acuan daya beli dianggap tetap. Rentang galat yang dihitung hanya dari data latih memuat 86,4% hasil dari target 90%, jadi rentang yang diterbitkan dilebarkan sampai memuat 90% kasus uji. Peluang di atas 80% jarang muncul (8 kasus uji) dan sebagian besar meleset. [Diagnostik](../data/export/validation.json) · [Kalibrasi](../data/export/calibration.csv) · [Periode uji](../data/export/rolling_validation.csv)

## Batasan

Tahun, cakupan pekerja, dan pelaporan bruto atau neto berbeda. Tujuh rincian ISCO-88 memakai padanan perkiraan. Gaji kelompok resmi bisa berbeda dari lowongan lokal. Estimasi untuk profesi dengan pasar internasional dapat terlalu rendah di negara berpendapatan rendah.

- Peluang Frey & Osborne mengukur kelayakan teknis, bukan jumlah pekerjaan yang benar-benar hilang. Angkanya disusun pada 2013, sebelum generative AI, dengan cakrawala satu sampai dua dekade.
- Ukuran tingkat pekerjaan cenderung melebih-lebihkan risiko karena tugas di dalam satu pekerjaan beragam (Arntz dkk. 2017).
- LLM exposure bisa berarti membantu, bukan menggantikan. Angka tinggi menandai tugas yang berubah paling banyak.
- Padanan kode SOC 2018 ke daftar Frey & Osborne kadang memakai kode gabungan; misalnya semua dokter spesialis memakai satu nilai "Physicians and Surgeons". Tiga pekerjaan (asisten perawat, pemasang panel surya, teknisi turbin angin) tidak punya padanan, sehingga peluangnya tidak ditampilkan.
- **Di negara mana?** memakai harga rata-rata nasional dan tahun gaji yang berbeda-beda. Pajak, sewa di kota besar, dan visa belum dihitung, dan pendatang bisa dibayar berbeda dari rata-rata. Gaji dari sebelum 2018 tidak ikut peringkat.
- Acuan kawasan menggambarkan kelompok yang sama di negara serupa. Acuan ini tidak bisa melihat lonjakan ekonomi, perang, atau perubahan kebijakan setempat.
- **Cari Karier** memakai profil minat, padanan jurusan, dan tingkat pendidikan dari Amerika Serikat. Padanan jurusan mencocokkan isi program dengan pekerjaan, bukan mencatat tempat kerja lulusan. Bobotnya pilihan redaksi: berpindah dari **Seimbang** ke prioritas lain rata-rata mempertahankan 6,0 dari 10 besar. Karena itu setiap hasil menampilkan kestabilannya: seberapa sering pekerjaan itu tetap masuk 3 besar (atau 10 besar di daftar panjang) pada 1.771 susunan bobot. Hasilnya bukan tes kepribadian atau peluang diterima kerja.
- Tebakan negara dari zona waktu bisa meleset untuk zona waktu yang dipakai beberapa negara dan bagi orang yang sedang bepergian; negaranya selalu bisa diganti manual.
- Persepsi publik berasal dari survei AS (Pew) dan panel daring 32 negara (Ipsos; sampel Indonesia lebih urban dan berpendidikan). Korpus media hanya 25 judul, dikumpulkan lewat mesin pencari, dan tidak mewakili seluruh opini publik.

## Glosarium

| Istilah | Arti |
|---|---|
| ISCO-08 | Klasifikasi baku jabatan internasional dari ILO; di Indonesia padanannya KBJI 2014. Gaji memakai 9 kelompok besarnya; country panel model memakai 43 subkelompoknya. |
| SOC | Standard Occupational Classification, kode pekerjaan AS (SOC 2018) dan Inggris (SOC 2020). |
| Rata-rata (mean) | Jumlah semua gaji dibagi jumlah pekerja; mudah tertarik oleh gaji yang sangat tinggi. |
| Median | Nilai tengah: separuh berada di atasnya dan separuh di bawahnya. Angka wilayah memakai median antarnegara. |
| P25 sampai P75 | Rentang tempat separuh pekerja di tengah berada (persentil ke-25 sampai ke-75). |
| PPP $ (paritas daya beli) | Dolar internasional yang menyesuaikan perbedaan harga antarnegara, sehingga daya beli bisa dibandingkan. |
| Upah minimum / UMP | Batas bawah upah yang ditetapkan pemerintah; di Indonesia ditetapkan per provinsi (UMP). |
| Kesenjangan gaji gender | Selisih rata-rata gaji pria dan wanita dibagi rata-rata pria, belum disesuaikan dengan jabatan atau jam kerja. |
| Estimasi model | Angka yang dihitung dari data resmi kelompok jabatan, bukan hasil survei langsung untuk pekerjaan itu. Ditampilkan dengan dotted fill. |
| Faktor relatif | Perbandingan gaji suatu pekerjaan dengan rata-rata kelompok ISCO-nya di AS dan Inggris. |
| Premi sektor | Penyesuaian kecil saat sektor tempat pekerjaan berada membayar lebih tinggi atau lebih rendah dari rata-rata negara. |
| Quantile | Pembagian data menjadi kelompok berukuran sama; peta memakai 7 kelompok. |
| Dotted fill | Pola titik pada batang grafik yang menandai angka estimasi model; batang penuh berarti data resmi. |
| Logistic regression | Model yang mengubah gabungan berbobot beberapa fitur menjadi peluang antara 0 dan 1. |
| Ridge | Penalti yang mengecilkan koefisien agar model tidak terlalu menyesuaikan diri dengan fitur yang saling berkorelasi. |
| Acuan kawasan | Prospek 2029 untuk negara tanpa riwayat survei yang cukup, diambil dari kelompok pekerjaan yang sama di negara serupa. |
| Gradient boosting | Banyak decision tree kecil yang dijumlahkan satu per satu; di sini dipakai sebagai model pembanding. |
| Cross-validation | Melatih model pada sebagian data dan mengujinya pada bagian yang disisihkan, diulang beberapa kali. |
| Brier score | Rata-rata kuadrat selisih peluang ramalan dan kejadian sebenarnya; makin kecil makin baik. |
| Probability of computerisation | Peluang (0 sampai 1) bahwa tugas sebuah pekerjaan secara teknis dapat dikerjakan komputer atau mesin, menurut Frey & Osborne (2017). |
| Risiko tinggi (> 70%) | Pekerjaan dengan probability of computerisation di atas 0,70, ambang yang dipakai Frey & Osborne untuk kategori high risk. |
| LLM exposure (beta) | Porsi tugas pekerjaan yang bisa dipercepat setidaknya 50% dengan model bahasa besar (Eloundou dkk. 2024). Paparan tidak sama dengan tergantikan. |
| AI exposure (BLS) | Kategori resmi BLS (Rendah sampai Sangat tinggi) tentang seberapa besar AI dapat memengaruhi tugas pekerjaan. |
| AI-resilient | Pekerjaan yang lolos empat syarat bukti sekaligus: probability of computerisation < 0,30, LLM exposure < 0,30, kategori AI BLS Rendah/Sedang, dan proyeksi lapangan kerja tidak turun. |
| Proyeksi BLS 2025-35 | Perkiraan resmi perubahan jumlah lapangan kerja di AS dari 2025 ke 2035. |
| Future proof | Sebutan untuk sektor atau pekerjaan yang diperkirakan tetap dibutuhkan; di sini diuji dengan data, bukan diasumsikan. |
| Analisis sikap (stance) | Mengelompokkan pernyataan publik menjadi aman, berubah, campuran, atau terancam; dilakukan manual lalu dicek dengan aturan kata kunci di Python. |
| RIASEC | Enam tipe minat dari teori Holland: Realistic, Investigative, Artistic, Social, Enterprising, dan Conventional. |
| CIP | Classification of Instructional Programs, kode program studi di Amerika Serikat. |

## Daftar rujukan

1. Frey, C. B., & Osborne, M. A. (2017). The future of employment: How susceptible are jobs to computerisation? *Technological Forecasting and Social Change, 114*, 254-280. https://doi.org/10.1016/j.techfore.2016.08.019
2. Eloundou, T., Manning, S., Mishkin, P., & Rock, D. (2024). GPTs are GPTs: Labor market impact potential of LLMs. *Science, 384*(6702), 1306-1308. https://doi.org/10.1126/science.adj0998
3. Arntz, M., Gregory, T., & Zierahn, U. (2017). Revisiting the risk of automation. *Economics Letters, 159*, 157-160. https://doi.org/10.1016/j.econlet.2017.07.001
4. Autor, D. H. (2015). Why are there still so many jobs? The history and future of workplace automation. *Journal of Economic Perspectives, 29*(3), 3-30. https://doi.org/10.1257/jep.29.3.3
5. Acemoglu, D., & Restrepo, P. (2019). Automation and new tasks: How technology displaces and reinstates labor. *Journal of Economic Perspectives, 33*(2), 3-30. https://doi.org/10.1257/jep.33.2.3
6. Brynjolfsson, E., Mitchell, T., & Rock, D. (2018). What can machines learn, and what does it mean for occupations and the economy? *AEA Papers and Proceedings, 108*, 43-47. https://doi.org/10.1257/pandp.20181019
7. Marinoudi, V., Sørensen, C. G., Pearson, S., & Bochtis, D. (2019). Robotics and labour in agriculture. A context consideration. *Biosystems Engineering, 184*, 111-121. https://doi.org/10.1016/j.biosystemseng.2019.06.013
8. Topol, E. J. (2019). High-performance medicine: The convergence of human and artificial intelligence. *Nature Medicine, 25*(1), 44-56. https://doi.org/10.1038/s41591-018-0300-7
9. Hoerl, A. E., & Kennard, R. W. (1970). Ridge regression: Biased estimation for nonorthogonal problems. *Technometrics, 12*(1), 55-67. https://doi.org/10.1080/00401706.1970.10488634
10. Friedman, J. H. (2001). Greedy function approximation: A gradient boosting machine. *Annals of Statistics, 29*(5), 1189-1232. https://doi.org/10.1214/aos/1013203451
11. Gmyrek et al. (2025). *Generative AI and Jobs*. ILO Working Paper 140. https://doi.org/10.54394/HETP0387
12. Bates, J. M., & Granger, C. W. J. (1969). The combination of forecasts. *Operational Research Quarterly, 20*(4), 451-468. https://doi.org/10.1057/jors.1969.103
13. Nye, C. D., Su, R., Rounds, J., & Drasgow, F. (2012). Vocational interests and performance: A quantitative summary of over 60 years of research. *Perspectives on Psychological Science, 7*(4), 384-403. https://doi.org/10.1177/1745691612449021
14. Hoff, K. A., Song, Q. C., Wee, C. J. M., Phan, W. M. J., & Rounds, J. (2020). Interest fit and job satisfaction: A systematic review and meta-analysis. *Journal of Vocational Behavior, 123*, 103503. https://doi.org/10.1016/j.jvb.2020.103503

## Cara mereproduksi dan menjalankan secara lokal

Untuk menjalankan situs siap pakai, gunakan Python 3 dari folder utama repo.

```bash
python -m http.server 8000
```

Lalu buka http://localhost:8000 untuk halaman depan atau http://localhost:8000/dashboard/ untuk dashboard.

Bangun ulang situs memakai estimasi yang disertakan. Pemeriksaan konsistensi juga memerlukan Node.js.

```bash
python scripts/build_data.py
python scripts/verify_checksums.py
python scripts/check_data.py
python scripts/make_standalone.py
```

Untuk melatih ulang dari panel ringkas gunakan Python 3.12. Perintah impor opsional mengunduh rilis terkini ke cache sehingga hasil bisa berubah. Lewati impor untuk mereproduksi data yang disertakan.

```bash
python -m pip install -r requirements-models.txt
# python scripts/import_evidence.py .cache --download
python scripts/train_models.py
python scripts/build_data.py
python scripts/check_data.py
```

[Atribusi dan lisensi data](data-credits.md) · [URL dan hash sumber](../data/raw/evidence_sources.json) · [Kualitas data](../data/export/data_quality.csv) · [Lisensi kode MIT](../LICENSE)
