// Photographs the running site for the link previews, and draws the Apple touch icon from icon.svg.
// Usage: npm run dev, then: npx -y -p playwright-core node tools/export-og.js [http://localhost:3000]   (needs Google Chrome)
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright-core');
const site = process.argv[2] || 'http://localhost:3000';
// A card is the top of a page without its controls, and with a larger phone that runs off the bottom edge.
const style = `
  nextjs-portal, .no-print, nav, main a:not(.phone a), main button:not(.phone button) { visibility: hidden !important; }
`;
const home = `
  .hero-phone { position: absolute !important; right: 60px; top: 62px; margin: 0 !important; }
  .hero-phone > .phone { --phone-w: 320px !important; }
  .hero-phone figcaption, .btn, [role="switch"] { display: none !important; }
  .wrap { min-height: 630px !important; padding-top: 0 !important; padding-bottom: 0 !important; }
  #hero-title { font-size: 128px !important; }
`;
(async () => {
  const root = path.resolve(__dirname, '..');
  const app = path.join(root, 'src/app');
  fs.mkdirSync(path.join(root, 'public/og'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist'] });
  const shoot = async (url, file, css) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await page.addInitScript((css) => addEventListener('DOMContentLoaded', () => { document.head.append(Object.assign(document.createElement('style'), { textContent: css })); }), css);
    await page.goto(site + url, { waitUntil: 'load' });
    await page.waitForSelector('[data-solid]', { timeout: 20000, state: 'attached' });
    // On a case study, the link back to all work makes room for a name.
    await page.evaluate(() => { const back = [...document.querySelectorAll('main a')].find((a) => a.textContent.trim() === 'All work'); if (back) back.outerHTML = '<p style="font-weight:600;font-size:22px">Jatin Saini, iOS case study</p>'; });
    await page.waitForTimeout(2500); // until everything has settled
    await page.screenshot({ path: file, type: 'jpeg', quality: 88 });
    await page.close();
  };
  await Promise.all([
    shoot('/', path.join(app, 'opengraph-image.jpg'), style + home),
    ...['linkle', 'asuaaq', 'hydrapet'].map((slug) => shoot(`/work/${slug}`, path.join(root, `public/og/${slug}.jpg`), style)),
  ]);
  const page = await browser.newPage({ viewport: { width: 180, height: 180 } });
  const icon = fs.readFileSync(path.join(app, 'icon.svg'), 'utf8');
  const background = icon.match(/fill="(#\w+)"/)[1];
  await page.setContent(`<style>body{margin:0}svg{display:block;width:180px;height:180px;background:${background}}</style>${icon}`);
  await page.screenshot({ path: path.join(app, 'apple-icon.png') });
  await browser.close();
})();
