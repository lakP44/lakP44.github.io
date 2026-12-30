import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const requireBase = process.env.PLAYWRIGHT_DIR
  ? path.join(process.env.PLAYWRIGHT_DIR, 'package.json')
  : import.meta.url;
const require = createRequire(requireBase);
const { chromium } = require('playwright');

const SITE_URL = process.env.SITE_URL || 'https://lakp44.github.io/';
const HOUR = process.env.SHARE_HOUR || '21';
const FORCE = process.env.FORCE_UPDATE === 'true';
const ROOT = process.cwd();
const SHARE_PATH = path.join(ROOT, 'images', 'share.jpg');
const INDEX_PATH = path.join(ROOT, 'index.html');

function setOutput(key, value) {
  const outFile = process.env.GITHUB_OUTPUT;
  if (outFile) {
    fs.appendFileSync(outFile, `${key}=${value}\n`, 'utf8');
  }
}

function formatVersionStamp(date = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes())
  ].join('');
}

async function computeImageDiff(page, oldBuf, newBuf) {
  const oldB64 = oldBuf.toString('base64');
  const newB64 = newBuf.toString('base64');

  return page.evaluate(async ({ aB64, bB64 }) => {
    const loadImg = src => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

    const [imgA, imgB] = await Promise.all([
      loadImg(`data:image/jpeg;base64,${aB64}`),
      loadImg(`data:image/jpeg;base64,${bB64}`)
    ]);

    if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
      return { meanDiff: 255, changedRatio: 1 };
    }

    const w = 300;
    const h = Math.max(1, Math.round((imgB.height / imgB.width) * w));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    ctx.drawImage(imgA, 0, 0, w, h);
    const dataA = ctx.getImageData(0, 0, w, h).data;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(imgB, 0, 0, w, h);
    const dataB = ctx.getImageData(0, 0, w, h).data;

    let totalDiff = 0;
    let changedPixels = 0;
    const pixelCount = w * h;

    for (let i = 0; i < dataA.length; i += 4) {
      const dr = Math.abs(dataA[i] - dataB[i]);
      const dg = Math.abs(dataA[i + 1] - dataB[i + 1]);
      const db = Math.abs(dataA[i + 2] - dataB[i + 2]);
      const pxDiff = (dr + dg + db) / 3;
      totalDiff += pxDiff;
      if (pxDiff > 12) changedPixels += 1;
    }

    return {
      meanDiff: totalDiff / pixelCount,
      changedRatio: changedPixels / pixelCount
    };
  }, { aB64: oldB64, bB64: newB64 });
}

async function main() {
  const targetUrl = new URL(SITE_URL);
  targetUrl.searchParams.set('h', String(HOUR));
  targetUrl.searchParams.set('move', 'hover');

  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1200, height: 630 },
      deviceScaleFactor: 1,
      locale: 'ko-KR',
      timezoneId: 'Asia/Seoul'
    });
    const page = await context.newPage();

    console.log(`Opening ${targetUrl.toString()} ...`);
    await page.goto(targetUrl.toString(), { waitUntil: 'networkidle', timeout: 45000 });

    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(
      () => document.documentElement.classList.contains('ready') && document.documentElement.dataset.shelfLoaded === '1',
      { timeout: 8000 }
    ).catch(() => {
      console.log('shelfLoaded flag not detected within 8s; continuing with settled DOM.');
    });

    // OG 썸네일 구도를 깔끔하게 유지하기 위해 하단 플로팅 도크와 툴팁만 일시 숨김
    await page.addStyleTag({
      content: `
        .studio-dock,
        .studio-tooltip,
        .studio-preview { display: none !important; }
      `
    });
    await page.waitForTimeout(900);

    const newBuf = await page.screenshot({
      type: 'jpeg',
      quality: 90,
      clip: { x: 0, y: 0, width: 1200, height: 630 }
    });

    let shouldUpdate = FORCE || !fs.existsSync(SHARE_PATH);
    if (!shouldUpdate) {
      const oldBuf = fs.readFileSync(SHARE_PATH);
      const diff = await computeImageDiff(page, oldBuf, newBuf);
      console.log(`Image diff: meanDiff=${diff.meanDiff.toFixed(2)}, changedRatio=${(diff.changedRatio * 100).toFixed(2)}%`);
      shouldUpdate = diff.meanDiff > 0.9 || diff.changedRatio > 0.0025;
    }

    if (!shouldUpdate) {
      console.log('No meaningful visual change detected. Skipping share.jpg update.');
      setOutput('changed', 'false');
      return;
    }

    fs.mkdirSync(path.dirname(SHARE_PATH), { recursive: true });
    fs.writeFileSync(SHARE_PATH, newBuf);
    console.log(`Updated ${SHARE_PATH} (${newBuf.length} bytes).`);

    if (fs.existsSync(INDEX_PATH)) {
      const html = fs.readFileSync(INDEX_PATH, 'utf8');
      const stamp = formatVersionStamp();
      const updated = html.replace(
        /(<meta\s+property="og:image"\s+content="https:\/\/lakp44\.github\.io\/images\/share\.jpg)(?:\?v=[^"]*)?(")/i,
        `$1?v=${stamp}$2`
      );
      if (updated !== html) {
        fs.writeFileSync(INDEX_PATH, updated, 'utf8');
        console.log(`Updated og:image cache version to ?v=${stamp}`);
      }
    }

    setOutput('changed', 'true');
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
