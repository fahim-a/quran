import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('public', 'data', 'audio');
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

async function main() {
  const CONCURRENCY = 8;
  let done = 0;

  for (let start = 1; start <= 114; start += CONCURRENCY) {
    const ids = [];
    for (let id = start; id < start + CONCURRENCY && id <= 114; id++) ids.push(id);

    await Promise.all(
      ids.map(async (id) => {
        const data = await fetchJson(`${API_BASE}/chapter_recitations/7/${id}?segments=true`);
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
          path.join(outDir, `${id}.json`),
          JSON.stringify({ url: af.audio_url || '', t: timings })
        );
        done++;
        if (done % 20 === 0 || done === 114) {
          console.log(`Audio timings progress: ${done}/114 surahs`);
        }
      })
    );
  }
  console.log('Done! Saved word-level audio timestamps for 114 surahs.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
