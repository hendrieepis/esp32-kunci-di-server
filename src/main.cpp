#include <Arduino.h>
#include <HTTPClient.h>
#include <RelayAman.h>
#include <WebServer.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include "perintah.h"
#include "secrets.h"

const int PIN_RELAY = 19;   // papan relay ESP32-C6
const int PIN_TOMBOL = 9;   // tombol BOOT di ESP32-C6

extern const uint8_t awal[] asm("_binary_x509_crt_bundle_start");
extern const uint8_t akhir[] asm("_binary_x509_crt_bundle_end");

RelayAman kipas(PIN_RELAY);
WebServer server(80);
bool menyala = false;
bool pernahDibuka = false;

const char HALAMAN[] = R"html(<!doctype html><html lang=id><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1"><title>Remote Kipas</title>
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#1f5a58;font:20px sans-serif;color:#1c2b33}
form{width:min(88vw,420px);background:#fff4dc;border-radius:20px;padding:24px;box-sizing:border-box}
h1{margin:0 0 16px;font-size:28px}
input,button{font:inherit;width:100%;box-sizing:border-box;padding:14px;border-radius:12px;margin-bottom:12px}
input{border:2px solid #1f5a58;background:#fff}
button{border:0;background:#ffb238;font-weight:bold}
#h{margin:4px 0 0;min-height:1.4em;font-weight:bold}
</style>
<form><h1>Remote Kipas</h1>
<input id=k maxlength=200 autocomplete=off placeholder="aku mau tidur, tapi gerah">
<button>Kirim</button><p id=h></p></form>
<script>
const k = document.getElementById('k'), h = document.getElementById('h');
document.forms[0].onsubmit = async e => {
  e.preventDefault();
  h.textContent = 'Menghubungi AI...';
  try { h.textContent = await (await fetch('/kirim', {method: 'POST', body: k.value})).text(); }
  catch { h.textContent = 'Alat tidak menjawab. Cek Wi-Fi.'; }
};
</script></html>)html";

void nyalakan(int menit) {
  kipas.mati();  // supaya hitungannya mulai dari nol
  kipas.batas(menit * 60UL);
  kipas.nyala();
  menyala = true;
}
void matikan() { kipas.mati(); menyala = false; }

// Kalimatnya dikirim ke server kita. Kunci AI tidak ada di sini.
int tanyaServer(const String &kalimat, String &jawaban) {
  JsonDocument req;
  req["alat"] = NAMA_ALAT;
  req["kartu"] = KARTU;
  req["kalimat"] = kalimat;
  String isi, tujuan;
  serializeJson(req, isi);

  WiFiClientSecure client;
  client.setCACertBundle(awal, akhir - awal);
  int kode;
  {
    HTTPClient http;
    http.setTimeout(20000);
    http.begin(client, SERVER_URL);
    http.addHeader("Content-Type", "application/json");
    kode = http.POST(isi);
    tujuan = http.getLocation();
    http.end();
  }
  if (kode == 302) {  // Google menaruh jawabannya di alamat lain
    HTTPClient http;
    http.setTimeout(20000);
    http.begin(client, tujuan);
    kode = http.GET();
    if (kode == 200) jawaban = http.getString();
    http.end();
  }
  return kode;
}

String jalankan(const String &kalimat) {
  if (kalimat.isEmpty() || kalimat.length() > 200) return "Tulis satu kalimat pendek.";
  String jawaban;
  unsigned long mulai = millis();
  int kode = tanyaServer(kalimat, jawaban);
  Serial.printf("[%d, %lu ms] %s -> %s\n", kode, millis() - mulai, kalimat.c_str(), jawaban.c_str());
  JsonDocument j;
  if (kode != 200 || deserializeJson(j, jawaban)) return "Server tidak menjawab. Pakai tombol di alat.";
  String galat = j["galat"] | "";
  if (galat == "kartu") return "Kartu alat ini ditolak.";
  if (galat == "jatah") return "Jatah hari ini habis. Pakai tombol di alat.";
  if (galat == "saldo") return "Saldo AI habis. Hubungi pembuat alat.";
  if (galat != "") return "AI tidak menjawab. Pakai tombol di alat.";
  Perintah p = periksa(jawaban.c_str());  // tetap diperiksa lagi di alat
  if (p.aksi == NYALA) { nyalakan(p.menit); return "Kipas nyala " + String(p.menit) + " menit."; }
  if (p.aksi == MATI) { matikan(); return "Kipas mati."; }
  return "Maaf, tidak paham. Kipas tidak diubah.";
}

void setup() {
  Serial.begin(115200);
  kipas.mulai();
  pinMode(PIN_TOMBOL, INPUT_PULLUP);
  WiFi.begin(WIFI_NAMA, WIFI_SANDI);
  server.on("/", [] {
    pernahDibuka = true;
    server.send(200, "text/html; charset=utf-8", HALAMAN);
  });
  server.on("/kirim", HTTP_POST, [] {
    server.send(200, "text/plain; charset=utf-8", jalankan(server.arg("plain")));
  });
  server.begin();
}

void loop() {
  static bool dulu = HIGH;
  static unsigned long terakhir = 0;
  // Alamatnya diulang tiap 5 detik sampai halamannya dibuka
  if (!pernahDibuka && millis() - terakhir > 5000) {
    terakhir = millis();
    if (WiFi.status() == WL_CONNECTED)
      Serial.println("Buka di HP: http://" + WiFi.localIP().toString());
    else
      Serial.println("Belum tersambung ke Wi-Fi " WIFI_NAMA ". Cek nama dan password-nya.");
  }
  server.handleClient();
  if (kipas.cek()) {
    menyala = false;
    Serial.println("waktunya habis, kipas mati");
  }
  bool kini = digitalRead(PIN_TOMBOL);  // tetap bekerja tanpa internet
  if (dulu == HIGH && kini == LOW) { menyala ? matikan() : nyalakan(60); delay(200); }
  dulu = kini;
}
