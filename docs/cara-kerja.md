# Cara kerjanya

## Yang ditolak tidak memakai saldo

Inti `server/Kode.gs`:

```js
if (!kartuCocok(p.alat, p.kartu)) return { galat: "kartu" };
if (!ambilJatah(p.alat)) return { galat: "jatah" };
return tanyaAI(p.kalimat);
```

Urutannya penting. Kartu salah dan jatah habis ditolak **sebelum** DeepSeek dihubungi.

## Yang keluar disaring

```js
if (j.kipas === "mati") return { kipas: "mati" };
if (j.kipas === "nyala" && Number.isInteger(j.menit)) return { kipas: "nyala", menit: j.menit };
return { kipas: "tolak" };
```

Pencuri kartu bisa saja meminta puisi. AI-nya mungkin menurut, tapi yang keluar dari server tetap cuma tiga: nyala, mati, atau tolak. Jadi kartu curian tidak ada gunanya untuk hal lain.

## Alatnya tetap memeriksa

`include/perintah.h` sama persis dengan episode 1. Menit 99999 tetap ditolak di alat, walaupun yang mengirim server sendiri.

## Kenapa ada dua permintaan?

Google tidak langsung memberi jawaban. Dia membalas kode 302, yang artinya "jawabannya ada di alamat lain". Jadi ESP32 mengirim dengan `POST`, lalu mengambil jawabannya dengan `GET`. Di `src/main.cpp`, bagiannya ada di `tanyaServer`.

## Mengubah aturan tanpa upload

Aturan untuk AI sekarang di `ATURAN`, di server. Setelah mengubahnya: **Deploy**, **Manage deployments**, klik ikon pensil, **Version** pilih **New version**, lalu **Deploy**. Alamatnya tetap sama, jadi alatnya tidak perlu disentuh.

Jangan memakai **New deployment** untuk ini, karena alamatnya jadi baru.
