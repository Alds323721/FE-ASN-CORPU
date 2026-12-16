// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockApiGet, mockApiPost } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
  mockApiPost: vi.fn(),
}));

vi.mock('../../../api/axios', () => ({
  default: {
    get: mockApiGet,
    post: mockApiPost,
  },
}));

vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn(() => Promise.resolve({ isConfirmed: true })),
  },
}));

import CommunityRegistrationSection from '../CommunityRegistrationSection';
import CommunityRegistrationModal from '../CommunityRegistrationModal';

describe('Community Registration Static Locked Rumpun Jabatan', () => {
  beforeEach(() => {
    mockApiGet.mockResolvedValue({
      data: {
        data: [{ id: 1, nama_komunitas: 'ANALIS KEBIJAKAN', rumpun_jabatan: 'JF' }],
      },
    });
    mockApiPost.mockResolvedValue({ data: { success: true } });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('locks Rumpun Jabatan Komunitas to JF (Jabatan Fungsional) without a native select in CommunityRegistrationSection', async () => {
    const { container } = render(<CommunityRegistrationSection />);

    expect(container.querySelector('select[name="rumpun_jabatan"]')).toBeNull();

    const rumpunField = await screen.findByLabelText(/Rumpun Jabatan Komunitas/i);
    expect(rumpunField.tagName).toBe('INPUT');
    expect(rumpunField.readOnly).toBe(true);
    expect(rumpunField.getAttribute('aria-readonly')).toBe('true');
    expect(rumpunField.value).toBe('JF (Jabatan Fungsional)');

    const hintId = rumpunField.getAttribute('aria-describedby');
    expect(hintId).toBeTruthy();
    expect(document.getElementById(hintId)?.textContent).toContain('Jabatan Fungsional (JF)');

    const hiddenInput = container.querySelector('input[type="hidden"][name="rumpun_jabatan"]');
    expect(hiddenInput?.value).toBe('JF');
  });

  it('locks Rumpun Jabatan to JF (Jabatan Fungsional) without a native select in CommunityRegistrationModal', async () => {
    const { container } = render(
      <CommunityRegistrationModal isOpen={true} onClose={vi.fn()} onSuccess={vi.fn()} />
    );

    expect(container.querySelector('select[name="rumpun_jabatan"]')).toBeNull();

    const rumpunField = await screen.findByLabelText(/Rumpun Jabatan/i);
    expect(rumpunField.tagName).toBe('INPUT');
    expect(rumpunField.readOnly).toBe(true);
    expect(rumpunField.getAttribute('aria-readonly')).toBe('true');
    expect(rumpunField.value).toBe('JF (Jabatan Fungsional)');

    const hiddenInput = container.querySelector('input[type="hidden"][name="rumpun_jabatan"]');
    expect(hiddenInput?.value).toBe('JF');
  });
});
