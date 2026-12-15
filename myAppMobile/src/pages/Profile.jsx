// useState menyimpan data sementara; useEffect menjalankan kode saat halaman pertama kali dibuka.
import { useState, useEffect, useRef } from 'react';
// useNavigate dipakai untuk pindah halaman (misal balik ke login kalau token tidak valid).
import { useNavigate } from 'react-router-dom';
import Content from '../components/Content';
// CSS khusus halaman profil dimuat melalui import ini.
import './Profile.css';

import Page from '../components/Page';
import TopBar from '../components/TopBar';
import BottomBar from '../components/BottomBar';
// api = fungsi pemanggil API Laravel, clearSession = hapus token & nama dari localStorage.
import { api, clearSession, getFoto, setFoto, kecilkanGambar } from '../api';
import { hardSkillsAwal, softSkillsAwal } from '../profileDefaults';
// Fitur hardware: kamera, galeri, getar, dan tumpukan popup untuk tombol back.
import { isNative, getar, mintaIzinKamera, ambilFotoKamera, pilihFotoGaleri, galatDibatalkan, galatIzin } from '../hardware';
import { useBackLayer } from '../backStack';
import PermissionDialog from '../components/PermissionDialog';
import PhotoViewer from '../components/PhotoViewer';

// Biodata berikut menjadi isi awal akun yang belum pernah menyimpan profil.
// Setelah pengguna menyimpan perubahan, data dibaca dari database masing-masing akun.
const namaLengkap = 'Najwa Eka Putriningsih';
const subjudul = 'Mahasiswa S1 Informatika';

// Array objek: label menjadi nama informasi dan value menjadi isi informasi.
const identitas = [
  { label: 'Nama Lengkap', value: namaLengkap },
  { label: 'Tempat, Tanggal Lahir', value: 'Karanganyar, 29 Juli 2006' },
  { label: 'Jenis Kelamin', value: 'Perempuan' },
  { label: 'Agama', value: 'Islam' },
  { label: 'Alamat Lengkap', value: 'Jl. Tansatrisna, Tohudan, Colomadu, Karanganyar, Jawa Tengah' },
];

// icon menyimpan nama class Bootstrap Icons untuk setiap jenis kontak.
const kontak = [
  { label: 'No. Telepon / WhatsApp', value: '0882-2017-5700', icon: 'bi-whatsapp' },
  { label: 'Email', value: 'najwaekap042@gmail.com', icon: 'bi-envelope' },
];

// Setiap objek mewakili satu riwayat pendidikan.
const pendidikan = [
  { institusi: 'Universitas Pignatelli Triputra', jurusan: 'S1 Informatika', tahun: '2024 - sekarang' },
  { institusi: 'SMK Negeri 2 Surakarta', jurusan: 'Rekayasa Perangkat Lunak (RPL)', tahun: '2021 - 2024' },
];

// Daftar pengalaman; beberapa deskripsi masih berupa contoh yang dapat diganti.
const pengalaman = [
  {
    posisi: 'PKL / Magang',
    instansi: 'Internet Marketer Group Solo',
    periode: '2023',
    deskripsi: 'Mendukung infrastruktur digital instansi (website, sistem, atau aplikasi) untuk keperluan jualan online',
  },
  {
    posisi: 'Staff Student PBO',
    instansi: 'Universitas Pignatelli Triputra',
    periode: 'September-Oktober 2026',
    deskripsi: 'Deskripsi singkat tugas dan kontribusi kamu.',
  },
];

// Daftar skill awal ada di profileDefaults.js karena dipakai juga oleh Skill Meter di halaman Jelajah.

// CATATAN: data prestasi TIDAK ditulis di sini lagi, tapi diambil dari database lewat API.

