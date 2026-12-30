// Tempel di script.google.com. Kunci DeepSeek TIDAK ditulis di sini:
// Project Settings, Script Properties, nama DEEPSEEK_API_KEY.
const NAMA_ALAT = "rumah-nenek";   // dipakai buatKartu dan cabutKartu
const JATAH_HARIAN = 50;           // kalimat per alat per hari

const ATURAN =
  'Kamu mengatur satu kipas di kamar. Terjemahkan kalimat pengguna menjadi JSON: ' +
  '{"kipas":"nyala","menit":60} atau {"kipas":"mati"}. ' +
  'Menit 1 sampai 480. Kalau lamanya tidak disebut, pakai 60. ' +
  'Gerah, panas, atau sumuk berarti nyala. Dingin, atau orangnya pergi, berarti mati. ' +
  'Kalau kalimatnya tidak berhubungan dengan kipas atau udara kamar, ' +
  'jawab {"kipas":"tolak"}.';

function doPost(e) {
  return ContentService.createTextOutput(JSON.stringify(layani(e.postData.contents)));
}

function layani(isi) {
  let p;
  try { p = JSON.parse(isi) || {}; } catch (_) { return { galat: "bentuk" }; }
  if (!kartuCocok(p.alat, p.kartu)) return { galat: "kartu" };
  if (typeof p.kalimat !== "string" || !p.kalimat || p.kalimat.length > 200) return { galat: "kalimat" };
  if (!ambilJatah(p.alat)) return { galat: "jatah" };
  return tanyaAI(p.kalimat);
}

function kartuCocok(alat, kartu) {
  const asli = PropertiesService.getScriptProperties().getProperty("KARTU_" + alat);
  return !!asli && kartu === asli;
}

function ambilJatah(alat) {
  const kunci = LockService.getScriptLock();
  if (!kunci.tryLock(5000)) return false;
  try {
    const simpan = PropertiesService.getScriptProperties();
    const hari = Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd");
    const [tanggal, jumlah] = (simpan.getProperty("PAKAI_" + alat) || "").split(" ");
    const terpakai = tanggal === hari ? Number(jumlah) : 0;
    if (terpakai >= JATAH_HARIAN) return false;
    simpan.setProperty("PAKAI_" + alat, hari + " " + (terpakai + 1));
    return true;
  } finally { kunci.releaseLock(); }
}

function tanyaAI(kalimat) {
  const res = UrlFetchApp.fetch("https://api.deepseek.com/chat/completions", {
    method: "post",
    contentType: "application/json",
    headers: { Authorization: "Bearer " + PropertiesService.getScriptProperties().getProperty("DEEPSEEK_API_KEY") },
    muteHttpExceptions: true,
    payload: JSON.stringify({
      model: "deepseek-flash",
      thinking: { type: "disabled" },
      response_format: { type: "json_object" },
      temperature: 0,
      max_tokens: 60,
      messages: [{ role: "system", content: ATURAN }, { role: "user", content: kalimat }],
    }),
  });
  const galat = { 401: "kunci", 402: "saldo", 429: "sibuk" };
  if (res.getResponseCode() !== 200) return { galat: galat[res.getResponseCode()] || "ai" };
  try { return rapikan(JSON.parse(JSON.parse(res.getContentText()).choices[0].message.content)); }
  catch (_) { return { kipas: "tolak" }; }
}

// Yang keluar dari server cuma urusan kipas, apa pun isi jawaban AI.
function rapikan(j) {
  if (j.kipas === "mati") return { kipas: "mati" };
  if (j.kipas === "nyala" && Number.isInteger(j.menit)) return { kipas: "nyala", menit: j.menit };
  return { kipas: "tolak" };
}

// Jalankan dari editor. Kartunya tampil di log, salin ke secrets.h.
function buatKartu() {
  const kartu = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperty("KARTU_" + NAMA_ALAT, kartu);
  console.log("Kartu untuk " + NAMA_ALAT + ": " + kartu);
}

// Alatnya hilang? Jalankan ini. Alat lain tidak terganggu.
function cabutKartu() {
  PropertiesService.getScriptProperties().deleteProperty("KARTU_" + NAMA_ALAT);
  console.log("Kartu " + NAMA_ALAT + " dicabut");
}
