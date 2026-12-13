// React digunakan untuk membuat tampilan dari komponen.
// File ini adalah titik masuk: index.html memuat main.jsx, lalu main.jsx menampilkan App.
import React from 'react';
// createRoot menghubungkan aplikasi React dengan elemen HTML tempat aplikasi ditampilkan.
import { createRoot } from 'react-dom/client';
// Mengambil komponen utama yang berisi pengaturan halaman.
import App from './App';

// Memuat CSS Bootstrap dari paket di node_modules; cukup sekali untuk seluruh aplikasi.
import 'bootstrap/dist/css/bootstrap.min.css';
// Memuat ikon yang dipakai melalui className seperti bi bi-envelope.
import 'bootstrap-icons/font/bootstrap-icons.css';
// CSS sendiri dimuat setelah Bootstrap agar dapat menyesuaikan gaya bawaan.
import './ionic-like.css';

// Cari <div id="root"> di index.html, lalu tampilkan App di dalamnya.
// StrictMode membantu mendeteksi masalah selama pengembangan.
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);