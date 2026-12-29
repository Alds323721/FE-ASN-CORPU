// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import CoursePlayer from '../CoursePlayer';
import MaterialModal from '../../../Admin-Komunitas/DetailKursus/modals/MaterialModal';
import api from '../../../api/axios';
import { setAuth, getToken, isAuthenticated, clearAuth } from '../../../utils/auth';

const ROOT_DIR = path.resolve(__dirname, '../../../..');

describe('Webview Sandbox, Origin Isolation, CSP, and Cookie Auth Security', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it('CoursePlayer renders external HTTPS tautan_web without /api/webview-proxy and without allow-scripts or allow-same-origin', () => {
    render(
      <CoursePlayer
        activeMateri={{
          materi_id: 'm-web-1',
          judul: 'Artikel Eksternal Aman',
          tipe: 'tautan_web',
          tautan: 'https://example.org/materi-asn',
          is_read: false,
        }}
        courseData={{ pembelajaran_id: 'c-1' }}
        onMarkAsRead={vi.fn()}
        onNavigate={vi.fn()}
        onNextMateri={vi.fn()}
        nextStepInfo={null}
      />
    );

    const iframe = document.getElementById('webview-material-player');
    expect(iframe).not.toBeNull();
    expect(iframe.getAttribute('src')).toBe('https://example.org/materi-asn');
    expect(iframe.getAttribute('src')).not.toContain('/api/webview-proxy');
    expect(iframe.getAttribute('referrerpolicy')).toBe('no-referrer');

    const sandbox = (iframe.getAttribute('sandbox') || '').split(/\s+/);
    expect(sandbox).not.toContain('allow-scripts');
    expect(sandbox).not.toContain('allow-same-origin');
    expect(sandbox).not.toContain('allow-forms');
    expect(sandbox).not.toContain('allow-modals');
    expect(sandbox).toContain('allow-popups');
    expect(sandbox).toContain('allow-popups-to-escape-sandbox');
  });

  it('CoursePlayer blocks javascript: and same-origin /api/webview-proxy URLs without mounting an iframe', () => {
    const { rerender } = render(
      <CoursePlayer
        activeMateri={{
          materi_id: 'm-xss-1',
          judul: 'Payload XSS',
          tipe: 'tautan_web',
          tautan: 'javascript:alert(1)',
          is_read: false,
        }}
        courseData={{ pembelajaran_id: 'c-1' }}
        onMarkAsRead={vi.fn()}
        onNavigate={vi.fn()}
        onNextMateri={vi.fn()}
        nextStepInfo={null}
      />
    );

    expect(document.getElementById('webview-material-player')).toBeNull();
    expect(screen.getByText(/Pratinjau tersemat tidak tersedia/i)).toBeTruthy();

    rerender(
      <CoursePlayer
        activeMateri={{
          materi_id: 'm-proxy-1',
          judul: 'Proxy Same Origin',
          tipe: 'tautan_web',
          tautan: `${window.location.origin}/api/webview-proxy?url=https%3A%2F%2Fexample.org`,
          is_read: false,
        }}
        courseData={{ pembelajaran_id: 'c-1' }}
        onMarkAsRead={vi.fn()}
        onNavigate={vi.fn()}
        onNextMateri={vi.fn()}
        nextStepInfo={null}
      />
    );

    expect(document.getElementById('webview-material-player')).toBeNull();
  });

  it('MaterialModal live preview avoids /api/webview-proxy and restricts sandbox without allow-scripts/allow-same-origin', () => {
    const { rerender } = render(
      <MaterialModal
        isOpen={true}
        onClose={vi.fn()}
        isEdit={false}
        form={{
          judul_materi: 'Materi Web',
          tipe_materi: 'tautan_web',
          tautan_atau_berkas_embed: 'https://example.org/artikel',
          durasi_menit: 10,
        }}
        setForm={vi.fn()}
        onSubmit={vi.fn()}
        courseStatus="draft"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Uji Tampilan Web/i }));
    const iframe = screen.getByTitle('Pratinjau Webview');
    expect(iframe.getAttribute('src')).toBe('https://example.org/artikel');
    expect(iframe.getAttribute('src')).not.toContain('/api/webview-proxy');
    expect(iframe.getAttribute('referrerpolicy')).toBe('no-referrer');

    const sandbox = (iframe.getAttribute('sandbox') || '').split(/\s+/);
    expect(sandbox).not.toContain('allow-scripts');
    expect(sandbox).not.toContain('allow-same-origin');

    rerender(
      <MaterialModal
        isOpen={true}
        onClose={vi.fn()}
        isEdit={false}
        form={{
          judul_materi: 'Materi XSS',
          tipe_materi: 'tautan_web',
          tautan_atau_berkas_embed: 'javascript:alert(document.cookie)',
          durasi_menit: 10,
        }}
        setForm={vi.fn()}
        onSubmit={vi.fn()}
        courseStatus="draft"
      />
    );

    expect(screen.queryByTitle('Pratinjau Webview')).toBeNull();
    expect(screen.getByText(/Pratinjau hanya tersedia untuk tautan eksternal HTTPS/i)).toBeTruthy();
  });

  it('axios uses withCredentials and auth helper never persists access_token in localStorage', () => {
    expect(api.defaults.withCredentials).toBe(true);

    localStorage.setItem('access_token', 'stale-token');
    localStorage.setItem('token', 'stale-token-2');
    setAuth({ nip: '199001012020011001', roles: ['peserta'], active_role: 'peserta' }, 'local');

    expect(isAuthenticated()).toBe(true);
    expect(getToken()).toBeNull();
    expect(localStorage.getItem('access_token')).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();

    clearAuth();
    expect(isAuthenticated()).toBe(false);
  });

  it('index.html removes inline onload event handlers while keeping media="print" on deferred fonts', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    expect(html).not.toMatch(/\bonload\s*=/i);
    expect(html).toMatch(/fonts\.googleapis\.com\/css2[^"]*"[^>]*media="print"/);
    expect(html).toMatch(/data-defer-font="true"/);
  });
});
