// Writes the display font's outlines to src/three/letters.json, for the 3D headlines.
// Usage: npx -y -p opentype.js node tools/export-letters.js
// Only needed if the display font changes. Any headline using A-Z, a-z and basic punctuation already works.
const fs = require('fs');
const path = require('path');
const opentype = require('opentype.js');
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,!?&’-';
(async () => {
  // An old browser's name makes Google Fonts answer with a plain .ttf
  const css = await (await fetch('https://fonts.googleapis.com/css2?family=Special+Gothic+Expanded+One', { headers: { 'User-Agent': 'Mozilla/4.0' } })).text();
  const font = opentype.parse(await (await fetch(css.match(/https[^)]+/)[0])).arrayBuffer());
  const n = (v) => Math.round(v);
  const glyphs = {};
  for (const char of CHARS) {
    const glyph = font.charToGlyph(char);
    glyphs[char] = glyph.path.commands.map((c) =>
      c.type === 'Z' ? 'Z' : c.type === 'Q' ? `Q${n(c.x1)} ${n(c.y1)} ${n(c.x)} ${n(c.y)}`
      : c.type === 'C' ? `C${n(c.x1)} ${n(c.y1)} ${n(c.x2)} ${n(c.y2)} ${n(c.x)} ${n(c.y)}` : `${c.type}${n(c.x)} ${n(c.y)}`).join('');
  }
  const out = { unitsPerEm: font.unitsPerEm, ascender: font.ascender, descender: font.descender, glyphs };
  fs.writeFileSync(path.resolve(__dirname, '../src/three/letters.json'), JSON.stringify(out));
  console.log(`${Object.keys(glyphs).length} letters written`);
})();
