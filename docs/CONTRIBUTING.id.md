# Panduan Kontribusi

[English](CONTRIBUTING.md) · **Bahasa Indonesia**

Kontribusi untuk World Salary Map selalu terbuka, baik itu mengoreksi satu angka, memperbaiki kode, maupun merapikan terjemahan. Panduan ini menjelaskan cara melaporkan masalah, menyiapkan perubahan, dan mengirimkannya untuk ditinjau.

## Daftar Isi

- [Cara berkontribusi](#cara-berkontribusi)
- [Menjalankan situs di komputer Anda](#menjalankan-situs-di-komputer-anda)
- [Bekerja dengan data](#bekerja-dengan-data)
- [Mengubah tampilan](#mengubah-tampilan)
- [Mengirim pull request](#mengirim-pull-request)
- [Alur pull request](#alur-pull-request)
- [Daftar periksa kesiapan penulis](#daftar-periksa-kesiapan-penulis)
- [Lisensi](#lisensi)

## Cara berkontribusi

- Menemukan bug? Buka issue dan ceritakan di halaman atau tab mana masalahnya muncul, bahasa dan tema yang Anda pakai, perangkat atau lebar layar, langkah-langkahnya, dan apa yang seharusnya terjadi. Tangkapan layar akan sangat membantu.
- Melihat angka yang janggal? Buka issue berisi nama pekerjaan, negara, angka yang tampil, dan sumber resmi yang Anda pakai sebagai pembanding, lengkap dengan tautannya.
- Punya ide fitur atau sumber data baru? Buka issue dulu sebelum mulai mengerjakan, supaya cakupannya bisa dibahas bersama.
- Ingin langsung memperbaikinya? Fork repositori ini, kerjakan perubahan di branch tersendiri, lalu buka pull request ke `main`.
- Perbaikan kalimat, baik dalam bahasa Indonesia maupun Inggris, juga sangat kami hargai.

## Menjalankan situs di komputer Anda

Cukup siapkan Python 3. Dari folder repositori, jalankan:

```bash
python -m http.server 8000
```

Setelah itu, buka http://localhost:8000 untuk halaman depan atau http://localhost:8000/dashboard/ untuk dashboard.

## Bekerja dengan data

- Gunakan statistik resmi (misalnya ILOSTAT, badan statistik nasional, BLS, ONS, atau BPS) atau studi yang sudah melalui peer review. Angka dari iklan lowongan atau situs gaji yang diisi sendiri oleh pengguna tidak bisa dipakai.
- Simpan berkas sumber mentah di `data/raw/`, dan catat nama sumber, lisensi, serta tanggal unduhnya.
- Latih ulang dengan `python scripts/train_models.py` setelah input panel atau imputasi berubah. Pasang `requirements-models.txt` terlebih dahulu. Build situs membaca hasil tersebut.

```bash
python scripts/build_data.py
python scripts/verify_checksums.py   # baris terakhir harus berbunyi: SEMUA COCOK
python scripts/check_data.py
```

- GitHub menjalankan pemeriksaan yang sama di setiap pull request. Lihat [Alur pull request](#alur-pull-request).
- Laporkan hasil uji menurut target dan tingkat ISCO. Pisahkan paparan dari tren tenaga kerja dan cek perilaku saat data kosong.

## Mengubah tampilan

- Situs ini dibangun dengan HTML, CSS, dan JavaScript biasa, tanpa proses build dan tanpa framework. Mohon pertahankan cara ini, dan tambahkan pustaka baru hanya kalau memang tidak ada pilihan yang lebih sederhana.
- Situs ini tersedia dalam dua bahasa, jadi setiap teks yang Anda tambah atau ubah perlu versi Indonesia dan Inggris. Kalau Anda hanya bisa menyiapkan salah satunya, sebutkan saja di pull request, nanti kami bantu melengkapinya.
- Cek perubahan Anda di tema terang dan gelap, juga di layar seukuran ponsel. Device toolbar di browser sudah cukup untuk ini.
- Jaga agar tampilan tetap mudah diakses: tombol mudah disentuh, teks nyaman dibaca, dan semua fungsi bisa dipakai lewat keyboard.

## Mengirim pull request

1. Isi template yang muncul di GitHub saat Anda membuka pull request: apa yang diubah dan alasannya, sumber setiap angka baru, dan cara Anda memeriksanya. Tautkan issue terkait kalau ada.
2. Kalau Anda mengubah data atau model, jalankan perintah di bagian [Bekerja dengan data](#bekerja-dengan-data).
3. Buka halaman depan dan dashboard untuk memastikan semuanya masih berjalan normal.
4. Kalau perubahan Anda memengaruhi apa yang dilihat pembaca atau cara menjalankan proyek, perbarui juga `README.md` dan `README.id.md`.

Pull request yang kecil dan fokus pada satu hal lebih cepat ditinjau. Kalau ada langkah yang membingungkan, jangan ragu bertanya di issue atau pull request.

## Alur pull request

1. **Judul.** Tulis dengan bentuk `type(scope): message`, misalnya `fix(globe): keep the chosen country in view`. Scope boleh dikosongkan. Pilihan type: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, dan `revert`. Judul ini menjadi pesan commit setelah digabung.
2. **CI** (`.github/workflows/ci.yml`). GitHub membangun ulang data dan mencocokkannya dengan berkas yang disimpan, lalu membuka halaman depan dan semua tab dashboard dalam dua bahasa, di lebar desktop dan ponsel. Untuk kontribusi pertama, pengelola perlu menyetujui dulu agar CI berjalan.
3. **Tinjauan AI.** Setelah CodeRabbit dipasang di repositori, CodeRabbit menunggu CI selesai lalu memberi komentar dan saran perbaikan di baris yang berubah (`.coderabbit.yaml`). Perbaiki setiap temuan, atau balas dengan alasan kalau Anda tidak setuju. Tinjauan AI bisa keliru.
4. **Tinjauan pengelola.** Pengelola melihat pull request setelah CI hijau dan semua komentar terjawab, lalu memutuskan apakah akan digabung.

Untuk menjalankan pemeriksaan halaman sendiri, dengan Google Chrome terpasang:

```bash
python -m pip install playwright
python scripts/check_pages.py   # baris terakhir harus diawali: OK
```

## Daftar periksa kesiapan penulis

Sebelum meminta tinjauan, pastikan hal-hal berikut sudah terpenuhi:

- [ ] Saya sudah membaca panduan ini dan mengecek apakah sudah ada issue atau pull request dengan topik yang sama.
- [ ] Branch saya sudah mengikuti perubahan terbaru di `main`.
- [ ] Pull request ini hanya membahas satu topik, dan deskripsinya menjelaskan apa yang berubah serta alasannya.
- [ ] Setiap angka baru berasal dari sumber resmi atau studi yang sudah melalui peer review, dan sumber serta lisensinya sudah dicatat.
- [ ] Saya tidak mengubah berkas hasil build (`data/*.js`, `data/export/`) secara manual.
- [ ] Kalau saya mengubah data atau model, `build_data.py` berjalan tanpa error dan `verify_checksums.py` diakhiri dengan `SEMUA COCOK`.
- [ ] Teks baru atau yang diubah sudah ada dalam bahasa Indonesia dan Inggris, atau saya sudah menyebutkan bahasa mana yang masih perlu dibantu.
- [ ] Saya sudah mengecek halaman depan dan dashboard di tema terang dan gelap, di desktop dan ponsel, dan tidak ada error di console browser.
- [ ] Setiap kontrol baru bisa dipakai lewat keyboard.
- [ ] README sudah diperbarui kalau perubahan ini akan terasa oleh pembaca atau pengguna.
- [ ] Saya berhak mengirimkan karya ini di bawah lisensi proyek.

## Lisensi

Dengan berkontribusi, Anda setuju bahwa kode Anda dirilis di bawah [Lisensi MIT](../LICENSE). Data yang Anda tambahkan tetap mengikuti lisensi sumbernya, dan lisensi itu harus mengizinkan penyebaran ulang.
