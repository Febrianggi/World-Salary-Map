# Deskripsi singkat (Bahasa Indonesia) + keterampilan kunci per pekerjaan.
# Format: id|deskripsi|skill1,skill2,...
TEXT = """
software-developer|Merancang, menulis, dan memelihara aplikasi atau sistem perangkat lunak sesuai kebutuhan pengguna dan bisnis.|prog,problem,teamw,cloud
web-developer|Membangun dan memelihara situs serta aplikasi web, dari tampilan (front-end) hingga logika server (back-end).|prog,design,problem
ui-ux-designer|Merancang tampilan dan alur penggunaan aplikasi atau situs agar mudah, nyaman, dan efektif dipakai.|ux,design,creat,comm
data-scientist|Mengolah dan menganalisis data dalam jumlah besar untuk menemukan pola, membuat model prediksi, dan mendukung keputusan.|data,stat,prog,ml
data-engineer|Merancang arsitektur basis data dan alur data (pipeline) agar data tersimpan rapi, aman, dan siap dianalisis.|db,prog,cloud,data
systems-analyst|Menganalisis kebutuhan organisasi lalu merancang solusi sistem informasi yang menjembatani bisnis dan TI.|problem,comm,db,plan
database-admin|Mengelola, mengamankan, mencadangkan, dan mengoptimalkan kinerja basis data organisasi.|db,sec,detail
network-admin|Memasang, mengonfigurasi, dan menjaga jaringan serta server agar sistem komputer berjalan lancar.|net,cloud,problem,sec
network-architect|Merancang dan membangun jaringan data skala besar seperti LAN, WAN, dan infrastruktur cloud.|net,cloud,plan,sec
cybersecurity|Melindungi sistem dan data dari serangan siber melalui pemantauan, pengujian, dan penanganan insiden.|sec,net,problem,risk
qa-tester|Menguji perangkat lunak secara manual maupun otomatis untuk menemukan bug sebelum produk dirilis.|quality,detail,prog
programmer|Menulis dan menguji kode program berdasarkan rancangan dari pengembang atau analis sistem.|prog,detail,problem
it-support|Membantu pengguna mengatasi masalah komputer, perangkat lunak, dan perangkat keras sehari-hari.|cust,problem,net
network-support|Menganalisis, menguji, dan memperbaiki gangguan pada jaringan komputer organisasi.|net,problem,detail
it-manager|Memimpin perencanaan, anggaran, dan pelaksanaan seluruh kegiatan teknologi informasi di organisasi.|lead,mgmt,cloud,decis
ai-researcher|Meneliti dan mengembangkan algoritma, model kecerdasan buatan (AI), dan teknologi komputasi baru.|ml,math,research,prog
devops-cloud|Mengotomatisasi proses rilis dan mengelola infrastruktur cloud agar aplikasi cepat, stabil, dan mudah diskalakan.|cloud,prog,net,problem
hardware-engineer|Merancang dan menguji komponen komputer seperti prosesor, papan sirkuit, dan perangkat jaringan.|eng,elec,problem
telecom-technician|Memasang dan memperbaiki perangkat telekomunikasi seperti jaringan telepon, internet, dan kabel.|elec,net,mech
dokter-umum|Memeriksa, mendiagnosis, dan mengobati penyakit umum serta memberi layanan kesehatan dasar dan rujukan.|clin,care,empathy,decis
dokter-penyakit-dalam|Mendiagnosis dan menangani penyakit organ dalam pada pasien dewasa, termasuk penyakit kronis.|clin,care,decis
dokter-anak|Merawat kesehatan bayi, anak, dan remaja, mulai dari imunisasi hingga penanganan penyakit.|clin,care,child,empathy
dokter-bedah|Melakukan tindakan operasi untuk mengobati cedera, penyakit, atau kelainan pada tubuh.|clin,detail,decis,teamw
dokter-anestesi|Memberikan obat bius dan memantau kondisi vital pasien sebelum, selama, dan sesudah operasi.|clin,pharm,emerg,detail
psikiater|Mendiagnosis dan mengobati gangguan jiwa melalui psikoterapi dan pengobatan medis.|clin,empathy,pharm
dokter-kandungan|Menangani kehamilan, persalinan, serta kesehatan reproduksi wanita.|clin,care,emerg
radiolog|Membaca dan menafsirkan hasil pencitraan medis seperti rontgen, CT scan, dan MRI untuk diagnosis.|clin,detail,decis
dokter-kulit|Mendiagnosis dan mengobati penyakit kulit, rambut, dan kuku, termasuk tindakan estetika medis.|clin,care,detail
kardiolog|Mendiagnosis dan menangani penyakit jantung dan pembuluh darah.|clin,emerg,decis
dokter-gigi|Memeriksa, merawat, dan memperbaiki kesehatan gigi serta mulut pasien.|clin,craft,care
apoteker|Menyiapkan dan menyerahkan obat, memastikan penggunaannya aman, dan memberi konsultasi obat kepada pasien.|pharm,detail,care
perawat|Merawat dan memantau kondisi pasien, memberi obat, serta mengedukasi pasien dan keluarga.|care,empathy,teamw,emerg
perawat-praktisi|Perawat berpendidikan lanjut yang dapat mendiagnosis, menangani, dan meresepkan pengobatan tertentu.|clin,care,pharm
bidan|Mendampingi kehamilan, persalinan normal, serta perawatan ibu dan bayi baru lahir.|care,emerg,empathy
asisten-dokter|Tenaga kesehatan yang memeriksa, mendiagnosis, dan mengobati pasien di bawah supervisi dokter.|clin,care,teamw
perawat-vokasi|Memberikan perawatan dasar pasien seperti memantau tanda vital dan membantu kebutuhan harian.|care,empathy,phys
fisioterapis|Membantu pasien memulihkan gerak dan mengurangi nyeri melalui latihan, terapi manual, dan alat bantu.|care,sport,empathy
terapis-okupasi|Membantu pasien berlatih kembali melakukan aktivitas sehari-hari dan bekerja setelah sakit atau cedera.|care,empathy,problem
terapis-wicara|Menangani gangguan bicara, bahasa, dan menelan pada anak maupun orang dewasa.|care,comm,empathy
ahli-gizi|Menyusun program makan dan memberikan edukasi gizi untuk pencegahan dan penanganan penyakit.|sci,care,comm
psikolog-klinis|Melakukan asesmen psikologis dan terapi untuk membantu orang mengatasi masalah emosi dan perilaku.|empathy,research,comm
optometris|Memeriksa penglihatan, meresepkan kacamata atau lensa kontak, dan mendeteksi gangguan mata.|clin,detail,care
dokter-hewan|Mendiagnosis, mengobati, dan mencegah penyakit pada hewan peliharaan maupun ternak.|clin,animal,care
analis-lab-medis|Menganalisis sampel darah, urine, dan jaringan di laboratorium untuk membantu diagnosis penyakit.|lab,detail,sci
radiografer|Mengoperasikan alat rontgen, CT, atau MRI untuk menghasilkan gambar medis.|machine,care,safety
sonografer|Menggunakan alat ultrasonografi (USG) untuk menghasilkan gambar organ dan jaringan tubuh.|machine,care,detail
paramedis|Memberikan pertolongan medis darurat di lokasi kejadian dan selama perjalanan ke rumah sakit.|emerg,care,phys,decis
teknisi-farmasi|Membantu apoteker menyiapkan obat, mengelola stok, dan melayani resep.|pharm,detail,cust
terapis-gigi|Membersihkan karang gigi, memeriksa kesehatan mulut, dan mengedukasi pasien tentang perawatan gigi.|care,craft,detail
perekam-medis|Mengelola, mengodekan, dan menjaga keamanan rekam medis serta data kesehatan pasien.|admin,detail,data
asisten-medis|Membantu dokter dengan tugas klinis sederhana dan administrasi di klinik.|care,admin,cust
asisten-perawat|Membantu perawatan dasar pasien seperti mandi, makan, dan berpindah posisi.|care,phys,empathy
pramurukti|Mendampingi lansia atau penyandang disabilitas di rumah untuk aktivitas harian dan perawatan dasar.|care,empathy,phys
manajer-rs|Merencanakan dan mengelola operasional layanan kesehatan seperti rumah sakit, klinik, atau departemen medis.|lead,mgmt,regul,fin
guru-paud|Mengajar dan membimbing anak usia dini melalui bermain, bercerita, dan kegiatan kreatif.|teach,child,creat
guru-sd|Mengajar berbagai mata pelajaran dasar dan membimbing perkembangan siswa sekolah dasar.|teach,child,comm
guru-smp|Mengajar mata pelajaran tertentu kepada siswa sekolah menengah pertama.|teach,comm,plan
guru-sma|Mengajar mata pelajaran tertentu dan mempersiapkan siswa SMA/SMK untuk kuliah atau dunia kerja.|teach,comm,plan
guru-slb|Mengajar dan mendampingi siswa berkebutuhan khusus dengan metode yang disesuaikan.|teach,empathy,child
dosen|Mengajar di perguruan tinggi, membimbing mahasiswa, dan melakukan penelitian ilmiah.|teach,research,write
instruktur-vokasi|Melatih keterampilan praktis kejuruan seperti otomotif, kelistrikan, atau tata boga.|teach,craft,safety
guru-bahasa|Mengajar bahasa asing atau pendidikan dasar bagi orang dewasa.|teach,lang,comm
guru-les|Memberi bimbingan belajar perorangan atau kelompok kecil di luar jam sekolah.|teach,comm,math
asisten-guru|Membantu guru di kelas, menyiapkan materi, dan mendampingi siswa yang butuh perhatian ekstra.|teach,child,teamw
kepala-sekolah|Memimpin pengelolaan sekolah, termasuk kurikulum, guru, anggaran, dan hubungan dengan orang tua.|lead,mgmt,teach,decis
admin-pendidikan-tinggi|Mengelola urusan akademik, kemahasiswaan, atau administrasi di perguruan tinggi.|mgmt,admin,lead
desainer-instruksional|Merancang kurikulum, materi ajar, dan program pelatihan termasuk pembelajaran digital.|teach,plan,creat
pustakawan|Mengelola koleksi perpustakaan dan membantu pengguna menemukan informasi.|research,admin,cust
konselor-sekolah|Membimbing siswa dalam masalah akademik, sosial, dan perencanaan karier.|empathy,comm,teach
akuntan|Menyusun dan memeriksa laporan keuangan serta pajak dan memastikan kepatuhan pada standar akuntansi.|acct,detail,regul
analis-keuangan|Menganalisis data keuangan dan investasi untuk memberi rekomendasi bisnis atau portofolio.|fin,data,math
perencana-keuangan|Membantu individu merencanakan investasi, tabungan, asuransi, dan dana pensiun.|fin,comm,sales
manajer-keuangan|Memimpin perencanaan keuangan, anggaran, dan strategi investasi organisasi.|fin,lead,risk,decis
aktuaris|Menghitung risiko keuangan dengan matematika dan statistik, terutama untuk asuransi dan dana pensiun.|math,stat,risk
analis-anggaran|Menyusun, memantau, dan mengevaluasi anggaran organisasi atau instansi pemerintah.|fin,data,plan
analis-kredit|Menilai kelayakan kredit calon peminjam berdasarkan analisis keuangan dan risiko.|fin,risk,detail
pemeriksa-keuangan|Memeriksa kepatuhan lembaga keuangan terhadap regulasi dan menilai kesehatan keuangannya.|regul,acct,detail
pialang|Menjual produk keuangan seperti saham, obligasi, dan reksa dana kepada klien.|sales,fin,comm
petugas-kredit|Memproses, menilai, dan menyetujui pengajuan pinjaman untuk individu atau usaha.|fin,cust,risk
underwriter|Menilai risiko calon nasabah asuransi dan menentukan syarat serta premi polis.|risk,detail,decis
penilai-klaim|Menyelidiki dan menilai klaim asuransi untuk menentukan besaran ganti rugi.|observe,detail,regul
agen-asuransi|Menawarkan dan menjual produk asuransi serta membantu nasabah memilih perlindungan.|sales,comm,cust
konsultan-pajak|Menyiapkan dan melaporkan SPT pajak untuk individu atau usaha kecil.|acct,regul,detail
penilai-properti|Menaksir nilai pasar properti untuk keperluan jual-beli, kredit, atau pajak.|observe,math,detail
teller|Melayani transaksi tunai nasabah bank seperti setoran, penarikan, dan transfer.|cust,detail,admin
staf-pembukuan|Mencatat transaksi keuangan harian dan menyiapkan laporan keuangan sederhana.|acct,detail,office
staf-penggajian|Menghitung gaji, tunjangan, dan potongan, serta menyiapkan slip gaji karyawan.|acct,detail,admin
penagih|Menghubungi debitur untuk menagih pembayaran yang terlambat dan mengatur rencana cicilan.|comm,sales,cust
ceo|Memimpin perusahaan atau organisasi, menetapkan strategi, dan bertanggung jawab atas kinerja keseluruhan.|lead,decis,fin,comm
manajer-umum|Mengelola operasional harian organisasi, termasuk SDM, anggaran, dan proses kerja.|lead,mgmt,decis
manajer-sdm|Merencanakan dan memimpin fungsi SDM: rekrutmen, kompensasi, pelatihan, dan hubungan industrial.|hr,lead,regul
manajer-administrasi|Mengelola layanan pendukung kantor seperti arsip, fasilitas, dan pengadaan.|mgmt,admin,lead
manajer-fasilitas|Mengelola gedung dan fasilitas agar aman, efisien, dan terawat.|mgmt,safety,plan
manajer-pengadaan|Memimpin proses pembelian barang dan jasa serta negosiasi dengan pemasok.|logi,sales,lead
konsultan-manajemen|Menganalisis masalah bisnis dan merekomendasikan perbaikan efisiensi, strategi, atau organisasi.|problem,data,comm,plan
manajer-proyek|Merencanakan, mengoordinasikan, dan mengawasi proyek agar selesai tepat waktu dan sesuai anggaran.|mgmt,plan,comm,lead
spesialis-keberlanjutan|Mengembangkan program keberlanjutan (ESG) dan perbaikan operasional bisnis.|env,plan,data
spesialis-sdm|Merekrut, menyeleksi, dan mengelola administrasi serta hubungan karyawan.|hr,comm,admin
kompensasi-benefit|Merancang dan menganalisis struktur gaji, tunjangan, dan evaluasi jabatan.|hr,data,fin
spesialis-pelatihan|Merancang dan menyelenggarakan program pelatihan untuk meningkatkan kompetensi karyawan.|teach,hr,plan
event-planner|Merencanakan dan mengelola acara seperti konferensi, pameran, dan pernikahan.|plan,comm,mgmt,hosp
staf-pengadaan|Membeli barang dan jasa untuk perusahaan atau toko dengan harga dan kualitas terbaik.|sales,logi,detail
asisten-eksekutif|Mendukung pimpinan dengan mengatur jadwal, korespondensi, rapat, dan dokumen penting.|admin,comm,office
sekretaris|Menangani tugas administrasi kantor seperti surat-menyurat, arsip, dan penjadwalan.|admin,office,detail
staf-administrasi|Mengerjakan tugas administrasi umum seperti input data, pengarsipan, dan layanan telepon.|admin,office,detail
entri-data|Memasukkan dan memperbarui data ke sistem komputer secara cepat dan akurat.|office,detail,admin
resepsionis|Menyambut tamu, menjawab telepon, dan memberikan informasi di meja depan.|cust,comm,admin
customer-service|Melayani pertanyaan, keluhan, dan permintaan pelanggan lewat telepon, chat, atau tatap muka.|cust,comm,problem
manajer-pemasaran|Menyusun strategi pemasaran, mengelola merek, dan memimpin tim untuk meningkatkan penjualan.|mkt,lead,data,creat
manajer-penjualan|Memimpin tim penjualan, menetapkan target, dan mengembangkan strategi penjualan.|sales,lead,decis
manajer-humas|Memimpin strategi komunikasi publik dan menjaga citra organisasi.|comm,lead,write
manajer-periklanan|Merencanakan kampanye iklan dan promosi untuk produk atau layanan.|mkt,creat,lead
spesialis-pemasaran|Meneliti pasar, menganalisis perilaku konsumen, dan menjalankan kampanye pemasaran digital serta media sosial.|mkt,data,creat
spesialis-humas|Membangun hubungan dengan media dan publik melalui siaran pers, konten, dan acara.|comm,write,creat
sales-teknis|Menjual produk teknis atau ilmiah seperti alat medis, mesin, atau perangkat lunak ke perusahaan.|sales,sci,comm
sales-engineer|Menjelaskan dan menjual solusi teknik yang kompleks dengan pengetahuan teknis mendalam.|sales,eng,problem
sales-b2b|Menjual produk dari produsen atau distributor ke perusahaan dan toko.|sales,comm,cust
sales-iklan|Menjual slot iklan di media cetak, siaran, atau digital.|sales,mkt,comm
supervisor-toko|Mengawasi karyawan toko, stok barang, dan target penjualan harian.|lead,sales,cust
pramuniaga|Melayani dan membantu pelanggan memilih produk di toko.|sales,cust,comm
kasir|Memproses pembayaran pelanggan dan mengelola uang di kasir.|cust,detail,math
telemarketer|Menawarkan produk atau layanan kepada calon pelanggan melalui telepon.|sales,comm,cust
insinyur-sipil|Merancang dan mengawasi pembangunan infrastruktur seperti jalan, jembatan, gedung, dan bendungan.|eng,build,math,safety
insinyur-mesin|Merancang, menguji, dan mengembangkan mesin, peralatan, serta sistem mekanis.|eng,mech,math
insinyur-listrik|Merancang dan mengembangkan sistem kelistrikan, pembangkit, dan peralatan listrik.|eng,elec,safety
insinyur-elektronika|Merancang komponen dan sistem elektronik seperti perangkat komunikasi dan kendali.|eng,elec,problem
insinyur-kimia|Merancang proses produksi bahan kimia, bahan bakar, makanan, dan obat-obatan.|eng,sci,safety
insinyur-industri|Mengoptimalkan sistem produksi agar efisien dengan memadukan manusia, mesin, dan material.|eng,data,quality,plan
insinyur-lingkungan|Merancang solusi pengendalian pencemaran, pengelolaan limbah, dan penyediaan air bersih.|eng,env,regul
insinyur-dirgantara|Merancang dan menguji pesawat terbang, satelit, dan wahana antariksa.|eng,math,mech
insinyur-biomedis|Merancang alat dan teknologi medis seperti alat diagnostik, prostetik, dan perangkat implan.|eng,sci,clin
insinyur-material|Mengembangkan dan menguji material seperti logam, keramik, dan polimer untuk berbagai produk.|eng,sci,lab
insinyur-nuklir|Meneliti dan mengembangkan proses serta sistem yang memanfaatkan energi nuklir dan radiasi.|eng,sci,safety
insinyur-k3|Merancang sistem dan prosedur untuk mencegah kecelakaan dan bahaya kesehatan di tempat kerja.|safety,eng,regul
arsitek|Merancang bangunan yang fungsional, aman, dan estetis serta mengawasi pelaksanaannya.|design,eng,creat,build
arsitek-lanskap|Merancang taman, ruang terbuka, dan lanskap kota yang indah dan ramah lingkungan.|design,env,creat
surveyor|Mengukur batas tanah, kontur, dan posisi untuk peta, sertifikat, dan proyek konstruksi.|math,detail,eng
estimator-biaya|Menghitung perkiraan biaya bahan, tenaga kerja, dan waktu untuk proyek konstruksi atau produksi.|math,build,detail
manajer-teknik|Memimpin tim insinyur atau arsitek dalam perencanaan dan pelaksanaan proyek teknik.|lead,eng,mgmt
drafter|Membuat gambar teknik terperinci dengan perangkat lunak CAD berdasarkan rancangan insinyur atau arsitek.|eng,detail,design
teknisi-sipil|Membantu insinyur sipil dalam survei, pengujian material, dan pengawasan konstruksi.|build,detail,eng
teknisi-elektro|Membantu merancang, menguji, dan memperbaiki peralatan listrik dan elektronik.|elec,problem,detail
teknisi-mesin|Membantu insinyur mesin menguji, membuat prototipe, dan memperbaiki peralatan mekanis.|mech,eng,detail
manajer-konstruksi|Merencanakan, menganggarkan, dan mengawasi proyek konstruksi dari awal hingga selesai.|mgmt,build,safety,lead
mandor|Mengawasi dan mengoordinasikan para pekerja di lapangan proyek konstruksi.|lead,build,safety
inspektur-bangunan|Memeriksa bangunan dan proyek konstruksi agar sesuai standar, izin, dan peraturan keselamatan.|regul,observe,build
tukang-listrik|Memasang, merawat, dan memperbaiki instalasi listrik di rumah, gedung, dan pabrik.|elec,safety,problem
tukang-ledeng|Memasang dan memperbaiki pipa air, gas, dan sistem sanitasi.|build,mech,problem
tukang-kayu|Membangun, memasang, dan memperbaiki struktur atau perabot dari kayu.|craft,build,phys
tukang-batu|Memasang batu bata, batako, dan batu untuk dinding, pondasi, dan struktur bangunan.|build,phys,craft
tukang-cor|Menuang, meratakan, dan menghaluskan beton untuk lantai, jalan, dan struktur bangunan.|build,phys,craft
tukang-besi|Memasang dan mengikat besi tulangan sebagai rangka beton bertulang.|build,phys,safety
tukang-keramik|Memasang keramik, ubin, dan batu alam pada lantai serta dinding.|craft,build,detail
tukang-cat|Menyiapkan permukaan dan mengecat bagian dalam maupun luar bangunan.|craft,build,detail
tukang-atap|Memasang dan memperbaiki atap bangunan dengan berbagai material.|build,phys,safety
operator-alat-berat|Mengoperasikan alat berat seperti ekskavator, buldoser, dan loader di proyek konstruksi.|machine,safety,phys
kuli-bangunan|Melakukan pekerjaan fisik di lokasi proyek seperti mengangkut material, menggali, dan membersihkan area.|phys,build,safety
agen-properti|Membantu klien membeli, menjual, atau menyewa rumah dan properti komersial.|sales,comm,cust
manajer-properti|Mengelola operasional properti seperti apartemen, perkantoran, atau perumahan, termasuk penyewa dan perawatan.|mgmt,cust,fin
manajer-produksi|Merencanakan dan mengawasi kegiatan produksi pabrik agar efisien, aman, dan sesuai target.|mgmt,quality,lead,safety
supervisor-produksi|Mengawasi operator dan jalannya lini produksi sehari-hari.|lead,quality,safety
operator-kimia|Mengendalikan peralatan dan proses di pabrik kimia agar berjalan aman dan sesuai spesifikasi.|machine,safety,sci
operator-cnc|Mengoperasikan dan memprogram mesin CNC untuk membuat komponen logam atau plastik presisi.|machine,detail,prog
masinis-mesin|Membuat dan memperbaiki komponen logam presisi menggunakan mesin bubut, frais, dan gerinda.|machine,mech,detail
tukang-las|Menyambung atau memotong logam dengan teknik pengelasan untuk konstruksi dan manufaktur.|craft,safety,machine
pengrajin-mebel|Membuat dan merakit lemari, meja, dan perabot kayu lainnya.|craft,detail,design
penjahit|Membuat, mengubah, dan memperbaiki pakaian sesuai ukuran pelanggan.|craft,detail,design
tukang-roti|Membuat roti, kue, dan produk bakeri lainnya.|cook,craft,clean
tukang-daging|Memotong, mengolah, dan menyiapkan daging untuk dijual.|craft,clean,safety
pengrajin-perhiasan|Membuat, memperbaiki, dan menata perhiasan dari logam mulia dan batu permata.|craft,detail,design
operator-cetak|Mengoperasikan mesin cetak untuk mencetak buku, kemasan, dan materi promosi.|machine,quality,detail
inspektur-qc|Memeriksa dan menguji produk agar memenuhi standar mutu sebelum dikirim.|quality,detail,observe
operator-plastik|Mengoperasikan mesin cetak injeksi untuk membuat produk dari plastik atau logam cor.|machine,quality,safety
operator-jahit|Mengoperasikan mesin jahit industri untuk produksi garmen dan tekstil.|machine,craft,detail
operator-pangan|Mengoperasikan peralatan untuk mencampur, memasak, dan mengolah bahan makanan dalam jumlah besar.|machine,clean,quality
operator-pengemasan|Mengoperasikan mesin pengisian dan pengemasan produk.|machine,quality,phys
perakit-elektronik|Merakit komponen listrik dan elektronik seperti papan sirkuit dan perangkat elektronik.|craft,elec,detail
perakit|Merakit komponen menjadi produk jadi di lini produksi.|craft,teamw,detail
buruh-pabrik|Membantu pekerjaan produksi seperti memindahkan bahan, membersihkan mesin, dan menyortir produk.|phys,teamw,safety
manajer-pertanian|Mengelola usaha pertanian, perkebunan, atau peternakan, termasuk produksi, keuangan, dan pemasaran hasil.|agri,mgmt,decis
ahli-agronomi|Meneliti tanah dan tanaman untuk meningkatkan hasil panen dan keberlanjutan pertanian.|agri,sci,research
teknisi-pertanian|Membantu riset dan pengujian di bidang pertanian dan pangan.|agri,lab,detail
pekerja-kehutanan|Menanam, merawat, dan melindungi hutan serta kawasan konservasi.|env,phys,agri
nelayan|Menangkap ikan dan hasil laut lainnya menggunakan kapal dan alat tangkap.|phys,drive,agri
operator-alat-pertanian|Mengoperasikan traktor, mesin panen, dan peralatan pertanian lainnya.|machine,agri,mech
buruh-tani|Menanam, merawat, dan memanen tanaman di sawah, kebun, atau rumah kaca.|agri,phys,teamw
pekerja-peternakan|Merawat dan memberi makan ternak atau ikan budidaya serta menjaga kebersihan kandang dan kolam.|animal,agri,phys
insinyur-perminyakan|Merancang metode pengeboran dan produksi minyak serta gas bumi.|eng,sci,safety
insinyur-pertambangan|Merancang tambang yang aman dan efisien serta mengawasi proses penambangan.|eng,safety,env
geolog|Mempelajari batuan dan struktur bumi untuk eksplorasi mineral, migas, atau mitigasi bencana.|sci,research,env
operator-pembangkit|Mengendalikan dan memantau peralatan pembangkit listrik.|machine,elec,safety
operator-ipal|Mengoperasikan instalasi pengolahan air bersih dan air limbah agar memenuhi standar.|machine,env,lab
operator-kilang|Mengendalikan proses pengolahan minyak bumi di kilang.|machine,safety,sci
pemasang-panel-surya|Memasang dan merawat panel surya di atap atau lahan terbuka.|elec,safety,phys
teknisi-turbin-angin|Memasang, memeriksa, dan memperbaiki turbin angin.|mech,elec,safety
teknisi-jaringan-listrik|Memasang dan memperbaiki kabel listrik tegangan tinggi dan jaringan distribusi.|elec,safety,phys
operator-tambang|Mengoperasikan mesin tambang untuk menggali dan memindahkan batu bara atau mineral.|machine,safety,phys
operator-pengeboran|Mengoperasikan mesin bor untuk eksplorasi dan produksi minyak serta gas.|machine,safety,phys
pekerja-migas|Melakukan pekerjaan fisik di lapangan migas seperti merawat peralatan dan memindahkan material.|phys,safety,mech
pilot|Menerbangkan pesawat penumpang atau kargo dengan aman sesuai prosedur penerbangan.|drive,decis,safety,emerg
atc|Mengatur lalu lintas pesawat di udara dan di bandara agar aman dan lancar.|decis,comm,detail,emerg
nakhoda|Memimpin dan menavigasi kapal serta bertanggung jawab atas keselamatan awak dan muatan.|drive,lead,safety
pramugari|Melayani dan menjaga keselamatan penumpang selama penerbangan.|hosp,safety,cust,emerg
manajer-logistik|Mengelola transportasi, pergudangan, dan distribusi barang.|logi,mgmt,lead
analis-logistik|Menganalisis dan mengoordinasikan rantai pasok, dari pengadaan hingga pengiriman.|logi,data,plan
agen-kargo|Mengatur pengiriman barang, dokumen, dan kepabeanan untuk ekspor-impor.|logi,admin,cust
dispatcher|Menjadwalkan dan mengarahkan pengemudi, kendaraan, atau petugas lapangan.|logi,comm,decis
staf-pengiriman|Mencatat, memeriksa, dan mengelola barang masuk dan keluar gudang.|logi,admin,detail
tukang-pos|Mengantarkan surat dan paket ke rumah serta kantor.|drive,phys,cust
masinis-kereta|Mengoperasikan lokomotif dan memastikan perjalanan kereta yang aman.|drive,safety,detail
sopir-truk|Mengemudikan truk besar untuk mengangkut barang antarkota atau antarprovinsi.|drive,safety,logi
kurir-pengiriman|Mengantarkan paket dan barang dengan kendaraan kecil ke pelanggan.|drive,cust,logi
sopir-bus|Mengemudikan bus kota atau antarkota dan menjaga keselamatan penumpang.|drive,safety,cust
sopir-taksi|Mengantar penumpang ke tujuan dengan taksi atau kendaraan berbasis aplikasi.|drive,cust,safety
operator-crane|Mengoperasikan crane untuk mengangkat dan memindahkan muatan berat.|machine,safety,detail
operator-forklift|Mengoperasikan forklift untuk memindahkan barang di gudang dan pabrik.|machine,safety,logi
pelaut|Melakukan tugas di kapal seperti perawatan dek, mesin, dan bongkar muat.|phys,safety,mech
pekerja-gudang|Memindahkan, memuat, dan membongkar barang secara manual di gudang atau pelabuhan.|phys,logi,teamw
staf-stok|Mengisi rak, menyiapkan pesanan, dan menjaga ketersediaan barang.|logi,phys,detail
kurir|Mengantarkan dokumen dan paket kecil dengan sepeda motor atau berjalan kaki.|drive,cust,phys
manajer-hotel|Mengelola operasional hotel, termasuk tamu, staf, dan pendapatan.|hosp,mgmt,lead
manajer-restoran|Mengelola operasional restoran, dari staf dan stok bahan hingga kepuasan pelanggan.|hosp,mgmt,cook
chef|Memimpin dapur, menyusun menu, dan mengawasi kualitas masakan.|cook,lead,creat
agen-perjalanan|Merencanakan dan memesan perjalanan, tiket, dan akomodasi untuk klien.|cust,sales,plan
resepsionis-hotel|Melayani check-in dan check-out tamu serta memberi informasi di front desk hotel.|hosp,cust,lang
pemandu-wisata|Memandu wisatawan dan menjelaskan sejarah serta budaya tempat wisata.|comm,lang,hosp
juru-masak|Memasak dan menyiapkan hidangan di dapur restoran.|cook,clean,teamw
pelayan|Melayani pesanan makanan dan minuman tamu di restoran.|hosp,cust,teamw
bartender|Meracik dan menyajikan minuman serta melayani tamu di bar.|hosp,cust,creat
barista|Menyiapkan kopi dan minuman lain serta melayani pelanggan di konter.|cook,cust,hosp
juru-masak-cepat-saji|Menyiapkan makanan cepat saji sesuai standar resep dan kecepatan layanan.|cook,clean,teamw
pencuci-piring|Mencuci peralatan makan dan menjaga kebersihan dapur.|clean,phys,teamw
pengacara|Memberi nasihat hukum, menyusun dokumen, dan mewakili klien di pengadilan.|law,comm,write,problem
hakim|Memimpin persidangan dan memutus perkara berdasarkan hukum dan bukti.|law,decis,detail
mediator|Membantu pihak yang bersengketa mencapai kesepakatan di luar pengadilan.|law,comm,empathy
analis-kebijakan|Meneliti sistem politik dan kebijakan publik serta memberi rekomendasi kebijakan.|policy,research,write
perencana-kota|Merencanakan tata guna lahan dan pembangunan kota atau wilayah.|plan,policy,env
ahli-k3|Memeriksa tempat kerja dan menyusun program untuk mencegah kecelakaan dan penyakit akibat kerja.|safety,regul,observe
paralegal|Membantu pengacara meneliti kasus, menyiapkan dokumen, dan mengelola berkas perkara.|law,research,admin
sekretaris-hukum|Menangani administrasi dan dokumen hukum di kantor advokat atau departemen legal.|admin,law,office
pemeriksa-pajak|Memeriksa laporan pajak dan menagih kewajiban pajak untuk negara.|regul,acct,detail
detektif|Mengumpulkan bukti dan menyelidiki tindak pidana.|observe,law,problem
polisi|Menjaga keamanan dan ketertiban, menegakkan hukum, serta merespons laporan masyarakat.|law,emerg,phys,observe
pemadam-kebakaran|Memadamkan kebakaran, menyelamatkan korban, dan menangani keadaan darurat.|emerg,phys,safety,teamw
sipir|Menjaga keamanan dan ketertiban di lembaga pemasyarakatan.|safety,observe,phys
satpam|Menjaga keamanan gedung, aset, dan orang dari pencurian atau gangguan.|safety,observe,cust
art-director|Menentukan gaya visual dan mengarahkan tim kreatif untuk iklan, media, atau produk.|design,creat,lead
desainer-grafis|Membuat desain visual seperti logo, poster, kemasan, dan konten media sosial.|design,creat,mkt
animator|Membuat animasi 2D/3D dan efek visual untuk film, game, dan iklan.|media,creat,design
desainer-produk|Merancang bentuk dan fungsi produk seperti perangkat elektronik, kendaraan, atau perabot.|design,eng,creat
desainer-fesyen|Merancang pakaian, sepatu, dan aksesori.|design,creat,craft
seniman|Membuat karya seni rupa seperti lukisan, ilustrasi, dan patung.|creat,craft,design
penulis|Menulis buku, naskah, artikel, atau konten kreatif lainnya.|write,creat,research
penulis-teknis|Menulis panduan, manual, dan dokumentasi teknis yang mudah dipahami.|write,detail,research
editor|Menyunting naskah agar akurat, jelas, dan siap diterbitkan.|write,detail,lang
jurnalis|Meliput peristiwa, mewawancarai narasumber, dan menulis berita.|write,research,comm
penerjemah|Menerjemahkan teks atau menjadi juru bahasa dalam percakapan antarbahasa.|lang,write,detail
produser-sutradara|Merencanakan dan mengarahkan produksi film, televisi, teater, atau konten digital.|media,lead,creat
penyiar|Membawakan acara, berita, atau musik di radio dan televisi.|comm,media,creat
desainer-interior|Merancang tata ruang dalam yang fungsional dan estetis untuk rumah atau kantor.|design,creat,plan
fotografer|Mengambil dan menyunting foto untuk keperluan komersial, jurnalistik, atau acara.|media,creat,design
pelatih-olahraga|Melatih atlet atau tim olahraga dan menyusun strategi pertandingan.|sport,lead,teach
videografer|Mengoperasikan kamera untuk merekam film, program televisi, atau konten video.|media,creat,detail
editor-video|Menyunting rekaman video menjadi film, iklan, atau konten yang utuh.|media,creat,detail
teknisi-audio|Merekam, mencampur, dan mengatur suara untuk musik, film, atau siaran.|media,elec,detail
manajer-riset|Memimpin kegiatan penelitian dan pengembangan di bidang sains.|lead,research,sci
fisikawan|Meneliti hukum-hukum fisika dan menerapkannya untuk teknologi baru.|sci,math,research
astronom|Meneliti benda langit dan alam semesta.|sci,math,research
meteorolog|Menganalisis data atmosfer untuk prakiraan cuaca dan studi iklim.|sci,data,research
ahli-kimia|Meneliti dan menguji zat kimia untuk mengembangkan produk dan proses baru.|sci,lab,research
statistikawan|Merancang survei dan menganalisis data dengan metode statistik.|stat,math,data
matematikawan|Mengembangkan teori matematika dan menerapkannya pada masalah nyata.|math,research,problem
analis-riset-operasi|Menggunakan matematika dan analitik untuk memecahkan masalah dan mengoptimalkan keputusan bisnis.|math,data,problem
biokimiawan|Meneliti proses kimia dan fisika dalam makhluk hidup.|sci,lab,research
mikrobiolog|Meneliti mikroorganisme seperti bakteri dan virus.|sci,lab,research
ahli-zoologi|Meneliti satwa dan habitatnya serta upaya pelestariannya.|sci,animal,env
ilmuwan-medis|Meneliti penyakit dan pengobatannya untuk meningkatkan kesehatan manusia.|research,sci,lab
epidemiolog|Meneliti pola penyebaran penyakit dan merancang upaya pencegahannya.|stat,research,clin
ilmuwan-lingkungan|Meneliti masalah lingkungan dan merancang upaya perlindungannya.|env,sci,data
ilmuwan-konservasi|Mengelola dan melindungi hutan, lahan, dan sumber daya alam.|env,sci,plan
ahli-pangan|Meneliti dan mengembangkan produk serta teknologi pengolahan pangan.|sci,lab,quality
ekonom|Meneliti produksi, distribusi, dan konsumsi untuk menganalisis kebijakan ekonomi.|data,math,policy,research
sosiolog|Meneliti perilaku manusia, kelompok, dan masyarakat.|research,data,write
antropolog|Meneliti asal-usul, budaya, dan peninggalan manusia.|research,write,observe
sejarawan|Meneliti dan menafsirkan peristiwa serta dokumen masa lalu.|research,write,detail
teknisi-kimia|Melakukan pengujian dan analisis kimia di laboratorium.|lab,detail,sci
teknisi-biologi|Membantu ilmuwan biologi menjalankan eksperimen laboratorium.|lab,sci,detail
manajer-layanan-sosial|Mengelola program dan organisasi layanan sosial masyarakat.|lead,mgmt,empathy
pekerja-sosial|Membantu anak, keluarga, dan individu mengatasi masalah sosial dan perlindungan.|empathy,comm,regul
pekerja-sosial-medis|Membantu pasien dan keluarga menghadapi dampak sosial dan emosional dari penyakit.|empathy,care,comm
konselor-kesehatan-mental|Memberi konseling bagi orang dengan masalah kesehatan mental atau kecanduan.|empathy,comm,care
pemuka-agama|Memimpin ibadah dan memberi bimbingan rohani kepada umat.|comm,empathy,teach
penyuluh-kesehatan|Mengedukasi masyarakat tentang perilaku hidup sehat dan pencegahan penyakit.|teach,comm,care
pendamping-sosial|Membantu pekerja sosial memberikan layanan kepada klien dan keluarga.|empathy,admin,comm
kader-kesehatan|Menjadi penghubung layanan kesehatan dengan masyarakat melalui edukasi dan pendampingan.|comm,care,empathy
terapis-pijat|Memberikan pijat untuk relaksasi, pemulihan otot, dan kesehatan.|care,phys,cust
instruktur-kebugaran|Memimpin latihan kebugaran perorangan atau kelompok dan menyusun program latihan.|sport,teach,comm
penata-rambut|Memotong, mewarnai, dan menata rambut pelanggan.|beauty,craft,cust
tukang-cukur|Memotong dan merapikan rambut serta jenggot pelanggan.|beauty,craft,cust
ahli-perawatan-kulit|Memberikan perawatan wajah dan kulit seperti facial dan eksfoliasi.|beauty,care,cust
manikuris|Merawat dan mempercantik kuku tangan dan kaki.|beauty,craft,detail
pengasuh-anak|Mengasuh dan menjaga anak di rumah atau tempat penitipan anak.|child,care,empathy
perawat-hewan|Memberi makan, memandikan, dan merawat hewan peliharaan.|animal,care,phys
pengendali-hama|Mengendalikan hama seperti tikus, rayap, dan serangga di rumah atau gedung.|safety,sci,phys
petugas-kebersihan|Membersihkan dan merawat gedung, kantor, atau fasilitas umum.|clean,phys,detail
housekeeping|Membersihkan dan merapikan kamar hotel, rumah, atau fasilitas lainnya.|clean,phys,hosp
petugas-laundry|Mencuci, menyetrika, dan merawat pakaian serta linen.|clean,machine,detail
tukang-kebun|Merawat taman, rumput, dan tanaman di perumahan atau fasilitas umum.|agri,phys,env
petugas-sampah|Mengumpulkan sampah dan bahan daur ulang dari rumah dan tempat usaha.|phys,clean,drive
montir-mobil|Memeriksa, merawat, dan memperbaiki mobil serta truk ringan.|mech,problem,detail
mekanik-diesel|Memperbaiki dan merawat mesin diesel pada truk, bus, dan alat berat.|mech,problem,phys
mekanik-motor|Memperbaiki dan merawat sepeda motor.|mech,problem,detail
teknisi-bodi-mobil|Memperbaiki penyok, mengecat ulang, dan memulihkan bodi kendaraan.|craft,mech,detail
teknisi-pesawat|Memeriksa, merawat, dan memperbaiki pesawat sesuai standar keselamatan penerbangan.|mech,safety,detail
mekanik-industri|Merawat dan memperbaiki mesin produksi di pabrik.|mech,elec,problem
teknisi-pemeliharaan|Melakukan perbaikan umum di gedung seperti instalasi listrik, pipa, dan peralatan.|mech,elec,problem
teknisi-ac|Memasang dan memperbaiki AC, sistem ventilasi, dan mesin pendingin.|mech,elec,problem
teknisi-lift|Memasang dan memperbaiki lift dan eskalator.|elec,mech,safety
teknisi-elektronik|Memperbaiki peralatan listrik dan elektronik industri atau komersial.|elec,problem,detail
teknisi-elektromedis|Memelihara dan memperbaiki peralatan medis di rumah sakit dan klinik.|elec,mech,detail
teknisi-komputer|Memperbaiki komputer, ATM, printer, dan mesin kantor.|elec,problem,cust
tukang-kunci|Memasang, memperbaiki, dan membuka kunci serta brankas.|craft,mech,detail
"""

