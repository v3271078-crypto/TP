# TP (The Present): jadi APK

Nama di HP: **TP**. Di dalamnya tampil **THE PRESENT** dengan efek.
Akun akses penuh: `Lionel` / `Lionel123` dan `marvelino` / `marvelino123`.
Fitur: kirim foto (ikon labu), bicara dengan AI (ikon atom), kirim (ikon otak-chip).

Catatan: file ZIP tidak bisa diubah jadi APK dengan mengganti nama. APK harus dikompilasi
dan ditandatangani, dan itu dilakukan otomatis oleh langkah di bawah.

## A. Server AI TP (wajib, sekali saja)
    cd server
    ANTHROPIC_API_KEY=isi_key_anda node server.js
Taruh di hosting HTTPS (Railway, Render, VPS). Lalu di `www/index.html` ubah:
    const TP_API_URL='https://alamat-server-anda';

## B1. APK tanpa Android Studio (lewat GitHub, gratis)
1. Buat akun dan repositori baru di github.com.
2. Unggah SEMUA isi folder ini (termasuk folder `.github`) ke repositori itu.
3. Buka tab Actions > "Build APK TP" > Run workflow. Tunggu sekitar 5 menit.
4. Buka hasil run itu, bagian Artifacts, unduh `TP-apk`, ekstrak, lalu pasang `app-debug.apk` di HP
   (izinkan "pasang dari sumber tidak dikenal").

## B2. APK dengan Android Studio
    npm install
    npx cap add android
    npx @capacitor/assets generate --android
    (tambahkan izin RECORD_AUDIO dan CAMERA di AndroidManifest.xml)
    npx cap sync android
    npx cap open android
Lalu Build > Build APK(s).

## Keamanan
- API key hanya di server, jangan di aplikasi.
- Password akun tertulis di kode aplikasi dan bisa dibaca orang yang membongkar APK.
  Untuk keamanan nyata pindahkan login ke server.
- Upgrade paket untuk tamu masih demo tanpa pembayaran.
