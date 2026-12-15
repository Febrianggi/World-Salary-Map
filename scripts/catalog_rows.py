# id | sector | isco08 | soc2018 | nama (ID) | name (EN)
ROWS = """
software-developer|it|2512|15-1252|Pengembang Perangkat Lunak|Software Developer
web-developer|it|2513|15-1254|Pengembang Web|Web Developer
ui-ux-designer|it|2166|15-1255|Desainer UI/UX|Web & Digital Interface (UI/UX) Designer
data-scientist|it|2511|15-2051|Ilmuwan / Analis Data|Data Scientist & Data Analyst
data-engineer|it|2521|15-1243|Data Engineer / Arsitek Basis Data|Database Architect & Data Engineer
systems-analyst|it|2511|15-1211|Analis Sistem Komputer|Computer Systems Analyst
database-admin|it|2521|15-1242|Administrator Basis Data|Database Administrator
network-admin|it|2522|15-1244|Administrator Jaringan & Sistem|Network & Computer Systems Administrator
network-architect|it|2523|15-1241|Arsitek Jaringan Komputer|Computer Network Architect
cybersecurity|it|2529|15-1212|Analis Keamanan Siber|Information Security Analyst
qa-tester|it|2519|15-1253|Penguji Perangkat Lunak (QA)|Software QA Analyst & Tester
programmer|it|2514|15-1251|Pemrogram Komputer|Computer Programmer
it-support|it|3512|15-1232|Spesialis Dukungan TI (IT Support)|Computer User Support Specialist
network-support|it|3513|15-1231|Teknisi Jaringan Komputer|Computer Network Support Specialist
it-manager|it|1330|11-3021|Manajer TI|Computer & Information Systems Manager
ai-researcher|it|2519|15-1221|Peneliti AI & Ilmu Komputer|Computer & Information Research Scientist (AI/ML)
devops-cloud|it|2529|15-1299|Insinyur DevOps & Cloud|DevOps & Cloud Engineer (Computer Occupations, All Other)
hardware-engineer|it|2152|17-2061|Insinyur Perangkat Keras Komputer|Computer Hardware Engineer
telecom-technician|it|7422|49-2022|Teknisi Telekomunikasi|Telecommunications Equipment Installer & Repairer
dokter-umum|kesehatan|2211|29-1215|Dokter Umum|General Practitioner (Family Medicine Physician)
dokter-penyakit-dalam|kesehatan|2212|29-1216|Dokter Spesialis Penyakit Dalam|General Internal Medicine Physician
dokter-anak|kesehatan|2212|29-1221|Dokter Spesialis Anak|Pediatrician
dokter-bedah|kesehatan|2212|29-1249|Dokter Spesialis Bedah|Surgeon
dokter-anestesi|kesehatan|2212|29-1211|Dokter Spesialis Anestesi|Anesthesiologist
psikiater|kesehatan|2212|29-1223|Psikiater|Psychiatrist
dokter-kandungan|kesehatan|2212|29-1218|Dokter Kandungan (Obgyn)|Obstetrician & Gynecologist
radiolog|kesehatan|2212|29-1224|Dokter Spesialis Radiologi|Radiologist
dokter-kulit|kesehatan|2212|29-1213|Dokter Spesialis Kulit|Dermatologist
kardiolog|kesehatan|2212|29-1212|Dokter Spesialis Jantung|Cardiologist
dokter-gigi|kesehatan|2261|29-1021|Dokter Gigi|Dentist
apoteker|kesehatan|2262|29-1051|Apoteker|Pharmacist
perawat|kesehatan|2221|29-1141|Perawat (Ners)|Registered Nurse
perawat-praktisi|kesehatan|2221|29-1171|Perawat Praktisi Lanjut|Nurse Practitioner
bidan|kesehatan|2222|29-1161|Bidan|Midwife (Nurse Midwife)
asisten-dokter|kesehatan|2240|29-1071|Asisten Dokter (Physician Assistant)|Physician Assistant
perawat-vokasi|kesehatan|3221|29-2061|Perawat Vokasi|Licensed Practical Nurse
fisioterapis|kesehatan|2264|29-1123|Fisioterapis|Physical Therapist
terapis-okupasi|kesehatan|2269|29-1122|Terapis Okupasi|Occupational Therapist
terapis-wicara|kesehatan|2266|29-1127|Terapis Wicara|Speech-Language Pathologist
ahli-gizi|kesehatan|2265|29-1031|Ahli Gizi (Dietisien)|Dietitian & Nutritionist
psikolog-klinis|kesehatan|2634|19-3033|Psikolog Klinis|Clinical & Counseling Psychologist
optometris|kesehatan|2267|29-1041|Optometris|Optometrist
dokter-hewan|kesehatan|2250|29-1131|Dokter Hewan|Veterinarian
analis-lab-medis|kesehatan|3212|29-2010|Ahli Teknologi Laboratorium Medis|Medical & Clinical Laboratory Technologist
radiografer|kesehatan|3211|29-2034|Radiografer|Radiologic Technologist
sonografer|kesehatan|3211|29-2032|Sonografer|Diagnostic Medical Sonographer
paramedis|kesehatan|3258|29-2043|Paramedis|Paramedic
teknisi-farmasi|kesehatan|3213|29-2052|Tenaga Teknis Kefarmasian|Pharmacy Technician
terapis-gigi|kesehatan|3251|29-1292|Terapis Gigi & Mulut|Dental Hygienist
perekam-medis|kesehatan|3252|29-2072|Perekam Medis & Informasi Kesehatan|Medical Records Specialist
asisten-medis|kesehatan|3256|31-9092|Asisten Medis|Medical Assistant
asisten-perawat|kesehatan|5321|31-1131|Asisten Perawat|Nursing Assistant
pramurukti|kesehatan|5322|31-1120|Pramurukti / Pendamping Lansia|Home Health & Personal Care Aide
manajer-rs|kesehatan|1342|11-9111|Manajer Layanan Kesehatan|Medical & Health Services Manager
guru-paud|pendidikan|2342|25-2011|Guru PAUD / TK|Preschool Teacher
guru-sd|pendidikan|2341|25-2021|Guru SD|Elementary School Teacher
guru-smp|pendidikan|2330|25-2022|Guru SMP|Middle School Teacher
guru-sma|pendidikan|2330|25-2031|Guru SMA / SMK|Secondary School Teacher
guru-slb|pendidikan|2352|25-2052|Guru Pendidikan Khusus (SLB)|Special Education Teacher
dosen|pendidikan|2310|25-1000|Dosen|Postsecondary Teacher (University Lecturer)
instruktur-vokasi|pendidikan|2320|25-1194|Instruktur Pendidikan Vokasi|Career & Technical Education Teacher, Postsecondary
guru-bahasa|pendidikan|2353|25-3011|Guru Bahasa & Pendidikan Orang Dewasa|Adult Basic Education & ESL Instructor
guru-les|pendidikan|2359|25-3041|Guru Les / Tutor|Tutor
asisten-guru|pendidikan|5312|25-9045|Asisten Guru|Teaching Assistant
kepala-sekolah|pendidikan|1345|11-9032|Kepala Sekolah|K-12 Education Administrator (Principal)
admin-pendidikan-tinggi|pendidikan|1345|11-9033|Pimpinan / Administrator Perguruan Tinggi|Postsecondary Education Administrator
desainer-instruksional|pendidikan|2351|25-9031|Desainer Instruksional|Instructional Coordinator
pustakawan|pendidikan|2622|25-4022|Pustakawan|Librarian & Media Collections Specialist
konselor-sekolah|pendidikan|2635|21-1012|Konselor Pendidikan & Karier|Educational, Guidance & Career Counselor
akuntan|keuangan|2411|13-2011|Akuntan & Auditor|Accountant & Auditor
analis-keuangan|keuangan|2413|13-2051|Analis Keuangan|Financial & Investment Analyst
perencana-keuangan|keuangan|2412|13-2052|Perencana Keuangan|Personal Financial Advisor
manajer-keuangan|keuangan|1211|11-3031|Manajer Keuangan|Financial Manager
aktuaris|keuangan|2120|15-2011|Aktuaris|Actuary
analis-anggaran|keuangan|2413|13-2031|Analis Anggaran|Budget Analyst
analis-kredit|keuangan|2413|13-2041|Analis Kredit|Credit Analyst
pemeriksa-keuangan|keuangan|2411|13-2061|Pemeriksa Keuangan (Regulator)|Financial Examiner
pialang|keuangan|3311|41-3031|Pialang & Sales Sekuritas|Securities & Financial Services Sales Agent
petugas-kredit|keuangan|3312|13-2072|Petugas Kredit (Loan Officer)|Loan Officer
underwriter|keuangan|3321|13-2053|Underwriter Asuransi|Insurance Underwriter
penilai-klaim|keuangan|3315|13-1031|Penilai Klaim Asuransi|Claims Adjuster, Examiner & Investigator
agen-asuransi|keuangan|3321|41-3021|Agen Asuransi|Insurance Sales Agent
konsultan-pajak|keuangan|3313|13-2082|Konsultan / Penyusun Pajak|Tax Preparer
penilai-properti|keuangan|3315|13-2020|Penilai Properti (Appraiser)|Property Appraiser & Assessor
teller|keuangan|4211|43-3071|Teller Bank|Bank Teller
staf-pembukuan|keuangan|4311|43-3031|Staf Pembukuan & Akuntansi|Bookkeeping, Accounting & Auditing Clerk
staf-penggajian|keuangan|4313|43-3051|Staf Penggajian (Payroll)|Payroll & Timekeeping Clerk
penagih|keuangan|4214|43-3011|Penagih Tagihan (Collector)|Bill & Account Collector
ceo|bisnis|1120|11-1011|Direktur Utama / CEO|Chief Executive
manajer-umum|bisnis|1219|11-1021|Manajer Umum & Operasional|General & Operations Manager
manajer-sdm|bisnis|1212|11-3121|Manajer SDM|Human Resources Manager
manajer-administrasi|bisnis|1219|11-3012|Manajer Layanan Administrasi|Administrative Services Manager
manajer-fasilitas|bisnis|1219|11-3013|Manajer Fasilitas|Facilities Manager
manajer-pengadaan|bisnis|1324|11-3061|Manajer Pengadaan|Purchasing Manager
konsultan-manajemen|bisnis|2421|13-1111|Konsultan Manajemen & Analis Bisnis|Management Analyst / Consultant
manajer-proyek|bisnis|2421|13-1082|Manajer Proyek|Project Management Specialist
spesialis-keberlanjutan|bisnis|2421|13-1199|Spesialis Keberlanjutan & Operasional Bisnis|Sustainability & Business Operations Specialist
spesialis-sdm|bisnis|2423|13-1071|Spesialis SDM & Rekrutmen|Human Resources Specialist / Recruiter
kompensasi-benefit|bisnis|2423|13-1141|Spesialis Kompensasi & Benefit|Compensation & Benefits Specialist
spesialis-pelatihan|bisnis|2424|13-1151|Spesialis Pelatihan & Pengembangan|Training & Development Specialist
event-planner|bisnis|3332|13-1121|Perencana Acara (Event Planner)|Meeting, Convention & Event Planner
staf-pengadaan|bisnis|3323|13-1020|Buyer & Staf Pengadaan|Buyer & Purchasing Agent
asisten-eksekutif|bisnis|3343|43-6011|Sekretaris Eksekutif|Executive Secretary & Administrative Assistant
sekretaris|bisnis|4120|43-6014|Sekretaris & Asisten Administrasi|Secretary & Administrative Assistant
staf-administrasi|bisnis|4110|43-9061|Staf Administrasi Umum|General Office Clerk
entri-data|bisnis|4132|43-9021|Petugas Entri Data|Data Entry Keyer
resepsionis|bisnis|4226|43-4171|Resepsionis|Receptionist
customer-service|bisnis|4222|43-4051|Customer Service|Customer Service Representative
manajer-pemasaran|pemasaran|1221|11-2021|Manajer Pemasaran|Marketing Manager
manajer-penjualan|pemasaran|1221|11-2022|Manajer Penjualan|Sales Manager
manajer-humas|pemasaran|1222|11-2032|Manajer Humas|Public Relations Manager
manajer-periklanan|pemasaran|1222|11-2011|Manajer Periklanan & Promosi|Advertising & Promotions Manager
spesialis-pemasaran|pemasaran|2431|13-1161|Spesialis Pemasaran Digital & Riset Pasar|Market Research Analyst & Marketing Specialist
spesialis-humas|pemasaran|2432|27-3031|Spesialis Humas (PR)|Public Relations Specialist
sales-teknis|pemasaran|2433|41-4011|Sales Teknis & Ilmiah|Sales Representative, Technical & Scientific Products
sales-engineer|pemasaran|2433|41-9031|Sales Engineer|Sales Engineer
sales-b2b|pemasaran|3322|41-4012|Sales Representative (B2B)|Sales Representative, Wholesale & Manufacturing
sales-iklan|pemasaran|3339|41-3011|Sales Iklan|Advertising Sales Agent
supervisor-toko|pemasaran|5222|41-1011|Supervisor / Kepala Toko|First-Line Supervisor of Retail Sales Workers
pramuniaga|pemasaran|5223|41-2031|Pramuniaga|Retail Salesperson
kasir|pemasaran|5230|41-2011|Kasir|Cashier
telemarketer|pemasaran|5244|41-9041|Telemarketer|Telemarketer
insinyur-sipil|teknik|2142|17-2051|Insinyur Sipil|Civil Engineer
insinyur-mesin|teknik|2144|17-2141|Insinyur Mesin|Mechanical Engineer
insinyur-listrik|teknik|2151|17-2071|Insinyur Listrik|Electrical Engineer
insinyur-elektronika|teknik|2152|17-2072|Insinyur Elektronika|Electronics Engineer
insinyur-kimia|teknik|2145|17-2041|Insinyur Kimia|Chemical Engineer
insinyur-industri|teknik|2141|17-2112|Insinyur Industri|Industrial Engineer
insinyur-lingkungan|teknik|2143|17-2081|Insinyur Lingkungan|Environmental Engineer
insinyur-dirgantara|teknik|2144|17-2011|Insinyur Dirgantara|Aerospace Engineer
insinyur-biomedis|teknik|2149|17-2031|Insinyur Biomedis|Bioengineer & Biomedical Engineer
insinyur-material|teknik|2149|17-2131|Insinyur Material|Materials Engineer
insinyur-nuklir|teknik|2149|17-2161|Insinyur Nuklir|Nuclear Engineer
insinyur-k3|teknik|2149|17-2111|Insinyur Keselamatan (K3)|Health & Safety Engineer
arsitek|teknik|2161|17-1011|Arsitek|Architect
arsitek-lanskap|teknik|2162|17-1012|Arsitek Lanskap|Landscape Architect
surveyor|teknik|2165|17-1022|Surveyor (Juru Ukur)|Surveyor
estimator-biaya|teknik|2149|13-1051|Estimator Biaya (Quantity Surveyor)|Cost Estimator
manajer-teknik|teknik|1223|11-9041|Manajer Teknik & Arsitektur|Architectural & Engineering Manager
drafter|teknik|3118|17-3011|Drafter / Juru Gambar Teknik|Architectural & Civil Drafter
teknisi-sipil|teknik|3112|17-3022|Teknisi Teknik Sipil|Civil Engineering Technician
teknisi-elektro|teknik|3113|17-3023|Teknisi Teknik Elektro|Electrical & Electronic Engineering Technician
teknisi-mesin|teknik|3115|17-3027|Teknisi Teknik Mesin|Mechanical Engineering Technician
manajer-konstruksi|konstruksi|1323|11-9021|Manajer Konstruksi|Construction Manager
mandor|konstruksi|3123|47-1011|Mandor Konstruksi|First-Line Supervisor of Construction Trades
inspektur-bangunan|konstruksi|3112|47-4011|Inspektur Bangunan|Construction & Building Inspector
tukang-listrik|konstruksi|7411|47-2111|Teknisi Listrik Bangunan (Electrician)|Electrician
tukang-ledeng|konstruksi|7126|47-2152|Tukang Ledeng / Pipa|Plumber, Pipefitter & Steamfitter
tukang-kayu|konstruksi|7115|47-2031|Tukang Kayu|Carpenter
tukang-batu|konstruksi|7112|47-2021|Tukang Batu|Brickmason & Blockmason
tukang-cor|konstruksi|7114|47-2051|Tukang Cor & Plester Beton|Cement Mason & Concrete Finisher
tukang-besi|konstruksi|7214|47-2171|Tukang Besi Beton|Reinforcing Iron & Rebar Worker
tukang-keramik|konstruksi|7122|47-2044|Tukang Keramik & Batu Alam|Tile & Stone Setter
tukang-cat|konstruksi|7131|47-2141|Tukang Cat Bangunan|Construction Painter
tukang-atap|konstruksi|7121|47-2181|Tukang Atap|Roofer
operator-alat-berat|konstruksi|8342|47-2073|Operator Alat Berat|Construction Equipment Operator
kuli-bangunan|konstruksi|9313|47-2061|Pekerja Konstruksi|Construction Laborer
agen-properti|konstruksi|3334|41-9022|Agen Properti|Real Estate Sales Agent
manajer-properti|konstruksi|3334|11-9141|Manajer Properti|Property & Real Estate Manager
manajer-produksi|manufaktur|1321|11-3051|Manajer Produksi / Pabrik|Industrial Production Manager
supervisor-produksi|manufaktur|3122|51-1011|Supervisor Produksi|First-Line Supervisor of Production Workers
operator-kimia|manufaktur|3133|51-8091|Operator Pabrik Kimia|Chemical Plant & System Operator
operator-cnc|manufaktur|7223|51-9161|Operator Mesin CNC|CNC Tool Operator
masinis-mesin|manufaktur|7223|51-4041|Juru Mesin Perkakas (Machinist)|Machinist
tukang-las|manufaktur|7212|51-4121|Tukang Las|Welder, Cutter & Brazer
pengrajin-mebel|manufaktur|7522|51-7011|Pengrajin Mebel|Cabinetmaker & Bench Carpenter
penjahit|manufaktur|7531|51-6052|Penjahit|Tailor & Dressmaker
tukang-roti|manufaktur|7512|51-3011|Tukang Roti|Baker
tukang-daging|manufaktur|7511|51-3021|Tukang Daging|Butcher & Meat Cutter
pengrajin-perhiasan|manufaktur|7313|51-9071|Pengrajin Perhiasan|Jeweler
operator-cetak|manufaktur|7322|51-5112|Operator Mesin Cetak|Printing Press Operator
inspektur-qc|manufaktur|7543|51-9061|Pemeriksa Mutu (QC)|Quality Control Inspector
operator-plastik|manufaktur|8142|51-4072|Operator Mesin Cetak Plastik|Plastic Molding Machine Operator
operator-jahit|manufaktur|8153|51-6031|Operator Mesin Jahit|Sewing Machine Operator
operator-pangan|manufaktur|8160|51-3092|Operator Pengolahan Makanan|Food Batchmaker
operator-pengemasan|manufaktur|8183|51-9111|Operator Mesin Pengemasan|Packaging Machine Operator
perakit-elektronik|manufaktur|8212|51-2028|Perakit Elektronik|Electrical & Electronic Assembler
perakit|manufaktur|8219|51-2090|Perakit Produk (Assembler)|Assembler & Fabricator
buruh-pabrik|manufaktur|9329|51-9198|Pembantu Produksi (Buruh Pabrik)|Production Helper
manajer-pertanian|pertanian|1311|11-9013|Manajer Pertanian / Perkebunan|Farmer, Rancher & Agricultural Manager
ahli-agronomi|pertanian|2132|19-1013|Ahli Agronomi (Tanah & Tanaman)|Soil & Plant Scientist
teknisi-pertanian|pertanian|3142|19-4012|Teknisi Pertanian & Pangan|Agricultural Technician
pekerja-kehutanan|pertanian|6210|45-4011|Pekerja Kehutanan & Konservasi|Forest & Conservation Worker
nelayan|pertanian|6222|45-3031|Nelayan|Fishing & Hunting Worker
operator-alat-pertanian|pertanian|8341|45-2091|Operator Mesin Pertanian|Agricultural Equipment Operator
buruh-tani|pertanian|9211|45-2092|Buruh Tani / Pekerja Kebun|Farmworker (Crop & Greenhouse)
pekerja-peternakan|pertanian|9212|45-2093|Pekerja Peternakan & Perikanan Budidaya|Farmworker (Livestock & Aquaculture)
insinyur-perminyakan|energi|2146|17-2171|Insinyur Perminyakan|Petroleum Engineer
insinyur-pertambangan|energi|2146|17-2151|Insinyur Pertambangan|Mining & Geological Engineer
geolog|energi|2114|19-2042|Geolog / Geosaintis|Geoscientist
operator-pembangkit|energi|3131|51-8013|Operator Pembangkit Listrik|Power Plant Operator
operator-ipal|energi|3132|51-8031|Operator Instalasi Air & Limbah|Water & Wastewater Treatment Plant Operator
operator-kilang|energi|3134|51-8093|Operator Kilang Minyak|Petroleum Refinery Operator
pemasang-panel-surya|energi|7411|47-2231|Pemasang Panel Surya|Solar Photovoltaic Installer
teknisi-turbin-angin|energi|7412|49-9081|Teknisi Turbin Angin|Wind Turbine Technician
teknisi-jaringan-listrik|energi|7413|49-9051|Teknisi Jaringan Listrik|Electrical Power-Line Installer & Repairer
operator-tambang|energi|8111|47-5041|Operator Mesin Tambang|Mining Machine Operator
operator-pengeboran|energi|8113|47-5012|Operator Pengeboran Migas|Rotary Drill Operator (Oil & Gas)
pekerja-migas|energi|9311|47-5071|Pekerja Lapangan Migas|Roustabout (Oil & Gas)
pilot|transportasi|3153|53-2011|Pilot Pesawat|Airline Pilot, Copilot & Flight Engineer
atc|transportasi|3154|53-2021|Pemandu Lalu Lintas Udara (ATC)|Air Traffic Controller
nakhoda|transportasi|3152|53-5021|Nakhoda & Perwira Kapal|Ship Captain, Mate & Pilot
pramugari|transportasi|5111|53-2031|Pramugari / Pramugara|Flight Attendant
manajer-logistik|transportasi|1324|11-3071|Manajer Logistik & Distribusi|Transportation, Storage & Distribution Manager
analis-logistik|transportasi|2421|13-1081|Analis Logistik|Logistician
agen-kargo|transportasi|3331|43-5011|Agen Kargo & Forwarder|Cargo & Freight Agent
dispatcher|transportasi|4323|43-5032|Dispatcher (Pengatur Armada)|Dispatcher
staf-pengiriman|transportasi|4321|43-5071|Staf Pengiriman & Penerimaan Barang|Shipping, Receiving & Inventory Clerk
tukang-pos|transportasi|4412|43-5052|Pengantar Pos|Postal Service Mail Carrier
masinis-kereta|transportasi|8311|53-4011|Masinis Kereta Api|Locomotive Engineer
sopir-truk|transportasi|8332|53-3032|Sopir Truk|Heavy & Tractor-Trailer Truck Driver
kurir-pengiriman|transportasi|8322|53-3033|Sopir Pengiriman Barang|Light Truck & Delivery Services Driver
sopir-bus|transportasi|8331|53-3052|Sopir Bus|Bus Driver, Transit & Intercity
sopir-taksi|transportasi|8322|53-3054|Sopir Taksi / Online|Taxi Driver
operator-crane|transportasi|8343|53-7021|Operator Crane|Crane & Tower Operator
operator-forklift|transportasi|8344|53-7051|Operator Forklift|Industrial Truck & Tractor Operator
pelaut|transportasi|8350|53-5011|Pelaut / Anak Buah Kapal|Sailor & Marine Oiler
pekerja-gudang|transportasi|9333|53-7062|Pekerja Gudang & Bongkar Muat|Laborer & Freight, Stock & Material Mover
staf-stok|transportasi|9334|53-7065|Petugas Stok & Pengambil Pesanan|Stocker & Order Filler
kurir|transportasi|9621|43-5021|Kurir / Messenger|Courier & Messenger
manajer-hotel|pariwisata|1411|11-9081|Manajer Hotel|Lodging Manager
manajer-restoran|pariwisata|1412|11-9051|Manajer Restoran|Food Service Manager
chef|pariwisata|3434|35-1011|Kepala Koki (Chef)|Chef & Head Cook
agen-perjalanan|pariwisata|4221|41-3041|Agen Perjalanan|Travel Agent
resepsionis-hotel|pariwisata|4224|43-4081|Resepsionis Hotel (Front Desk)|Hotel, Motel & Resort Desk Clerk
pemandu-wisata|pariwisata|5113|39-7010|Pemandu Wisata|Tour & Travel Guide
juru-masak|pariwisata|5120|35-2014|Juru Masak Restoran|Restaurant Cook
pelayan|pariwisata|5131|35-3031|Pelayan Restoran (Waiter)|Waiter & Waitress
bartender|pariwisata|5132|35-3011|Bartender|Bartender
barista|pariwisata|5246|35-3023|Barista & Pramusaji Konter|Fast Food & Counter Worker (incl. Barista)
juru-masak-cepat-saji|pariwisata|9411|35-2011|Juru Masak Cepat Saji|Fast Food Cook
pencuci-piring|pariwisata|9412|35-9021|Pencuci Piring|Dishwasher
pengacara|hukum|2611|23-1011|Pengacara / Advokat|Lawyer
hakim|hukum|2612|23-1023|Hakim|Judge & Magistrate
mediator|hukum|2619|23-1022|Mediator & Arbiter|Arbitrator, Mediator & Conciliator
analis-kebijakan|hukum|2633|19-3094|Analis Kebijakan / Ilmuwan Politik|Political Scientist
perencana-kota|hukum|2164|19-3051|Perencana Kota & Wilayah|Urban & Regional Planner
ahli-k3|hukum|2263|19-5011|Ahli K3 (Keselamatan & Kesehatan Kerja)|Occupational Health & Safety Specialist
paralegal|hukum|3411|23-2011|Paralegal / Asisten Hukum|Paralegal & Legal Assistant
sekretaris-hukum|hukum|3342|43-6012|Sekretaris Hukum|Legal Secretary
pemeriksa-pajak|hukum|3352|13-2081|Pemeriksa Pajak|Tax Examiner, Collector & Revenue Agent
detektif|hukum|3355|33-3021|Detektif / Penyidik|Detective & Criminal Investigator
polisi|hukum|5412|33-3051|Polisi Patroli|Police & Sheriff's Patrol Officer
pemadam-kebakaran|hukum|5411|33-2011|Petugas Pemadam Kebakaran|Firefighter
sipir|hukum|5413|33-3012|Petugas Pemasyarakatan (Sipir)|Correctional Officer & Jailer
satpam|hukum|5414|33-9032|Satpam (Petugas Keamanan)|Security Guard
art-director|kreatif|2166|27-1011|Direktur Seni (Art Director)|Art Director
desainer-grafis|kreatif|2166|27-1024|Desainer Grafis|Graphic Designer
animator|kreatif|2166|27-1014|Animator & Seniman Efek Visual|Special Effects Artist & Animator
desainer-produk|kreatif|2163|27-1021|Desainer Produk Industri|Commercial & Industrial Designer
desainer-fesyen|kreatif|2163|27-1022|Desainer Fesyen|Fashion Designer
seniman|kreatif|2651|27-1013|Seniman / Ilustrator|Fine Artist & Illustrator
penulis|kreatif|2641|27-3043|Penulis & Pengarang|Writer & Author
penulis-teknis|kreatif|2641|27-3042|Penulis Teknis|Technical Writer
editor|kreatif|2642|27-3041|Editor Naskah|Editor
jurnalis|kreatif|2642|27-3023|Jurnalis / Reporter|News Analyst, Reporter & Journalist
penerjemah|kreatif|2643|27-3091|Penerjemah & Juru Bahasa|Interpreter & Translator
produser-sutradara|kreatif|2654|27-2012|Produser & Sutradara|Producer & Director
penyiar|kreatif|2656|27-3011|Penyiar Radio / TV|Broadcast Announcer & Radio DJ
desainer-interior|kreatif|3432|27-1025|Desainer Interior|Interior Designer
fotografer|kreatif|3431|27-4021|Fotografer|Photographer
pelatih-olahraga|kreatif|3422|27-2022|Pelatih Olahraga|Coach & Scout
videografer|kreatif|3521|27-4031|Videografer / Operator Kamera|Camera Operator (TV, Video & Film)
editor-video|kreatif|3521|27-4032|Editor Video & Film|Film & Video Editor
teknisi-audio|kreatif|3521|27-4014|Teknisi Audio (Sound Engineer)|Sound Engineering Technician
manajer-riset|sains|1223|11-9121|Manajer Riset Ilmiah|Natural Sciences Manager
fisikawan|sains|2111|19-2012|Fisikawan|Physicist
astronom|sains|2111|19-2011|Astronom|Astronomer
meteorolog|sains|2112|19-2021|Ahli Meteorologi|Atmospheric & Space Scientist
ahli-kimia|sains|2113|19-2031|Ahli Kimia|Chemist
statistikawan|sains|2120|15-2041|Ahli Statistik|Statistician
matematikawan|sains|2120|15-2021|Matematikawan|Mathematician
analis-riset-operasi|sains|2120|15-2031|Analis Riset Operasi|Operations Research Analyst
biokimiawan|sains|2131|19-1021|Biokimiawan & Biofisikawan|Biochemist & Biophysicist
mikrobiolog|sains|2131|19-1022|Mikrobiolog|Microbiologist
ahli-zoologi|sains|2131|19-1023|Ahli Zoologi & Satwa Liar|Zoologist & Wildlife Biologist
ilmuwan-medis|sains|2131|19-1042|Peneliti Medis|Medical Scientist
epidemiolog|sains|2131|19-1041|Epidemiolog|Epidemiologist
ilmuwan-lingkungan|sains|2133|19-2041|Ilmuwan Lingkungan|Environmental Scientist
ilmuwan-konservasi|sains|2133|19-1031|Ilmuwan Konservasi|Conservation Scientist
ahli-pangan|sains|2145|19-1012|Ahli Teknologi Pangan|Food Scientist & Technologist
ekonom|sains|2631|19-3011|Ekonom|Economist
sosiolog|sains|2632|19-3041|Sosiolog|Sociologist
antropolog|sains|2632|19-3091|Antropolog & Arkeolog|Anthropologist & Archeologist
sejarawan|sains|2633|19-3093|Sejarawan|Historian
teknisi-kimia|sains|3111|19-4031|Teknisi Laboratorium Kimia|Chemical Technician
teknisi-biologi|sains|3141|19-4021|Teknisi Biologi|Biological Technician
manajer-layanan-sosial|sosial|1344|11-9151|Manajer Layanan Sosial|Social & Community Service Manager
pekerja-sosial|sosial|2635|21-1021|Pekerja Sosial (Anak & Keluarga)|Child, Family & School Social Worker
pekerja-sosial-medis|sosial|2635|21-1022|Pekerja Sosial Medis|Healthcare Social Worker
konselor-kesehatan-mental|sosial|2635|21-1018|Konselor Kesehatan Mental & Adiksi|Substance Abuse, Behavioral & Mental Health Counselor
pemuka-agama|sosial|2636|21-2011|Pemuka Agama|Clergy
penyuluh-kesehatan|sosial|2269|21-1091|Penyuluh Kesehatan|Health Education Specialist
pendamping-sosial|sosial|3412|21-1093|Pendamping Layanan Sosial|Social & Human Service Assistant
kader-kesehatan|sosial|3253|21-1094|Petugas Kesehatan Masyarakat|Community Health Worker
terapis-pijat|jasa|3255|31-9011|Terapis Pijat & Spa|Massage Therapist
instruktur-kebugaran|jasa|3423|39-9031|Instruktur Kebugaran / Personal Trainer|Exercise Trainer & Group Fitness Instructor
penata-rambut|jasa|5141|39-5012|Penata Rambut|Hairdresser, Hairstylist & Cosmetologist
tukang-cukur|jasa|5141|39-5011|Tukang Cukur (Barber)|Barber
ahli-perawatan-kulit|jasa|5142|39-5094|Ahli Perawatan Kulit (Esthetician)|Skincare Specialist
manikuris|jasa|5142|39-5092|Manikuris & Pedikuris|Manicurist & Pedicurist
pengasuh-anak|jasa|5311|39-9011|Pengasuh Anak|Childcare Worker
perawat-hewan|jasa|5164|39-2021|Perawat & Groomer Hewan|Animal Caretaker
pengendali-hama|jasa|7544|37-2021|Pengendali Hama|Pest Control Worker
petugas-kebersihan|jasa|9112|37-2011|Petugas Kebersihan (Cleaning Service)|Janitor & Cleaner
housekeeping|jasa|9111|37-2012|Petugas Housekeeping / Asisten Rumah Tangga|Maid & Housekeeping Cleaner
petugas-laundry|jasa|9121|51-6011|Petugas Laundry|Laundry & Dry-Cleaning Worker
tukang-kebun|jasa|9214|37-3011|Tukang Kebun & Pertamanan|Landscaping & Groundskeeping Worker
petugas-sampah|jasa|9611|53-7081|Petugas Pengangkut Sampah|Refuse & Recyclable Material Collector
montir-mobil|perbaikan|7231|49-3023|Montir Mobil|Automotive Service Technician & Mechanic
mekanik-diesel|perbaikan|7231|49-3031|Mekanik Diesel (Truk & Bus)|Bus & Truck Mechanic / Diesel Engine Specialist
mekanik-motor|perbaikan|7231|49-3052|Mekanik Sepeda Motor|Motorcycle Mechanic
teknisi-bodi-mobil|perbaikan|7213|49-3021|Teknisi Bodi & Cat Mobil|Automotive Body Repairer
teknisi-pesawat|perbaikan|7232|49-3011|Teknisi Pesawat|Aircraft Mechanic & Service Technician
mekanik-industri|perbaikan|7233|49-9041|Mekanik Mesin Industri|Industrial Machinery Mechanic
teknisi-pemeliharaan|perbaikan|7233|49-9071|Teknisi Pemeliharaan Gedung|General Maintenance & Repair Worker
teknisi-ac|perbaikan|7127|49-9021|Teknisi AC & Refrigerasi|HVAC & Refrigeration Mechanic
teknisi-lift|perbaikan|7412|47-4021|Teknisi Lift & Eskalator|Elevator & Escalator Installer & Repairer
teknisi-elektronik|perbaikan|7421|49-2094|Teknisi Elektronik Industri|Electrical & Electronics Repairer, Commercial & Industrial
teknisi-elektromedis|perbaikan|7421|49-9062|Teknisi Elektromedis|Medical Equipment Repairer
teknisi-komputer|perbaikan|7422|49-2011|Teknisi Servis Komputer & ATM|Computer, ATM & Office Machine Repairer
tukang-kunci|perbaikan|7222|49-9094|Tukang Kunci|Locksmith & Safe Repairer
"""
def rows():
    out = []
    for line in ROWS.strip().splitlines():
        p = line.split('|')
        assert len(p) == 6, line
        out.append(dict(id=p[0], sector=p[1], isco=p[2], soc=p[3], name=p[4], en=p[5]))
    return out
if __name__ == '__main__':
    r = rows()
    ids = [x['id'] for x in r]
    assert len(ids) == len(set(ids)), 'dup id'
    socs = [x['soc'] for x in r]
    import collections
    d = [k for k, v in collections.Counter(socs).items() if v > 1]
    print(len(r), 'rows; dup socs:', d)
    print(','.join(socs))
