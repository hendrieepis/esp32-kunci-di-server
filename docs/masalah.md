# Kalau ada masalah

| Yang muncul | Yang dilakukan |
|---|---|
| "Kartu alat ini ditolak." | `KARTU` harus yang terakhir dibuat, dan `NAMA_ALAT` di `secrets.h` harus sama dengan di `Kode.gs` |
| "Server tidak menjawab." | cek internet, dan pastikan `SERVER_URL` berakhiran `/exec`. **Who has access** harus **Anyone**, bukan "Anyone with Google account" |
| "Jatah hari ini habis." | tunggu besok, atau naikkan `JATAH_HARIAN` lalu terbitkan versi baru |
| "Saldo AI habis." | isi saldo DeepSeek |
| "AI tidak menjawab." | cek `DEEPSEEK_API_KEY` di Script Properties: namanya persis, isinya tanpa tanda kutip |
| Pilihan fungsinya "No functions" | kodenya belum disimpan. Tekan `Ctrl+S` |
| Kode server sudah diubah, tapi hasilnya sama | belum diterbitkan. **Deploy**, **Manage deployments**, pensil, **New version** |

Masalah kabel, upload, atau Wi-Fi? Lihat [halaman masalah di episode 1](https://hendrieepis.github.io/esp32-remote-kalimat/masalah/).
