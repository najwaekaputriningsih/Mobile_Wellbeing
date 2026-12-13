// Notifikasi kecil yang hilang sendiri.
// message = teks; type = 'success' | 'danger' | 'info'; onClose dipanggil setelah 3 detik.
import { useEffect } from 'react';

const ikon = { success: 'bi-check-circle-fill', danger: 'bi-exclamation-circle-fill', info: 'bi-info-circle-fill' };

// bare = true dipakai di halaman tanpa menu bawah (login).
const Toast = ({ message, type = 'info', onClose, bare = false }) => {
  useEffect(() => {
    if (!message || !onClose) return undefined;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [message, onClose]);

  // Jika tidak ada pesan, return null berarti tidak menampilkan elemen apa pun.
  if (!message) return null;

  return (
    <div className={`app-toast app-toast--${type} ${bare ? 'is-login' : ''}`} role="status" aria-live="polite">
      <i className={`bi ${ikon[type] || ikon.info}`} aria-hidden="true"></i>
      <span>{message}</span>
    </div>
  );
};

export default Toast;
