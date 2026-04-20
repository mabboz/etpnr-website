import puppeteer from 'puppeteer';
import { existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
const __dirname = dirname(fileURLToPath(import.meta.url));
const dir = join(__dirname, 'temporary screenshots');
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/Users/mariuskoldal/.cache/puppeteer/chrome/mac_arm-147.0.7727.57/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
  headless: true, args: ['--no-sandbox']
});

async function snap(name, scrollY, viewportH = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: viewportH, deviceScaleFactor: 1.5 });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    document.querySelectorAll('.reveal,.reveal-left,.reveal-right').forEach(el=>{el.style.transition='none';el.classList.add('in');});
    document.querySelectorAll('.counter').forEach(el=>{el.textContent=el.dataset.target;});
  });
  await page.evaluate((y) => window.scrollTo(0, y), scrollY);
  await new Promise(r => setTimeout(r, 300));
  await page.screenshot({ path: join(dir, `screenshot-6-${name}.png`) });
  await page.close();
  console.log(`${name} done`);
}

await snap('hero', 0);
await snap('services', 1200);
await snap('why-projects', 2400);
await snap('stats-process', 3600);
await snap('cta', 5000);

await browser.close();