SKILLS = {
 'prog':'Pemrograman','data':'Analisis data','stat':'Statistika','ml':'Machine learning & AI','cloud':'Cloud & infrastruktur',
 'net':'Jaringan komputer','sec':'Keamanan siber','db':'Basis data & SQL','design':'Desain visual','ux':'Riset & desain UX',
 'comm':'Komunikasi','lead':'Kepemimpinan','mgmt':'Manajemen proyek','fin':'Analisis keuangan','acct':'Akuntansi',
 'law':'Pengetahuan hukum','teach':'Mengajar & pedagogi','care':'Pelayanan pasien/klien','clin':'Diagnosis klinis',
 'empathy':'Empati & konseling','sales':'Penjualan & negosiasi','mkt':'Pemasaran','cust':'Layanan pelanggan',
 'write':'Menulis','lang':'Bahasa asing','math':'Matematika','sci':'Metode ilmiah','lab':'Prosedur laboratorium',
 'eng':'Desain teknik','elec':'Kelistrikan','mech':'Mekanika & perbaikan','build':'Konstruksi bangunan','safety':'Keselamatan kerja (K3)',
 'drive':'Mengemudi & navigasi','logi':'Logistik & rantai pasok','phys':'Ketahanan fisik','craft':'Keterampilan tangan',
 'cook':'Memasak','hosp':'Keramahtamahan','admin':'Administrasi','office':'Aplikasi perkantoran','detail':'Ketelitian',
 'problem':'Pemecahan masalah','creat':'Kreativitas','media':'Produksi audio-visual','research':'Riset','policy':'Analisis kebijakan',
 'plan':'Perencanaan','quality':'Kontrol mutu','machine':'Operasi mesin','agri':'Pertanian & peternakan','env':'Lingkungan hidup',
 'regul':'Regulasi & kepatuhan','risk':'Manajemen risiko','hr':'Manajemen SDM','teamw':'Kerja sama tim','decis':'Pengambilan keputusan',
 'pharm':'Farmakologi','beauty':'Tata kecantikan','sport':'Olahraga & kebugaran','child':'Pengasuhan anak','observe':'Observasi & investigasi',
 'emerg':'Tanggap darurat','clean':'Kebersihan & sanitasi','animal':'Perawatan hewan',
}

