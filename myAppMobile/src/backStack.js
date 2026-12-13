// Tumpukan "lapisan" (popup, sheet, penampil foto) yang sedang terbuka.
// Saat tombol back ditekan, lapisan paling atas ditutup dulu sebelum pindah halaman atau keluar aplikasi.
import { useEffect, useRef } from 'react';

const lapisan = [];

// Menutup lapisan teratas. Mengembalikan true kalau ada lapisan yang ditangani (back sudah "terpakai").
export const tutupLapisanTeratas = () => {
  const tutup = lapisan[lapisan.length - 1];
  if (!tutup) return false;
  tutup();
  return true;
};

// Pasang di komponen yang punya popup: terbuka = state popup, tutup = fungsi untuk menutupnya.
export const useBackLayer = (terbuka, tutup) => {
  const tutupRef = useRef(tutup);
  useEffect(() => { tutupRef.current = tutup; });
  useEffect(() => {
    if (!terbuka) return undefined;
    const entri = () => tutupRef.current();
    lapisan.push(entri);
    return () => {
      const i = lapisan.lastIndexOf(entri);
      if (i >= 0) lapisan.splice(i, 1);
    };
  }, [terbuka]);
};
