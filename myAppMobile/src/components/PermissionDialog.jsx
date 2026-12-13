// Popup izin sebelum foto profil diganti. jenis = 'kamera' | 'berkas'.
// Tombol Izinkan memicu dialog izin Android (kamera); tombol Tolak membatalkan penggantian foto.
const isi = {
  kamera: {
    icon: 'bi-camera',
    judul: 'Izinkan akses kamera?',
    teks: 'Mobile Wellbeing memerlukan kamera untuk mengambil foto profilmu. Foto hanya dipakai sebagai foto profil.',
  },
  berkas: {
    icon: 'bi-images',
    judul: 'Izinkan akses foto dan file?',
    teks: 'Mobile Wellbeing memerlukan akses ke galeri atau penyimpanan untuk memilih foto profilmu. Hanya foto yang kamu pilih yang dipakai.',
  },
};

const PermissionDialog = ({ jenis, onIzinkan, onTolak }) => {
  const { icon, judul, teks } = isi[jenis];
  return (
    <div className="app-overlay" role="dialog" aria-modal="true" aria-labelledby="izin-title">
      <div className="app-dialog">
        <span className="app-dialog-icon app-dialog-icon--info"><i className={`bi ${icon}`} aria-hidden="true"></i></span>
        <h5 id="izin-title">{judul}</h5>
        <p>{teks}</p>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary w-100" onClick={onTolak}>Tolak</button>
          <button className="btn btn-primary w-100" onClick={onIzinkan}>Izinkan</button>
        </div>
      </div>
    </div>
  );
};

export default PermissionDialog;
