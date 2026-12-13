import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

let panggilBack;
const exitApp = vi.fn();
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true } }));
vi.mock('@capacitor/app', () => ({
  App: {
    addListener: vi.fn(async (nama, fn) => { if (nama === 'backButton') panggilBack = fn; return { remove: vi.fn() }; }),
    exitApp: (...a) => exitApp(...a),
  },
}));
vi.mock('../hardware', () => ({ getar: vi.fn() }));
globalThis.React = React;

import BackButtonHandler from './BackButtonHandler';

const Lokasi = () => <span data-testid="lokasi">{useLocation().pathname}</span>;
const pasang = (awal) => render(
  <MemoryRouter initialEntries={[awal]}>
    <BackButtonHandler />
    <Routes><Route path="*" element={<Lokasi />} /></Routes>
  </MemoryRouter>,
);
beforeEach(() => { panggilBack = undefined; exitApp.mockClear(); });
afterEach(cleanup);

test('back di Dashboard menampilkan konfirmasi, Keluar menutup aplikasi', async () => {
  pasang('/dashboard');
  await waitFor(() => expect(panggilBack).toBeDefined());
  act(() => { panggilBack(); });
  await screen.findByText('Keluar dari aplikasi?');
  fireEvent.click(screen.getByRole('button', { name: 'Keluar' }));
  expect(exitApp).toHaveBeenCalledTimes(1);
});

test('Batal pada konfirmasi tidak menutup aplikasi', async () => {
  pasang('/dashboard');
  await waitFor(() => expect(panggilBack).toBeDefined());
  act(() => { panggilBack(); });
  fireEvent.click(await screen.findByRole('button', { name: 'Batal' }));
  expect(screen.queryByText('Keluar dari aplikasi?')).toBeNull();
  expect(exitApp).not.toHaveBeenCalled();
});

test('back saat dialog keluar terbuka = batal keluar', async () => {
  pasang('/login');
  await waitFor(() => expect(panggilBack).toBeDefined());
  act(() => { panggilBack(); });
  await screen.findByText('Keluar dari aplikasi?');
  act(() => { panggilBack(); });
  await waitFor(() => expect(screen.queryByText('Keluar dari aplikasi?')).toBeNull());
  expect(exitApp).not.toHaveBeenCalled();
});

test('back di tab lain kembali ke Dashboard', async () => {
  pasang('/profile');
  await waitFor(() => expect(panggilBack).toBeDefined());
  act(() => { panggilBack(); });
  await waitFor(() => expect(screen.getByTestId('lokasi').textContent).toBe('/dashboard'));
  expect(exitApp).not.toHaveBeenCalled();
});