# Pemetaan ke SOC 2020 Inggris (ONS ASHE Table 14), hanya bila padanannya cukup dekat.
UK = """
software-developer:2134 web-developer:2141 ui-ux-designer:2141 data-engineer:2133 systems-analyst:2133 database-admin:3133
network-admin:2137 network-architect:2137 cybersecurity:2135 qa-tester:2136 programmer:2134 it-support:3132 network-support:3131
it-manager:2132 ai-researcher:2139 devops-cloud:2139 hardware-engineer:2124 telecom-technician:5242
dokter-umum:2211 dokter-penyakit-dalam:2212 dokter-anak:2212 dokter-bedah:2212 dokter-anestesi:2212 psikiater:2212 dokter-kandungan:2212
radiolog:2212 dokter-kulit:2212 kardiolog:2212 apoteker:2251 perawat:2237 perawat-praktisi:2234 bidan:2231 fisioterapis:2221
terapis-okupasi:2222 terapis-wicara:2223 ahli-gizi:2229 psikolog-klinis:2225 optometris:2252 dokter-hewan:2240 analis-lab-medis:2113
radiografer:2254 sonografer:2254 paramedis:2255 teknisi-farmasi:3212 perekam-medis:4131 asisten-perawat:6131 pramurukti:6135 manajer-rs:1171
guru-paud:2315 guru-sd:2314 guru-smp:2313 guru-sma:2313 guru-slb:2316 dosen:2311 instruktur-vokasi:2312 guru-bahasa:2317 guru-les:2319
asisten-guru:6112 kepala-sekolah:2321 admin-pendidikan-tinggi:2322 desainer-instruksional:2329 pustakawan:2471 konselor-sekolah:3572
akuntan:2421 analis-keuangan:2422 perencana-keuangan:2422 manajer-keuangan:1131 aktuaris:2433 analis-kredit:2422 underwriter:3532
penilai-klaim:3541 penilai-properti:3541 teller:4123 staf-pembukuan:4122 staf-penggajian:4122 penagih:7122
ceo:1111 manajer-umum:1139 manajer-sdm:1136 manajer-pengadaan:1134 konsultan-manajemen:2431 manajer-proyek:2440 spesialis-keberlanjutan:2439
spesialis-sdm:3571 kompensasi-benefit:3571 spesialis-pelatihan:3574 event-planner:3557 staf-pengadaan:3551 asisten-eksekutif:4215
sekretaris:4159 staf-administrasi:4159 entri-data:4152 resepsionis:4216 customer-service:7219
manajer-pemasaran:2432 manajer-penjualan:1132 manajer-humas:1133 manajer-periklanan:2494 spesialis-pemasaran:3554 spesialis-humas:2493
sales-teknis:3552 sales-b2b:3552 supervisor-toko:7132 pramuniaga:7111 kasir:7112 telemarketer:7113
insinyur-sipil:2121 insinyur-mesin:2122 insinyur-listrik:2123 insinyur-elektronika:2124 insinyur-kimia:2125 insinyur-industri:2125
insinyur-lingkungan:2152 insinyur-dirgantara:2126 insinyur-biomedis:2129 insinyur-material:2129 insinyur-nuklir:2129 insinyur-k3:3582
arsitek:2451 surveyor:2454 estimator-biaya:2453 manajer-teknik:2127 drafter:3120 teknisi-sipil:3114 teknisi-elektro:3112 teknisi-mesin:3113
manajer-konstruksi:2455 mandor:5330 inspektur-bangunan:3581 tukang-listrik:5241 tukang-ledeng:5315 tukang-kayu:5316 tukang-batu:5313
tukang-cor:5319 tukang-keramik:5322 tukang-cat:5323 tukang-atap:5314 operator-alat-berat:8229 kuli-bangunan:9129 agen-properti:3555 manajer-properti:1251
manajer-produksi:1121 supervisor-produksi:8160 operator-kimia:8113 operator-cnc:5221 masinis-mesin:5221 tukang-las:5213 pengrajin-mebel:5442
penjahit:5413 tukang-roti:5432 tukang-daging:5431 operator-cetak:5422 inspektur-qc:8143 operator-plastik:8114 operator-jahit:8146
operator-pangan:8111 operator-pengemasan:9132 perakit-elektronik:8141 perakit:8149 buruh-pabrik:9139
manajer-pertanian:1211 pekerja-kehutanan:9112 nelayan:5119 buruh-tani:9111 pekerja-peternakan:9111
geolog:2114 operator-ipal:8134 teknisi-jaringan-listrik:5246
pilot:3511 atc:3511 nakhoda:3512 pramugari:6213 manajer-logistik:1243 agen-kargo:4134 staf-pengiriman:4133 tukang-pos:9211 masinis-kereta:8231
sopir-truk:8211 kurir-pengiriman:8214 sopir-bus:8212 operator-crane:8221 operator-forklift:8222 pelaut:8232 pekerja-gudang:9252 staf-stok:9241 kurir:9253
manajer-hotel:1221 manajer-restoran:1222 chef:5434 agen-perjalanan:6212 resepsionis-hotel:4216 pemandu-wisata:6219 juru-masak:5435
pelayan:9264 bartender:9265 barista:9266 juru-masak-cepat-saji:9263 pencuci-piring:9263
pengacara:2412 hakim:2411 analis-kebijakan:2115 perencana-kota:2452 ahli-k3:3582 paralegal:3520 sekretaris-hukum:4212 detektif:3312
polisi:3312 pemadam-kebakaran:3313 sipir:3314 satpam:9231
art-director:2494 desainer-grafis:2142 animator:2142 desainer-produk:3429 desainer-fesyen:3422 seniman:3411 penulis:3412 penulis-teknis:3412
editor:2491 jurnalis:2492 penerjemah:3412 produser-sutradara:3416 desainer-interior:3421 fotografer:3417 pelatih-olahraga:3432
videografer:3417 editor-video:3417 teknisi-audio:3417
manajer-riset:2161 fisikawan:2114 astronom:2114 meteorolog:2114 ahli-kimia:2111 statistikawan:2433 matematikawan:2433 analis-riset-operasi:2434
biokimiawan:2113 mikrobiolog:2112 ahli-zoologi:2112 ilmuwan-medis:2112 epidemiolog:2119 ilmuwan-lingkungan:2152 ilmuwan-konservasi:2151
ekonom:2433 sosiolog:2115 antropolog:2115 sejarawan:2115 teknisi-kimia:3111 teknisi-biologi:3111
manajer-layanan-sosial:1172 pekerja-sosial:2461 pekerja-sosial-medis:2461 konselor-kesehatan-mental:3224 pemuka-agama:2463 pendamping-sosial:3229
terapis-pijat:3214 instruktur-kebugaran:3433 penata-rambut:6221 tukang-cukur:6221 ahli-perawatan-kulit:6222 manikuris:6222 pengasuh-anak:6111
perawat-hewan:6129 pengendali-hama:6121 petugas-kebersihan:9223 housekeeping:6231 petugas-laundry:9224 tukang-kebun:5113 petugas-sampah:9225
montir-mobil:5231 mekanik-diesel:5231 mekanik-motor:5231 teknisi-bodi-mobil:5232 teknisi-pesawat:5234 mekanik-industri:5223 teknisi-ac:5225
teknisi-elektronik:5246 teknisi-komputer:5244
"""