// Konfigurasi menentukan judul bagian dan kolom form tambah/edit yang dipakai ulang.
const bagian = {
  identitas: { title: 'Identitas Dasar', icon: 'bi-person-vcard', fields: [['label', 'Nama informasi'], ['value', 'Isi informasi']] },
  kontak: { title: 'Kontak', icon: 'bi-telephone', fields: [['label', 'Jenis kontak'], ['value', 'Nomor / alamat kontak']] },
  pendidikan: { title: 'Latar Belakang Pendidikan', icon: 'bi-mortarboard', fields: [['institusi', 'Institusi'], ['jurusan', 'Jurusan'], ['tahun', 'Tahun / periode']] },
  pengalaman: { title: 'Pengalaman', icon: 'bi-briefcase', fields: [['posisi', 'Posisi'], ['instansi', 'Instansi'], ['periode', 'Periode'], ['deskripsi', 'Deskripsi tugas']] },
  skills: { title: 'Keahlian (Skills)', icon: 'bi-lightning-charge', fields: [['nama', 'Nama skill'], ['jenis', 'Jenis skill'], ['level', 'Level penguasaan']] },
  prestasi: { title: 'Prestasi & Sertifikat', icon: 'bi-trophy', fields: [['nama', 'Nama prestasi / sertifikat'], ['penyelenggara', 'Penyelenggara'], ['tahun', 'Tahun (4 digit)']] },
};

// Skill diubah dari teks menjadi objek agar nama dan jenisnya dapat diedit lewat form.
const profilAwal = {
  identitas,
  // Hanya kirim kolom kontak yang dikenal API; ikon bawaan cukup menjadi urusan tampilan.
  kontak: kontak.map(({ label, value }) => ({ label, value })),
  pendidikan, pengalaman,
  skills: [...hardSkillsAwal, ...softSkillsAwal],
};

// Deskripsi singkat menjelaskan isi setiap kartu tanpa memenuhi layar dengan petunjuk teknis.
const deskripsiBagian = {
  identitas: 'Informasi personal dan biodata', kontak: 'Cara untuk terhubung denganmu',
  pendidikan: 'Perjalanan belajar dan pendidikan', pengalaman: 'Peran, kontribusi, dan perjalanan karier',
  skills: 'Kemampuan yang terus kamu kembangkan', prestasi: 'Pencapaian dan bukti kompetensi',
};

// Kartu memakai komponen yang sama, dengan jumlah data dan tombol tambah yang mudah ditemukan.
const Section = ({ title, icon, sectionKey, jumlah, disabled, tambah, children }) => (
  <section className={`profile-section profile-section--${sectionKey}`} aria-label={title}>
    <div className="profile-section-header">
      <span className="profile-section-icon"><i className={`bi ${icon}`} aria-hidden="true" /></span>
      <div className="profile-section-heading">
        <h3>{title}<span className="profile-count">{jumlah}</span></h3>
        <p>{deskripsiBagian[sectionKey]}</p>
      </div>
      <button className="profile-add" disabled={disabled} onClick={tambah} aria-label={`Tambah ${title}`}>
        <i className="bi bi-plus-lg" aria-hidden="true" /><span>Tambah</span>
      </button>
    </div>
    {children}
  </section>
);

// Skill tetap satu grid, tetapi dikelompokkan: Hard Skill (level tertinggi dulu) lalu Soft Skill,
// masing-masing diawali baris pemisah. `index` asli disimpan agar edit/hapus tetap tepat sasaran.
const urutanTampil = (key, daftar) => {
  const semua = daftar.map((item, index) => ({ item, index }));
  if (key !== 'skills') return semua;
  const hard = semua.filter(({ item }) => item.jenis !== 'Soft Skill')
    .sort((a, b) => (b.item.level ?? -1) - (a.item.level ?? -1));
  const soft = semua.filter(({ item }) => item.jenis === 'Soft Skill');
  return [
    ...(hard.length ? [{ pemisah: 'Hard Skill', index: hard.length }, ...hard] : []),
    ...(soft.length ? [{ pemisah: 'Soft Skill', index: soft.length }, ...soft] : []),
  ];
};

