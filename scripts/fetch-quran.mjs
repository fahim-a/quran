import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('public', 'data');
const surahsDir = path.join(outDir, 'surahs');
fs.mkdirSync(surahsDir, { recursive: true });

const API_BASE = 'https://api.quran.com/api/v4';

function stripFootnotes(html) {
  return String(html || '')
    .replace(/<sup[^>]*>[\s\S]*?<\/sup>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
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

function cleanScriptText(s) {
  return String(s || '')
    .replace(/[\uE000-\uF8FF\uFEFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchChapterVerses(chapterId) {
  const verses = [];
  let page = 1;
  while (true) {
    const url = `${API_BASE}/verses/by_chapter/${chapterId}?language=en&words=true&word_fields=text_uthmani,text_indopak,text_imlaei,text_uthmani_tajweed&translations=20&per_page=50&page=${page}`;
    const data = await fetchJson(url);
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
  return verses;
}

async function main() {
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
  }));

  fs.writeFileSync(path.join(outDir, 'chapters.json'), JSON.stringify(chapters));
  console.log(`Saved ${chapters.length} chapters to public/data/chapters.json`);

  const CONCURRENCY = 8;
  let completed = 0;
  let totalVerses = 0;
  let totalWords = 0;

  for (let i = 0; i < chapters.length; i += CONCURRENCY) {
    const batch = chapters.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (ch) => {
        const outFile = path.join(surahsDir, `${ch.id}.json`);
        const verses = await fetchChapterVerses(ch.id);
        fs.writeFileSync(outFile, JSON.stringify({ id: ch.id, verses }));
        completed++;
        totalVerses += verses.length;
        for (const v of verses) totalWords += v.w.length;
        if (completed % 15 === 0 || completed === chapters.length) {
          console.log(`Progress: ${completed}/${chapters.length} surahs (${totalVerses} ayat, ${totalWords} words)`);
        }
      })
    );
  }

  console.log(`Done! ${chapters.length} surahs, ${totalVerses} ayat, ${totalWords} words saved.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
