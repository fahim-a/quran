import fs from 'node:fs';
import path from 'node:path';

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

async function fetchReciter(id, folder) {
  const dir = path.resolve('public', 'data', folder);
  fs.mkdirSync(dir, { recursive: true });
  const CONCURRENCY = 8;
  let done = 0;
  for (let start = 1; start <= 114; start += CONCURRENCY) {
    const ids = [];
    for (let c = start; c < start + CONCURRENCY && c <= 114; c++) ids.push(c);
    await Promise.all(
      ids.map(async (ch) => {
        const data = await fetchJson(`${API_BASE}/chapter_recitations/${id}/${ch}?segments=true`);
        const af = data.audio_file || {};
        const timings = {};
        for (const ts of af.timestamps || []) {
          const ayahNum = Number(String(ts.verse_key || '').split(':')[1]);
          if (!ayahNum) continue;
          timings[ayahNum] = [
            ts.timestamp_from,
            ts.timestamp_to,
            (ts.segments || []).filter((seg) => Array.isArray(seg) && seg.length >= 3),
          ];
        }
        fs.writeFileSync(
          path.join(dir, `${ch}.json`),
          JSON.stringify({ url: af.audio_url || '', t: timings })
        );
        done++;
        if (done % 30 === 0 || done === 114) {
          console.log(`${folder}: ${done}/114`);
        }
      })
    );
  }
}

async function fetchRubStartVerses() {
  const rubStarts = {};
  let prevRub = null;
  for (let ch = 1; ch <= 114; ch++) {
    let page = 1;
    while (true) {
      const data = await fetchJson(`${API_BASE}/verses/by_chapter/${ch}?per_page=50&page=${page}`);
      for (const v of data.verses || []) {
        if (v.rub_el_hizb_number && v.rub_el_hizb_number !== prevRub) {
          rubStarts[`${ch}:${v.verse_number}`] = v.rub_el_hizb_number;
          prevRub = v.rub_el_hizb_number;
        }
      }
      if (!data.pagination?.next_page) break;
      page = data.pagination.next_page;
    }
  }
  fs.writeFileSync(path.resolve('public', 'data', 'rubs.json'), JSON.stringify(rubStarts));
  console.log(`Saved ${Object.keys(rubStarts).length} Rub el-Hizb markers to public/data/rubs.json`);
}

async function main() {
  await Promise.all([
    fetchReciter(9, 'audio-minshawi'),
    fetchReciter(2, 'audio-abdulbasit'),
    fetchRubStartVerses(),
  ]);
  console.log('All reciters + rubs complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
