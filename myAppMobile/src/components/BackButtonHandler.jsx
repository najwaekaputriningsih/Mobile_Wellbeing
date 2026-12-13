// Menangani tombol back (hardware) Android.
// Urutan: tutup popup yang terbuka -> dari tab lain kembali ke Dashboard -> di Dashboard/Login tanya keluar aplikasi.
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { tutupLapisanTeratas, useBackLayer } from '../backStack';
import { getar } from '../hardware';

const halamanAwal = ['/dashboard', '/login'];

const BackButtonHandler = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [tanyaKeluar, setTanyaKeluar] = useState(false);
  // Ref menyimpan nilai terbaru supaya listener cukup didaftarkan sekali.
  const pathRef = useRef(pathname);
  const navRef = useRef(navigate);
  useEffect(() => { pathRef.current = pathname; navRef.current = navigate; });

  // Dialog keluar ikut jadi lapisan: back saat dialog terbuka = batal keluar.
  useBackLayer(tanyaKeluar, () => setTanyaKeluar(false));

  useEffect(() => {
    // Di browser tidak ada tombol back hardware, jadi tidak perlu listener.
    if (!Capacitor.isNativePlatform()) return undefined;
    let dibuang = false;
    let handle;
    CapApp.addListener('backButton', () => {
      getar('ringan');
      if (tutupLapisanTeratas()) return;
      if (halamanAwal.includes(pathRef.current)) setTanyaKeluar(true);
      else navRef.current('/dashboard', { replace: true });
    }).then((h) => { if (dibuang) h.remove(); else handle = h; });
    return () => { dibuang = true; handle?.remove(); };
  }, []);

  if (!tanyaKeluar) return null;
  return (
    <div className="app-overlay" role="dialog" aria-modal="true" aria-labelledby="exit-title">
      <div className="app-dialog">
        <span className="app-dialog-icon"><i className="bi bi-door-open" aria-hidden="true"></i></span>
        <h5 id="exit-title">Keluar dari aplikasi?</h5>
        <p>Aplikasi akan ditutup. Kamu tetap bisa membukanya lagi kapan saja.</p>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary w-100" onClick={() => setTanyaKeluar(false)}>Batal</button>
          <button className="btn btn-danger w-100" onClick={() => CapApp.exitApp()}>Keluar</button>
        </div>
      </div>
    </div>
  );
};

export default BackButtonHandler;
