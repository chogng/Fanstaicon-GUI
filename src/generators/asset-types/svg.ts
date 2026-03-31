import { readFile } from 'node:fs/promises';
import { Readable } from 'node:stream';
import { SVGIcons2SVGFontStream } from 'svgicons2svgfont';
import { FontGenerator } from '../../types/generator.js';
import { sanitizeSvgGlyphContent } from '../../utils/svg.js';

type GlyphStream = Readable & { metadata?: any; content?: string };

const generator: FontGenerator<void> = {
  generate: ({
    name: fontName,
    fontHeight,
    descent,
    normalize,
    assets,
    codepoints,
    formatOptions: { svg } = {}
  }) =>
    new Promise((resolve, reject) => {
      let font = Buffer.alloc(0);

      const fontStream = new SVGIcons2SVGFontStream({
        fontName,
        fontHeight,
        descent,
        normalize,
        // log: () => null,
        ...svg
      })
        .on('data', data => (font = Buffer.concat([font, Buffer.from(data)])))
        .on('error', reject)
        .on('end', () => resolve(font.toString()));

      const run = async () => {
        for (const { id, absolutePath } of Object.values(assets)) {
          const fileContent = await readFile(absolutePath, 'utf8');
          const sanitizedContent = sanitizeSvgGlyphContent(fileContent);
          const glyph = Readable.from([sanitizedContent]) as GlyphStream;
          const unicode = String.fromCharCode(codepoints[id]);

          glyph.metadata = { name: id, unicode: [unicode] };
          // Kept for tests that inspect stream payloads in mocks.
          glyph.content = sanitizedContent;

          fontStream.write(glyph);
        }

        fontStream.end();
      };

      run().catch(reject);
    })
};

export default generator;
