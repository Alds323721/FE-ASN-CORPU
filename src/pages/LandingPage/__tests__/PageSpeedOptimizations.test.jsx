// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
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

vi.mock('../../../context/LanguageContext', () => ({
  useLanguage: () => ({ t: null }),
}));

import HeroSection from '../HeroSection';
import LandingNavbar from '../LandingNavbar';
import NewsSection from '../NewsSection';
import CommunityRegistrationSection from '../CommunityRegistrationSection';
import Footer from '../../../components/Footer';

const ROOT_DIR = path.resolve(__dirname, '../../../..');

describe('PageSpeed Insights Optimizations', () => {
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

  it('sets lang="id", meta description, resized favicon, and deferred font links in index.html', () => {
    const html = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
    expect(html).toContain('<html lang="id">');
    expect(html).toMatch(/<meta\s+name="description"\s+content="[^"]{40,}"/i);
    expect(html).toContain('href="/favicon-asn-corpu.png"');
    expect(html).toMatch(/fonts\.googleapis\.com\/css2[^"]*"[^>]*media="print"/);
    expect(html).toMatch(/db\.onlinewebfonts\.com[^"]*Sk-Modernist"[^>]*media="print"/);
    expect(html).toMatch(/db\.onlinewebfonts\.com[^"]*Stretch\+Pro"[^>]*media="print"/);
  });

  it('removes duplicate external font @import and Admin CSS @import rules, and avoids opacity: 0.15 in scrollRevealBidirectional', () => {
    const css = fs.readFileSync(path.join(ROOT_DIR, 'src/index.css'), 'utf8');
    expect(css).not.toMatch(/@import\s+url\(['"]https:\/\/fonts\.googleapis\.com/);
    expect(css).not.toMatch(/@import\s+url\(['"]https:\/\/db\.onlinewebfonts\.com/);
    expect(css).not.toContain('admin-bkpsdm-light.css');
    expect(css).not.toContain('admin-komunitas-dark.css');
    const match = css.match(/@keyframes\s+scrollRevealBidirectional\s*\{[\s\S]*?\n\s{4}\}/);
    expect(match?.[0]).toBeTruthy();
    expect(match?.[0]).not.toContain('opacity: 0.15');
  });

  it('keeps auth.js free of static sweetalert2, axios, and pushNotificationService imports', () => {
    const authSrc = fs.readFileSync(path.join(ROOT_DIR, 'src/utils/auth.js'), 'utf8');
    expect(authSrc).not.toMatch(/^import\s+.*from\s+['"]sweetalert2['"]/m);
    expect(authSrc).not.toMatch(/^import\s+.*from\s+['"]\.\.\/api\/axios['"]/m);
    expect(authSrc).not.toMatch(/^import\s+.*from\s+['"]\.\.\/services\/pushNotificationService['"]/m);
  });

  it('uses h1 and h2 without skipped h4 headings, renders hero LCP immediately without opacity:0 entrance delays, and marks LCP images', () => {
    const { container } = render(<HeroSection />);
    const h1 = container.querySelector('h1');
    expect(container.querySelectorAll('h1').length).toBe(1);
    expect(h1?.className).not.toContain('animate-entrance-slide-up');
    expect(container.querySelectorAll('h2').length).toBe(12);
    expect(container.querySelectorAll('h4').length).toBe(0);

    const imgs = Array.from(container.querySelectorAll('img'));
    expect(imgs.length).toBe(3);
    imgs.forEach((img) => {
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
      expect(img.getAttribute('loading')).not.toBe('lazy');
    });

    const highPriorityImgs = imgs.filter((img) => img.getAttribute('fetchpriority') === 'high');
    expect(highPriorityImgs.length).toBe(2);
    expect(container.innerHTML).not.toContain('animate-entrance-team');
  });

  it('sets explicit width/height on LandingNavbar and Footer logos and fixes Footer copyright contrast', () => {
    const navbar = render(<LandingNavbar />);
    Array.from(navbar.container.querySelectorAll('img')).forEach((img) => {
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
    });

    const footer = render(<Footer />);
    Array.from(footer.container.querySelectorAll('img')).forEach((img) => {
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
      expect(img.getAttribute('loading')).toBe('lazy');
    });

    const copyright = screen.getByText(/Hak Cipta Dilindungi Undang-Undang/i);
    expect(copyright.className).toContain('text-gray-700');
  });

  it('gives each NewsSection "Baca Berita" link a unique aria-label containing the article title', () => {
    const { container } = render(<NewsSection />);
    const readLinks = Array.from(container.querySelectorAll('a')).filter((a) =>
      a.textContent?.includes('Baca Berita')
    );
    expect(readLinks.length).toBe(3);
    const labels = readLinks.map((a) => a.getAttribute('aria-label'));
    expect(new Set(labels).size).toBe(3);
    labels.forEach((label) => {
      expect(label).toMatch(/^Baca berita:\s+\S+/);
    });
  });

  it('improves contrast for empty thumbnail placeholder text in CommunityRegistrationSection', async () => {
    render(<CommunityRegistrationSection />);
    const placeholderText = await screen.findByText('Belum ada foto sampul');
    expect(placeholderText.parentElement?.className).toContain('text-slate-600');
    expect(placeholderText.parentElement?.className).not.toContain('text-slate-400');
  });

  it('provides a valid Markdown public/llms.txt starting with an H1 heading', () => {
    const llms = fs.readFileSync(path.join(ROOT_DIR, 'public/llms.txt'), 'utf8');
    expect(llms.trimStart().startsWith('# ')).toBe(true);
  });
});
