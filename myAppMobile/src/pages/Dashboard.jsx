import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Page from '../components/Page';
import TopBar from '../components/TopBar';
import Content from '../components/Content';
import BottomBar from '../components/BottomBar';
import Toast from '../components/Toast';
import { api, clearSession, getFoto } from '../api';
import './Dashboard.css';

const quotes = [
  { text: 'Mulai dari yang kecil, yang penting konsisten.', by: 'Catatan untuk diri sendiri' },
  { text: 'Istirahat bukan tanda menyerah, tapi bagian dari proses.', by: 'Pengingat harian' },
  { text: 'Bug bukan musuh, mereka guru yang menyamar.', by: 'Pepatah programmer' },
  { text: 'Belajar satu hal baru tiap hari sudah cukup.', by: 'Pengingat harian' },
];

const moods = [
  { emoji: '😄', label: 'Semangat', reply: 'Mantap! Manfaatkan energinya buat hal yang kamu suka. 🚀' },
  { emoji: '🙂', label: 'Baik', reply: 'Bagus, pertahankan ritmenya hari ini.' },
  { emoji: '😐', label: 'Biasa', reply: 'Tidak apa-apa. Mulai dari langkah kecil dulu.' },
  { emoji: '😴', label: 'Capek', reply: 'Istirahat sebentar ya, minum air dulu. 💧' },
  { emoji: '😵‍💫', label: 'Pusing', reply: 'Tarik napas dalam, coba latihan napas di bawah.' },
];

const greeting = () => {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 19) return 'Selamat sore';
  return 'Selamat malam';
};

const today = new Date().toLocaleDateString('id-ID', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

const SectionTitle = ({ icon, children, aside }) => (
  <h2 className="sec-title">
    <i className={`bi ${icon}`} aria-hidden="true"></i>
    {children}
    {aside && <small>{aside}</small>}
  </h2>
);

// Tujuh hari terakhir (termasuk hari ini), dicocokkan dengan catatan dari server.
const tujuhHari = (logs) => Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  const tanggal = d.toLocaleDateString('sv-SE');
  return {
    tanggal,
    hari: d.toLocaleDateString('id-ID', { weekday: 'short' }),
    log: logs.find((l) => l.tanggal === tanggal),
    hariIni: i === 6,
  };
});

