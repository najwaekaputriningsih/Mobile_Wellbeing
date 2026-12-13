import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, clearSession } from '../api';
import { useBackLayer } from '../backStack';

// Komponen header menerima title dan icon dari halaman yang memakainya.
const TopBar = ({ title, icon }) => {
  const navigate = useNavigate();
  // false menyembunyikan dialog; true menampilkan konfirmasi keluar.
  const [showQuit, setShowQuit] = useState(false);
  // Tombol back Android menutup dialog ini lebih dulu.
  useBackLayer(showQuit, () => setShowQuit(false));

  // Tutup dialog lalu kembali ke login; belum ada sesi/token backend yang dihapus.
  const handleQuit = async () => {
    setShowQuit(false);
    try {
      // cabut token di server (Sanctum)
      await api('/logout', { method: 'POST' });
    } catch {
      // server mati / token sudah tidak valid: tetap lanjut keluar
    }
    clearSession(); // hapus token + nama dari localStorage
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className="app-header">
        <div className="app-toolbar">
          <h1 className="app-title">
            {/* Ikon hanya ditampilkan jika halaman memberikan props icon. */}
            {icon && <span className="app-title-icon"><i className={`bi ${icon}`} aria-hidden="true"></i></span>}
            {title}
          </h1>
          <button className="app-quit" onClick={() => setShowQuit(true)} aria-label="Keluar dari aplikasi">
            <i className="bi bi-power" aria-hidden="true"></i>
          </button>
        </div>
      </header>

      {/* Conditional rendering: dialog hanya dibuat ketika showQuit bernilai true. */}
      {showQuit && (
        <div className="app-overlay" role="dialog" aria-modal="true" aria-labelledby="quit-title">
          <div className="app-dialog">
            <span className="app-dialog-icon"><i className="bi bi-box-arrow-right" aria-hidden="true"></i></span>
            <h5 id="quit-title">Keluar dari aplikasi?</h5>
            <p>Kamu akan kembali ke halaman login.</p>
            <div className="d-flex gap-2">
              <button className="btn btn-outline-secondary w-100" onClick={() => setShowQuit(false)}>Batal</button>
              <button className="btn btn-danger w-100" onClick={handleQuit}>Keluar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TopBar;