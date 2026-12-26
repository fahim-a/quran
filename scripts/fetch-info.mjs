import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('public', 'data', 'info');
fs.mkdirSync(outDir, { recursive: true });

const API_BASE = 'https://api.quran.com/api/v4';

async function fetchJson(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.json();
    } catch (err) {
      if (i === retries - 1) throw err;
      await new Promise((r) => setTimeout(r, 500 * (i + 1)));
    }
  }
}

function stripTagsToParagraphs(html) {
  return String(html || '')
    .replace(/<\/(p|div|h\d|li|br)\s*>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function main() {
  const CONCURRENCY = 8;
  let done = 0;
  for (let start = 1; start <= 114; start += CONCURRENCY) {
    const ids = [];
    for (let id = start; id < start + CONCURRENCY && id <= 114; id++) ids.push(id);
    await Promise.all(
      ids.map(async (id) => {
        const data = await fetchJson(`${API_BASE}/chapters/${id}/info?language=en`);
        const ci = data.chapter_info || {};
        fs.writeFileSync(
          path.join(outDir, `${id}.json`),
          JSON.stringify({
            short: stripTagsToParagraphs(ci.short_text || ''),
            text: stripTagsToParagraphs(ci.text || ''),
            source: ci.source || '',
          })
        );
        done++;
        if (done % 25 === 0 || done === 114) {
          console.log(`Surah info progress: ${done}/114`);
        }
      })
    );
  }
  console.log('Done! Saved historical context for 114 surahs.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
