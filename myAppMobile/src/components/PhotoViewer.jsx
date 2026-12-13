// Penampil foto profil: foto tampil besar, ada tombol Ganti foto dan Tutup.
// Kalau belum punya foto, yang tampil inisial nama dan tombolnya menjadi Tambah foto.
import { useEffect } from 'react';

const PhotoViewer = ({ foto, nama, inisial, sibuk, onTutup, onGanti }) => {
  // Escape menutup penampil (berguna saat dites di browser).
  useEffect(() => {
    const tekan = (e) => e.key === 'Escape' && onTutup();
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [onTutup]);

  return (
    <div className="app-overlay" role="dialog" aria-modal="true" aria-labelledby="viewer-title" onClick={onTutup}>
      <div className="photo-viewer-card" onClick={(e) => e.stopPropagation()}>
        <button className="photo-viewer-close" onClick={onTutup} aria-label="Tutup foto"><i className="bi bi-x-lg" aria-hidden="true"></i></button>
        <div className="photo-viewer-frame">
          {foto ? <img src={foto} alt={`Foto profil ${nama}`} /> : <span aria-hidden="true">{inisial}</span>}
        </div>
        <h2 id="viewer-title">{nama}</h2>
        <p>{foto ? 'Foto profil' : 'Belum ada foto profil'}</p>
        <button className="btn btn-primary w-100" disabled={sibuk} onClick={onGanti}>
          <i className="bi bi-camera me-2" aria-hidden="true"></i>{foto ? 'Ganti foto' : 'Tambah foto'}
        </button>
      </div>
    </div>
  );
};

export default PhotoViewer;
