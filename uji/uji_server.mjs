// node uji/uji_server.mjs   (tanpa internet, tanpa kunci)
import assert from "node:assert/strict";
import { muat } from "./google_tiruan.mjs";

let dipanggil = 0, balas = { kode: 200, isi: '{"kipas":"nyala","menit":60}' };
const fetch = () => { dipanggil++; return {
  getResponseCode: () => balas.kode,
  getContentText: () => JSON.stringify({ choices: [{ message: { content: balas.isi } }] }) }; };
const g = muat({ sifat: { DEEPSEEK_API_KEY: "sk-palsu" }, fetch });
g.ctx.buatKartu();
const kartu = g.sifat["KARTU_rumah-nenek"];
const minta = (x = {}) => g.kirim({ alat: "rumah-nenek", kartu, kalimat: "gerah", ...x });
const cek = (nama, dapat, harap) => { assert.deepEqual(dapat, harap, nama); console.log("lolos:", nama); };

cek("kartu benar", minta(), { kipas: "nyala", menit: 60 });
dipanggil = 0;
cek("kartu salah", minta({ kartu: "ngawur" }), { galat: "kartu" });
cek("tanpa kartu", minta({ kartu: undefined }), { galat: "kartu" });
cek("kartu null, alat tak dikenal", minta({ alat: "x", kartu: null }), { galat: "kartu" });
cek("bukan JSON", g.kirim("halo"), { galat: "bentuk" });
cek("isinya null", g.kirim("null"), { galat: "kartu" });
cek("kalimat kepanjangan", minta({ kalimat: "a".repeat(201) }), { galat: "kalimat" });
cek("yang ditolak tidak memakai saldo", dipanggil, 0);
balas.isi = '{"kipas":"tolak","puisi":"..."}'; cek("titipan dibuang", minta(), { kipas: "tolak" });
balas.isi = '{"kipas":"nyala","menit":60,"puisi":"..."}'; cek("cuma urusan kipas yang keluar", minta(), { kipas: "nyala", menit: 60 });
balas.isi = "ngawur"; cek("jawaban AI rusak", minta(), { kipas: "tolak" });
balas.isi = "null"; cek("jawaban AI null", minta(), { kipas: "tolak" });
for (const [kode, galat] of [[401, "kunci"], [402, "saldo"], [429, "sibuk"], [500, "ai"]]) { balas.kode = kode; cek("kode " + kode, minta(), { galat }); }
balas = { kode: 200, isi: '{"kipas":"mati"}' };
g.sifat["PAKAI_rumah-nenek"] = g.sifat["PAKAI_rumah-nenek"].split(" ")[0] + " 49";
cek("kalimat ke-50", minta(), { kipas: "mati" });
dipanggil = 0; cek("kalimat ke-51", minta(), { galat: "jatah" }); cek("jatah habis tidak memakai saldo", dipanggil, 0);
g.waktu.kini = () => new Date(Date.now() + 864e5); cek("besok jatahnya kembali", minta(), { kipas: "mati" });
g.sifat["KARTU_kamar-adit"] = "kartu-lain";
g.ctx.cabutKartu();
cek("kartu dicabut", minta(), { galat: "kartu" });
cek("alat lain tetap jalan", minta({ alat: "kamar-adit", kartu: "kartu-lain" }), { kipas: "mati" });
