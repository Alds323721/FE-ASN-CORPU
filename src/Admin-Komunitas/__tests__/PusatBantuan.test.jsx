// @vitest-environment jsdom
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockApiGet, mockApiPost, mockSwalFire } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
  mockApiPost: vi.fn(),
  mockSwalFire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
}));

vi.mock('../../api/axios', () => ({
  default: {
    get: mockApiGet,
    post: mockApiPost,
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    fire: mockSwalFire,
  },
}));

vi.mock('../../components/NotificationBell', () => ({
  default: () => <div data-testid="notif-bell" />,
}));

import PusatBantuan from '../PusatBantuan';

describe('PusatBantuan Keluhan Notification', () => {
  let alertSpy;

  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(
      'user',
      JSON.stringify({
        nama_lengkap: 'Admin Komunitas Uji',
        nip: '198501012010011001',
        roles: ['admin_komunitas'],
        active_role: 'admin_komunitas',
      })
    );
    localStorage.setItem('active_role', 'admin_komunitas');

    alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

    mockApiGet.mockImplementation((url) => {
      if (url === '/admin-komunitas/faq') {
        return Promise.resolve({ data: { data: [] } });
      }
      if (url === '/admin-komunitas/komunitas-saya') {
        return Promise.resolve({ data: { data: [{ nama_komunitas: 'Komunitas Uji', is_umum: false }] } });
      }
      if (url === '/me') {
        return Promise.resolve({ data: null });
      }
      return Promise.resolve({ data: { data: [] } });
    });

    mockApiPost.mockResolvedValue({ data: { success: true } });
  });

  afterEach(() => {
    cleanup();
    alertSpy?.mockRestore();
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('shows Swal.fire success notification and resets fields after submitting valid ticket without calling window.alert', async () => {
    render(<PusatBantuan onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const subjekInput = await screen.findByLabelText('Subjek Kendala');
    const deskripsiInput = screen.getByLabelText('Deskripsi Masalah');
    const submitBtn = screen.getByRole('button', { name: /Kirim Keluhan/i });

    fireEvent.change(subjekInput, { target: { value: 'Kendala PDF' } });
    fireEvent.change(deskripsiInput, { target: { value: 'File tidak muncul di pratinjau' } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockApiPost).toHaveBeenCalledWith('/admin-komunitas/tiket', {
        subjek: 'Kendala PDF',
        deskripsi: 'File tidak muncul di pratinjau',
      });
    });

    await waitFor(() => {
      expect(mockSwalFire).toHaveBeenCalledWith(
        expect.objectContaining({
          icon: 'success',
          text: 'Tiket bantuan berhasil dikirim ke tim teknis BKPSDM.',
        })
      );
    });

    expect(subjekInput.value).toBe('');
    expect(deskripsiInput.value).toBe('');
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('shows Swal.fire warning notification when submitting whitespace-only values without calling window.alert', async () => {
    render(<PusatBantuan onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const subjekInput = await screen.findByLabelText('Subjek Kendala');
    const deskripsiInput = screen.getByLabelText('Deskripsi Masalah');
    const form = subjekInput.closest('form');

    fireEvent.change(subjekInput, { target: { value: '   ' } });
    fireEvent.change(deskripsiInput, { target: { value: '   ' } });
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockSwalFire).toHaveBeenCalledWith(
        expect.objectContaining({
          icon: 'warning',
          text: 'Subjek dan deskripsi keluhan wajib diisi.',
        })
      );
    });

    expect(mockApiPost).not.toHaveBeenCalled();
    expect(alertSpy).not.toHaveBeenCalled();
  });

  it('shows Swal.fire error notification and re-enables button on API failure without calling window.alert', async () => {
    mockApiPost.mockRejectedValueOnce({
      response: { data: { message: 'Server sibuk' } },
    });

    render(<PusatBantuan onNavigate={vi.fn()} onLogout={vi.fn()} />);

    const subjekInput = await screen.findByLabelText('Subjek Kendala');
    const deskripsiInput = screen.getByLabelText('Deskripsi Masalah');
    const submitBtn = screen.getByRole('button', { name: /Kirim Keluhan/i });

    fireEvent.change(subjekInput, { target: { value: 'Gagal Akses' } });
    fireEvent.change(deskripsiInput, { target: { value: 'Error 500 saat buka materi' } });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockSwalFire).toHaveBeenCalledWith(
        expect.objectContaining({
          icon: 'error',
          text: 'Server sibuk',
        })
      );
    });

    expect(submitBtn.disabled).toBe(false);
    expect(alertSpy).not.toHaveBeenCalled();
  });
});