// Tiap jenis informasi memiliki susunan visual sendiri agar label, nilai, dan periode mudah dipindai.
const ProfileItem = ({ sectionKey, item }) => {
  if (sectionKey === 'identitas' || sectionKey === 'kontak') return (
    <div className="profile-item-details">
      <span className="profile-field-label">{item.label}</span>
      <span className="profile-field-value">{item.value}</span>
    </div>
  );
  if (sectionKey === 'skills') {
    const adaLevel = item.jenis === 'Hard Skill' && typeof item.level === 'number';
    return (
      <div className="profile-item-details profile-skill">
        <span className="profile-field-value profile-skill-name">{item.nama}</span>
        <span className={`profile-skill-type ${item.jenis === 'Soft Skill' ? 'is-soft' : ''}`}>
          <i className={`bi ${item.jenis === 'Soft Skill' ? 'bi-people' : 'bi-code-slash'}`} aria-hidden="true" />{item.jenis}
        </span>
        {/* Level Hard Skill tampil sebagai batang + persen dan dipakai Skill Meter di Jelajah. */}
        {adaLevel && (
          <span className="profile-skill-meter">
            <span className="profile-level" role="progressbar" aria-valuenow={item.level} aria-valuemin={0} aria-valuemax={100} aria-label={`Level ${item.nama}`}><i style={{ width: `${item.level}%` }} /></span>
            <span className="profile-skill-percent">{item.level}%</span>
          </span>
        )}
      </div>
    );
  }
  // Pendidikan, pengalaman, dan prestasi menampilkan periode sebagai label kecil di atas judul.
  return (
    <div className="profile-item-details">
      <span className="profile-period"><i className="bi bi-calendar4 me-1" aria-hidden="true" />{item.tahun || item.periode}</span>
      <span className="profile-field-value">{item.institusi || item.posisi || item.nama}</span>
      <span className="profile-item-subtitle">{item.jurusan || item.instansi || item.penyelenggara}</span>
      {item.deskripsi && <p className="profile-item-description">{item.deskripsi}</p>}
    </div>
  );
};

