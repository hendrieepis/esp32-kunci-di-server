# Kunci AI di server, bukan di ESP32-C6

![Alatnya dicuri, kuncinya aman](docs/gambar/kunci-di-server.png)

Remote kipas kalimat bebas yang aman dibagikan. Kunci DeepSeek tinggal di Google Apps Script, sedangkan ESP32-C6 cuma membawa kartu: khusus untuk kipas, 50 kalimat sehari, dan bisa dicabut.

**Tutorial lengkap: https://hendrieepis.github.io/esp32-kunci-di-server/**

![Blok diagram cara kerja](docs/gambar/alur.svg)

## Cara singkat

1. Buat proyek di script.google.com, tempel `server/Kode.gs`, lalu simpan kunci di Script Properties dengan nama `DEEPSEEK_API_KEY`.
2. Jalankan `buatKartu`, lalu Deploy sebagai Web app (Execute as: Me, Who has access: Anyone).
3. Salin `include/secrets.example.h` menjadi `include/secrets.h`, isi Wi-Fi, alamat server, dan kartunya.
4. Jalankan `pio run -t upload`.

Baru pertama kali? Ikuti [langkah demi langkah](https://hendrieepis.github.io/esp32-kunci-di-server/langkah/).

**Jangan dipakai untuk kompor, pemanas, atau kunci pintu.** AI bisa salah.

Video: [episode 2 seri ESP32 + AI](https://youtu.be/g387uj4fuco). Lanjutan dari [esp32-remote-kalimat](https://github.com/hendrieepis/esp32-remote-kalimat). Lisensi: [MIT](LICENSE).
