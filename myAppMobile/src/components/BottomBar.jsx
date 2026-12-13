// Menu navigasi bawah (tetap 3 menu: Dashboard, Jelajah, Profile)

import { useNavigate, useLocation } from 'react-router-dom';

// Konfigurasi menu: label untuk teks, icon untuk ikon biasa, iconAktif untuk ikon terisi, route untuk alamat tujuan.
const tabs = [
  { label: 'Dashboard', icon: 'bi-house-door', iconAktif: 'bi-house-door-fill', route: '/dashboard' },
  { label: 'Jelajah', icon: 'bi-compass', iconAktif: 'bi-compass-fill', route: '/jelajah' },
  { label: 'Profile', icon: 'bi-person', iconAktif: 'bi-person-fill', route: '/profile' },
];

const BottomBar = () => {
  // navigate memindahkan halaman; pathname membaca alamat halaman yang sedang aktif.
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav className="app-tabbar" aria-label="Navigasi utama">
      {/* map membuat tombol dari daftar tabs. Class active menandai halaman saat ini. */}
      {/* Klik menu lain menjalankan navigate; replace mengganti entri riwayat saat ini. */}
      {tabs.map((t) => {
        const aktif = pathname === t.route;
        return (
          <button
            key={t.label}
            className={`app-tab ${aktif ? 'active' : ''}`}
            aria-current={aktif ? 'page' : undefined}
            onClick={() => !aktif && navigate(t.route, { replace: true })}
          >
            <span className="app-tab-icon"><i className={`bi ${aktif ? t.iconAktif : t.icon}`} aria-hidden="true"></i></span>
            <span className="app-tab-label">{t.label}</span>
          </button>
        );
      })}
    </nav>
  );
};

export default BottomBar;
