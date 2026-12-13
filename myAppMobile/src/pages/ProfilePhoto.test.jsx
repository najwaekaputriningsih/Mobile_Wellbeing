import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, afterEach, expect, test, vi } from 'vitest';
import Profile from './Profile';
import { api } from '../api';
import * as hardware from '../hardware';
import { tutupLapisanTeratas } from '../backStack';

vi.mock('../api', () => ({
  api: vi.fn(), clearSession: vi.fn(), getFoto: vi.fn(() => ''), setFoto: vi.fn(), kecilkanGambar: vi.fn(),
}));
// Hardware ditiru: nilai isNative diatur per tes, kamera/galeri tidak benar-benar dibuka.
vi.mock('../hardware', async (impor) => ({
  ...(await impor()),
  isNative: vi.fn(() => false), getar: vi.fn(), mintaIzinKamera: vi.fn(), ambilFotoKamera: vi.fn(), pilihFotoGaleri: vi.fn(),
}));
globalThis.React = React;

beforeEach(() => {
  api.mockReset();
  api.mockImplementation(async (path, options = {}) => {
    if (path === '/profile-sections') return { sections: { identitas: [], kontak: [], pendidikan: [], pengalaman: [], skills: [] } };
    if (path === '/profile/photo' && options.method === 'POST') return { foto: 'http://x/foto.jpg' };
    return [];
  });
  HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
  HTMLDialogElement.prototype.close = function () { this.removeAttribute('open'); };
  hardware.isNative.mockReturnValue(false);
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

const bukaProfil = async () => {
  render(<MemoryRouter><Profile /></MemoryRouter>);
  return screen.findByRole('button', { name: 'Lihat foto profil' });
};
// Avatar -> penampil -> Tambah foto -> pilih sumber.
const keSumber = async (namaSumber) => {
  fireEvent.click(await bukaProfil());
  fireEvent.click(screen.getByRole('button', { name: /Tambah foto/ }));
  fireEvent.click(screen.getByRole('button', { name: new RegExp(namaSumber) }));
};

test('avatar bisa diklik dan membuka penampil foto dengan tombol ganti', async () => {
  fireEvent.click(await bukaProfil());
  expect(screen.getByRole('dialog', { name: /Profil Saya|Najwa|Nama/ })).toBeDefined();
  expect(screen.getByRole('button', { name: /Tambah foto/ })).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: 'Tutup foto' }));
  expect(screen.queryByRole('button', { name: /Tambah foto/ })).toBeNull();
});

test('memilih sumber foto memunculkan popup izin dulu, belum ada unggahan', async () => {
  await keSumber('Ambil foto');
  expect(screen.getByText('Izinkan akses kamera?')).toBeDefined();
  expect(api).not.toHaveBeenCalledWith('/profile/photo', expect.anything());
});

test('popup izin untuk pilih file berbeda dari kamera', async () => {
  await keSumber('Pilih file');
  expect(screen.getByText('Izinkan akses foto dan file?')).toBeDefined();
});

test('Tolak membatalkan penggantian foto', async () => {
  await keSumber('Ambil foto');
  fireEvent.click(screen.getByRole('button', { name: 'Tolak' }));
  expect(screen.queryByText('Izinkan akses kamera?')).toBeNull();
  expect(await screen.findByText('Foto profil tidak diubah karena izin ditolak.')).toBeDefined();
  expect(api).not.toHaveBeenCalledWith('/profile/photo', expect.anything());
});

test('Izinkan di browser membuka input file', async () => {
  const klik = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(() => {});
  await keSumber('Ambil foto');
  fireEvent.click(screen.getByRole('button', { name: 'Izinkan' }));
  expect(klik).toHaveBeenCalledTimes(1);
});

test('native: izin kamera diizinkan -> foto diunggah', async () => {
  hardware.isNative.mockReturnValue(true);
  hardware.mintaIzinKamera.mockResolvedValue(true);
  hardware.ambilFotoKamera.mockResolvedValue(new Blob(['x'], { type: 'image/jpeg' }));
  const { kecilkanGambar } = await import('../api');
  kecilkanGambar.mockResolvedValue(new Blob(['x'], { type: 'image/jpeg' }));
  await keSumber('Ambil foto');
  fireEvent.click(screen.getByRole('button', { name: 'Izinkan' }));
  expect(await screen.findByText('Foto profil diperbarui.')).toBeDefined();
  expect(hardware.mintaIzinKamera).toHaveBeenCalled();
  expect(api).toHaveBeenCalledWith('/profile/photo', expect.objectContaining({ method: 'POST' }));
});

test('native: izin kamera ditolak sistem -> kamera tidak dibuka, ada pesan', async () => {
  hardware.isNative.mockReturnValue(true);
  hardware.mintaIzinKamera.mockResolvedValue(false);
  await keSumber('Ambil foto');
  fireEvent.click(screen.getByRole('button', { name: 'Izinkan' }));
  expect(await screen.findByText(/Izin kamera ditolak/)).toBeDefined();
  expect(hardware.ambilFotoKamera).not.toHaveBeenCalled();
});

test('native: menutup kamera tanpa memotret tidak menampilkan error', async () => {
  hardware.isNative.mockReturnValue(true);
  hardware.mintaIzinKamera.mockResolvedValue(true);
  hardware.ambilFotoKamera.mockRejectedValue(Object.assign(new Error('cancelled'), { code: 'OS-PLUG-CAMR-0006' }));
  await keSumber('Ambil foto');
  fireEvent.click(screen.getByRole('button', { name: 'Izinkan' }));
  await waitFor(() => expect(hardware.ambilFotoKamera).toHaveBeenCalled());
  expect(screen.queryByRole('alert')).toBeNull();
});

test('tombol back menutup popup teratas satu per satu', async () => {
  await keSumber('Ambil foto'); // lapisan: popup izin
  expect(screen.getByText('Izinkan akses kamera?')).toBeDefined();
  expect(tutupLapisanTeratas()).toBe(true);
  await waitFor(() => expect(screen.queryByText('Izinkan akses kamera?')).toBeNull());
  expect(tutupLapisanTeratas()).toBe(false); // tidak ada lapisan tersisa
});
