import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Page from '../components/Page';
import TopBar from '../components/TopBar';
import Content from '../components/Content';
import BottomBar from '../components/BottomBar';
import { api, clearSession } from '../api';
import { hardSkillsAwal, tingkat } from '../profileDefaults';
import './Jelajah.css';

const kategori = ['Semua', 'Mobile', 'Web', 'Keamanan', 'Desain'];

// Ikon tiap kategori. Server hanya mengirim kategori, judul, dan isi.
const ikonKategori = { Mobile: 'bi-phone', Web: 'bi-braces', Keamanan: 'bi-shield-lock', Desain: 'bi-palette' };

// Cadangan bila server belum bisa dijangkau (mis. sedang offline), supaya halaman tidak kosong.
const tipsCadangan = [
  { id: 'c1', kategori: 'Mobile', judul: 'Area aman layar', isi: 'Pakai env(safe-area-inset-*) agar konten tidak tertutup notch atau tombol navigasi HP.' },
  { id: 'c2', kategori: 'Mobile', judul: 'Ukuran tombol', isi: 'Buat area sentuh minimal 44 px supaya mudah ditekan jempol.' },
  { id: 'c3', kategori: 'Web', judul: 'Pecah jadi komponen', isi: 'Komponen kecil yang dipakai ulang membuat kode lebih rapi dan mudah dirawat.' },
  { id: 'c4', kategori: 'Keamanan', judul: 'Validasi di server', isi: 'Validasi di sisi aplikasi hanya kenyamanan. Pemeriksaan sebenarnya harus di server.' },
  { id: 'c5', kategori: 'Desain', judul: 'Batasi warna', isi: 'Cukup 3 warna utama dan 2 jenis font agar tampilan konsisten.' },
];
const faktaCadangan = [
  'Bug komputer pertama yang tercatat adalah seekor ngengat asli yang tersangkut di Harvard Mark II (1947).',
  'Kata "Wi-Fi" tidak punya kepanjangan resmi. Itu murni nama merek.',
  'Email pertama dikirim tahun 1971 oleh Ray Tomlinson, dan simbol @ dipilih untuk memisahkan nama dan komputer.',
  'JavaScript dibuat hanya dalam 10 hari oleh Brendan Eich pada tahun 1995.',
];

// Warna batang bergantian; semuanya berasal dari palet yang sama dengan sebelumnya.
const warnaBatang = ['#3880ff', '#5260ff', '#eb445a', '#2dd36f', '#ffc409', '#3dc2ff', '#222428'];

const SectionTitle = ({ icon, children, aside }) => (
  <h2 className="sec-title">
    <i className={`bi ${icon}`} aria-hidden="true"></i>
    {children}
    {aside && <small>{aside}</small>}
  </h2>
);

