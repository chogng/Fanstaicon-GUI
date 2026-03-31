const CLIP_PATH_RE =
  /<clipPath\b[^>]*\bid=(['"])([^"']+)\1[^>]*>([\s\S]*?)<\/clipPath>/gi;

const RECT_ONLY_RE = /^<rect\b[\s\S]*?(?:\/>|>\s*<\/rect>)\s*$/i;
const WHITE_FILL_RE = /\bfill=(['"])(white|#fff|#ffffff)\1/i;

const escapeRegExp = (str: string): string =>
  str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const sanitizeSvgGlyphContent = (svg: string): string => {
  if (!svg.includes('<clipPath')) {
    return svg;
  }

  const removedClipIds: string[] = [];

  let out = svg.replace(CLIP_PATH_RE, (match, _q, id, inner) => {
    const content = String(inner || '').trim();

    if (RECT_ONLY_RE.test(content) && WHITE_FILL_RE.test(content)) {
      removedClipIds.push(String(id));
      return '';
    }

    return match;
  });

  if (!removedClipIds.length) {
    return out;
  }

  for (const clipId of removedClipIds) {
    const clipPathRefRe = new RegExp(
      `\\sclip-path=(['"])url\\(#${escapeRegExp(clipId)}\\)\\1`,
      'gi'
    );
    out = out.replace(clipPathRefRe, '');
  }

  // Cleanup defs wrappers that become empty after clipPath removal.
  out = out.replace(/<defs>\s*<\/defs>/gi, '');

  return out;
};

