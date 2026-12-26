import fs from 'node:fs';
import path from 'node:path';

const API_BASE = 'https://api.quran.com/api/v4';
const MORPH_URL =
  'https://raw.githubusercontent.com/mustafa0x/quran-morphology/master/quran-morphology.txt';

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

function stripFootnotes(html) {
  return String(html || '')
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function attachRoots() {
  console.log('Downloading quran-morphology.txt...');
  const res = await fetch(MORPH_URL);
  if (!res.ok) throw new Error(`Morphology HTTP ${res.status}`);
  const text = await res.text();
  const rootMap = new Map();
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue;
    const cols = line.split('\t');
    if (cols.length < 4) continue;
    const parts = cols[0].split(':');
    if (parts.length < 3) continue;
    const key = `${parts[0]}:${parts[1]}:${parts[2]}`;
    const m = cols[3].match(/ROOT:([^|\s]+)/);
    if (m && !rootMap.has(key)) {
      rootMap.set(key, m[1]);
    }
  }

  let attached = 0;
  for (let id = 1; id <= 114; id++) {
    const p = path.resolve('public', 'data', 'surahs', `${id}.json`);
    const d = JSON.parse(fs.readFileSync(p, 'utf8'));
    for (const v of d.verses) {
      v.w.forEach((w, idx) => {
        const rt = rootMap.get(`${id}:${v.n}:${idx + 1}`);
        if (rt) {
          w.rt = rt;
          attached++;
        } else if (w.rt) {
          delete w.rt;
        }
      });
    }
    fs.writeFileSync(p, JSON.stringify(d));
  }
  console.log(`Attached ${attached} Arabic roots across 114 surahs.`);
}

async function fetchHusaryAndTr85() {
  const husaryDir = path.resolve('public', 'data', 'audio-husary');
  const tr85Dir = path.resolve('public', 'data', 'tr85');
  fs.mkdirSync(husaryDir, { recursive: true });
  fs.mkdirSync(tr85Dir, { recursive: true });

  const CONCURRENCY = 8;
  let done = 0;

  for (let start = 1; start <= 114; start += CONCURRENCY) {
    const ids = [];
    for (let id = start; id < start + CONCURRENCY && id <= 114; id++) ids.push(id);

    await Promise.all(
      ids.map(async (id) => {
        // 1. Husary (6) timestamps
        const hData = await fetchJson(`${API_BASE}/chapter_recitations/6/${id}?segments=true`);
        const af = hData.audio_file || {};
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
          path.join(husaryDir, `${id}.json`),
          JSON.stringify({ url: af.audio_url || '', t: timings })
        );

        // 2. Abdel Haleem (85) translation
        const versesMap = {};
        let page = 1;
        while (true) {
          const tData = await fetchJson(
            `${API_BASE}/verses/by_chapter/${id}?translations=85&per_page=50&page=${page}`
          );
          for (const v of tData.verses || []) {
            versesMap[v.verse_number] = stripFootnotes(v.translations?.[0]?.text || '');
          }
          if (!tData.pagination?.next_page) break;
          page = tData.pagination.next_page;
        }
        fs.writeFileSync(path.join(tr85Dir, `${id}.json`), JSON.stringify(versesMap));

        done++;
        if (done % 20 === 0 || done === 114) {
          console.log(`Husary + Abdel Haleem progress: ${done}/114 surahs`);
        }
      })
    );
  }
}

async function main() {
  await attachRoots();
  await fetchHusaryAndTr85();
  console.log('All extras complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
