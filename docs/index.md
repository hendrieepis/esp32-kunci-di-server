# Alatnya dicuri, kunci AI-nya tetap aman

![Maling memegang papan ESP32-C6, tapi kuncinya kosong](gambar/kunci-di-server.png)

Kalian membuat remote kipas ber-AI untuk nenek. Suatu hari alatnya hilang. Yang mengambil membongkar isinya dengan satu perintah:

```bash
strings firmware.bin | grep sk-
```

Di versi [episode 1](https://hendrieepis.github.io/esp32-remote-kalimat/), kunci DeepSeek kalian langsung kelihatan. Di versi ini hasilnya **kosong**, padahal alatnya tetap memakai AI.

## Masalahnya: kunci itu dompet

Kunci API yang ditaruh di alat berarti setiap alat yang kalian bagikan membawa dompet kalian.

- Yang menemukan bisa memakainya **untuk apa saja**, bukan cuma untuk kipas.
- Kuncinya diganti? **Semua alat ikut mati**, dan harus diprogram ulang satu per satu.

## Cara yang sering dicoba

| Cara | Cukup aman? |
|---|---|
| Kunci ditaruh di `secrets.h` | aman dari GitHub, tapi tetap ikut masuk ke firmware |
| Kunci disamarkan atau dipotong-potong di kode | tidak. Alatnya harus bisa menyusunnya lagi, jadi orang lain juga bisa |
| Enkripsi flash di ESP32 | menyulitkan pembongkar, tapi kunci yang sama tetap tersebar di semua alat |
| **Kunci dipindah ke server** | alatnya memang tidak pernah memegang kunci |

## Idenya: dompet di server, kartu di alat

![Blok diagram: ESP32-C6, server, dan DeepSeek](gambar/alur.svg)

Alatnya tetap harus membawa sesuatu supaya boleh masuk. Bedanya, yang dibawa sekarang cuma **kartu**:

- cuma bisa untuk urusan kipas,
- paling banyak 50 kalimat sehari,
- bisa dicabut kapan saja, tanpa mengganggu alat lain.

Kartunya tetap bisa dicuri. Tapi yang hilang kartu, bukan dompet.

**Servernya gratis**, memakai Google Apps Script. Yang berbayar tetap cuma DeepSeek.

!!! note "Kapan tidak perlu?"

    Alatnya cuma dipakai sendiri di rumah? Versi episode 1 sudah cukup, dan jawabannya lebih cepat: sekitar 1 detik, sedangkan versi ini 4 sampai 6 detik.

[Mulai dari yang disiapkan](persiapan.md){ .tombol }
