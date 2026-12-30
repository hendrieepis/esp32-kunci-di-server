// Menjalankan server/Kode.gs di laptop, dengan layanan Google tiruan.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import vm from "node:vm";
import { randomUUID } from "node:crypto";

export function muat({ sifat = {}, fetch = fetchAsli } = {}) {
  const S = {
    getProperty: (k) => sifat[k] ?? null,
    setProperty: (k, v) => { sifat[k] = String(v); },
    deleteProperty: (k) => { delete sifat[k]; },
  };
  const waktu = { kini: () => new Date() };
  const ctx = vm.createContext({
    console: { log: () => {} },
    PropertiesService: { getScriptProperties: () => S },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    Utilities: {
      getUuid: randomUUID,
      formatDate: (_, tz) => waktu.kini().toLocaleDateString("sv-SE", { timeZone: tz }),
    },
    ContentService: { createTextOutput: (t) => t },
    UrlFetchApp: { fetch },
  });
  vm.runInContext(readFileSync(new URL("../server/Kode.gs", import.meta.url), "utf8"), ctx);
  return { ctx, sifat, waktu, kirim: (o) => JSON.parse(ctx.doPost({ postData: { contents: typeof o === "string" ? o : JSON.stringify(o) } })) };
}

// Kuncinya lewat stdin, supaya tidak terlihat di daftar proses.
function fetchAsli(url, o) {
  const cfg = `header = "Authorization: ${o.headers.Authorization}"\nheader = "Content-Type: application/json"\n`;
  const out = execFileSync("curl", ["-s", "-m", "20", "-K", "-", "-w", "\n%{http_code}", "--data-binary", o.payload, url], { input: cfg, encoding: "utf8" });
  const i = out.lastIndexOf("\n");
  return { getResponseCode: () => Number(out.slice(i + 1)), getContentText: () => out.slice(0, i) };
}
