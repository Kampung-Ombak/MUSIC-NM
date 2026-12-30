# Penerima callback SunoAPI.org untuk MUSIC NM

Dokumentasi Generate Music SunoAPI.org saat ini mencantumkan `callBackUrl` sebagai parameter wajib. MUSIC NM adalah PWA statis sehingga tidak dapat menerima webhook langsung. Cloudflare Worker ini menerima POST JSON dari SunoAPI.org dan membalas HTTP 200. Worker tidak menyimpan payload callback, API Key, atau file audio. MUSIC NM tetap memakai polling ke `GET /api/v1/generate/record-info?taskId=...` untuk mengambil status dan hasil lagu.

## Deploy melalui Dashboard Cloudflare

1. Buka **Cloudflare Dashboard → Workers & Pages → Create → Worker**.
2. Beri nama, misalnya `music-nm-sunoapi-callback`.
3. Ganti kode awal Worker dengan isi file `worker.js`, kemudian pilih **Deploy**.
4. Salin URL `workers.dev` yang benar-benar diberikan Cloudflare, lalu tambahkan `/callback` di bagian akhir.
5. Di MUSIC NM, buka **Pengaturan → Jalur API: SunoAPI.org** dan tempel URL tersebut pada **Callback URL (SunoAPI.org)**.
6. Simpan pengaturan. Setelah itu, MUSIC NM akan mengirim URL callback tersebut saat membuat task dan tetap memeriksa status task melalui polling.

## Deploy memakai Wrangler

Dari folder ini, jalankan `npx wrangler deploy`. Gunakan URL aktual yang ditampilkan Wrangler dan tambahkan `/callback`.

## Catatan keamanan dan penggunaan

- Worker hanya menerima POST dengan body JSON yang valid dan membalas tanda terima. Worker tidak memproses isi callback untuk menjalankan tindakan lain.
- Jangan memakai `example.com`, `localhost`, alamat IP privat, atau URL rekaan.
- Worker tidak berisi API Key dan tidak memerlukan secret.
- Jangan menambahkan fungsi yang mengubah data atau menjalankan perintah berdasarkan isi callback tanpa verifikasi tanda tangan (signature) dari provider.
- ZIP ini hanya menyertakan kode Worker; proses deploy ke akun Cloudflare harus dilakukan pemilik akun.
