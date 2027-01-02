import { ARABIC_DIGITS } from '../constants';

export function stripTashkeel(text) {
  return String(text || '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g, '')
    .replace(/\u0671/g, '\u0627');
}

export function normalizeArabic(text) {
  return stripTashkeel(text)
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647');
}

export function normalizeLatin(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[ʿʾ’‘'`]/g, '')
    .toLowerCase();
}

export function normalizeSlug(text) {
  return normalizeLatin(text).replace(/[^a-z0-9]+/g, '');
}

const AR_DIACRITIC_RE =
  /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/;

export function findHighlightRanges(text, query, mode = 'latin') {
  const raw = String(text || '');
  const qRaw = String(query || '').trim();
  if (!raw || !qRaw) return [];

  const isArabic = mode === 'arabic';
  const normQ = isArabic ? normalizeArabic(qRaw) : normalizeLatin(qRaw);
  if (!normQ || (!isArabic && normQ.length < 2)) return [];

  const normChars = [];
  const origStarts = [];
  const origEnds = [];

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (isArabic) {
      if (AR_DIACRITIC_RE.test(ch)) {
        if (origEnds.length > 0) origEnds[origEnds.length - 1] = i + 1;
        continue;
      }
      const mapped = ch
        .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
        .replace(/\u0649/g, '\u064A')
        .replace(/\u0629/g, '\u0647');
      normChars.push(mapped);
      origStarts.push(i);
      origEnds.push(i + 1);
    } else {
      if (/[\u0300-\u036f]/.test(ch)) {
        if (origEnds.length > 0) origEnds[origEnds.length - 1] = i + 1;
        continue;
      }
      if (/[ʿʾ’‘'`]/.test(ch)) continue;
      const folded = ch
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
      for (let k = 0; k < folded.length; k += 1) {
        normChars.push(folded[k]);
        origStarts.push(i);
        origEnds.push(i + 1);
      }
    }
  }

  const normStr = normChars.join('');
  const ranges = [];
  let pos = 0;
  while (pos <= normStr.length - normQ.length) {
    const idx = normStr.indexOf(normQ, pos);
    if (idx === -1) break;
    const start = origStarts[idx];
    const end = origEnds[idx + normQ.length - 1];
    if (ranges.length > 0 && start <= ranges[ranges.length - 1][1]) {
      ranges[ranges.length - 1][1] = Math.max(ranges[ranges.length - 1][1], end);
    } else {
      ranges.push([start, end]);
    }
    pos = idx + normQ.length;
  }
  return ranges;
}

export function toArabicDigits(num) {
  return String(num)
    .split('')
    .map((d) => ARABIC_DIGITS[Number(d)] || d)
    .join('');
}

export function pad3(num) {
  return String(num).padStart(3, '0');
}

export function formatSec(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}

export function resolveTafsirText(map, ayahNum, source) {
  const keys = Object.keys(map || {});
  if (keys.length === 0) return null;
  if (map[ayahNum]) return map[ayahNum];
  const nums = keys
    .map(Number)
    .filter((n) => !Number.isNaN(n) && Boolean(map[n]))
    .sort((a, b) => a - b);
  if (nums.length === 0) return 'No tafsīr entry found for this surah.';
  const match =
    source === '817'
      ? nums.find((n) => n >= ayahNum) ?? nums[nums.length - 1]
      : [...nums].reverse().find((n) => n <= ayahNum) ?? nums[0];
  return map[match]
    ? `(Grouped commentary — ayah ${match})\n\n${map[match]}`
    : 'No tafsīr entry found for this ayah.';
}

export function getVerseTranslation(verse, translationSource, altTrText) {
  if (translationSource === 'both' && altTrText) {
    return `${verse?.tr || ''}\n\n[Abdel Haleem] ${altTrText}`;
  }
  if (translationSource && translationSource !== 'saheeh' && altTrText) {
    return altTrText;
  }
  return verse?.tr || '';
}