const Profile = () => {
  const navigate = useNavigate();
  // profil dan prestasi berisi data terakhir yang berhasil dibaca atau disimpan pada server.
  const [profil, setProfil] = useState(profilAwal);
  const [prestasi, setPrestasi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [gagalMuat, setGagalMuat] = useState(false);
  const [ulang, setUlang] = useState(0);
  // editor null menutup form; key menentukan bagian dan index null berarti tambah baru.
  const [editor, setEditor] = useState(null);
  const [form, setForm] = useState({});
  const [sibuk, setSibuk] = useState(false);
  const [pesan, setPesan] = useState('');
  const [sukses, setSukses] = useState('');
  const [galat, setGalat] = useState('');
  const dialogRef = useRef(null);
  // Foto profil: sheetFoto membuka pilihan kamera/file; dua input tersembunyi memicu kamera atau pemilih file.
  const [fotoUrl, setFotoUrl] = useState(getFoto());
  const [hapusTerbuka, setHapusTerbuka] = useState(false);
  const [passwordHapus, setPasswordHapus] = useState('');
  const [galatHapus, setGalatHapus] = useState('');
  const [sheetFoto, setSheetFoto] = useState(false);
  const [fotoSibuk, setFotoSibuk] = useState(false);
  const kameraRef = useRef(null);
  const berkasRef = useRef(null);
  // Ref mengunci aksi langsung, termasuk sebelum React selesai memperbarui tombol disabled.
  const prosesRef = useRef(false);
  // viewerFoto = penampil foto besar; izin = popup izin yang sedang tampil ('kamera' | 'berkas' | null).
  const [viewerFoto, setViewerFoto] = useState(false);
  const [izin, setIzin] = useState(null);

  // Tombol back Android menutup popup paling atas dulu (lihat backStack.js).
  useBackLayer(viewerFoto, () => setViewerFoto(false));
  useBackLayer(sheetFoto, () => setSheetFoto(false));
  useBackLayer(!!izin, () => setIzin(null));
  useBackLayer(hapusTerbuka, () => { if (!prosesRef.current) setHapusTerbuka(false); });
  useBackLayer(!!editor, () => { if (!prosesRef.current) setEditor(null); });

  // Kedua sumber data dimuat bersama; tombol CRUD dibuka hanya setelah pembacaan berhasil.
  useEffect(() => {
    let aktif = true;
    setLoading(true);
    setGagalMuat(false);
    setPesan('');
    Promise.all([api('/profile-sections'), api('/prestasi'), api('/profile').catch(() => null)])
      .then(([data, daftarPrestasi, akun]) => {
        if (!aktif) return;
        setProfil(data.sections ?? profilAwal);
        setPrestasi(daftarPrestasi);
        // Sinkronkan foto dengan server (mis. setelah login di perangkat lain).
        if (akun && 'foto' in akun) { setFoto(akun.foto); setFotoUrl(akun.foto || ''); }
      })
      .catch((err) => {
        if (!aktif) return;
        if (err.status === 401) {
          clearSession();
          navigate('/login', { replace: true });
        } else {
          setGagalMuat(true);
          setPesan(err.message);
        }
      })
      .finally(() => { if (aktif) setLoading(false); });
    // Abaikan respons terlambat saat pengguna telah meninggalkan halaman.
    return () => { aktif = false; };
  }, [navigate, ulang]);

  // Dialog HTML menjaga fokus keyboard di dalam popup dan mengembalikannya saat ditutup.
  useEffect(() => {
    if (editor && !dialogRef.current.open) dialogRef.current.showModal();
    if (!editor && dialogRef.current.open) dialogRef.current.close();
  }, [editor]);

  // Error autentikasi mengakhiri sesi; error lainnya tetap ditampilkan agar input tidak hilang.
  const tangani = (err, dalamForm = false) => {
    if (err.status === 401) {
      clearSession();
      navigate('/login', { replace: true });
    } else if (dalamForm) setGalat(err.message);
    else setPesan(err.message);
  };

  // Form tambah kosong; form edit menyalin nilai lama supaya daftar belum berubah sebelum Simpan.
  const buka = (key, index = null) => {
    const item = index === null ? {} : (key === 'prestasi' ? prestasi : profil[key])[index];
    // Skill baru atau lama tanpa level dimulai dari 50 supaya slider tidak kosong.
    const awal = (field) => item[field] ?? (field === 'jenis' ? 'Hard Skill' : field === 'level' ? 50 : '');
    setForm(Object.fromEntries(bagian[key].fields.map(([field]) => [field, awal(field)])));
    setEditor({ key, index, id: item.id });
    setGalat('');
    setPesan('');
    setSukses('');
  };

  // Simpan seluruh dokumen lima bagian; state berubah hanya jika API berhasil menyimpan.
  const simpanProfil = async (berikutnya) => {
    const data = await api('/profile-sections', { method: 'PUT', body: { sections: berikutnya } });
    setProfil(data.sections);
  };

  // Satu handler menangani tambah dan edit, dengan validasi sebelum melakukan permintaan API.
  const simpan = async (e) => {
    e.preventDefault();
    if (prosesRef.current) return;
    const { key, index, id } = editor;
    const data = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, String(v).trim()]));
    // Level hanya berlaku untuk Hard Skill; Soft Skill tidak mengirim level.
    if (key === 'skills' && data.jenis === 'Soft Skill') delete data.level;
    if (Object.values(data).some((v) => !v)) {
      setGalat('Semua kolom wajib diisi dan tidak boleh hanya spasi.');
      return;
    }
    if (key === 'prestasi' && !/^\d{4}$/.test(data.tahun)) {
      setGalat('Tahun prestasi / sertifikat harus berupa 4 digit angka.');
      return;
    }
    if (key === 'skills' && data.level !== undefined) data.level = Math.min(100, Math.max(0, Math.round(Number(data.level)) || 0));
    prosesRef.current = true;
    setSibuk(true);
    setGalat('');
    try {
      if (key === 'prestasi') {
        // Gunakan endpoint prestasi yang sudah ada agar data lama tetap dipertahankan.
        const hasil = await api(index === null ? '/prestasi' : `/prestasi/${id}`, { method: index === null ? 'POST' : 'PUT', body: data });
        setPrestasi((lama) => index === null ? [...lama, hasil] : lama.map((item) => item.id === id ? hasil : item));
      } else {
        // Array baru berisi tambahan item atau pengganti item pada posisi yang sedang diedit.
        const daftar = index === null ? [...profil[key], data] : profil[key].map((item, i) => i === index ? data : item);
        await simpanProfil({ ...profil, [key]: daftar });
      }
      setEditor(null);
      setSukses('Data berhasil disimpan.');
    } catch (err) {
      tangani(err, true);
    } finally {
      prosesRef.current = false;
      setSibuk(false);
    }
  };

  // Penghapusan memerlukan konfirmasi dan hanya mengubah daftar setelah server berhasil.
  const hapus = async (key, index) => {
    if (prosesRef.current || !window.confirm(`Hapus data ${bagian[key].title} ini?`)) return;
    prosesRef.current = true;
    setSibuk(true);
    setPesan('');
    setSukses('');
    try {
      if (key === 'prestasi') {
        const id = prestasi[index].id;
        await api(`/prestasi/${id}`, { method: 'DELETE' });
        setPrestasi((lama) => lama.filter((item) => item.id !== id));
      } else {
        await simpanProfil({ ...profil, [key]: profil[key].filter((_, i) => i !== index) });
      }
      setSukses('Data berhasil dihapus.');
    } catch (err) {
      tangani(err);
    } finally {
      prosesRef.current = false;
      setSibuk(false);
    }
  };

  // Foto dari kamera, galeri, atau input file (browser): dikecilkan dulu, lalu diunggah ke API Laravel.
  const unggahFoto = async (file) => {
    setSheetFoto(false);
    setFotoSibuk(true);
    setPesan('');
    setSukses('');
    try {
      const blob = await kecilkanGambar(file);
      const formData = new FormData();
      formData.append('foto', blob, 'foto-profil.jpg');
      const hasil = await api('/profile/photo', { method: 'POST', form: formData });
      setFoto(hasil.foto);
      setFotoUrl(hasil.foto);
      setSukses('Foto profil diperbarui.');
      getar('sukses');
    } catch (err) {
      getar('peringatan');
      tangani(err);
    } finally {
      setFotoSibuk(false);
    }
  };

  // Dipakai input file tersembunyi (mode browser).
  const pilihFoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // supaya memilih file yang sama lagi tetap memicu onChange
    if (file) unggahFoto(file);
  };

  // Langkah 1: pengguna memilih sumber foto -> popup izin tampil dulu.
  const pilihSumber = (jenis) => {
    setSheetFoto(false);
    setIzin(jenis);
  };

  // Langkah 2: pengguna menekan Izinkan -> minta izin sistem Android, lalu buka kamera/galeri.
  const izinkan = async () => {
    const jenis = izin;
    setIzin(null);
    getar('ringan');
    setPesan('');
    setSukses('');
    // Di browser pakai input file biasa; click() harus dipanggil langsung dari ketukan pengguna (sebelum await).
    if (!isNative()) {
      (jenis === 'kamera' ? kameraRef : berkasRef).current?.click();
      return;
    }
    try {
      if (jenis === 'kamera' && !(await mintaIzinKamera())) {
        getar('peringatan');
        setPesan('Izin kamera ditolak. Aktifkan lewat Pengaturan > Aplikasi > Mobile Wellbeing > Izin.');
        return;
      }
      const file = jenis === 'kamera' ? await ambilFotoKamera() : await pilihFotoGaleri();
      await unggahFoto(file);
    } catch (err) {
      if (galatDibatalkan(err)) return; // pengguna menutup kamera/galeri tanpa memilih
      getar('peringatan');
      setPesan(galatIzin(err)
        ? 'Akses ditolak. Aktifkan izin lewat Pengaturan > Aplikasi > Mobile Wellbeing > Izin.'
        : 'Foto gagal diambil. Silakan coba lagi.');
    }
  };

  // Pengguna menekan Tolak: foto tidak diganti.
  const tolakIzin = () => {
    setIzin(null);
    getar('peringatan');
    setPesan('Foto profil tidak diubah karena izin ditolak.');
    setSukses('');
  };

  // Dari penampil foto: tutup penampil, lalu buka pilihan kamera/file.
  const gantiDariViewer = () => {
    setViewerFoto(false);
    setSheetFoto(true);
  };

  const hapusFoto = async () => {
    setSheetFoto(false);
    setFotoSibuk(true);
    setPesan('');
    setSukses('');
    try {
      await api('/profile/photo', { method: 'DELETE' });
      setFoto(null);
      setFotoUrl('');
      setSukses('Foto profil dihapus.');
    } catch (err) {
      tangani(err);
    } finally {
      setFotoSibuk(false);
    }
  };

  const hapusAkun = async (event) => {
    event.preventDefault();
    if (prosesRef.current || fotoSibuk) return;
    const password = passwordHapus;
    if (!password) return;
    setGalatHapus('');
    prosesRef.current = true;
    setSibuk(true);
    try {
      await api('/profile', { method: 'DELETE', body: { password } });
      clearSession();
      navigate('/login', { replace: true });
    } catch (err) {
      if (err.status === 401) tangani(err);
      else setGalatHapus(err.message);
    } finally {
      prosesRef.current = false;
      setSibuk(false);
    }
  };

  // Nama pada banner mengikuti isian identitas; jika dihapus, tampilkan nama akun login.
  const nama = profil.identitas.find((item) => item.label.toLowerCase() === 'nama lengkap')?.value
    || localStorage.getItem('nama') || 'Profil Saya';
  const terkunci = loading || gagalMuat || sibuk;
  // Inisial dan ringkasan dihitung dari data aktual, sehingga ikut berubah setelah aksi CRUD.
  const inisial = nama.split(/\s+/).filter(Boolean).slice(0, 2).map((kata) => kata[0]).join('').toUpperCase();
  const bagianTerisi = Object.keys(bagian).filter((key) => (key === 'prestasi' ? prestasi : profil[key]).length > 0).length;

  return (
    <Page>
      <TopBar title="Profil" icon="bi-person-circle" />
      <Content>
        <div className="profile-workspace">
          {/* Banner menampilkan identitas dan ringkasan profil, dengan komposisi yang tetap rapi di ponsel. */}
          <div className="profile-page-heading">
            <div><span className="profile-eyebrow">RUANG PERSONAL</span><h2>Profil saya<span>.</span></h2><p>Ceritakan perjalanan, kemampuan, dan pencapaianmu.</p></div>
            <span className="profile-private"><i className="bi bi-lock" aria-hidden="true" />Profil personal</span>
          </div>
          <div className="profile-hero">
            <div className="profile-hero-main">
              <div className="profile-avatar-wrap">
                {/* Avatar berupa tombol: diketuk untuk melihat foto besar (dan dari sana bisa ganti foto). */}
                <button type="button" className="profile-avatar" onClick={() => setViewerFoto(true)} aria-label="Lihat foto profil">{fotoUrl ? <img src={fotoUrl} alt={`Foto profil ${nama}`} onError={() => setFotoUrl('')} /> : <span aria-hidden="true">{inisial}</span>}</button>
                {fotoSibuk && <span className="profile-avatar-busy" role="status" aria-label="Mengunggah foto"><span className="spinner-border spinner-border-sm" /></span>}
                <button className="profile-avatar-edit" disabled={fotoSibuk} onClick={() => setSheetFoto(true)} aria-label="Ganti foto profil"><i className="bi bi-camera-fill" aria-hidden="true" /></button>
              </div>
              <div className="profile-hero-copy"><span className="profile-hero-kicker">SENANG BERKENALAN</span><h1>{nama}</h1><p>{subjudul}</p></div>
            </div>
            <div className="profile-summary" aria-label="Ringkasan profil">
              <div><strong>{loading || gagalMuat ? '-' : profil.pendidikan.length}</strong><span>Pendidikan</span></div>
              <div><strong>{loading || gagalMuat ? '-' : profil.skills.length}</strong><span>Keahlian</span></div>
              <div><strong>{loading || gagalMuat ? '-' : prestasi.length}</strong><span>Pencapaian</span></div>
            </div>
          </div>
          <div className="profile-content-heading"><div><h2>Detail profil</h2><p>Kelola informasi yang membentuk ceritamu.</p></div><span>{loading || gagalMuat ? 'Memuat data' : `${bagianTerisi} dari 6 bagian terisi`}</span></div>
          <div className="profile-feedback">
          {/* Status memuat, gagal, dan sukses membantu pengguna mengetahui hasil aksi database. */}
          {loading && <p role="status">Memuat profil...</p>}
          {pesan && <div className="alert alert-danger" role="alert">{pesan}</div>}
          {gagalMuat && <button className="btn btn-outline-primary mb-3" onClick={() => setUlang((n) => n + 1)}>Coba lagi</button>}
          {sukses && <div className="alert alert-success" role="status">{sukses}</div>}
          </div>
          <div className="profile-section-grid">
          {/* Setiap bagian memiliki tombol Tambah; setiap baris memiliki tombol Edit dan Hapus. */}
          {!loading && !gagalMuat && Object.entries(bagian).map(([key, config]) => {
            const daftar = key === 'prestasi' ? prestasi : profil[key];
            return (
              <Section key={key} {...config} sectionKey={key} jumlah={daftar.length} disabled={terkunci} tambah={() => buka(key)}>
                {daftar.length === 0 ? <div className="profile-empty"><span><i className={`bi ${config.icon}`} aria-hidden="true" /></span><strong>Belum ada {key === 'skills' ? 'keahlian' : 'data'}</strong><p>Tambahkan informasi pertamamu di bagian ini.</p></div> : (
                  <ul className="profile-list">
                    {urutanTampil(key, daftar).map(({ item, index, pemisah }) => pemisah ? (
                      <li className="profile-skill-divider" key={pemisah} role="presentation">
                        <span>{pemisah}</span><small>{index}</small>
                      </li>
                    ) : (
                      <li className="profile-row" key={item.id ?? index}>
                        {/* Komponen penyaji memisahkan tampilan informasi dari tombol pengelolaan data. */}
                        <ProfileItem sectionKey={key} item={item} />
                        <div className="profile-item-actions">
                          <button className="profile-action" disabled={terkunci} onClick={() => buka(key, index)} title="Edit data" aria-label={`Edit ${item[config.fields[0][0]]}`}><i className="bi bi-pencil" aria-hidden="true" /><span className="visually-hidden">Edit</span></button>
                          <button className="profile-action profile-action--delete" disabled={terkunci} onClick={() => hapus(key, index)} title="Hapus data" aria-label={`Hapus ${item[config.fields[0][0]]}`}><i className="bi bi-trash3" aria-hidden="true" /><span className="visually-hidden">Hapus</span></button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            );
          })}
          </div>
          <button className="btn btn-outline-danger w-100 mt-4" disabled={terkunci || fotoSibuk} onClick={() => { setPasswordHapus(''); setGalatHapus(''); setHapusTerbuka(true); }}>Hapus akun dan profil</button>
          <p className="profile-footer-note"><i className="bi bi-shield-check" aria-hidden="true" />Informasi profil dikelola melalui akun pribadimu.</p>
        </div>
      </Content>
      <BottomBar />
      {/* Input tersembunyi: capture membuka kamera belakang, input satunya membuka pemilih file/galeri. */}
      <input ref={kameraRef} type="file" accept="image/*" capture="environment" hidden onChange={pilihFoto} />
      <input ref={berkasRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={pilihFoto} />
      {hapusTerbuka && <div className="app-overlay profile-sheet-overlay"><form className="profile-sheet" role="dialog" aria-modal="true" aria-labelledby="hapus-title" onSubmit={hapusAkun}>
        <h2 id="hapus-title">Hapus akun dan profil?</h2>
        <p>Seluruh profil, catatan, prestasi, dan foto akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.</p>
        {galatHapus && <div className="alert alert-danger" role="alert">{galatHapus}</div>}
        <label htmlFor="hapus-password" className="form-label">Password akun</label>
        <input id="hapus-password" type="password" autoComplete="current-password" className="form-control mb-3" required value={passwordHapus} disabled={sibuk} onChange={(e) => setPasswordHapus(e.target.value)} />
        <button type="submit" className="btn btn-danger w-100" disabled={sibuk}>{sibuk ? 'Menghapus...' : 'Hapus permanen'}</button>
        <button type="button" className="btn btn-outline-secondary w-100 mt-2" disabled={sibuk} onClick={() => setHapusTerbuka(false)}>Batal</button>
      </form></div>}
      {sheetFoto && (
        <div className="app-overlay profile-sheet-overlay" onClick={() => setSheetFoto(false)} onKeyDown={(e) => e.key === 'Escape' && setSheetFoto(false)}>
          <div className="profile-sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-foto-title" onClick={(e) => e.stopPropagation()}>
            <span className="profile-sheet-grip" aria-hidden="true" />
            <h2 id="sheet-foto-title">Foto profil</h2>
            <button className="profile-sheet-option" onClick={() => pilihSumber('kamera')}>
              <span><i className="bi bi-camera" aria-hidden="true" /></span>
              <div><strong>Ambil foto</strong><small>Buka kamera sekarang</small></div>
            </button>
            <button className="profile-sheet-option" onClick={() => pilihSumber('berkas')}>
              <span><i className="bi bi-images" aria-hidden="true" /></span>
              <div><strong>Pilih file</strong><small>Dari galeri atau penyimpanan</small></div>
            </button>
            {fotoUrl && (
              <button className="profile-sheet-option is-danger" onClick={hapusFoto}>
                <span><i className="bi bi-trash3" aria-hidden="true" /></span>
                <div><strong>Hapus foto</strong><small>Kembali memakai inisial</small></div>
              </button>
            )}
            <button className="btn btn-outline-secondary w-100 mt-2" onClick={() => setSheetFoto(false)}>Batal</button>
          </div>
        </div>
      )}
      {viewerFoto && <PhotoViewer foto={fotoUrl} nama={nama} inisial={inisial} sibuk={fotoSibuk} onTutup={() => setViewerFoto(false)} onGanti={gantiDariViewer} />}
      {izin && <PermissionDialog jenis={izin} onIzinkan={izinkan} onTolak={tolakIzin} />}
      {/* Popup dapat digulir di layar kecil; Escape dan Batal ditahan selama penyimpanan berjalan. */}
      <dialog ref={dialogRef} className="profile-dialog" aria-labelledby="profile-form-title" onCancel={(e) => { e.preventDefault(); if (!prosesRef.current) setEditor(null); }}>
        {editor && (
          <form className="profile-editor" onSubmit={simpan}>
            {/* Header form memakai ikon bagian dan tombol tutup yang dapat dijangkau melalui keyboard. */}
            <div className="profile-editor-header"><span className="profile-section-icon"><i className={`bi ${bagian[editor.key].icon}`} aria-hidden="true" /></span><button type="button" className="profile-action" aria-label="Tutup form" disabled={sibuk} onClick={() => setEditor(null)}><i className="bi bi-x-lg" aria-hidden="true" /></button></div>
            <h2 id="profile-form-title">{editor.index === null ? 'Tambah' : 'Edit'} {bagian[editor.key].title}</h2>
            <p className="profile-editor-description">Lengkapi informasi di bawah. Semua kolom wajib diisi.</p>
            {galat && <div className="alert alert-danger" role="alert">{galat}</div>}
            {/* Kolom dibuat dari konfigurasi; input terkontrol menyimpan ketikan ke state form. */}
            {bagian[editor.key].fields.map(([field, label]) => (
              <div className="mb-3" key={field}>
                {field !== 'level' && <label htmlFor={`profile-${field}`} className="form-label">{label}</label>}
                {field === 'level' ? (
                  form.jenis === 'Hard Skill' && (
                    <>
                      <label htmlFor="profile-level" className="form-label d-flex justify-content-between"><span>{label}</span><strong className="text-primary">{form.level}%</strong></label>
                      <input id="profile-level" type="range" className="form-range" min="0" max="100" step="5" value={form.level} disabled={sibuk} onChange={(e) => setForm({ ...form, level: e.target.value })} />
                      <div className="form-text">Dipakai untuk Skill Meter di halaman Jelajah.</div>
                    </>
                  )
                ) : field === 'jenis' ? (
                  <select id={`profile-${field}`} className="form-select" value={form[field]} disabled={sibuk} onChange={(e) => setForm({ ...form, [field]: e.target.value })}>
                    <option>Hard Skill</option><option>Soft Skill</option>
                  </select>
                ) : field === 'deskripsi' ? (
                  <textarea id={`profile-${field}`} className="form-control" rows={3} required maxLength={2000} value={form[field]} disabled={sibuk} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
                ) : (
                  <input id={`profile-${field}`} className="form-control" required maxLength={editor.key === 'prestasi' && field === 'tahun' ? 4 : 255} inputMode={editor.key === 'prestasi' && field === 'tahun' ? 'numeric' : 'text'} value={form[field]} disabled={sibuk} onChange={(e) => setForm({ ...form, [field]: e.target.value })} />
                )}
              </div>
            ))}
            <div className="profile-editor-footer">
              <button type="button" className="btn btn-outline-secondary w-100" disabled={sibuk} onClick={() => setEditor(null)}>Batal</button>
              <button type="submit" className="btn btn-primary w-100" disabled={sibuk}>{sibuk ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </form>
        )}
      </dialog>
    </Page>
  );
};

// Komponen diekspor agar router aplikasi dapat menampilkan halaman profil.
export default Profile;
