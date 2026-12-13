import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, afterEach, expect, test, vi } from 'vitest';
import Profile from './Profile';
import { api } from '../api';

// Ganti jaringan dengan server tiruan agar alur form dapat diuji tanpa mengubah database asli.
vi.mock('../api', () => ({
  api: vi.fn(), clearSession: vi.fn(), getFoto: vi.fn(() => ''), setFoto: vi.fn(), kecilkanGambar: vi.fn(),
}));
// Transform JSX pada lingkungan tes ini memakai React global untuk komponen JSX yang sudah ada.
globalThis.React = React;
let stored;
let awards;
beforeEach(() => {
  stored = { identitas: [], kontak: [], pendidikan: [], pengalaman: [], skills: [] };
  awards = [];
  api.mockReset();
  api.mockImplementation(async (path, options = {}) => {
    if (path === '/profile-sections') {
      if (options.method === 'PUT') stored = structuredClone(options.body.sections);
      return { sections: structuredClone(stored) };
    }
    if (options.method === 'POST') {
      const item = { id: 1, ...options.body };
      awards.push(item);
      return item;
    }
    if (options.method === 'PUT') {
      awards = [{ id: 1, ...options.body }];
      return awards[0];
    }
    if (options.method === 'DELETE') { awards = []; return {}; }
    return structuredClone(awards);
  });
  // jsdom belum menyediakan dialog native; stub ini meniru status terbuka dan tertutup.
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  vi.spyOn(window, 'confirm').mockReturnValue(true);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

// Isi satu form, simpan, dan tunggu dialog tertutup setelah respons API sukses.
const saveForm = async (values) => {
  for (const [label, value] of values) fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
};

// Masing-masing bagian diuji tambah, edit, hapus, dan dibaca ulang setelah komponen dimuat ulang.
test.each([
  ['Identitas Dasar', [['Nama informasi', 'Agama'], ['Isi informasi', 'Islam']]],
  ['Kontak', [['Jenis kontak', 'Email'], ['Nomor / alamat kontak', 'najwa@example.com']]],
  ['Latar Belakang Pendidikan', [['Institusi', 'Kampus'], ['Jurusan', 'Informatika'], ['Tahun / periode', '2024 - sekarang']]],
  ['Pengalaman', [['Posisi', 'Magang'], ['Instansi', 'Studio'], ['Periode', '2026'], ['Deskripsi tugas', 'Membangun aplikasi']]],
  ['Keahlian (Skills)', [['Nama skill', 'React'], ['Jenis skill', 'Soft Skill']]],
  ['Prestasi & Sertifikat', [['Nama prestasi / sertifikat', 'Juara'], ['Penyelenggara', 'Kampus'], ['Tahun (4 digit)', '2026']]],
])('CRUD dan pemuatan ulang bagian %s', async (title, values) => {
  const view = render(<MemoryRouter><Profile /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: `Tambah ${title}` }));
  await saveForm(values);
  const first = values[0][1];
  fireEvent.click(screen.getByRole('button', { name: `Edit ${first}` }));
  await saveForm([[values[0][0], `${first} Baru`]]);
  view.unmount();
  render(<MemoryRouter><Profile /></MemoryRouter>);
  const section = await screen.findByRole('region', { name: title });
  expect(within(section).getByText(`${first} Baru`)).toBeDefined();
  fireEvent.click(within(section).getByRole('button', { name: `Hapus ${first} Baru` }));
  await waitFor(() => expect(within(section).queryByRole('button', { name: `Edit ${first} Baru` })).toBeNull());
});

// Respons gagal tidak boleh menutup form atau menghapus input yang telah diketik pengguna.
test('gagal simpan mempertahankan form dan isi input', async () => {
  render(<MemoryRouter><Profile /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: 'Tambah Identitas Dasar' }));
  api.mockRejectedValueOnce(new Error('Server sedang bermasalah'));
  fireEvent.change(screen.getByLabelText('Nama informasi'), { target: { value: 'Agama' } });
  fireEvent.change(screen.getByLabelText('Isi informasi'), { target: { value: 'Islam' } });
  fireEvent.click(screen.getByRole('button', { name: 'Simpan' }));
  expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Server sedang bermasalah');
  expect(screen.getByLabelText('Isi informasi').value).toBe('Islam');
});

// Akun baru memakai biodata awal; data tampilan seperti ikon tidak boleh ikut dikirim ke API.
test('biodata awal mengirim kolom yang sesuai validasi server', async () => {
  api.mockImplementationOnce(async () => ({ sections: null }));
  render(<MemoryRouter><Profile /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: 'Edit Nama Lengkap' }));
  await saveForm([['Isi informasi', 'Najwa']]);
  expect(stored.kontak.length).toBeGreaterThan(0);
  expect(Object.keys(stored.kontak[0]).sort()).toEqual(['label', 'value']);
});

// Hard Skill menyimpan level (0-100) yang dipakai Skill Meter di Jelajah; Soft Skill tidak mengirim level.
test('Hard Skill menyimpan level, Soft Skill tidak', async () => {
  render(<MemoryRouter><Profile /></MemoryRouter>);
  fireEvent.click(await screen.findByRole('button', { name: 'Tambah Keahlian (Skills)' }));
  await saveForm([['Nama skill', 'Laravel'], [/Level penguasaan/, '70']]);
  expect(stored.skills).toEqual([{ nama: 'Laravel', jenis: 'Hard Skill', level: 70 }]);

  fireEvent.click(screen.getByRole('button', { name: 'Tambah Keahlian (Skills)' }));
  await saveForm([['Nama skill', 'Komunikasi'], ['Jenis skill', 'Soft Skill']]);
  expect(stored.skills[1]).toEqual({ nama: 'Komunikasi', jenis: 'Soft Skill' });
});