# Tag tren WEF Future of Jobs Report 2025 (2025–2030), hanya peran yang disebut eksplisit dalam teks laporan.
WEF = {
 'fast_grow': ['data-scientist','data-engineer','ai-researcher','software-developer','cybersecurity','insinyur-lingkungan','ui-ux-designer','kurir-pengiriman'],
 'fast_decline': ['kasir','sekretaris','asisten-eksekutif','operator-cetak','akuntan','petugas-kebersihan','housekeeping','desainer-grafis','sekretaris-hukum'],
 'big_grow': ['buruh-tani','pekerja-peternakan','kurir-pengiriman','kuli-bangunan','pramuniaga','operator-pangan','perawat','pekerja-sosial','konselor-kesehatan-mental','pramurukti','dosen','guru-sma','guru-smp','software-developer','manajer-umum','manajer-proyek','tukang-kayu','sopir-taksi'],
 'big_decline': ['staf-administrasi','sekretaris','entri-data'],
}

def parse_text():
    out = {}
    for line in TEXT.strip().splitlines():
        i, d, s = line.split('|')
        out[i] = (d.strip(), [x.strip() for x in s.split(',') if x.strip()])
    return out

def parse_uk():
    m = {}
    for tok in UK.split():
        k, v = tok.split(':')
        m[k] = v
    return m

