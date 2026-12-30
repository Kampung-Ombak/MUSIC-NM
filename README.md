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

## Pengaturan vokal pada mode Cover
- Audio sumber menjadi acuan lagu: melodi/urutan nada, phrasing, ritme, dan timing.
- Audio sumber **bukan** acuan karakter suara penyanyi. Kolom **Deskripsi Utama** mengendalikan karakter vokal, tekstur, timbre, resonansi, register, serta kesan tinggi-rendah suara.
- Deskripsi vokal singkat seperti `raspy vocal` tetap diprioritaskan apa adanya. Aplikasi tidak menambahkan karakter bawaan seperti warm, baritone, atau soft yang dapat bertentangan dengan prompt pengguna.
- Instruksi internal hanya menjaga delivery tetap natural dan terkendali serta menghindari suara yang kasar menusuk/melengking; instruksi ini tidak boleh menghapus tekstur vokal yang diminta.
- Instruksi prompt adalah arahan untuk model generator, bukan pemisahan audio secara matematis. Karena audio referensi tetap dikirim ke layanan generator, model masih mungkin mewarisi sebagian karakter suara sumber. Pemisahan penuh memerlukan pipeline terpisah seperti ekstraksi melodi/vokal dan sintesis ulang yang didukung layanan terkait.

## Identitas instalasi PWA
- ID PWA MUSIC NM ditetapkan secara eksplisit ke `/SONGNMFY/songnmfy/music-nm/` agar unik pada origin GitHub Pages yang sama dengan aplikasi lain.
- `start_url` dan `scope` tetap relatif (`./`) sehingga halaman awal dan cakupan service worker mengikuti direktori aplikasi `music-nm/`.
- Service worker menggunakan cache khusus `music-nm-shell-v17`; cache aplikasi lain tidak dihapus.
- Paket ini hanya mengubah identitas PWA MUSIC NM. Tidak ada file atau konfigurasi Audionmix di dalam paket ini.
- Nilai ID di atas mengikuti alamat Pages yang diberikan (`/SONGNMFY/songnmfy/`) ditambah direktori aplikasi `music-nm/`. Jika lokasi deployment aplikasi diubah, ID harus disesuaikan dengan path publik yang baru.
- Setelah deploy, hapus instalasi MUSIC NM lama dari perangkat, lalu pasang ulang dari halaman aplikasi MUSIC NM agar browser mendaftarkan identitas baru. Jangan hapus instalasi aplikasi lain.

## Variasi intro dan aransemen
- Buat Lagu Baru memakai arahan intro dan motif melodi yang diputar bergantian, disertai kreativitas generator yang lebih tinggi tetapi tetap mengutamakan deskripsi utama.
- Cover memakai pilihan intro instrumen dan pola pengiring tersendiri. Melodi utama, nada vokal sumber, key, phrasing, dan timing tetap diminta mengikuti audio sumber; variasi diarahkan ke intro instrumen, bass, drum fill, counter-line, dan transisi.
- Riwayat pilihan variasi disimpan lokal agar pilihan intro/pengiring tidak cepat berulang pada perangkat/browser yang sama.
- Hasil akhir tetap bergantung pada model/provider. Instruksi variasi tidak menjamin dua audio akan berbeda secara matematis. Pada Apiframe, variasi diatur lewat parameter yang didokumentasikan (`style_weight` dan `weirdness_constraint`); parameter `variety` tidak dikirim karena tidak tercantum pada skema Suno Apiframe yang digunakan.


## Integrasi API dan callback provider
- **Kie.ai:** MUSIC NM memakai `POST /api/v1/jobs/createTask` untuk membuat task dan `GET /api/v1/jobs/recordInfo?taskId=...` untuk memeriksa status/hasil. Callback bersifat opsional; aplikasi menggunakan polling.
- **SunoAPI.org:** endpoint Generate Music menggunakan `POST /api/v1/generate` dan pemeriksaan status melalui `GET /api/v1/generate/record-info?taskId=...`. Dokumentasi SunoAPI.org saat ini mencantumkan `callBackUrl` sebagai parameter wajib. Isi URL HTTPS publik di **Pengaturan → Callback URL (SunoAPI.org)**.
- Aplikasi MUSIC NM ini berbentuk PWA statis dan tidak dapat menerima webhook sendiri. Contoh penerima callback Cloudflare Worker disertakan di `sunoapi-callback-worker/`. Deploy Worker tersebut ke akun Cloudflare Anda, lalu masukkan URL Worker sebenarnya dengan akhiran `/callback` ke pengaturan MUSIC NM. Worker hanya mengakui callback POST; MUSIC NM tetap memeriksa status/hasil audio melalui polling.
- Jangan memakai URL contoh, `example.com`, `localhost`, alamat IP privat, atau URL yang belum benar-benar di-deploy. ZIP ini tidak melakukan deploy dan tidak mengubah pengaturan akun Cloudflare Anda.

## Perbaikan stabilitas prompt dan regenerasi
- Instruksi internal baru memakai penanda `MUSIC NM prompt control:` agar dapat dikenali dan diganti ketika track dikirim ulang. Regenerate tidak menumpuk instruksi variasi intro/backing dari proses sebelumnya.
- Mode Cover dikenali dari `uploadUrl` atau `apiframeAction: "cover"` pada payload tersimpan; dengan demikian regenerasi Cover tetap memakai aturan Cover, bukan aturan Lagu Baru.
- Riwayat variasi intro/melodi Lagu Baru tidak dikonsumsi saat membuat Cover. Cover memakai riwayat intro dan backing khusus.
- Deskripsi Utama diletakkan di awal style. Instruksi internal dipadatkan bertahap saat batas karakter provider tercapai; pemotongan deskripsi hanya terjadi bila deskripsi itu sendiri melampaui batas maksimum provider.
- Callback mengikuti aturan masing-masing provider: Kie.ai memakai polling tanpa callback wajib; SunoAPI.org meminta endpoint callback HTTPS publik. Lihat bagian Callback provider di atas.
