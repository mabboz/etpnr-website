import puppeteer from 'puppeteer';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const __dirname = dirname(fileURLToPath(import.meta.url));
const dir = join(__dirname, 'temporary screenshots');

const browser = await puppeteer.launch({
  executablePath: '/Users/mariuskoldal/.cache/puppeteer/chrome/mac_arm-147.0.7727.57/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
  headless: true, args: ['--no-sandbox']
});

async function snapSection(sectionId, name) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    document.querySelectorAll('.reveal,.reveal-left,.reveal-right').forEach(el=>{el.style.transition='none';el.classList.add('in');});
    document.querySelectorAll('.counter').forEach(el=>{el.textContent=el.dataset.target;});
  });
  await page.evaluate((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'instant' });
  }, sectionId);
  await new Promise(r => setTimeout(r, 400));
  await page.screenshot({ path: join(dir, `screenshot-8-${name}.png`) });
  await page.close();
  console.log(name, 'done');
}

await snapSection('prosjekter', 'projects');
await snapSection('statistikk', 'stats');
await snapSection('prosess', 'process');
await snapSection('kontakt', 'cta');
await browser.close();