# Industri utama (ISIC Rev.4) tiap pekerjaan → dipakai untuk penyesuaian premi sektor per negara.
# None = lintas industri (netral). Default mengikuti sektor katalog, lalu ditimpa per pekerjaan.
ISIC_DEFAULT = {'it': 'J', 'kesehatan': 'Q', 'pendidikan': 'P', 'keuangan': 'K', 'bisnis': None, 'pemasaran': None,
                'teknik': 'M', 'konstruksi': 'F', 'manufaktur': 'C', 'pertanian': 'A', 'energi': None, 'transportasi': 'H',
                'pariwisata': 'I', 'hukum': 'O', 'kreatif': 'J', 'sains': 'M', 'sosial': 'Q', 'jasa': 'S', 'perbaikan': None}
ISIC_OVERRIDE = """
hardware-engineer:C dokter-hewan:M akuntan:- staf-pembukuan:- staf-penggajian:- penagih:- konsultan-pajak:M penilai-properti:L
kasir:G pramuniaga:G supervisor-toko:G sales-b2b:G sales-teknis:G telemarketer:N
insinyur-industri:C insinyur-kimia:C insinyur-material:C insinyur-dirgantara:C insinyur-elektronika:C insinyur-biomedis:C
insinyur-mesin:- insinyur-listrik:- insinyur-nuklir:D insinyur-k3:- teknisi-mesin:C teknisi-elektro:- estimator-biaya:F teknisi-sipil:F manajer-teknik:-
agen-properti:L manajer-properti:L inspektur-bangunan:O
insinyur-perminyakan:B insinyur-pertambangan:B geolog:B operator-pembangkit:D operator-ipal:E operator-kilang:C pemasang-panel-surya:F
teknisi-turbin-angin:D teknisi-jaringan-listrik:D operator-tambang:B operator-pengeboran:B pekerja-migas:B
analis-logistik:- staf-stok:G operator-forklift:-
agen-perjalanan:N pemandu-wisata:N
pengacara:M mediator:M ahli-k3:- paralegal:M sekretaris-hukum:M satpam:N
art-director:M desainer-grafis:M desainer-produk:M desainer-fesyen:M seniman:R penulis-teknis:- penerjemah:M desainer-interior:M
fotografer:M pelatih-olahraga:R
pemuka-agama:S
instruktur-kebugaran:R pengasuh-anak:Q pengendali-hama:N petugas-kebersihan:N housekeeping:- tukang-kebun:N petugas-sampah:E
montir-mobil:G mekanik-diesel:G mekanik-motor:G teknisi-bodi-mobil:G teknisi-pesawat:H mekanik-industri:C teknisi-ac:F teknisi-lift:F
teknisi-elektronik:C teknisi-elektromedis:Q teknisi-komputer:S tukang-kunci:S
"""


def isic_of(oid, sector):
    ov = {}
    for tok in ISIC_OVERRIDE.split():
        k, v = tok.split(':')
        ov[k] = None if v == '-' else v
    return ov[oid] if oid in ov else ISIC_DEFAULT.get(sector)
