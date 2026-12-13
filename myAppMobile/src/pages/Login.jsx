// useState menyimpan data sementara dan memperbarui tampilan saat nilainya berubah.
import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Page from '../components/Page';
import Toast from '../components/Toast';
import { api, setFoto } from '../api';
import './Login.css';

// Email yang diingat disimpan di perangkat jika kotak "Ingat saya" dicentang.
const KUNCI_EMAIL = 'email_diingat';

const Login = () => {
  const navigate = useNavigate();
  const emailRef = useRef(null);
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [email, setEmail] = useState(() => localStorage.getItem(KUNCI_EMAIL) || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => !!localStorage.getItem(KUNCI_EMAIL));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!email || !password) {
      setError('Email dan password wajib diisi');
      return;
    }

    if (register && (!name.trim() || password.length < 8 || password !== confirmation)) {
      setError('Isi nama, gunakan password minimal 8 karakter, dan pastikan konfirmasi password sama.');
      return;
    }
    setLoading(true);
    try {
      const data = await api(register ? '/register' : '/login', { method: 'POST', body: { email: email.trim(), password, ...(register ? { name: name.trim(), password_confirmation: confirmation } : {}) } });
      localStorage.setItem('token', data.token);
      localStorage.setItem('nama', data.nama);
      setFoto(data.foto);
      if (rememberMe) localStorage.setItem(KUNCI_EMAIL, email);
      else localStorage.removeItem(KUNCI_EMAIL);
      setError('');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message);
      if (err.status === 401) {
        // email/password salah -> kosongkan password, fokus balik ke email
        setPassword('');
        setShowPassword(false);
        emailRef.current?.focus();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page>
      <div className="login-bg">
        <div className="login-container">
          {/* Logo + judul */}
          <div className="text-center text-white mb-4">
            <div className="login-logo"><i className="bi bi-heart-pulse-fill" aria-hidden="true"></i></div>
            <h2 className="fw-bold mb-1">Mobile Wellbeing</h2>
            <p className="mb-0 opacity-75">Masuk untuk mencatat hari-harimu</p>
          </div>

          {/* Form login */}
          <div className="card login-card">
            <div className="card-body p-4">
              {/* onSubmit menghubungkan pengiriman form dengan fungsi handleLogin. */}
              <form onSubmit={handleLogin}>
                {register && <div className="mb-3"><label className="form-label" htmlFor="register-name">Nama lengkap</label><input id="register-name" className="form-control" autoComplete="name" required maxLength={255} value={name} disabled={loading} onChange={(e) => setName(e.target.value)} /></div>}
                {/* && menampilkan alert hanya ketika error berisi pesan. */}
                {error && <div className="alert alert-danger py-2 small" role="alert"><i className="bi bi-exclamation-circle me-2" aria-hidden="true"></i>{error}</div>}

                <div className="mb-3">
                  <label className="form-label" htmlFor="login-email">Email</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-envelope" aria-hidden="true"></i></span>
                    {/* Input terkontrol: value membaca state, onChange memperbarui state. */}
                    <input
                      id="login-email"
                      ref={emailRef}
                      required
                      type="email"
                      className="form-control"
                      placeholder="nama@email.com"
                      autoComplete="username"
                      inputMode="email"
                      value={email}
                      disabled={loading}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="login-password">Password</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-lock" aria-hidden="true"></i></span>
                    {/* Operator ternary: true memakai text, false memakai password. */}
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      className="form-control"
                      placeholder="Masukkan password"
                      required
                      minLength={register ? 8 : undefined}
                      autoComplete={register ? 'new-password' : 'current-password'}
                      value={password}
                      disabled={loading}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    {/* type button mencegah tombol tampilkan password mengirim form login. */}
                    <button
                      type="button"
                      className="btn"
                      aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true"></i>
                    </button>
                  </div>
                </div>

                {register && <div className="mb-3"><label className="form-label" htmlFor="register-confirmation">Konfirmasi password</label><input id="register-confirmation" type="password" className="form-control" autoComplete="new-password" required value={confirmation} disabled={loading} onChange={(e) => setConfirmation(e.target.value)} /></div>}
                <div className="login-options d-flex justify-content-between align-items-center mb-3">
                  <div className="form-check">
                    {/* Checkbox memakai checked karena nilainya boolean, berbeda dari input teks. */}
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="remember"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <label className="form-check-label" htmlFor="remember">Ingat email saya</label>
                  </div>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none"
                    style={{ minHeight: 0 }}
                    onClick={() => setToast('Fitur lupa password belum tersedia.')}
                  >
                    Lupa password?
                  </button>
                </div>

                {/* Class Bootstrap: btn = tombol, btn-primary = warna utama, w-100 = lebar penuh. */}
                <button type="submit" className="btn btn-primary w-100 rounded-pill login-submit" disabled={loading}>
                  {loading
                    ? <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Memproses...</>
                    : register ? 'Daftar' : 'Masuk'}
                </button>

                <p className="text-center mt-3 mb-0 small">
                  {register ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
                  <button
                    type="button"
                    className="btn btn-link p-0 align-baseline text-decoration-none fw-semibold"
                    style={{ minHeight: 0 }}
                    disabled={loading}
                    onClick={() => { setRegister(!register); setError(''); setPassword(''); setConfirmation(''); }}
                  >
                    {register ? 'Masuk' : 'Daftar'}
                  </button>
                </p>
              </form>
            </div>
          </div>
          <p className="login-hint"><i className="bi bi-shield-lock me-1" aria-hidden="true"></i>Datamu tersimpan aman di akun pribadimu.</p>
        </div>
      </div>
      <Toast bare message={toast} type="info" onClose={() => setToast('')} />
    </Page>
  );
};

export default Login;
