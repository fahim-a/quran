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
    .filter((n) => !Number.isNaN(n))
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
