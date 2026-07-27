# TOKO COIN 🪙

Aplikasi web untuk jualan online coin/top-up item game. Next.js 15 + Tailwind + Firebase (Firestore), siap deploy ke Vercel, sekaligus PWA (bisa di-install seperti aplikasi Android).

## Fitur

- **Aktivasi pertama kali**: saat pertama dibuka, otomatis diarahkan ke `/setup` untuk membuat akun owner + data toko. Setelah aktivasi, pengunjung lain langsung masuk ke beranda publik.
- **Beranda publik**: iklan berjalan, tentang toko, kontak, ulasan pelanggan, daftar produk (icon, harga, stok, tombol beli).
- **Alur beli**: form ID game + jumlah → pilih QRIS (dinamis, nominal otomatis) atau transfer bank/e-wallet → upload screenshot bukti bayar → order masuk status "Menunggu".
- **Approval owner**: owner melihat riwayat transaksi, bisa approve (Berhasil) atau tolak (Gagal + alasan), notifikasi otomatis ke WhatsApp owner.
- **Cek status pesanan**: pelanggan bisa cek status pesanan sendiri lewat ID pesanan di menu "Status".
- **Panel Owner**: Dashboard (omset kotor/bersih harian/mingguan/bulanan/tahunan, produk terlaris, stok), Produk (CRUD), Riwayat Transaksi, Pengaturan lengkap.
- **PWA**: bisa di-install ke home screen HP (Android/iOS) maupun desktop.

## Cara Deploy ke Vercel

### 1. Siapkan database Firebase (Firestore, gratis)

1. Buka https://console.firebase.google.com → login pakai akun Google → **Add project** → beri nama bebas (misal `toko-coin`) → selesaikan wizard.
2. Di sidebar kiri project, klik **Build → Firestore Database** → **Create database** → pilih mode **Production** → pilih lokasi server (misal `asia-southeast1`).
3. Klik ikon gerigi ⚙️ di pojok kiri atas → **Project settings** → tab **Service accounts**.
4. Klik **Generate new private key** → sebuah file `.json` akan terdownload. Buka file itu, kamu akan lihat 3 field penting:
   - `project_id`
   - `client_email`
   - `private_key` (teks panjang berawalan `-----BEGIN PRIVATE KEY-----`)

### 2. Deploy ke Vercel

1. Upload/push folder project ini ke GitHub (atau langsung drag-drop lewat Vercel CLI).
2. Di Vercel, klik **Add New Project** → import repo ini.
3. Sebelum deploy, buka **Environment Variables**, tambahkan:
   - `FIREBASE_PROJECT_ID` = nilai `project_id`
   - `FIREBASE_CLIENT_EMAIL` = nilai `client_email`
   - `FIREBASE_PRIVATE_KEY` = nilai `private_key` (**copy apa adanya termasuk `\n` dan tanda kutip di dalamnya**; kalau Vercel minta satu baris, biarkan saja karakter `\n` tertulis literal — kode sudah otomatis mengubahnya jadi baris baru asli)
   - `JWT_SECRET` = string acak panjang (bebas, contoh: `openssl rand -hex 32`)
4. Klik **Deploy**. Tunggu build selesai.

### 3. Aktivasi pertama kali

1. Buka URL Vercel kamu (mis. `https://toko-coin.vercel.app`).
2. Otomatis diarahkan ke halaman **Aktivasi** → isi nama toko, username & password owner, nomor WhatsApp.
3. Setelah submit, kamu langsung masuk ke Panel Owner.
4. Buka menu **Pengaturan** untuk:
   - Upload logo toko
   - Isi string QRIS statis (dari dashboard QRIS/PJSP milikmu)
   - Tambah rekening bank/e-wallet
   - Atur iklan berjalan, ulasan, kontak toko
   - Atur notifikasi WhatsApp (opsional pakai Fonnte, atau pakai link wa.me manual)
5. Tambahkan produk di menu **Produk**.
6. Selesai — bagikan link toko ke pelanggan. Setiap kali dibuka, orang lain langsung masuk ke beranda publik (bukan panel owner).

## Menjalankan di Termux (lokal)

```bash
pkg install nodejs-lts
cd toko-coin
npm install
cp .env.example .env.local   # isi FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, JWT_SECRET
npm run dev
```
Buka `http://localhost:3000` di browser HP.

## Catatan Penting

- **String QRIS**: didapat dari provider/PJSP QRIS milikmu sendiri (misal lewat aplikasi bank/QRIS merchant kamu — bukan dari pihak lain). Sistem ini mengubah string statis menjadi QRIS dinamis (nominal otomatis terisi) memakai standar EMVCo yang resmi dipakai QRIS Indonesia.
- **Upload bukti bayar**: gambar otomatis dikompres di browser sebelum dikirim, supaya ringan dan tidak membebani database.
- **Notifikasi WA**: tanpa gateway (Fonnte), sistem tetap menyediakan tombol "Kirim ke WA Owner" berupa link wa.me yang bisa langsung dibuka pelanggan. Kalau mau otomatis penuh, daftar Fonnte (berbayar/trial) dan isi token di Pengaturan → Notifikasi WA.
- **Reset aktivasi**: kalau perlu reset dari awal (misal ganti owner), buka Firebase Console → Firestore Database → hapus collection `config` (atau minimal dokumen `config/meta`).
- **Firestore Security Rules**: karena semua akses database lewat server (Firebase Admin SDK di API routes), kamu **tidak perlu** mengekspos Firestore ke client — jadi cukup pakai rules default yang menolak akses langsung dari browser (`allow read, write: if false;`). Ini justru lebih aman.
- Source code ini murni milikmu — bebas dipakai untuk jualan sendiri atau dijual ulang sebagai template.

## Struktur Singkat

```
app/            → semua halaman & API route (Next.js App Router)
components/     → komponen UI (header, sidebar, shell publik/owner)
lib/            → logic inti: firebase, auth, qris, db, wa notification
public/         → manifest PWA, service worker, icon
```
