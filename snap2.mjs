import puppeteer from 'puppeteer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const __dirname = dirname(fileURLToPath(import.meta.url));
const dir = join(__dirname, 'temporary screenshots');

const browser = await puppeteer.launch({
  executablePath: '/Users/mariuskoldal/.cache/puppeteer/chrome/mac_arm-147.0.7727.57/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
  headless: true, args: ['--no-sandbox']
});

async function snap(name, scrollY) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    document.querySelectorAll('.reveal,.reveal-left,.reveal-right').forEach(el=>{el.style.transition='none';el.classList.add('in');});
    document.querySelectorAll('.counter').forEach(el=>{el.textContent=el.dataset.target;});
  });
  await page.evaluate((y) => window.scrollTo(0, y), scrollY);
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: join(dir, `screenshot-7-${name}.png`) });
  await page.close();
  console.log(name);
}

// Get the actual page heights first
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
const sectionOffsets = await page.evaluate(() => ({
  stats: document.getElementById('statistikk')?.offsetTop,
  prosess: document.getElementById('prosess')?.offsetTop,
  kontakt: document.getElementById('kontakt')?.offsetTop,
  footer: document.querySelector('footer')?.offsetTop,
}));
console.log('Section offsets:', sectionOffsets);
await page.close();

await snap('projects', sectionOffsets.stats - 600);
await snap('stats', sectionOffsets.stats - 100);
await snap('process', sectionOffsets.prosess - 100);
await snap('cta', sectionOffsets.kontakt - 50);
await snap('footer', sectionOffsets.footer - 100);

await browser.close();
