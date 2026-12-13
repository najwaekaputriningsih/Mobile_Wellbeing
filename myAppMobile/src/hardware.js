// Pembantu untuk fitur hardware perangkat lewat plugin Capacitor:
//  1. Kamera + galeri  (@capacitor/camera)
//  2. Getar / haptics  (@capacitor/haptics)
//  3. Tombol back      (@capacitor/app, lihat components/BackButtonHandler.jsx)
import { Capacitor } from '@capacitor/core';
import { Camera, CameraDirection } from '@capacitor/camera';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

// true kalau berjalan sebagai aplikasi Android; false kalau dibuka di browser (npm run dev).
export const isNative = () => Capacitor.isNativePlatform();

// Getar singkat sebagai umpan balik. Di browser atau perangkat tanpa motor getar, diam saja.
export const getar = async (jenis = 'ringan') => {
  if (!isNative()) return;
  try {
    if (jenis === 'sukses') await Haptics.notification({ type: NotificationType.Success });
    else if (jenis === 'peringatan') await Haptics.notification({ type: NotificationType.Warning });
    else await Haptics.impact({ style: jenis === 'sedang' ? ImpactStyle.Medium : ImpactStyle.Light });
  } catch {
    // tidak ada motor getar: abaikan
  }
};

// Hasil kamera/galeri berupa alamat file (webPath). Diubah jadi Blob supaya bisa dikecilkan lalu diunggah.
const keBlob = async (webPath) => (await fetch(webPath)).blob();

// Memunculkan dialog izin kamera milik Android. Mengembalikan true kalau pengguna mengizinkan.
export async function mintaIzinKamera() {
  const sekarang = await Camera.checkPermissions();
  if (sekarang.camera === 'granted') return true;
  const hasil = await Camera.requestPermissions({ permissions: ['camera'] });
  return hasil.camera === 'granted';
}

// Membuka kamera dan mengembalikan foto sebagai Blob.
export async function ambilFotoKamera() {
  const hasil = await Camera.takePhoto({ quality: 90, cameraDirection: CameraDirection.Front, correctOrientation: true });
  return keBlob(hasil.webPath);
}

// Membuka pemilih foto bawaan Android (galeri) dan mengembalikan foto terpilih sebagai Blob.
export async function pilihFotoGaleri() {
  const { results } = await Camera.chooseFromGallery({ quality: 90, correctOrientation: true });
  if (!results?.length) throw Object.assign(new Error('Pemilihan foto dibatalkan.'), { code: 'OS-PLUG-CAMR-0020' });
  return keBlob(results[0].webPath);
}

// Pengguna menutup kamera/galeri tanpa memilih: bukan error yang perlu ditampilkan.
export const galatDibatalkan = (err) =>
  ['OS-PLUG-CAMR-0006', 'OS-PLUG-CAMR-0013', 'OS-PLUG-CAMR-0020'].includes(err?.code) || /cancel/i.test(err?.message || '');

// Izin kamera atau galeri ditolak di pengaturan Android.
export const galatIzin = (err) =>
  ['OS-PLUG-CAMR-0003', 'OS-PLUG-CAMR-0005'].includes(err?.code) || /permission/i.test(err?.message || '');
