// Renders tools/resume.html to public/Jatin-Saini-iOS-Resume.pdf with Chrome.
// Usage: npx -y -p playwright-core node tools/export-resume.js
// Once the site is live, add its address to the contact line: NEXT_PUBLIC_SITE_URL=https://… (same command)
const path = require('path');
const { chromium } = require('playwright-core');
(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  await page.goto('file://' + path.join(root, 'tools/resume.html'), { waitUntil: 'networkidle' });
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (site) await page.evaluate((url) => {
    const link = Object.assign(document.createElement('a'), { href: url, textContent: new URL(url).host });
    document.getElementById('site').append(' | ', link);
  }, site);
  await page.emulateMedia({ media: 'print' });
  await page.evaluate(() => document.fonts.ready);
  const spare = await page.evaluate(() => {
    const box = document.querySelector('.page');
    return box.getBoundingClientRect().bottom - parseFloat(getComputedStyle(box).paddingBottom) - box.lastElementChild.getBoundingClientRect().bottom;
  });
  if (spare < 0) { await browser.close(); throw new Error(`Too long for one page by ${Math.ceil(-spare)}px. Nothing was written.`); }
  await page.pdf({ path: path.join(root, 'public/Jatin-Saini-iOS-Resume.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
  await browser.close();
  console.log(`public/Jatin-Saini-iOS-Resume.pdf written, ${Math.floor(spare)}px to spare`);
})().catch((error) => { console.error(error.message); process.exit(1); });