const Dashboard = () => {
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [mood, setMood] = useState(null);
  const [cups, setCups] = useState(0);
  const [sleep, setSleep] = useState(7);
  const [napas, setNapas] = useState(false);
  const [fase, setFase] = useState('Tarik napas');
  const [logs, setLogs] = useState([]);
  const [logId, setLogId] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [menyimpan, setMenyimpan] = useState(false);
  const [status, setStatus] = useState(null);
  const navigate = useNavigate();
  const targetCups = 8;
  // dihitung di dalam komponen supaya selalu terbaru (nama diisi saat login)
  const namaLengkap = localStorage.getItem('nama') || 'Najwa';
  const userName = namaLengkap.split(' ')[0];
  const foto = getFoto();
  // tanggal lokal format YYYY-MM-DD (kunci catatan harian)
  const hariIni = new Date().toLocaleDateString('sv-SE');
  const quote = quotes[quoteIdx];
  const adaTimer = useRef(null);

  const tangani = (err) => {
    if (err.status === 401) {
      clearSession();
      navigate('/login', { replace: true });
    } else {
      setStatus({ type: 'danger', text: err.message });
    }
  };

  const muatLogs = async () => {
    const data = await api('/logs');
    setLogs(data);
    return data;
  };

  // saat halaman dibuka: ambil catatan dari server, isi form dengan catatan hari ini
  useEffect(() => {
    muatLogs()
      .then((data) => {
        const hari = data.find((l) => l.tanggal === hariIni);
        if (hari) {
          setLogId(hari.id);
          setMood(hari.mood);
          setCups(hari.gelas);
          setSleep(hari.jam_tidur);
        }
      })
      .catch(tangani)
      .finally(() => setMemuat(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Teks fase napas berganti tiap 4 detik, selaras dengan animasi lingkaran (8 detik per siklus).
  useEffect(() => {
    if (!napas) return undefined;
    setFase('Tarik napas');
    adaTimer.current = setInterval(() => setFase((f) => (f === 'Tarik napas' ? 'Hembuskan' : 'Tarik napas')), 4000);
    return () => clearInterval(adaTimer.current);
  }, [napas]);

  const simpan = async () => {
    if (mood === null) {
      setStatus({ type: 'info', text: 'Pilih mood dulu sebelum menyimpan.' });
      return;
    }
    const body = { tanggal: hariIni, mood, gelas: cups, jam_tidur: sleep };
    setMenyimpan(true);
    try {
      if (logId) {
        await api(`/logs/${logId}`, { method: 'PUT', body });
      } else {
        const baru = await api('/logs', { method: 'POST', body });
        setLogId(baru.id);
      }
      await muatLogs();
      setStatus({ type: 'success', text: 'Catatan hari ini tersimpan.' });
    } catch (err) {
      tangani(err);
    } finally {
      setMenyimpan(false);
    }
  };

  const hapus = async (id) => {
    if (!window.confirm('Hapus catatan ini?')) return;
    try {
      await api(`/logs/${id}`, { method: 'DELETE' });
      if (id === logId) {
        setLogId(null);
        setMood(null);
        setCups(0);
        setSleep(7);
      }
      await muatLogs();
      setStatus({ type: 'success', text: 'Catatan dihapus.' });
    } catch (err) {
      tangani(err);
    }
  };

  // tombol bintang: ganti kutipan lalu gulung ke paling atas
  const keAtas = () => {
    setQuoteIdx((i) => (i + 1) % quotes.length);
    document.querySelector('.app-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sleepOk = sleep >= 6 && sleep <= 9;
  const sleepInfo =
    sleep < 6 ? 'Kurang tidur. Coba tidur lebih awal malam ini.' :
    sleep <= 9 ? 'Durasi tidur ideal, pertahankan!' : 'Tidurmu cukup panjang, jangan sampai lemas.';
  const minggu = tujuhHari(logs);

  return (
    <Page>
      <TopBar title="Dashboard" icon="bi-speedometer2" />

      <Content>
        <div className="dash">
          {/* Sambutan + ringkasan hari ini + kutipan */}
          <div className="dash-hero">
            <div className="dash-hero-top">
              <div>
                <small>{today}</small>
                <h4>{greeting()}, {userName} 👋</h4>
              </div>
              <div className="dash-avatar" aria-hidden="true">
                {foto ? <img src={foto} alt="" /> : userName.slice(0, 1).toUpperCase()}
              </div>
            </div>
            <div className="dash-stats" aria-label="Ringkasan hari ini">
              <div className="dash-stat"><strong>{mood !== null ? moods[mood].emoji : '–'}</strong><span>Mood</span></div>
              <div className="dash-stat"><strong>{cups}/{targetCups}</strong><span>Gelas</span></div>
              <div className="dash-stat"><strong>{sleep} jam</strong><span>Tidur</span></div>
            </div>
            <div className="dash-quote">
              <p>“{quote.text}”</p>
              <small className="opacity-75">{quote.by}</small>
            </div>
          </div>

          {/* Mood */}
          <SectionTitle icon="bi-emoji-smile">Mood hari ini</SectionTitle>
          <div className="card-soft p-3">
            <div className="mood-grid" role="radiogroup" aria-label="Pilih mood">
              {moods.map((m, i) => (
                <button
                  key={m.label}
                  role="radio"
                  aria-checked={mood === i}
                  className={`mood-btn ${mood === i ? 'is-on' : ''}`}
                  onClick={() => setMood(i)}
                >
                  <span>{m.emoji}</span>
                  <small>{m.label}</small>
                </button>
              ))}
            </div>
            {mood !== null && <div className="mood-reply">{moods[mood].reply}</div>}
          </div>

          {/* Minum air */}
          <SectionTitle icon="bi-droplet-half">Minum air</SectionTitle>
          <div className="card-soft p-3">
            <div className="d-flex justify-content-between align-items-center">
              <span className="fw-bold">{cups} / {targetCups} gelas</span>
              <div className="btn-group btn-group-sm">
                <button className="btn btn-outline-primary" aria-label="Kurangi satu gelas" onClick={() => setCups((c) => Math.max(0, c - 1))}>
                  <i className="bi bi-dash-lg" aria-hidden="true"></i>
                </button>
                <button className="btn btn-primary" aria-label="Tambah satu gelas" onClick={() => setCups((c) => Math.min(targetCups, c + 1))}>
                  <i className="bi bi-plus-lg" aria-hidden="true"></i>
                </button>
              </div>
            </div>
            <div className="cup-row">
              {Array.from({ length: targetCups }).map((_, i) => (
                <button
                  key={i}
                  className={`cup-btn ${i < cups ? 'is-on' : ''}`}
                  aria-label={`Atur ${i + 1} gelas`}
                  onClick={() => setCups(cups === i + 1 ? i : i + 1)}
                >
                  <i className="bi bi-cup-straw" aria-hidden="true"></i>
                </button>
              ))}
            </div>
            <div className="meter mb-2"><div style={{ width: `${(cups / targetCups) * 100}%` }}></div></div>
            <small className="text-muted">
              {cups >= targetCups ? 'Target tercapai, hebat! 🎉' : 'Yuk, jaga tubuh tetap terhidrasi.'}
            </small>
          </div>

          {/* Tidur */}
          <SectionTitle icon="bi-moon-stars">Jam tidur semalam</SectionTitle>
          <div className="card-soft p-3">
            <div className="d-flex justify-content-between align-items-center mb-1">
              <span className="fw-bold fs-4">{sleep} jam</span>
              <span className={`chip ${sleepOk ? 'chip--ok' : 'chip--warn'}`}>
                <i className={`bi ${sleepOk ? 'bi-check-circle' : 'bi-exclamation-circle'}`} aria-hidden="true"></i>
                {sleepOk ? 'Ideal' : 'Perlu diperhatikan'}
              </span>
            </div>
            <input
              type="range" className="form-range" min="3" max="12" step="1" aria-label="Jam tidur"
              value={sleep} onChange={(e) => setSleep(Number(e.target.value))}
            />
            <small className="text-muted">{sleepInfo}</small>
          </div>

          {/* Latihan napas */}
          <SectionTitle icon="bi-wind">Latihan napas</SectionTitle>
          <div className="card-soft p-3 text-center">
            <div className="d-flex justify-content-center align-items-center" style={{ height: 130 }}>
              {napas ? <div className="napas-bulat"></div> : <i className="bi bi-wind text-primary" style={{ fontSize: 52 }} aria-hidden="true"></i>}
            </div>
            <p className="small text-muted my-2" aria-live="polite">
              {napas ? <><strong className="text-primary">{fase}</strong> · ikuti ukuran lingkaran</> : 'Tenangkan pikiran selama satu menit.'}
            </p>
            <button
              className={`btn btn-sm rounded-pill px-4 ${napas ? 'btn-outline-primary' : 'btn-primary'}`}
              onClick={() => setNapas(!napas)}
            >
              {napas ? 'Berhenti' : 'Mulai'}
            </button>
          </div>

          {/* Simpan ke server */}
          <div className="mt-4">
            <button className="btn btn-primary w-100 rounded-pill py-2" onClick={simpan} disabled={menyimpan}>
              {menyimpan
                ? <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Menyimpan...</>
                : <><i className="bi bi-cloud-arrow-up me-2" aria-hidden="true"></i>{logId ? 'Perbarui catatan hari ini' : 'Simpan catatan hari ini'}</>}
            </button>
          </div>

          {/* Ringkasan 7 hari dari server */}
          <SectionTitle icon="bi-bar-chart" aside="Gelas per hari">7 hari terakhir</SectionTitle>
          <div className="card-soft p-3">
            {memuat ? <div className="skeleton" style={{ height: 130 }}></div> : (
              <div className="week">
                {minggu.map((h) => (
                  <div key={h.tanggal} className={`week-col ${h.hariIni ? 'is-today' : ''}`}>
                    <span className="week-emoji">{h.log ? moods[h.log.mood]?.emoji : ''}</span>
                    <div className="week-bar" title={h.log ? `${h.log.gelas} gelas` : 'Belum dicatat'}>
                      <div style={{ height: `${h.log ? (h.log.gelas / targetCups) * 100 : 0}%` }}></div>
                    </div>
                    <strong>{h.hari}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Riwayat dari server */}
          <SectionTitle icon="bi-clock-history">Riwayat catatan</SectionTitle>
          <div className="card-soft overflow-hidden">
            {memuat ? (
              <div className="p-3"><div className="skeleton" style={{ height: 56 }}></div></div>
            ) : logs.length === 0 ? (
              <div className="p-4 text-center text-muted small">
                <i className="bi bi-journal-plus fs-3 d-block mb-1" aria-hidden="true"></i>
                Belum ada catatan. Simpan catatan pertamamu di atas.
              </div>
            ) : (
              logs.map((l) => (
                <div key={l.id} className="log-item">
                  <span className="log-emoji">{moods[l.mood]?.emoji}</span>
                  <div className="flex-grow-1">
                    <div className="fw-semibold">{l.tanggal}</div>
                    <small className="text-muted">{l.gelas} gelas &bull; tidur {l.jam_tidur} jam</small>
                  </div>
                  <button className="log-del" aria-label={`Hapus catatan ${l.tanggal}`} onClick={() => hapus(l.id)}>
                    <i className="bi bi-trash3" aria-hidden="true"></i>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </Content>

      <button className="app-fab" onClick={keAtas} aria-label="Kutipan baru dan kembali ke atas">
        <i className="bi bi-stars" aria-hidden="true"></i>
      </button>

      <Toast message={status?.text} type={status?.type} onClose={() => setStatus(null)} />
      <BottomBar />
    </Page>
  );
};

export default Dashboard;
