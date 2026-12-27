import fs from 'node:fs';
import path from 'node:path';

const API_BASE = 'https://api.quran.com/api/v4';
const MORPH_URL =
  'https://raw.githubusercontent.com/mustafa0x/quran-morphology/master/quran-morphology.txt';
const DATA_DIR = path.resolve('public', 'data');
const META_PATH = path.join(DATA_DIR, 'meta.json');

const RECITER_CONFIG = [
  { key: 'alafasy', id: 7, folder: 'audio' },
  { key: 'husary', id: 6, folder: 'audio-husary' },
  { key: 'husary-muallim', id: 12, folder: 'audio-husary-muallim' },
  { key: 'minshawi', id: 9, folder: 'audio-minshawi' },
  { key: 'minshawi-mujawwad', id: 8, folder: 'audio-minshawi-mujawwad' },
  { key: 'abdulbasit', id: 2, folder: 'audio-abdulbasit' },
  { key: 'abdulbasit-mujawwad', id: 1, folder: 'audio-abdulbasit-mujawwad' },
  { key: 'sudais', id: 3, folder: 'audio-sudais' },
  { key: 'shuraym', id: 10, folder: 'audio-shuraym' },
  { key: 'shatri', id: 4, folder: 'audio-shatri' },
  { key: 'rifai', id: 5, folder: 'audio-rifai' },
  { key: 'tablawi', id: 11, folder: 'audio-tablawi' },
];

const TAFSIR_CONFIG = [
  { id: 169, folder: 'tafsir', label: 'Ibn Kathir' },
  { id: 817, folder: 'tafsir-817', label: 'Tazkirul Quran' },
];

function updateMeta(updates) {
  let meta = {};
  try {
    if (fs.existsSync(META_PATH)) meta = JSON.parse(fs.readFileSync(META_PATH, 'utf8'));
  } catch {
    meta = {};
  }
  const now = new Date().toISOString();
  for (const key of updates) {
    meta[key] = now;
  }
  meta.lastUpdated = now;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2) + '\n');
}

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

