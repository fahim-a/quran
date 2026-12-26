import fs from 'node:fs';
import path from 'node:path';

const API_BASE = 'https://api.quran.com/api/v4';
const outDir = path.resolve('public', 'data', 'tafsir-817');
fs.mkdirSync(outDir, { recursive: true });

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
  // 1. Update chapters.json with revelation_order
  const chapRes = await fetchJson(`${API_BASE}/chapters?language=en`);
  const revMap = new Map((chapRes.chapters || []).map((c) => [c.id, c.revelation_order]));
  const chaptersPath = path.resolve('public', 'data', 'chapters.json');
  const chapters = JSON.parse(fs.readFileSync(chaptersPath, 'utf8'));
  for (const c of chapters) {
    c.revOrder = revMap.get(c.id) || c.id;
  }
  fs.writeFileSync(chaptersPath, JSON.stringify(chapters));
  console.log('Updated chapters.json with revOrder.');

  // 2. Fetch Tazkirul Quran (817)
  const CONCURRENCY = 8;
  let done = 0;
  for (let start = 1; start <= 114; start += CONCURRENCY) {
    const ids = [];
    for (let id = start; id < start + CONCURRENCY && id <= 114; id++) ids.push(id);
    await Promise.all(
      ids.map(async (id) => {
        const map = {};
        let page = 1;
        while (true) {
          const data = await fetchJson(
            `${API_BASE}/tafsirs/817/by_chapter/${id}?per_page=50&page=${page}`
          );
          for (const item of data.tafsirs || []) {
            const ayahNum = Number(String(item.verse_key || '').split(':')[1]);
            if (!ayahNum) continue;
            map[ayahNum] = stripTagsToParagraphs(item.text || '');
          }
          if (!data.pagination?.next_page) break;
          page = data.pagination.next_page;
        }
        fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(map));
        done++;
        if (done % 25 === 0 || done === 114) {
          console.log(`Tazkirul Quran (817) progress: ${done}/114`);
        }
      })
    );
  }
  console.log('Done!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
