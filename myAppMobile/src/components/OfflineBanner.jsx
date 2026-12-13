// Banner peringatan saat perangkat kehilangan jaringan.
// Memakai status koneksi browser/WebView (didukung izin ACCESS_NETWORK_STATE di Android).
import { useEffect, useState } from 'react';

const OfflineBanner = () => {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);

  useEffect(() => {
    const naik = () => setOnline(true);
    const turun = () => setOnline(false);
    window.addEventListener('online', naik);
    window.addEventListener('offline', turun);
    return () => {
      window.removeEventListener('online', naik);
      window.removeEventListener('offline', turun);
    };
  }, []);

  if (online) return null;

  return (
    <div className="app-offline" role="alert">
      <i className="bi bi-wifi-off" aria-hidden="true"></i>
      Tidak ada koneksi internet. Data terbaru belum bisa dimuat.
    </div>
  );
};

export default OfflineBanner;
