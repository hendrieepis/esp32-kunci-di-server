# Langkah demi langkah

Kerjakan berurutan. Tiap langkah ada tanda berhasilnya.

| Langkah | Hasilnya |
|---|---|
| [1. Ambil programnya](#1-ambil-programnya) | kodenya ada di laptop |
| [2. Buat proyek servernya](#2-buat-proyek-servernya) | kodenya ada di Google |
| [3. Simpan kuncinya](#3-simpan-kuncinya) | dompetnya di server |
| [4. Buat kartu](#4-buat-kartu) | alatnya punya kartu |
| [5. Terbitkan servernya](#5-terbitkan-servernya) | server punya alamat |
| [6. Isi secrets.h dan upload](#6-isi-secretsh-dan-upload) | alat tahu ke mana bertanya |
| [7. Coba](#7-coba) | **klik! relay menyala** |
| [8. Jadi maling](#8-jadi-maling) | terbukti kuncinya tidak ada |

## 1. Ambil programnya

1. Di VS Code, tekan `Ctrl+Shift+P`, ketik `Git: Clone`, lalu tekan Enter.
2. Tempel alamat ini, lalu tekan Enter: `https://github.com/hendrieepis/esp32-kunci-di-server.git`
3. Pilih folder tempat menyimpannya, lalu klik **Open**.

**Berhasil kalau** di sisi kiri terlihat folder `include`, `server`, dan `src`.

## 2. Buat proyek servernya

1. Buka [script.google.com](https://script.google.com/), lalu klik **New project**.

    ![Tombol New project](gambar/01-proyek-baru.png)

2. Hapus semua isi `Code.gs` sampai kosong.

    ![Code.gs yang sudah dikosongkan](gambar/02-kosongkan.png)

3. Tempel semua isi `server/Kode.gs`.

    ![Code.gs setelah ditempel](gambar/03-tempel.png)

4. Klik "Untitled project" dan beri nama, misalnya `esp32-AI-server`.
5. Tekan `Ctrl+S`.

**Berhasil kalau** tulisan "Unsaved changes" hilang.

## 3. Simpan kuncinya

1. Klik **Project Settings**, ikon gerigi di sisi kiri.

    ![Menu Project Settings](gambar/04-project-settings.png)

2. Gulir ke paling bawah, sampai **Script Properties**, lalu klik **Add script property**.

    ![Tombol Add script property](gambar/05-tambah-property.png)

3. **Property** diisi `DEEPSEEK_API_KEY`, persis seperti itu. **Value** diisi kunci kalian, tanpa tanda kutip.

    ![Mengisi DEEPSEEK_API_KEY, kuncinya ditutup](gambar/06-isi-kunci.png)

4. Klik **Save script properties**.

**Kenapa tidak ditulis di kode?** Kode sering disalin, dibagikan, atau masuk screenshot. Kalau terpisah, kuncinya tidak ikut.

## 4. Buat kartu

1. Klik ikon `< >` untuk kembali ke kode (1). Buka pilihan fungsi (2), lalu pilih **buatKartu** (3).

    ![Memilih buatKartu](gambar/07-pilih-buat-kartu.png)

2. Klik **Run**. Google meminta izin, jadi klik **Review permissions**, lalu pilih akun kalian.

    ![Tombol Review permissions](gambar/08-review.png)

3. Muncul "Google hasn't verified this app"? Pastikan email yang tertulis email kalian sendiri. Klik **Advanced**, lalu **Go to esp32-AI-server (unsafe)**.

    ![Peringatan aplikasi belum diverifikasi](gambar/09-belum-diverifikasi.png)

    **Kenapa muncul?** Karena program ini belum didaftarkan ke Google. Aman, karena yang membuat kalian sendiri. Kalau emailnya milik orang lain, jangan dilanjutkan.

4. Izin yang diminta cuma **Connect to an external service**, yaitu untuk menghubungi DeepSeek. Klik **Continue**.

    ![Izin Connect to an external service](gambar/10-izin.png)

**Berhasil kalau** kartunya muncul di **Execution log**. Salin kode panjang setelah `Kartu untuk rumah-nenek:`.

![Kartu di Execution log, nomornya ditutup](gambar/11-kartu.png)

Kartunya telanjur masuk screenshot? Jalankan `buatKartu` sekali lagi. Yang lama langsung tidak berlaku.

## 5. Terbitkan servernya

1. Klik **Deploy**, lalu **New deployment**.
2. Klik gerigi di sebelah **Select type**, pilih **Web app**.
3. **Execute as** diisi **Me**, dan **Who has access** diisi **Anyone**. Lalu klik **Deploy**.

    ![Pengaturan deployment](gambar/12-deploy.png)

4. Muncul **Authorize access**? Klik, lalu ulangi izinnya seperti di langkah 4.

    ![Tombol Authorize access](gambar/13-authorize.png)

5. Salin **Web app URL** yang berakhiran `/exec`, lalu klik **Done**.

**Kenapa Anyone?** ESP32 tidak bisa login Google. Jadi siapa saja boleh mengetuk, tapi yang tidak punya kartu tidak dibukakan.

## 6. Isi secrets.h dan upload

1. Di folder `include`, salin `secrets.example.h` menjadi `secrets.h`.
2. Isi kelimanya, tanda kutipnya jangan dihapus:

        #define WIFI_NAMA "Wi-Fi rumah nenek"
        #define WIFI_SANDI "password-nya"
        #define SERVER_URL "https://script.google.com/macros/s/.../exec"
        #define NAMA_ALAT "rumah-nenek"
        #define KARTU "kode panjang dari langkah 4"

3. Simpan, sambungkan papannya, lalu **Upload** dari PlatformIO dan buka **Monitor**.

**Berhasil kalau** di monitor muncul `Buka di HP: http://...`

`NAMA_ALAT` di sini harus sama dengan yang di `Kode.gs`.

## 7. Coba

Buka alamat tadi dari HP di Wi-Fi yang sama, lalu kirim `aku mau tidur, tapi masih gerah`.

**Berhasil kalau** relay berbunyi klik dan muncul "Kipas nyala 60 menit." Tunggu sekitar 4 sampai 6 detik, karena mampir dulu ke server.

## 8. Jadi maling

Cari kunci di dalam firmware. Di Linux atau macOS, buka terminal di folder proyek:

```bash
strings .pio/build/c6/firmware.bin | grep sk-
```

**Berhasil kalau** tidak ada kunci yang muncul.

Sekarang anggap alatnya hilang. Di Apps Script, pilih **cabutKartu**, lalu **Run**. Kirim kalimat lagi dari HP: jawabannya "Kartu alat ini ditolak."

Mau dipakai lagi? Jalankan `buatKartu`, isi kartu barunya di `secrets.h`, lalu upload.

[Lihat cara kerjanya](cara-kerja.md){ .tombol }
