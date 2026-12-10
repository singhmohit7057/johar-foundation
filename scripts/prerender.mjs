/**
 * Post-build pre-rendering script.
 *
 * Spins up a local static server on the Vite build output (dist/),
 * visits every known route with headless Chromium via Puppeteer,
 * captures the fully-rendered HTML (after React hydrates), and
 * writes it back to dist/ so crawlers get real content.
 *
 * Usage:  node scripts/prerender.mjs
 * Called automatically by the "build" npm script.
 */

import { createServer } from 'http';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join, extname, dirname } from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DIST = join(__dirname, '..', 'dist');
const PORT = 4173;

const ROUTES = [
  '/',
  '/who-we-are',
  '/get-involved',
  '/resources',
  '/donate',
  '/contact',
  '/privacy-policy',
  '/cookies-policy',
  '/terms-and-conditions',
];

const MIME_TYPES = {
  '.html': 'text/html',
  '.js':   'application/javascript',
  '.css':  'text/css',
  '.json': 'application/json',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg':  'image/svg+xml',
  '.ico':  'image/x-icon',
  '.woff': 'font/woff',
  '.woff2':'font/woff2',
  '.xml':  'application/xml',
  '.txt':  'text/plain',
  '.webmanifest': 'application/manifest+json',
};

function startServer() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      let url = req.url || '/';
      // Strip query string
      url = url.split('?')[0];

      let filePath = join(DIST, url);

      // If path has no extension, serve index.html (SPA fallback)
      if (!extname(filePath)) {
        // Try exact file first (e.g. /robots.txt won't have ext if no dot)
        if (existsSync(filePath) && !existsSync(join(filePath, 'index.html'))) {
          // it's a file without extension — unlikely, skip
        }
        // Try path/index.html
        const indexPath = join(filePath, 'index.html');
        if (existsSync(indexPath)) {
          filePath = indexPath;
        } else {
          // SPA fallback
          filePath = join(DIST, 'index.html');
        }
      }

      try {
        const content = readFileSync(filePath);
        const ext = extname(filePath);
        const mime = MIME_TYPES[ext] || 'application/octet-stream';
        res.writeHead(200, { 'Content-Type': mime });
        res.end(content);
      } catch {
        // Fallback to index.html for SPA routing
        try {
          const fallback = readFileSync(join(DIST, 'index.html'));
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(fallback);
        } catch {
          res.writeHead(404);
          res.end('Not found');
        }
      }
    });

    server.listen(PORT, () => resolve(server));
  });
}

async function prerender() {
  console.log('\n🔧 Pre-rendering routes for SEO...\n');

  // Verify dist exists
  if (!existsSync(join(DIST, 'index.html'))) {
    console.error('❌ dist/index.html not found. Run "vite build" first.');
    process.exit(1);
  }

  const server = await startServer();
  console.log(`   Static server on http://localhost:${PORT}`);

  let browser;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    });

    for (const route of ROUTES) {
      const url = `http://localhost:${PORT}${route}`;
      const page = await browser.newPage();

      // Block heavy external resources to speed up rendering
      await page.setRequestInterception(true);
      page.on('request', (req) => {
        const resourceType = req.resourceType();
        const reqUrl = req.url();
        // Block analytics, translate, and fonts — not needed for SEO HTML
        if (
          resourceType === 'image' ||
          resourceType === 'media' ||
          reqUrl.includes('gtranslate.net') ||
          reqUrl.includes('translate.google.com') ||
          reqUrl.includes('vercel-insights') ||
          reqUrl.includes('va.vercel-scripts.com')
        ) {
          req.abort();
        } else {
          req.continue();
        }
      });

      try {
        await page.goto(url, { waitUntil: 'networkidle0', timeout: 15000 });
        // Wait a tick for React useEffect (title, meta)
        await page.evaluate(() => new Promise(r => setTimeout(r, 300)));
      } catch {
        // networkidle0 can timeout if external scripts hang — that's fine,
        // the page content is rendered by then
        console.log(`   ⚠ Timeout on ${route} (continuing with available content)`);
      }

      let html = await page.content();

      // Clean up: remove Puppeteer-injected scripts, translate artifacts
      html = html.replace(/<script[^>]*puppeteer[^>]*>[\s\S]*?<\/script>/gi, '');

      // Write to the right path
      const outDir = route === '/'
        ? DIST
        : join(DIST, route);

      if (!existsSync(outDir)) {
        mkdirSync(outDir, { recursive: true });
      }

      const outFile = join(outDir, 'index.html');
      writeFileSync(outFile, html, 'utf-8');
      console.log(`   ✅ ${route} → ${outFile.replace(DIST, 'dist')}`);

      await page.close();
    }

    console.log(`\n🎉 Pre-rendered ${ROUTES.length} routes.\n`);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

prerender().catch((err) => {
  console.error('Pre-render failed:', err);
  process.exit(1);
});