function cleanScriptText(s) {
  return String(s || '')
    .replace(/[\uE000-\uF8FF\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function runBatched(concurrency, fn) {
  for (let start = 1; start <= 114; start += concurrency) {
    const ids = [];
    for (let id = start; id < start + concurrency && id <= 114; id++) ids.push(id);
    await Promise.all(ids.map(fn));
  }
}

async function syncQuran() {
  const surahsDir = path.join(DATA_DIR, 'surahs');
  fs.mkdirSync(surahsDir, { recursive: true });
  console.log('Fetching 114 chapters metadata...');
  const chapRes = await fetchJson(`${API_BASE}/chapters?language=en`);
  const chapters = (chapRes.chapters || []).map((c) => ({
    id: c.id,
    name: c.name_simple,
    arabic: c.name_arabic,
    meaning: c.translated_name?.name || '',
    place: c.revelation_place,
    versesCount: c.verses_count,
    bismillahPre: Boolean(c.bismillah_pre),
    revOrder: c.revelation_order,
  }));
  fs.writeFileSync(path.join(DATA_DIR, 'chapters.json'), JSON.stringify(chapters));

  let done = 0;
  await runBatched(8, async (id) => {
    const verses = [];
    let page = 1;
    while (true) {
      const data = await fetchJson(
        `${API_BASE}/verses/by_chapter/${id}?language=en&words=true&word_fields=text_uthmani,text_indopak,text_imlaei,text_uthmani_tajweed&translations=20&per_page=50&page=${page}`
      );
      for (const v of data.verses || []) {
        const words = (v.words || [])
          .filter((w) => w.char_type_name === 'word')
          .map((w) => ({
            a: cleanScriptText(w.text_uthmani || w.text),
            u: cleanScriptText(w.text_uthmani || w.text),
            i: cleanScriptText(w.text_indopak || w.text_uthmani),
            m: cleanScriptText(w.text_imlaei || w.text_uthmani),
            tj: cleanScriptText(w.text_uthmani_tajweed || w.text_uthmani),
            r: w.transliteration?.text || '',
            t: w.translation?.text || '',
          }));
        verses.push({
          n: v.verse_number,
          j: v.juz_number,
          p: v.page_number,
          tr: stripFootnotes(v.translations?.[0]?.text || ''),
          w: words,
        });
      }
      if (!data.pagination?.next_page) break;
      page = data.pagination.next_page;
    }
    fs.writeFileSync(path.join(surahsDir, `${id}.json`), JSON.stringify({ id, verses }));
    done++;
    if (done % 30 === 0 || done === 114) console.log(`surahs: ${done}/114`);
  });
  updateMeta(['chapters', 'surahs']);
}

async function syncRoots() {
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
    if (m && !rootMap.has(key)) rootMap.set(key, m[1]);
  }
  let attached = 0;
  for (let id = 1; id <= 114; id++) {
    const p = path.join(DATA_DIR, 'surahs', `${id}.json`);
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
  console.log(`Attached ${attached} Arabic roots.`);
  updateMeta(['roots']);
}

const EXTRA_TRANSLATIONS = [85, 149, 84, 22, 19, 203, 95];

async function syncTranslations(ids = EXTRA_TRANSLATIONS) {
  for (const trId of ids) {
    const folder = `tr${trId}`;
    const dir = path.join(DATA_DIR, folder);
    fs.mkdirSync(dir, { recursive: true });
    let done = 0;
    await runBatched(8, async (id) => {
      const map = {};
      let page = 1;
      while (true) {
        const data = await fetchJson(
          `${API_BASE}/verses/by_chapter/${id}?translations=${trId}&per_page=50&page=${page}`
        );
        for (const v of data.verses || []) {
          map[v.verse_number] = stripFootnotes(v.translations?.[0]?.text || '');
        }
        if (!data.pagination?.next_page) break;
        page = data.pagination.next_page;
      }
      fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(map));
      done++;
      if (done % 30 === 0 || done === 114) console.log(`${folder}: ${done}/114`);
    });
    updateMeta([folder]);
  }
}

async function syncTafsir() {
  for (const t of TAFSIR_CONFIG) {
    const dir = path.join(DATA_DIR, t.folder);
    fs.mkdirSync(dir, { recursive: true });
    let done = 0;
    await runBatched(6, async (id) => {
      const map = {};
      let page = 1;
      while (true) {
        const data = await fetchJson(
          `${API_BASE}/tafsirs/${t.id}/by_chapter/${id}?per_page=50&page=${page}`
        );
        for (const item of data.tafsirs || []) {
          const ayahNum = Number(String(item.verse_key || '').split(':')[1]);
          if (ayahNum) map[ayahNum] = stripTagsToParagraphs(item.text || '');
        }
        if (!data.pagination?.next_page) break;
        page = data.pagination.next_page;
      }
      fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(map));
      done++;
      if (done % 30 === 0 || done === 114) console.log(`${t.folder}: ${done}/114`);
    });
    updateMeta([t.folder]);
  }
}

async function syncInfo() {
  const dir = path.join(DATA_DIR, 'info');
  fs.mkdirSync(dir, { recursive: true });
  let done = 0;
  await runBatched(8, async (id) => {
    const data = await fetchJson(`${API_BASE}/chapters/${id}/info?language=en`);
    const ci = data.chapter_info || {};
    fs.writeFileSync(
      path.join(dir, `${id}.json`),
      JSON.stringify({
        short: stripTagsToParagraphs(ci.short_text || ''),
        text: stripTagsToParagraphs(ci.text || ''),
        source: ci.source || '',
      })
    );
    done++;
    if (done % 30 === 0 || done === 114) console.log(`info: ${done}/114`);
  });
  updateMeta(['info']);
}

async function syncRubs() {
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
  fs.writeFileSync(path.join(DATA_DIR, 'rubs.json'), JSON.stringify(rubStarts));
  console.log(`Saved ${Object.keys(rubStarts).length} Rub el-Hizb markers.`);
  updateMeta(['rubs']);
}

async function syncReciters() {
  for (const rec of RECITER_CONFIG) {
    const dir = path.join(DATA_DIR, rec.folder);
    fs.mkdirSync(dir, { recursive: true });
    let done = 0;
    await runBatched(8, async (ch) => {
      const data = await fetchJson(`${API_BASE}/chapter_recitations/${rec.id}/${ch}?segments=true`);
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
      if (done % 30 === 0 || done === 114) console.log(`${rec.folder}: ${done}/114`);
    });
    updateMeta([rec.folder]);
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const runAll = args.size === 0 || args.has('--all');
  if (runAll || args.has('--quran')) await syncQuran();
  if (runAll || args.has('--roots')) await syncRoots();
  if (runAll || args.has('--translations')) await syncTranslations();
  else if (args.has('--tr85')) await syncTranslations([85]);
  if (runAll || args.has('--tafsir')) await syncTafsir();
  if (runAll || args.has('--info')) await syncInfo();
  if (runAll || args.has('--rubs')) await syncRubs();
  if (runAll || args.has('--reciters')) await syncReciters();
  console.log('Sync complete! Updated public/data/meta.json.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
