# MUSIC NM — GitHub Pages

Paket produksi statis untuk GitHub Pages. Paket ini berisi halaman, kode aplikasi, aset yang dipakai, dan ikon PWA.

## Cara memasang
1. Unduh dan ekstrak ZIP.
2. Buka folder `MUSIC-NM-main` hasil ekstraksi.
3. Unggah **isi folder ini** ke root repository GitHub (bukan folder pembungkus ZIP).
4. Pastikan `index.html` berada sejajar dengan folder `music-nm`.
5. Di GitHub, buka **Settings → Pages**, pilih branch yang digunakan dan folder `/ (root)`, lalu simpan.
6. Buka alamat Pages repository. `index.html` akan mengarahkan ke folder `music-nm`.

## Isi paket
- `index.html`: pengarah dari root repository ke aplikasi.
- `music-nm/`: aplikasi utama, modul pendukung, CSS, ikon, manifest, dan `sw.js` untuk cache dasar app shell.

## Berkas yang tidak disertakan
- Folder `music-nm/fonts/`: tidak direferensikan aplikasi; font dimuat melalui Google Fonts.
- `music-nm/music-nm-logo-source.png`: salinan identik dari `music-nm/pwa-icon-512.png`.

## Catatan penting tentang API Key
GitHub Pages hanya menyajikan file statis; ia tidak menyediakan server rahasia untuk menyimpan API Key. Key yang dimasukkan pada Pengaturan aplikasi disimpan di penyimpanan lokal browser (`localStorage`) dan dikirim dari browser ke layanan API. Jangan menaruh API Key pribadi di file JavaScript, HTML, konfigurasi publik, atau commit repository publik. Menyembunyikan klik kanan/F12 hanya penghalang ringan, bukan perlindungan API Key. Untuk memakai satu set key milik pemilik aplikasi secara aman bagi semua pengunjung, diperlukan backend/proxy dengan autentikasi dan pembatasan penggunaan.

## Catatan fitur
Service worker menyimpan halaman dan aset aplikasi agar kerangka aplikasi dapat dibuka kembali saat offline. Pembuatan lagu, Cover, upload, dan pengambilan hasil audio tetap memerlukan koneksi internet dan layanan API pihak ketiga. File ini bukan paket server/backend.

## Identitas instalasi PWA
Manifest menggunakan ID permanen khusus MUSIC NM (`/__apps__/music-nm-studio`) agar browser dapat membedakan instalasi MUSIC NM dari PWA lain pada origin yang sama. Cakupan service worker tetap terbatas pada folder aplikasi `music-nm/`. Jika ikon lama sudah terlanjur menyatu dengan aplikasi lain, hapus hanya ikon/instalasi MUSIC NM yang lama dari perangkat, lalu buka ulang alamat aplikasi dan pasang versi ini.
