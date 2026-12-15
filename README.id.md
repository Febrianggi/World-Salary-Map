# World Salary Map: Gaji 322 Pekerjaan di 163 Negara dan Ramalan Peluang Tergeser AI hingga 2029

[English](README.md) · **Bahasa Indonesia**

Website terbuka dua bahasa (Indonesia dan Inggris) untuk siapa pun yang ingin tahu berapa gaji sebuah pekerjaan di negara lain, bagaimana gaji di satu negara dibanding dunia, dan seberapa besar peluang tiap pekerjaan tergeser mesin dan AI hingga 2029. Cakupannya 322 pekerjaan dalam 19 sektor dan 163 negara yang memiliki data gaji resmi, ditambah 19 negara lain yang hanya melaporkan upah minimum. Setiap angka gaji bisa ditampilkan per bulan atau per tahun, dalam dolar AS, dolar PPP (daya beli), atau mata uang negara itu sendiri. Peluang tergeser hingga 2029 berasal dari logistic regression yang dilatih pada perubahan lapangan kerja yang benar-benar terjadi, lalu disesuaikan per negara.

- **Website (ID/EN):** https://gregopradana-ship-it.github.io/World-Salary-Map/
- **Dashboard:** https://gregopradana-ship-it.github.io/World-Salary-Map/dashboard/

![Dashboard World Salary Map dalam bahasa Indonesia: panel kaca, tab rail di kanan, dan peta dunia rata-rata gaji bulanan](docs/screenshot.png)

## Mengapa analisis ini dibuat

Perbandingan gaji di internet biasanya berasal dari iklan lowongan atau survei isian sendiri di segelintir negara kaya. Statistik resmi mencakup jauh lebih banyak negara, tetapi hanya untuk kelompok jabatan yang luas. Di saat yang sama, perbincangan publik tentang AI penuh klaim yakin seperti "pertanian dan kesehatan tidak akan pernah tergantikan AI" yang jarang diuji dengan data.

Repositori ini menggabungkan statistik gaji dan lapangan kerja resmi dengan ukuran risiko otomatisasi dari jurnal peer-reviewed untuk menjawab enam pertanyaan:

1. Berapa gaji 322 pekerjaan di 163 negara, dan bagaimana perbandingannya antarbenua?
2. Seberapa besar peluang tiap pekerjaan tergeser hingga 2029, dan bagaimana bedanya antarnegara?
3. Pekerjaan mana yang berpeluang tinggi (> 70%) terkomputerisasi, dan apakah bukti terbaru 2025 sampai 2035 mendukungnya?
4. Pekerjaan mana yang kecil kemungkinannya tergantikan AI hingga 2029, dan apa buktinya?
5. Apakah klaim publik bahwa seluruh sektor (pertanian, kesehatan, pendidikan, kreatif) aman dari AI didukung data?
6. Seberapa cemas pekerja di Indonesia dan negara lain, dan apakah publik sepakat dengan pakar AI?

### Landasan jurnal peer-reviewed

Bagian AI website ini bertumpu pada dua belas artikel di jurnal berindeks internasional:

