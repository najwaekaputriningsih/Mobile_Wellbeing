// Pembantu untuk memanggil API (alamat server + token login)

// Alamat API ditentukan dengan urutan berikut:
// 1. VITE_API_URL di file .env (mis. http://192.168.1.10:8000/api untuk HP asli lewat Wi-Fi yang sama)
// 2. Di aplikasi Android (Capacitor) -> 10.0.2.2, alamat khusus emulator untuk menjangkau localhost laptop
// 3. Di browser -> localhost
const isNative = typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.();
export const API_URL = import.meta.env.VITE_API_URL || (isNative ? 'http://10.0.2.2:8000/api' : 'http://localhost:8000/api');

// Membaca token dari penyimpanan browser; null berarti token belum tersimpan.
export const getToken = () => localStorage.getItem('token');

// Foto profil disimpan di localStorage agar avatar langsung tampil sebelum respons server datang.
export const getFoto = () => localStorage.getItem('foto') || '';
export const setFoto = (url) => (url ? localStorage.setItem('foto', url) : localStorage.removeItem('foto'));

// Menghapus token, nama, dan foto yang tersimpan pada browser saat sesi dibersihkan.
export const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('nama');
  localStorage.removeItem('foto');
};

// Helper ini dipakai halaman aplikasi untuk mengakses backend Laravel.
// path adalah endpoint, method menentukan metode HTTP, body berisi data JSON, form berisi FormData (unggah file).
export async function api(path, { method = 'GET', body, form } = {}) {
  // Memberi tahu server bahwa respons berupa JSON. Content-Type JSON hanya dipasang untuk body JSON;
  // untuk FormData biarkan browser mengisinya sendiri supaya boundary multipart benar.
  const headers = { Accept: 'application/json' };
  if (!form) headers['Content-Type'] = 'application/json';
  const token = getToken();
  // Bearer token memungkinkan Sanctum mengenali pengguna pada endpoint terlindungi.
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    // await menunggu respons; objek body diubah menjadi teks JSON sebelum dikirim.
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: form ?? (body ? JSON.stringify(body) : undefined),
    });
  } catch {
    // Kegagalan jaringan dibedakan dari respons HTTP dengan status buatan 0.
    throw Object.assign(new Error('Tidak bisa terhubung ke server. Periksa koneksi internet dan pastikan API sudah menyala.'), { status: 0 });
  }

  // Jika respons bukan JSON, gunakan objek kosong agar parsing tidak menghentikan alur.
  const data = await res.json().catch(() => ({}));
  // Status di luar 200-299 menjadi Error yang menyertakan status HTTP dan pesan backend.
  if (!res.ok) {
    // Ambil pesan validasi Laravel agar pengguna mengetahui kolom yang harus diperbaiki.
    const validasi = Object.values(data.errors || {}).flat()[0];
    const pesan = typeof data.detail === 'string' ? data.detail : validasi || data.message || 'Data tidak valid.';
    throw Object.assign(new Error(pesan), { status: res.status });
  }
  // Data sukses dikembalikan kepada fungsi yang memanggil helper ini.
  return data;
}

// Mengecilkan gambar (sisi terpanjang 640 px, JPEG 85%) sebelum diunggah, supaya hemat kuota dan cepat.
export function kecilkanGambar(file, sisi = 640) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const skala = Math.min(1, sisi / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * skala);
      canvas.height = Math.round(img.height * skala);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Gagal memproses gambar.'))), 'image/jpeg', 0.85);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('File bukan gambar yang valid.')); };
    img.src = url;
  });
}
