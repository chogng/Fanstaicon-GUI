import { describe, expect, it } from 'vitest';
import { sanitizeSvgGlyphContent } from '../svg';

describe('SVG utilities', () => {
  describe('sanitizeSvgGlyphContent', () => {
    it('removes figma white-rect clipPath blocks and related clip-path attributes', () => {
      const input = [
        '<svg width="16" height="16" viewBox="0 0 16 16">',
        '<defs>',
        '<clipPath id="clip0_326_1347">',
        '<rect width="16" height="16" fill="white"/>',
        '</clipPath>',
        '</defs>',
        '<g clip-path="url(#clip0_326_1347)"><path d="M1 1h14v14H1z"/></g>',
        '</svg>'
      ].join('');

      const output = sanitizeSvgGlyphContent(input);

      expect(output).not.toContain('<clipPath');
      expect(output).not.toContain('clip-path=');
      expect(output).not.toContain('<defs></defs>');
    });

    it('keeps non-white clipPath content untouched', () => {
      const input = [
        '<svg>',
        '<defs>',
        '<clipPath id="clip0_a_b">',
        '<path d="M0 0h16v16H0z"/>',
        '</clipPath>',
        '</defs>',
        '<g clip-path="url(#clip0_a_b)"><path d="M1 1h14v14H1z"/></g>',
        '</svg>'
      ].join('');

      const output = sanitizeSvgGlyphContent(input);

      expect(output).toContain('<clipPath id="clip0_a_b">');
      expect(output).toContain('clip-path="url(#clip0_a_b)"');
    });

    it('also removes white clipPath when fill is #fff', () => {
      const input = [
        '<svg><defs><clipPath id="clip0_x_y">',
        '<rect width="24" height="24" fill="#fff"/>',
        '</clipPath></defs><g clip-path="url(#clip0_x_y)"></g></svg>'
      ].join('');

      const output = sanitizeSvgGlyphContent(input);

      expect(output).not.toContain('clip0_x_y');
      expect(output).not.toContain('clip-path=');
    });
  });
});