- **Mengapa memakai ambang > 70% dan peluang per pekerjaan:** Frey & Osborne (2017) memperkirakan probability of computerisation 702 pekerjaan di AS dan menyebut pekerjaan di atas 0,70 sebagai berisiko tinggi, dengan cakrawala satu sampai dua dekade sejak 2013, sehingga mencakup 2029 ([Technological Forecasting and Social Change, 114, 254-280](https://doi.org/10.1016/j.techfore.2016.08.019)).
- **Mengapa generative AI diukur terpisah:** Eloundou dkk. (2024) menilai seberapa banyak pekerjaan dalam tiap jabatan yang bisa dipercepat model bahasa besar ([Science, 384(6702), 1306-1308](https://doi.org/10.1126/science.adj0998)). Ukuran paparan ini melengkapi Frey & Osborne yang disusun sebelum ada generative AI.
- **Mengapa ramalannya memakai logistic regression berpenalti:** regresi ridge (Hoerl & Kennard 1970, [Technometrics, 12(1), 55-67](https://doi.org/10.1080/00401706.1970.10488634)) menjaga koefisien tetap stabil saat fitur saling berkorelasi, seperti automation exposure dan AI. Model ini dibandingkan dengan gradient boosting (Friedman 2001, [Annals of Statistics, 29(5), 1189-1232](https://doi.org/10.1214/aos/1013203451)). Karena jendela latih (2021 sampai 2025) berisi lebih banyak pekerjaan yang menyusut daripada yang tersirat dalam proyeksi resmi 2025-2035, base ratenya dikoreksi dengan prior correction King & Zeng (2001, [Political Analysis, 9(2), 137-163](https://doi.org/10.1093/oxfordjournals.pan.a004868)).
- **Mengapa penyesuaian per negara memakai upah:** Acemoglu & Restrepo (2022) menunjukkan otomatisasi menyebar lebih cepat saat tenaga kerja mahal atau langka ([Review of Economic Studies, 89(1), 1-44](https://doi.org/10.1093/restud/rdab031)). ILO panel model menguji dugaan ini lewat interaksi paparan × upah negara.
- **Mengapa "risiko tinggi" tidak dibaca sebagai "pasti hilang":** Arntz, Gregory & Zierahn (2017) menunjukkan ukuran tingkat pekerjaan melebih-lebihkan risiko dibanding ukuran tingkat tugas ([Economics Letters, 159, 157-160](https://doi.org/10.1016/j.econlet.2017.07.001)). Autor (2015) menjelaskan mengapa otomatisasi juga melengkapi kerja manusia ([Journal of Economic Perspectives, 29(3), 3-30](https://doi.org/10.1257/jep.29.3.3)), Acemoglu & Restrepo (2019) menunjukkan teknologi menciptakan tugas baru sambil menggusur tugas lama ([Journal of Economic Perspectives, 33(2), 3-30](https://doi.org/10.1257/jep.33.2.3)), dan Brynjolfsson, Mitchell & Rock (2018) menemukan hampir setiap pekerjaan punya sebagian tugas yang bisa dipelajari mesin, tetapi jarang seluruhnya ([AEA Papers and Proceedings, 108, 43-47](https://doi.org/10.1257/pandp.20181019)).
- **Mengapa pertanian dan kesehatan diberi konteks sendiri:** Marinoudi dkk. (2019) menunjukkan bahwa robot dan mesin, bukan generative AI, yang mengubah kerja di ladang ([Biosystems Engineering, 184, 111-121](https://doi.org/10.1016/j.biosystemseng.2019.06.013)). Topol (2019) menggambarkan AI di kedokteran sebagai alat bantu membaca citra dan data klinis, sementara keputusan dan perawatan tetap pada tenaga kesehatan ([Nature Medicine, 25(1), 44-56](https://doi.org/10.1038/s41591-018-0300-7)).

## Temuan utama

### Ramalan hingga 2029

**Tergeser** di sini berarti porsi sebuah pekerjaan dalam total lapangan kerja turun antara 2025 dan 2029. Ramalannya berupa peluang, bukan jumlah pekerjaan yang hilang.

- **16 dari 322 pekerjaan berpeluang 70% atau lebih pada model dasar AS.** Yang tertinggi adalah tenaga teknis kefarmasian (77,9%), petugas entri data (77,4%), staf penggajian (76,7%), penilai klaim asuransi (76,1%), dan teller bank (76,1%), disusul konsultan pajak, staf pembukuan, staf administrasi umum, dispatcher, dan pemeriksa pajak. Ke-16 pekerjaan ini menampung 5,6% dari 122 juta pekerjaan AS dalam katalog.
- **Peluang terendah** ada pada konselor pendidikan dan karier (15,6%), pemuka agama (17,9%), pengasuh anak (20,0%), fisioterapis (20,1%), dan desainer instruksional (20,3%).
- **Peluangnya berbeda antarnegara.** Jerman punya 16 pekerjaan berpeluang 70% atau lebih, Inggris 12, Jepang 7, Brasil 4, sedangkan Indonesia, India, dan Nigeria masing-masing 3. Di **Indonesia** ketiganya adalah penerjemah dan juru bahasa (72,9%), tenaga teknis kefarmasian (71,4%), dan petugas entri data (70,3%); seorang kasir berpeluang 59,5%, dibanding 69,1% di AS.
- **Risiko teknis dan ramalan 2029 bukan hal yang sama.** Dengan komposisi pekerjaan AS di dalam tiap kelompok jabatan, 74,8% pekerja Indonesia berada di pekerjaan berprobability of computerisation di atas 70%, dibanding 39,8% di AS. Namun rata-rata peluang tergeser hingga 2029 (ditimbang jumlah pekerja) justru lebih rendah di Indonesia (43,5%) daripada di AS (49,4%): di 83 negara, pekerjaan yang mudah diotomatisasi lebih cepat tergeser di negara berupah tinggi (interaksi 0,14, selang 90% 0,08 sampai 0,22).
- **Seberapa baik modelnya?** Dalam cross-validation, logistic regression mencapai AUC 0,688 dan Brier score 0,222, lebih baik dari base rate (0,5 dan 0,249), probability of computerisation saja (0,639), dan gradient boosting (0,621). Diuji terhadap proyeksi resmi BLS 2025-2035, AUC-nya 0,668. Artinya berguna untuk mengurutkan pekerjaan, tetapi jauh dari pasti untuk satu pekerjaan tertentu.

### Gaji

- Di 153 negara yang punya data tahun 2015 ke atas, median **rata-rata gaji bulanan karyawan adalah US$ 638**.
- Median per benua berkisar dari **US$ 206 di Afrika** sampai **US$ 2.629 di Eropa**, hampir 13 kali lipat. Amerika Utara dan Tengah US$ 896, Oseania US$ 731, Amerika Selatan US$ 563, dan Asia US$ 501.
- Dokter spesialis berada di puncak median estimasi antarnegara: dokter spesialis jantung (US$ 3.294 per bulan), radiologi (US$ 3.016), dan bedah (US$ 2.986). Tukang roti (US$ 338), petugas laundry (US$ 339), dan petugas housekeeping (US$ 354) berada di urutan terbawah.
- Median **kesenjangan gaji gender yang belum disesuaikan** antarnegara adalah **16,7%**.
- **Indonesia:** rata-rata gaji karyawan Rp 2,86 juta per bulan pada 2024 (ILO, dari Sakernas); pria Rp 3,09 juta, wanita Rp 2,42 juta, selisih 21,7%. BPS mencatat Rp 3,42 juta untuk Agustus 2026. **UMP 2027** berkisar dari Rp 2.602.441 (Nusa Tenggara Timur) sampai Rp 6.136.941 (DKI Jakarta), dan di 26 dari 38 provinsi UMP 2027 lebih tinggi dari rata-rata upah buruh nasional Agustus 2026.

### Risiko teknis otomatisasi

- **97 dari 319 pekerjaan yang punya padanan (30%) berpeluang terkomputerisasi di atas 70%.** Pekerjaan ini menampung 40,8% dari 122 juta pekerjaan AS dalam katalog ini. Yang tertinggi adalah underwriter asuransi, konsultan pajak, petugas entri data, telemarketer, dan agen kargo (semuanya 99%).
- **25 dari 97 pekerjaan itu didukung minimal dua bukti terkini** (proyeksi BLS 2025-35 turun, tag "menurun" WEF 2025, atau AI exposure tinggi). Sebagian besar adalah pekerjaan kantor, administrasi, dan penjualan. Daftar lengkapnya ada di [`data/export/risiko_ai_pekerjaan.csv`](data/export/risiko_ai_pekerjaan.csv).
- **20 pekerjaan lolos keempat uji ketahanan AI** (peluang < 30%, LLM exposure < 30%, AI exposure BLS rendah atau sedang, dan proyeksi lapangan kerja AS tidak turun): dokter spesialis bedah, dokter spesialis anestesi, dokter gigi, asisten dokter, perawat vokasi, optometris, radiografer, paramedis, mandor konstruksi, teknisi listrik bangunan, teknisi jaringan listrik, pilot, nakhoda, kepala koki, petugas pemadam kebakaran, pelatih olahraga, instruktur kebugaran, penata rambut, ahli perawatan kulit, dan teknisi elektromedis. Kesamaannya: kerja fisik di tempat yang tidak teratur, keputusan cepat dengan risiko keselamatan, atau sentuhan langsung dengan orang.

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

Klaim bahwa pertanian tidak akan tergantikan AI benar untuk generative AI, tetapi pekerjaan ladangnya rawan mesin: 6 dari 8 pekerjaannya di atas 70%. Kesehatan adalah sektor yang paling jelas didukung data, dengan AI sebagai alat bantu. Delapan sektor lainnya, termasuk keuangan (tidak didukung: 13 dari 19 pekerjaan di atas 70%), ada di dashboard.

### Sentimen publik

- **Pew Research Center (2025):** publik AS dan pakar AI umumnya sepakat soal kasir (73% dan 73% memperkirakan jumlahnya berkurang dalam 20 tahun), tetapi publik meremehkan risiko sopir truk (33% berbanding 62% pakar) dan pengacara (23% berbanding 38%) serta lebih cemas soal guru (43% berbanding 31%).
- **Ipsos AI Monitor 2026:** 56% pekerja Indonesia memperkirakan AI akan menggantikan pekerjaan mereka dalam lima tahun, dibanding rata-rata 32 negara 35%, padahal 87% juga memperkirakan AI akan mengubah cara mereka bekerja.
- **Media Indonesia:** 18 dari 25 judul yang dikumpulkan pada 15 Desember 2026 menyebut suatu pekerjaan atau sektor aman dari AI, 4 menyebutnya berubah tetapi tidak hilang, dan 3 campuran. Pengklasifikasi kata kunci yang ditulis di Python cocok dengan pengodean manual pada 84% judul.

## Cara memakai website

**Halaman depan.** Halaman dibuka dengan satu kalimat: **Sebagai [pekerjaan] di [negara]**. Pilih pekerjaan dan negara dari dua kata bergaris bawah, lalu kartu di bawahnya menampilkan **Perkiraan gaji rata-rata** dalam mata uang lokal dan **Peluang tergeser** hingga 2029, beserta peringkatnya di antara 322 pekerjaan di negara itu. Negaranya ditebak dari zona waktu perangkat, dan **Pakai lokasi saya** meminta posisi dari browser lalu mencocokkannya dengan negara di dalam halaman; tidak ada data yang dikirim ke mana pun. Di sebelahnya, globe 3D berputar ke negara yang dipilih; seret untuk melihat-lihat dan klik negara untuk memilihnya. **Ringkasan [negara]** dan **Profil pekerjaan ini** membuka dashboard pada negara atau pekerjaan itu, sedangkan **Buka dashboard** di bilah atas membukanya tanpa filter. Di bawah kalimat, tiga temuan dan bagian **Dari data ke ramalan** menjelaskan asal angkanya.

**Dashboard.** Tab ada di rel sebelah kanan, masing-masing dengan ikon (di ponsel menjadi bilah di bawah layar). **ID / EN** mengganti seluruh tampilan, termasuk nama pekerjaan dan negara, dan pilihannya dipakai bersama halaman depan. Tombol bulan sabit mengganti tema terang dan gelap, dan **Salin tautan** menyalin tautan yang membuka tampilan yang sama. Bilah filter berlaku untuk semua tab: **Benua**, **Negara**, **Periode** (**Bulanan**, **Tahunan**), dan **Mata uang** (**USD**, **PPP $**, atau **Lokal** setelah satu negara dipilih).

| Tab (label di rel) | Isi | Cara memakai |
|---|---|---|
| **Ringkasan** | Angka gaji utama wilayah terpilih, jumlah pekerjaan yang **Berpeluang tergeser hingga 2029**, globe 3D gaji per negara, pekerjaan bergaji tertinggi dan terendah, gaji per kelompok jabatan ISCO-08, dan median per benua, negara, atau sektor | Ganti peta antara **Rata-rata**, **Per pekerjaan**, dan **Upah minimum**. Klik negara untuk membuka profilnya, atau **Lihat AI 2029** untuk melompat ke ramalan. |
| **Pekerjaan** | Ke-322 pekerjaan dengan gaji, rentang P25-P75, proyeksi AS, dan kolom **Tergeser 2029** dengan tag **Rawan** untuk 70% ke atas | Cari dalam bahasa mana pun, saring dengan **Sektor**, **Kelompok ISCO**, **Pendidikan (AS)**, dan **AI & tren** (termasuk **Peluang tergeser 2029 70% ke atas** dan **AI-resilient (4 uji bukti)**), urutkan per kolom, dan unduh tabel sebagai **CSV**. Klik baris untuk panel detail. |
| **AI & Masa Depan 2029** (AI 2029) | Ramalan 2029 untuk negara terpilih (atau model dasar AS), **Cara model meramalkan 2029**, daftar risiko teknis, scatter plot otomatisasi terhadap generative AI, 20 pekerjaan AI-resilient, uji klaim sektor, dan sentimen publik | Pakai **20 teratas**, **70% atau lebih**, atau **Semua** di atas daftar ramalan. Pilih negara di bilah atas untuk melihat ramalan negara itu. Klik batang, titik, atau kartu mana pun untuk membuka pekerjaan atau daftar pekerjaan sektornya. |
| **Negara** | Semua negara dengan rata-rata gaji, upah minimum, rasio upah minimum terhadap rata-rata, kesenjangan gender, dan metode | Urutkan per kolom dan klik baris untuk profil negara. |
| **Sektor** | 19 kartu sektor dengan median gaji pekerjaannya dan rata-rata gaji per kegiatan ekonomi ISIC Rev.4 | Klik kartu untuk melihat pekerjaannya dibanding rata-rata gaji wilayah. |
| **Negara Anda** | Satu halaman per negara yang merangkum semua tab: rata-rata gaji, peringkat daya beli, selisih gaji pria dan wanita, upah minimum, **2029 di [negara]** dengan daftar **Paling mungkin tergeser** dan **Paling kecil kemungkinannya**, gaji tertinggi dan terendah, gaji per kelompok dan sektor, serta pendapat pekerja di negara itu. Untuk Indonesia ditambah UMP 2027 per provinsi | Negaranya dipilih dari zona waktu saat pertama dibuka; ganti lewat **Pilih negara Anda** atau **Pakai lokasi saya**. |
| **Metodologi & Sumber** (Metode) | Metode, kinerja model, batasan, sumber data, daftar rujukan, glosarium, unduhan, dan lisensi | Tiap bagian bisa dibuka-tutup lewat judulnya; tautan di bagian atas membuka bagian itu sekaligus melompat ke sana, dan **Buka semua** membuka semuanya. |

Panel detail pekerjaan menampilkan gaji dengan **Cara angka ini dihitung**, peluang tergeser **2029** untuk negara terpilih beserta peringkatnya, kedua ukuran AI, **Tanda menurun** dan **Tanda bertahan**, perbandingan antarnegara, sebaran resmi AS dan Inggris, prospek dan persyaratan di AS, serta keterampilan. Tutup dengan tombol × atau `Esc`.

Tips membaca:

- **Hijau lime menandai semua hal tentang 2029**: lencana **2029**, kartu yang disorot, dan reference line 70%. **Batang dan titik merah** adalah pekerjaan berpeluang 70% atau lebih.
- **Solid fill berarti data resmi; dotted fill berarti estimasi model.** Lencana seperti **Resmi BLS**, **Resmi ONS**, **Estimasi**, dan **Median estimasi** menandai tiap angka.
- **Di globe, makin pekat warnanya makin tinggi nilainya.** Ketujuh tingkat adalah kelompok berukuran sama di area yang ditampilkan. Seret globe untuk memutarnya, pakai **+** dan **−** untuk zoom, atau fokuskan lalu pakai tombol panah; globe berputar sendiri ke negara atau benua yang dipilih. Arahkan kursor ke negara untuk angka persisnya; abu-abu berarti tidak ada data.
- **Peluang tergeser ditampilkan dengan satu desimal** (69,7% tetap di bawah ambang 70%).
- **Di scatter plot AI,** makin ke kanan makin mudah diotomatisasi mesin atau perangkat lunak rutin, dan makin ke atas makin banyak tugas yang bisa dipercepat model bahasa. Titik merah berpeluang tergeser 2029 sebesar 70% atau lebih, cincin cyan berarti AI-resilient, dan titik abu-abu sisanya.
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
| Ramalan | [BLS OEWS, Mei 2021](https://www.bls.gov/oes/), disalin dari [data GPTs-are-GPTs](https://github.com/openai/GPTs-are-GPTs) | Jumlah pekerja per pekerjaan pada 2021, awal jendela latih | Domain publik |
| Ramalan | [O*NET Work Context](https://www.onetcenter.org/), lewat [data GPTs-are-GPTs](https://github.com/openai/GPTs-are-GPTs) | Tingkat otomatisasi, ketelitian, pengulangan, dan keteraturan tiap pekerjaan | CC BY 4.0 |
| Ramalan | [ILOSTAT](https://ilostat.ilo.org/data/) (`EMP_TEMP_SEX_OC2_NB_A`, `EMP_TEMP_SEX_OCU_NB_A`) | Jumlah pekerja per subkelompok ISCO-08 di 140 negara (2014-2025), untuk country panel model dan tab Negara Anda | CC BY 4.0 |
| AI | [Frey & Osborne (2017)](https://doi.org/10.1016/j.techfore.2016.08.019) | Probability of computerisation 702 pekerjaan | Dikutip (lampiran makalah) |
| AI | [Eloundou dkk. (2024), data GPTs-are-GPTs](https://github.com/openai/GPTs-are-GPTs) | LLM exposure per pekerjaan (beta, penilai manusia) | MIT |
| AI | [Proyeksi Lapangan Kerja BLS 2025-35](https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm) dan [kategori AI exposure BLS](https://www.bls.gov/emp/publications/ai-exposure-categories.htm) | Pertumbuhan, lowongan, pendidikan tipikal di AS; AI exposure relatif; uji eksternal ramalan | Domain publik |
| AI | [WEF Future of Jobs Report 2025](https://www.weforum.org/publications/the-future-of-jobs-report-2025/) | Pekerjaan yang tumbuh dan menurun tercepat, 2025-2030 | Dikutip |
| Publik | [Pew Research Center (2025)](https://www.pewresearch.org/internet/2025/04/03/public-and-expert-predictions-for-ais-next-20-years/) | Publik AS (n = 5.410) dan pakar AI (n = 1.013) tentang pekerjaan yang akan berkurang karena AI | Dikutip |
| Publik | [Ipsos AI Monitor 2026](https://www.ipsos.com/en/ipsos-ai-monitor) | Pekerja di 32 negara (n = 23.532) tentang AI mengganti atau mengubah pekerjaan | Dikutip |
| Publik | [`data/raw/public_claims_media_id.csv`](data/raw/public_claims_media_id.csv) | 25 judul media daring Indonesia tentang pekerjaan dan AI, beserta kode sikap | Judul dan tautan saja |
| Peta | [Natural Earth via world-atlas](https://github.com/topojson/world-atlas) dan [IANA tz database](https://www.iana.org/time-zones) (`zone.tab`) | Bentuk negara (1:110m); padanan zona waktu ke negara, untuk menebak negara pengunjung | Domain publik |

Ekstrak mentah ada di `data/raw/`. File gaji ILO, BLS, dan ONS memiliki checksum per baris; 16 nilai Frey & Osborne dicek ke lampiran makalah yang terbit; file jumlah pekerja ILO dicek per negara terhadap total unduhan aslinya.

### Ringkasan alur analisis

Semua langkah berjalan di Python hanya dengan standard library, di [`scripts/build_data.py`](scripts/build_data.py), [`scripts/ai_analysis.py`](scripts/ai_analysis.py), dan [`scripts/forecast_model.py`](scripts/forecast_model.py):

1. **Data gaji resmi:** membaca rata-rata ILOSTAT untuk sembilan kelompok ISCO-08, per sektor dan jenis kelamin, serta upah minimum, dalam mata uang lokal, US$, dan PPP$.
2. **Estimasi per pekerjaan:** gaji = rata-rata kelompok ISCO di negara itu × gaji relatif pekerjaan di dalam kelompoknya (rata-rata geometrik rasio AS dari BLS dan rasio Inggris dari ONS) × premi sektor yang diredam (pangkat 0,5, dibatasi 0,75 sampai 1,35). Tampilan AS dan Inggris memakai angka BLS dan ONS langsung.
3. **Penyesuaian tahun:** bila rincian jabatan suatu negara lebih lama dari rata-rata nasional terbarunya, nilai disesuaikan ke tahun terbaru hanya jika pertumbuhan tahunannya antara -20% dan +30%. 14 negara tanpa rincian jabatan memakai struktur median negara pembanding.
4. **Agregasi wilayah:** angka benua dan dunia adalah median antarnegara dengan data tahun 2015 ke atas.
5. **Model ramalan (pekerjaan):** targetnya adalah apakah porsi pekerjaan dalam lapangan kerja AS turun antara Mei 2021 dan Mei 2025 (total lapangan kerja tumbuh 10,4%; 53,9% dari 321 pekerjaan kehilangan porsi). Sepuluh fitur: probability of computerisation, LLM exposure, AI exposure BLS, empat skala konteks kerja O*NET, upah relatif, pendidikan tipikal, dan kontrol pemulihan pandemi untuk pekerjaan pariwisata, perhotelan, dan makanan yang diberi nol saat meramal. Ridge logistic regression (penalti dipilih lewat repeated stratified cross-validation, λ = 30) dibandingkan dengan probability of computerisation saja dan gradient boosting. Base ratenya lalu dikoreksi ke porsi pekerjaan yang menurut proyeksi BLS 2025-2035 tumbuh lebih lambat dari total lapangan kerja (44,1%), sehingga ramalannya menggambarkan 2025 sampai 2029, bukan tahun-tahun pandemi.
6. **Model ramalan (negara):** ridge logistic regression kedua memakai 2.192 pasangan negara × subkelompok ISCO dari 83 negara: apakah porsi kelompok turun dalam jendela 3 sampai 5 tahun terakhir dengan sumber survei yang sama, dijelaskan oleh automation exposure dan LLM kelompok, log upah negara (PPP), dan interaksinya. Hanya suku upah yang menggeser log-odds pekerjaan dari model AS, memakai paparan pekerjaan itu sendiri, sehingga untuk AS penyesuaiannya nol. Di negara berupah rendah penyesuaian dibatasi agar paling jauh menghapus pengaruh probability of computerisation, tidak membaliknya. Selang kepercayaan berasal dari 120 kali bootstrap per negara.
7. **Risiko teknis:** setiap pekerjaan dipadankan ke 702 pekerjaan Frey & Osborne lewat tabel padanan SOC 2018 yang dicek manual. Peluang di atas 0,70 berarti risiko tinggi. Bukti terkini: proyeksi BLS 2025-35 turun, tag menurun WEF 2025, dan AI exposure tinggi (beta LLM ≥ 0,50 atau kategori BLS tinggi atau sangat tinggi).
8. **Ketahanan AI:** pekerjaan disebut AI-resilient bila peluangnya di bawah 0,30, LLM exposure (penilai manusia) di bawah 0,30, kategori AI BLS rendah atau sedang, dan proyeksi lapangan kerja AS tidak turun.
9. **Uji klaim sektor:** generative AI rendah bila di bawah 0,30, sedang sampai 0,45, dan tinggi di atasnya (median LLM exposure); otomatisasi rendah bila di bawah 0,30 dan tinggi bila median minimal 0,70 atau minimal separuh pekerjaannya di atas 0,70; permintaan naik bila +2% atau lebih, melemah bila di bawah -2% dan WEF tidak punya pekerjaan yang tumbuh, campuran bila di bawah -2% tetapi WEF punya pekerjaan yang tumbuh, dan selain itu ditentukan oleh banyaknya pekerjaan tumbuh atau menurun menurut WEF.
10. **Sentimen publik:** angka Pew dan Ipsos disalin dari laporan resminya ke `data/raw/`. Ke-25 judul dikodekan manual (aman, berubah, campuran, terancam), lalu pengklasifikasi kata kunci di `scripts/ai_analysis.py` mengodekan ulang sebagai uji konsistensi.

### Kinerja model

| Model | AUC cross-validation | Brier score | Log loss |
|---|---:|---:|---:|
| Ridge logistic regression (dipakai) | 0,688 | 0,222 | 0,634 |
| Probability of computerisation saja | 0,639 | 0,233 | 0,659 |
| Gradient boosting (40 pohon, kedalaman 2) | 0,621 | 0,235 | 0,661 |
| Base rate | 0,500 | 0,249 | 0,690 |
| Country panel model (dikelompokkan per negara) | 0,575 | 0,245 | 0,684 |

AUC adalah peluang pekerjaan yang benar-benar kehilangan porsi diberi angka lebih tinggi daripada yang tidak (0,5 sama dengan menebak, 1 sempurna).

## Batasan

- Estimasi gaji per pekerjaan menggambarkan rata-rata nasional semua karyawan, termasuk usaha kecil dan daerah, sehingga biasanya lebih rendah dari angka lowongan di kota besar.
- Profesi berpasar global (pilot, dokter spesialis) cenderung ter-estimasi rendah di negara berpenghasilan rendah dan menengah.
- Definisi gaji (bersih atau bruto) dan tahun survei berbeda antarnegara; data sebelum 2018 ditandai sebagai data lama.
- Ramalan 2029 belajar dari satu jendela AS (2021 sampai 2025) yang mencakup pemulihan pandemi. Kontrol pandemi dan prior correction mengurangi pengaruhnya tetapi tidak menghapusnya. Model mengurutkan pekerjaan cukup baik (AUC sekitar 0,69) dan tidak boleh dibaca sebagai kepastian untuk satu pekerjaan.
- Penyesuaian per negara hanya memakai upah rata-rata negara dan interaksinya dengan paparan (ILO panel model, AUC sekitar 0,58). Di negara berupah rendah penyesuaian dibatasi agar paling jauh menghapus pengaruh probability of computerisation; tanpa batas itu model akan membalik arah pengaruhnya, hal yang tidak didukung data per kelompok. Kebijakan, harga mesin, dan struktur usaha tidak dimodelkan, dan jendela data tiap negara berbeda tahun.
- Peluang Frey & Osborne mengukur kelayakan teknis, bukan jumlah pekerjaan yang benar-benar hilang. Angkanya disusun pada 2013, sebelum generative AI, dengan cakrawala satu sampai dua dekade.
- Ukuran tingkat pekerjaan cenderung melebih-lebihkan risiko karena tugas di dalam satu pekerjaan beragam (Arntz dkk. 2017).
- LLM exposure bisa berarti membantu, bukan menggantikan. Angka tinggi menandai tugas yang berubah paling banyak.
- Semua ukuran AI dibangun dari tugas pekerjaan di AS (O*NET). Di Indonesia, banyak pekerjaan (misalnya pertanian) lebih sedikit memakai mesin, sehingga otomatisasi nyata bisa lebih lambat.
- Padanan kode SOC 2018 ke daftar Frey & Osborne kadang memakai kode gabungan; misalnya semua dokter spesialis memakai satu nilai "Physicians and Surgeons". Tiga pekerjaan (asisten perawat, pemasang panel surya, teknisi turbin angin) tidak punya padanan; ramalannya memakai rata-rata kelompok ISCO-nya.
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
| Peluang tergeser 2029 | Ramalan peluang bahwa porsi sebuah pekerjaan dalam total lapangan kerja turun antara 2025 dan 2029. |
| Logistic regression | Model yang mengubah gabungan berbobot beberapa fitur menjadi peluang antara 0 dan 1. |
| Ridge | Penalti yang mengecilkan koefisien agar model tidak terlalu menyesuaikan diri dengan fitur yang saling berkorelasi. |
| Gradient boosting | Banyak decision tree kecil yang dijumlahkan satu per satu; di sini dipakai sebagai model pembanding. |
| Cross-validation | Melatih model pada sebagian data dan mengujinya pada bagian yang disisihkan, diulang beberapa kali. |
| AUC | Peluang model memberi angka lebih tinggi pada pekerjaan yang kehilangan porsi daripada yang tidak; 0,5 sama dengan menebak. |
| Brier score | Rata-rata kuadrat selisih peluang ramalan dan kejadian sebenarnya; makin kecil makin baik. |
| Prior correction | Menggeser base rate model ke laju yang diperkirakan pada periode ramalan (King & Zeng 2001). |
| Country panel model | Model ILO pada pasangan negara × kelompok jabatan yang menyesuaikan ramalan dengan tingkat upah tiap negara. |
| Probability of computerisation | Peluang (0 sampai 1) bahwa tugas sebuah pekerjaan secara teknis dapat dikerjakan komputer atau mesin, menurut Frey & Osborne (2017). |
| Risiko tinggi (> 70%) | Pekerjaan dengan probability of computerisation di atas 0,70, ambang yang dipakai Frey & Osborne untuk kategori high risk. |
| LLM exposure (beta) | Porsi tugas pekerjaan yang bisa dipercepat setidaknya 50% dengan model bahasa besar (Eloundou dkk. 2024). Paparan tidak sama dengan tergantikan. |
| AI exposure (BLS) | Kategori resmi BLS (Rendah sampai Sangat tinggi) tentang seberapa besar AI dapat memengaruhi tugas pekerjaan. |
| AI-resilient | Pekerjaan yang lolos empat syarat bukti sekaligus: probability of computerisation < 0,30, LLM exposure < 0,30, kategori AI BLS Rendah/Sedang, dan proyeksi lapangan kerja tidak turun. |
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
9. Hoerl, A. E., & Kennard, R. W. (1970). Ridge regression: Biased estimation for nonorthogonal problems. *Technometrics, 12*(1), 55-67. https://doi.org/10.1080/00401706.1970.10488634
10. Friedman, J. H. (2001). Greedy function approximation: A gradient boosting machine. *Annals of Statistics, 29*(5), 1189-1232. https://doi.org/10.1214/aos/1013203451
11. King, G., & Zeng, L. (2001). Logistic regression in rare events data. *Political Analysis, 9*(2), 137-163. https://doi.org/10.1093/oxfordjournals.pan.a004868
12. Acemoglu, D., & Restrepo, P. (2022). Demographics and automation. *Review of Economic Studies, 89*(1), 1-44. https://doi.org/10.1093/restud/rdab031

## Struktur repositori

```text
.
├── index.html                      halaman depan: "Sebagai [pekerjaan] di [negara]"
├── dashboard/
│   └── index.html                  dashboard
├── assets/
│   ├── css/style.css               token desain dan tata letak dashboard (tema terang dan gelap)
│   ├── css/landing.css             tata letak halaman depan
│   ├── js/app.js                   logika dashboard dan kedua bahasa (JavaScript biasa)
│   ├── js/landing.js               logika halaman depan
│   ├── js/model.js                 estimasi gaji, ramalan 2029, dan deteksi negara yang dipakai bersama
│   ├── js/globe.js                 globe 3D untuk kedua halaman (seret, zoom, keyboard)
│   ├── fonts/                      Open Sans, Space Grotesk, IBM Plex Mono (lokal, OFL)
│   └── vendor/                     d3 7.9.2, topojson-client 3.1.0, world-atlas 2.0.2 (1:110m)
├── data/
│   ├── data.js                     dataset yang dipakai kedua halaman (hasil build)
│   ├── export/                     unduhan CSV dan JSON, termasuk ramalan 2029 per pekerjaan dan per negara
│   └── raw/                        ekstrak dari sumber resmi, studi, dan survei
├── scripts/
│   ├── build_data.py               membangun data.js dan semua ekspor dari data/raw
│   ├── forecast_model.py           ramalan 2029: ridge logistic regression, gradient boosting, country panel model
│   ├── ai_analysis.py              risiko otomatisasi, ketahanan AI, uji klaim sektor, sentimen
│   ├── catalog_rows.py             katalog pekerjaan: sektor, kode ISCO-08 dan SOC, nama
│   ├── catalog_text.py             deskripsi bahasa Indonesia, keterampilan, padanan SOC 2020 Inggris, tag WEF
│   ├── catalog_text_en.py          deskripsi dan label bahasa Inggris
│   ├── method_content.py           daftar rujukan, glosarium, dan batasan (dua bahasa)
│   ├── make_standalone.py          versi satu file HTML dari dashboard
│   └── verify_checksums.py         cek checksum data/raw
├── docs/
│   ├── screenshot-en.png           tangkapan layar bahasa Inggris untuk README.md
│   └── screenshot.png              tangkapan layar bahasa Indonesia untuk README ini
├── CONTRIBUTING.md                 panduan kontribusi (bahasa Inggris)
├── CONTRIBUTING.id.md              panduan kontribusi (bahasa Indonesia)
└── LICENSE                         Lisensi MIT untuk kode
```

## Cara mereproduksi dan menjalankan secara lokal

Jalankan semua perintah dari folder utama repositori. Python 3 sudah cukup; tidak perlu paket tambahan.

### 1. Buka website

```bash
python -m http.server 8000
```

Lalu buka http://localhost:8000 untuk halaman depan atau http://localhost:8000/dashboard/ untuk dashboard.

### 2. Bangun ulang data, analisis, dan ramalan

```bash
python scripts/build_data.py          # data/raw -> data/data.js + data/export/ (termasuk model ramalan)
python scripts/verify_checksums.py    # baris terakhir: SEMUA COCOK
python scripts/make_standalone.py     # opsional: dist/peta-gaji-dunia.html, satu file dashboard yang bisa dibuka offline
```

Untuk memperbarui sumber, ganti filenya di `data/raw/` dengan rilis terbaru berkolom sama (didokumentasikan di bagian atas `scripts/build_data.py`, `scripts/ai_analysis.py`, dan `scripts/forecast_model.py`), lalu jalankan build lagi. Build ini deterministik: dijalankan dua kali hasilnya identik.

### 3. Terbitkan dengan GitHub Pages

Di pengaturan repositori, buka **Pages**, pilih **Deploy from a branch**, lalu branch `main` dan folder `/ (root)`. Halaman depan tampil di root dan dashboard di `/dashboard/`. Tautan dari versi sebelumnya yang membuka root dengan tampilan dashboard (misalnya `#t=ai`) diteruskan ke dashboard.

## Lisensi

Kode di repositori ini dirilis dengan [Lisensi MIT](LICENSE). Data mengikuti lisensi sumbernya: ILOSTAT CC BY 4.0, BLS domain publik, ONS Open Government Licence v3.0, O*NET CC BY 4.0, dan data Eloundou dkk. MIT; Frey & Osborne, WEF, Pew, Ipsos, BPS, dan angka upah minimum dikutip beserta sumbernya. Huruf memakai SIL Open Font License dan pustaka di `assets/vendor/` mengikuti lisensinya masing-masing. Saat mengutip angka estimasi atau ramalan, tulis "World Salary Map, estimasi model berbasis ILOSTAT, BLS OEWS, ONS ASHE, O*NET, Frey & Osborne (2017), dan Eloundou dkk. (2024)".
