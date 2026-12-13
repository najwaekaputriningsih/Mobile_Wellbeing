// Melengkapi proyek Android setelah `ionic cap add android`:
//  1. menambahkan izin & <uses-feature> di AndroidManifest.xml (aman dijalankan berulang kali)
//  2. menyalin ikon aplikasi (resources/android/res -> android/app/src/main/res)
// Jalankan:  node scripts/setup-android.mjs   (atau: npm run android:setup)
import { existsSync, readFileSync, writeFileSync, cpSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = resolve(root, "android/app/src/main/AndroidManifest.xml");
const resSrc = resolve(root, "resources/android/res");
const resDst = resolve(root, "android/app/src/main/res");

if (!existsSync(manifestPath)) {
  console.error(
    "Folder android/ belum ada. Jalankan dulu:  ionic cap add android",
  );
  process.exit(1);
}

const permissions = [
  ["android.permission.INTERNET", "Menghubungkan aplikasi ke API Laravel"],
  [
    "android.permission.ACCESS_NETWORK_STATE",
    "Mengetahui status koneksi (online/offline)",
  ],
  ["android.permission.CAMERA", "Mengambil foto profil dengan kamera"],
  [
    "android.permission.ACCESS_COARSE_LOCATION",
    "Lokasi perkiraan (prasyarat lokasi latar belakang)",
  ],
  [
    "android.permission.ACCESS_FINE_LOCATION",
    "Lokasi akurat (prasyarat lokasi latar belakang)",
  ],
  [
    "android.permission.ACCESS_BACKGROUND_LOCATION",
    "Lokasi saat aplikasi di latar belakang",
  ],
];
const features = [
  ["android.hardware.camera", "false"],
  ["android.hardware.camera.autofocus", "false"],
  ["android.hardware.location", "false"],
  ["android.hardware.location.gps", "false"],
  ["android.hardware.location.network", "false"],
  ["android.hardware.wifi", "false"],
];

let xml = readFileSync(manifestPath, "utf8");
const lines = [];
for (const [name, note] of permissions) {
  if (!xml.includes(`android:name="${name}"`))
    lines.push(
      `    <!-- ${note} -->\n    <uses-permission android:name="${name}" />`,
    );
}
for (const [name, required] of features) {
  if (!xml.includes(`<uses-feature android:name="${name}"`))
    lines.push(
      `    <uses-feature android:name="${name}" android:required="${required}" />`,
    );
}
if (lines.length) {
  xml = xml.replace(
    /(\s*)<application/,
    `\n${lines.join("\n")}\n$1<application`,
  );
}

// Mode pengembangan: http:// lokal diizinkan. Untuk API HTTPS (mis. Deplexo) jalankan dengan
// ANDROID_CLEARTEXT=false agar lalu lintas tidak terenkripsi diblokir.
const cleartext = process.env.ANDROID_CLEARTEXT === "false" ? "false" : "true";
if (xml.includes("android:usesCleartextTraffic")) {
  xml = xml.replace(
    /android:usesCleartextTraffic="(true|false)"/,
    `android:usesCleartextTraffic="${cleartext}"`,
  );
} else {
  xml = xml.replace(
    "<application",
    `<application\n        android:usesCleartextTraffic="${cleartext}"`,
  );
}
writeFileSync(manifestPath, xml);
console.log(
  `AndroidManifest.xml: ${lines.length} baris izin/fitur ditambahkan, cleartext=${cleartext}`,
);

if (existsSync(resSrc)) {
  cpSync(resSrc, resDst, { recursive: true, force: true });
  console.log("Ikon aplikasi disalin ke android/app/src/main/res");
}
console.log("Selesai. Langkah berikutnya: npx cap open android");
