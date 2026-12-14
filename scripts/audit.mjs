import fs from 'node:fs';
import path from 'node:path';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { launch } from 'chrome-launcher';

const url = process.argv[2] ?? 'http://127.0.0.1:3100';
const candidates = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'];
const chromePath = candidates.find((file) => file && fs.existsSync(file));
const chrome = await launch({ chromePath, chromeFlags: ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const reports = path.resolve('reports');
fs.mkdirSync(reports, { recursive: true });
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
const ids = ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index', 'total-byte-weight', 'is-crawlable'];
const summaries = [];

try {
  for (const form of ['mobile', 'desktop']) {
    const viewport = form === 'desktop' && { mobile: false, width: 1440, height: 900, deviceScaleFactor: 1, disabled: false };
    const results = await lighthouse(url, {
      port: chrome.port, output: 'html', logLevel: 'error', onlyCategories: categories,
      formFactor: form, ...(viewport ? { screenEmulation: viewport } : {}),
    }, form === 'desktop' ? desktopConfig : undefined);
    if (!results) throw new Error(`Lighthouse produced no ${form} report`);
    fs.writeFileSync(path.join(reports, `lighthouse-${form}.html`), results.report);
    const { audits, categories: scored } = results.lhr;
    summaries.push({
      form, scores: Object.fromEntries(categories.map((id) => [id, Math.round((scored[id]?.score ?? 0) * 100)])),
      metrics: Object.fromEntries(ids.map((id) => [id, { value: audits[id]?.numericValue, display: audits[id]?.displayValue, score: audits[id]?.score }])),
    });
  }
} finally {
  await chrome.kill();
}
fs.writeFileSync(path.join(reports, 'lighthouse-summary.json'), JSON.stringify(summaries, null, 2) + '\n');
console.log(JSON.stringify(summaries, null, 2));