const Jelajah = () => {
  const navigate = useNavigate();
  // Menyimpan kategori yang dipilih; nilai awalnya Semua.
  const [aktif, setAktif] = useState('Semua');
  const [tips, setTips] = useState([]);
  const [tipsMuat, setTipsMuat] = useState(true);
  const [tipsOffline, setTipsOffline] = useState(false);
  const [fakta, setFakta] = useState(faktaCadangan[0]);
  const [faktaMuat, setFaktaMuat] = useState(false);
  const [skills, setSkills] = useState(null); // null = sedang memuat
  const [skillGagal, setSkillGagal] = useState('');

  // Tangani sesi habis di satu tempat.
  const tangani = (err) => {
    if (err.status === 401) {
      clearSession();
      navigate('/login', { replace: true });
      return true;
    }
    return false;
  };

  useEffect(() => {
    let hidup = true;
    // Tips dan fakta memakai endpoint terbuka; skill diambil dari profil pengguna yang sedang login.
    api('/tips')
      .then((d) => { if (hidup) { setTips(d); setTipsOffline(false); } })
      .catch(() => { if (hidup) { setTips(tipsCadangan); setTipsOffline(true); } })
      .finally(() => { if (hidup) setTipsMuat(false); });
    api('/fakta')
      .then((d) => { if (hidup && d.fakta) setFakta(d.fakta); })
      .catch(() => {});
    api('/profile-sections')
      .then((d) => {
        if (!hidup) return;
        // Akun yang belum pernah menyimpan profil memakai skill awal yang sama dengan halaman Profil.
        const daftar = d.sections?.skills ?? hardSkillsAwal;
        setSkills(daftar.filter((s) => s.jenis === 'Hard Skill'));
      })
      .catch((err) => {
        if (!hidup || tangani(err)) return;
        setSkills([]);
        setSkillGagal(err.message);
      });
    return () => { hidup = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Ambil fakta baru dari server; bila gagal, putar fakta cadangan.
  const faktaLain = async () => {
    setFaktaMuat(true);
    try {
      let baru = fakta;
      // Server memilih fakta acak, jadi ulangi sebentar sampai berbeda dari yang tampil.
      for (let i = 0; i < 4 && baru === fakta; i += 1) baru = (await api('/fakta')).fakta;
      setFakta(baru);
    } catch {
      setFakta((lama) => faktaCadangan[(faktaCadangan.indexOf(lama) + 1) % faktaCadangan.length]);
    } finally {
      setFaktaMuat(false);
    }
  };

  // Jika kategori Semua, tampilkan semua tips. Selain itu, filter kategori yang cocok.
  const daftar = aktif === 'Semua' ? tips : tips.filter((t) => t.kategori === aktif);

  // Skill diurutkan dari level tertinggi; skill tanpa level ditaruh di bawah.
  const urut = useMemo(
    () => [...(skills || [])].sort((a, b) => (b.level ?? -1) - (a.level ?? -1)),
    [skills],
  );
  const bernilai = urut.filter((s) => typeof s.level === 'number');
  const rata = bernilai.length ? Math.round(bernilai.reduce((n, s) => n + s.level, 0) / bernilai.length) : 0;

  return (
    <Page>
      <TopBar title="Jelajah" icon="bi-compass" />

      <Content>
        <div className="jel">
          {/* Tahukah kamu */}
          <div className="fact-card">
            <div className="fact-head">
              <span><i className="bi bi-stars me-2" aria-hidden="true"></i>Tahukah kamu?</span>
              <button className="btn btn-light btn-sm rounded-pill px-3" onClick={faktaLain} disabled={faktaMuat}>
                {faktaMuat ? <span className="spinner-border spinner-border-sm" aria-label="Memuat"></span> : <><i className="bi bi-arrow-repeat me-1" aria-hidden="true"></i>Fakta lain</>}
              </button>
            </div>
            <p aria-live="polite">{fakta}</p>
          </div>

          {/* Filter kategori */}
          <SectionTitle icon="bi-lightbulb" aside={tipsOffline ? 'Mode offline' : undefined}>Tips teknologi</SectionTitle>
          <div className="filter-row" role="tablist" aria-label="Kategori tips">
            {kategori.map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={aktif === k}
                className={`filter-pill ${aktif === k ? 'is-on' : ''}`}
                onClick={() => setAktif(k)}
              >
                {k !== 'Semua' && <i className={`bi ${ikonKategori[k]}`} aria-hidden="true"></i>}
                {k}
              </button>
            ))}
          </div>

          {/* Daftar tips */}
          <div className="mt-2">
            {tipsMuat
              ? [0, 1, 2].map((i) => <div key={i} className="skeleton mb-2" style={{ height: 78 }}></div>)
              : daftar.length === 0
                ? <div className="card-soft p-4 text-center text-muted small">Belum ada tips di kategori ini.</div>
                : daftar.map((t) => (
                  <div className={`card-soft tip tip--${t.kategori}`} key={t.id}>
                    <div className="tip-icon"><i className={`bi ${ikonKategori[t.kategori] || 'bi-lightbulb'}`} aria-hidden="true"></i></div>
                    <div>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <h3>{t.judul}</h3>
                        <span className="tip-kat">{t.kategori}</span>
                      </div>
                      <p>{t.isi}</p>
                    </div>
                  </div>
                ))}
          </div>

          {/* Skill meter: data Hard Skill dari halaman Profil */}
          <SectionTitle icon="bi-bar-chart-line" aside="Dari Hard Skill di Profil">Skill meter</SectionTitle>
          <div className="card-soft overflow-hidden mb-3">
            {skills === null ? (
              <div className="p-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton mb-2" style={{ height: 34 }}></div>)}</div>
            ) : urut.length === 0 ? (
              <div className="skill-empty">
                <i className="bi bi-lightning-charge" aria-hidden="true"></i>
                <p className="fw-semibold mt-2 mb-1">{skillGagal ? 'Skill belum bisa dimuat' : 'Belum ada Hard Skill'}</p>
                <p className="small text-muted mb-3">{skillGagal || 'Tambahkan Hard Skill beserta levelnya di halaman Profil, nanti tampil di sini.'}</p>
                <button className="btn btn-primary btn-sm rounded-pill px-4" onClick={() => navigate('/profile', { replace: true })}>
                  <i className="bi bi-person me-1" aria-hidden="true"></i>Buka Profil
                </button>
              </div>
            ) : (
              <>
                <div className="skill-sum">
                  <div className="skill-ring" style={{ '--p': rata }}><strong>{rata}%</strong></div>
                  <div>
                    <div className="fw-bold">Rata-rata penguasaan</div>
                    <small className="text-muted">{urut.length} Hard Skill{bernilai.length < urut.length ? ` · ${urut.length - bernilai.length} belum diberi level` : ''}</small>
                  </div>
                </div>
                {/* Setiap skill ditampilkan sebagai nama, persentase, dan batang. */}
                {urut.map((s, i) => (
                  <div className="skill-row" key={`${s.nama}-${i}`}>
                    <div className="skill-name">
                      <span><strong>{s.nama}</strong>{typeof s.level === 'number' && <span className="skill-lvl">{tingkat(s.level)}</span>}</span>
                      <small>{typeof s.level === 'number' ? `${s.level}%` : 'Level belum diatur'}</small>
                    </div>
                    <div
                      className={`skill-track ${typeof s.level === 'number' ? '' : 'is-empty'}`}
                      role="progressbar" aria-label={s.nama} aria-valuemin={0} aria-valuemax={100} aria-valuenow={s.level ?? 0}
                    >
                      {typeof s.level === 'number' && <div style={{ width: `${s.level}%`, background: warnaBatang[i % warnaBatang.length] }}></div>}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </Content>

      <BottomBar />
    </Page>
  );
};

export default Jelajah;
