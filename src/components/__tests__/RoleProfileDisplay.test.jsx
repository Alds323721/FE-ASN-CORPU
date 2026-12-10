// @vitest-environment jsdom
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import AdminBkpsdmProfile from '../AdminBkpsdmProfile';
import AdminKomunitasProfile from '../AdminKomunitasProfile';
import ProfileDropdown from '../ProfileDropdown';
import { getRoleLabel, getRoleAwareDisplayName } from '../../utils/auth';

vi.mock('../../api/axios', () => ({
  default: { post: vi.fn(() => Promise.resolve({})) },
}));

vi.mock('../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: (k) => k }),
}));

vi.mock('../NotificationBell', () => ({
  default: () => <div data-testid="notif-bell" />,
}));

describe('Role-aware profile display names', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('maps generic "Admin Sistem" account name to the currently selected role without leaking Admin BKPSDM to peserta', () => {
    expect(getRoleAwareDisplayName('peserta', 'Admin Sistem')).toBe('Peserta Pembelajaran');
    expect(getRoleAwareDisplayName('admin_komunitas', 'Admin Sistem')).toBe('Admin Komunitas');
    expect(getRoleAwareDisplayName('admin_bkpsdm', 'Admin Sistem')).toBe('Admin BKPSDM');
    expect(getRoleAwareDisplayName('root', 'Admin Sistem')).toBe('Admin System (Root)');
    expect(getRoleAwareDisplayName('peserta', 'I Ketut Bawa Laksana, S.E.')).toBe('I Ketut Bawa Laksana, S.E.');
    expect(getRoleLabel('peserta')).toBe('Peserta Pembelajaran');
  });

  it('shows Peserta Pembelajaran in ProfileDropdown when root/multi-role account switches to peserta', () => {
    localStorage.setItem(
      'user',
      JSON.stringify({
        nama_lengkap: 'Admin Sistem',
        nip: 'root',
        roles: ['root', 'admin_bkpsdm', 'admin_komunitas', 'peserta'],
        active_role: 'peserta',
      })
    );
    localStorage.setItem('active_role', 'peserta');

    const { container } = render(<ProfileDropdown onLogout={vi.fn()} onNavigate={vi.fn()} />);
    const avatarBtn = container.querySelector('button');
    fireEvent.click(avatarBtn);

    expect(screen.queryByText('Admin Sistem')).toBeNull();
    expect(screen.getByText('Peran: Peserta Pembelajaran')).toBeTruthy();
    expect(screen.getAllByText('Peserta Pembelajaran').length).toBeGreaterThanOrEqual(2);
  });

  it('shows Admin BKPSDM when admin_bkpsdm is active and Peserta when peserta is passed to AdminBkpsdmProfile', () => {
    localStorage.setItem(
      'user',
      JSON.stringify({
        nama_lengkap: 'Admin Sistem',
        roles: ['root', 'admin_bkpsdm', 'admin_komunitas', 'peserta'],
        active_role: 'admin_bkpsdm',
      })
    );
    localStorage.setItem('active_role', 'admin_bkpsdm');

    const { rerender } = render(<AdminBkpsdmProfile variant="header" onNavigate={vi.fn()} />);
    expect(screen.getByText('Admin BKPSDM')).toBeTruthy();
    expect(screen.getByText('Super Admin')).toBeTruthy();

    localStorage.setItem('active_role', 'peserta');
    rerender(<AdminBkpsdmProfile variant="header" currentUser={{ nama_lengkap: 'Admin Sistem', peran: 'peserta' }} onNavigate={vi.fn()} />);
    expect(screen.queryByText('Admin BKPSDM')).toBeNull();
    expect(screen.getByText('Peserta Pembelajaran')).toBeTruthy();
    expect(screen.getByText('Peserta')).toBeTruthy();
  });

  it('shows Admin Komunitas in AdminKomunitasProfile when admin_komunitas is active for generic account', () => {
    localStorage.setItem(
      'user',
      JSON.stringify({
        nama_lengkap: 'Admin Sistem',
        nip: 'root',
        roles: ['root', 'admin_bkpsdm', 'admin_komunitas', 'peserta'],
        active_role: 'admin_komunitas',
      })
    );
    localStorage.setItem('active_role', 'admin_komunitas');

    render(<AdminKomunitasProfile onNavigate={vi.fn()} />);
    expect(screen.getByText('Admin Komunitas')).toBeTruthy();
  });

  it('renders light white and teal Admin System theme for AdminBkpsdmProfile sidebar, header, and dropdown modal', () => {
    localStorage.setItem(
      'user',
      JSON.stringify({
        nama_lengkap: 'Super Admin BKPSDM',
        nip: 'root',
        roles: ['root', 'admin_bkpsdm', 'peserta'],
        active_role: 'root',
      })
    );
    localStorage.setItem('active_role', 'root');

    const { rerender } = render(
      <AdminBkpsdmProfile variant="sidebar" theme="admin-system" onNavigate={vi.fn()} />
    );

    const sidebarName = screen.getByText('Super Admin BKPSDM');
    const sidebarSubtitle = screen.getByText('Admin System (Root)');
    expect(sidebarName.className).toContain('text-slate-900');
    expect(sidebarSubtitle.className).toContain('text-teal-700');

    const triggerBtn = screen.getByRole('button');
    expect(triggerBtn.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(triggerBtn);
    expect(triggerBtn.getAttribute('aria-expanded')).toBe('true');

    const activeRoleBtn = screen.getByRole('button', { name: 'Admin System (Root)' });
    expect(activeRoleBtn.className).toContain('bg-teal-700');

    // Escape closes dropdown
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(triggerBtn.getAttribute('aria-expanded')).toBe('false');

    // Header variant uses white surface pill instead of dark slate pill
    rerender(<AdminBkpsdmProfile variant="header" theme="admin-system" onNavigate={vi.fn()} />);
    const headerTrigger = screen.getByRole('button');
    expect(headerTrigger.className).toContain('bg-white');
    expect(headerTrigger.className).not.toContain('bg-slate-900');
  });
});
