// @vitest-environment jsdom
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';

const indexCssPath = path.resolve(__dirname, '../../index.css');
const indexHtmlPath = path.resolve(__dirname, '../../../index.html');

describe('Global iOS Input Minimum 16px Font Size Rule', () => {
  afterEach(() => {
    document.head.innerHTML = '';
    document.body.innerHTML = '';
  });

  it('keeps viewport pinch-zoom accessible in index.html', () => {
    const html = fs.readFileSync(indexHtmlPath, 'utf8');
    expect(html).not.toMatch(/user-scalable\s*=\s*no/i);
    expect(html).not.toMatch(/maximum-scale\s*=\s*1(\.0+)?/i);
  });

  it('defines unlayered global 16px form rules for touch/mobile viewports and iOS WebKit in index.css', () => {
    const css = fs.readFileSync(indexCssPath, 'utf8');

    expect(css).toContain('@media (hover: none) and (pointer: coarse), (max-width: 1024px)');
    expect(css).toContain('@supports (-webkit-touch-callout: none)');
    expect(css).toContain('font-size: max(16px, 1rem, 1em);');
    expect(css).toContain('.swal2-input');
    expect(css).toContain('.swal2-textarea');
    expect(css).toContain('.swal2-select');
  });

  it('matches focusable fields via selector list while excluding non-text input types and staying unlayered', () => {
    const css = fs.readFileSync(indexCssPath, 'utf8');
    const supportBlockMatch = css.match(
      /@supports\s*\(-webkit-touch-callout:\s*none\)\s*\{\s*([\s\S]*?)\s*\{\s*font-size:\s*max\(16px,\s*1rem,\s*1em\);\s*\}\s*\}/
    );
    expect(supportBlockMatch).not.toBeNull();

    // Verify rule is unlayered so it overrides Tailwind v4 @layer utilities (text-xs, text-sm)
    const lastLayerIndex = Math.max(css.lastIndexOf('@layer base'), css.lastIndexOf('@layer utilities'));
    expect(css.indexOf('@supports (-webkit-touch-callout: none)')).toBeGreaterThan(lastLayerIndex);

    const selectorList = supportBlockMatch[1];

    document.body.innerHTML = `
      <input id="text-input" type="text" class="text-xs" />
      <input id="email-input" type="email" class="text-sm" />
      <input id="search-input" type="search" class="text-xs" />
      <input id="number-input" type="number" class="text-xs" />
      <textarea id="textarea-field" class="text-xs"></textarea>
      <select id="select-field" class="text-sm"><option>A</option></select>
      <div id="editable-field" contenteditable="true" class="text-xs"></div>
      <div id="editable-bare" contenteditable="" class="text-xs"></div>
      <input id="swal-field" class="swal2-input text-xs" />
      <input id="checkbox-input" type="checkbox" class="text-xs" />
      <input id="radio-input" type="radio" class="text-xs" />
      <input id="file-input" type="file" class="text-xs" />
      <input id="range-input" type="range" class="text-xs" />
      <input id="color-input" type="color" class="text-xs" />
      <input id="hidden-input" type="hidden" />
      <input id="submit-input" type="submit" value="Kirim" class="text-xs" />
    `;

    const matchedIds = new Set(Array.from(document.querySelectorAll(selectorList)).map((el) => el.id));

    for (const id of [
      'text-input',
      'email-input',
      'search-input',
      'number-input',
      'textarea-field',
      'select-field',
      'editable-field',
      'editable-bare',
      'swal-field',
    ]) {
      expect(matchedIds.has(id)).toBe(true);
    }

    for (const id of [
      'checkbox-input',
      'radio-input',
      'file-input',
      'range-input',
      'color-input',
      'hidden-input',
      'submit-input',
    ]) {
      expect(matchedIds.has(id)).toBe(false);
    }
  });
});
