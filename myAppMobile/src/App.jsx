import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Jelajah from "./pages/Jelajah";
import Profile from "./pages/Profile";
import BackButtonHandler from "./components/BackButtonHandler";
import { getToken } from "./api";

// Halaman wajib login: kalau belum ada token, lempar ke /login
const Privat = ({ children }) =>
  getToken() ? children : <Navigate to="/login" replace />;

// Halaman khusus tamu (login): kalau sudah punya token, lempar ke /dashboard
const Tamu = ({ children }) =>
  getToken() ? <Navigate to="/dashboard" replace /> : children;

const App = () => (
  <BrowserRouter>
    {/* Menangani tombol back Android: tutup popup -> kembali ke Dashboard -> tanya keluar aplikasi. */}
    <BackButtonHandler />
    <Routes>
      <Route
        path="/login"
        element={
          <Tamu>
            <Login />
          </Tamu>
        }
      />
      <Route
        path="/dashboard"
        element={
          <Privat>
            <Dashboard />
          </Privat>
        }
      />
      <Route
        path="/jelajah"
        element={
          <Privat>
            <Jelajah />
          </Privat>
        }
      />
      <Route
        path="/profile"
        element={
          <Privat>
            <Profile />
          </Privat>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </BrowserRouter>
);

export default App;
