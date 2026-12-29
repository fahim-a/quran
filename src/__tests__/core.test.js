import { describe, expect, it } from 'vitest';
import {
  findHighlightRanges,
  formatSec,
  getVerseTranslation,
  normalizeArabic,
  normalizeLatin,
  normalizeSlug,
  pad3,
  resolveTafsirText,
  stripTashkeel,
  toArabicDigits,
} from '../utils/arabic';
import { getRecitationTranslit, renderTajweedHtml, TAJWEED_LEGEND } from '../tajweed';
import {
  clearAppStorage,
  getJsonStorage,
  getStorage,
  removeStorage,
  setJsonStorage,
  setStorage,
} from '../utils/storage';
import { ARABIC_FONTS, RECITERS, SCRIPTS, TRANSLATIONS } from '../constants';

describe('arabic utilities', () => {
  it('strips tashkeel and converts alif wasla to plain alif', () => {
    expect(stripTashkeel('بِسْمِ ٱللَّهِ')).toBe('بسم الله');
    expect(stripTashkeel('')).toBe('');
  });

  it('normalizes hamza forms and alif maqsura for search', () => {
    expect(normalizeArabic('أَإِآٱلْهُدَىٰ')).toBe('اااالهدي');
  });

  it('folds Latin macrons, dots, and glottal marks and maps highlight ranges accurately', () => {
    expect(normalizeLatin('Allāh · Qur’ān · Muḥammad · Kaʿbah')).toBe('allah · quran · muhammad · kabah');
    expect(normalizeSlug("Al-Ma'idah")).toBe('almaidah');
    expect(normalizeSlug('Ya-Sin')).toBe('yasin');

    const enSample = 'Rely upon Allāh and read the Qur’ān’s guidance.';
    const allahRanges = findHighlightRanges(enSample, 'allah', 'latin');
    expect(allahRanges).toEqual([[10, 15]]);
    expect(enSample.slice(...allahRanges[0])).toBe('Allāh');

    const quranRanges = findHighlightRanges(enSample, 'quran', 'latin');
    expect(enSample.slice(...quranRanges[0])).toBe('Qur’ān');

    const arSample = 'بسم الله الرحمن الرحيم';
    const arRanges = findHighlightRanges(arSample, 'بِسْمِ', 'arabic');
    expect(arSample.slice(...arRanges[0])).toBe('بسم');
  });

  it('converts numbers to Arabic-Indic digits and pads 3 digits', () => {
    expect(toArabicDigits(114)).toBe('١١٤');
    expect(toArabicDigits(0)).toBe('٠');
    expect(pad3(2)).toBe('002');
    expect(pad3(114)).toBe('114');
  });

  it('formats seconds as m:ss', () => {
    expect(formatSec(0)).toBe('0:00');
    expect(formatSec(65)).toBe('1:05');
    expect(formatSec(-3)).toBe('0:00');
  });

  it('resolves direct, grouped, and empty tafsir entries', () => {
    const map = { 1: 'Intro', 5: 'Grouped 3-5' };
    expect(resolveTafsirText(map, 1, '169')).toBe('Intro');
    expect(resolveTafsirText(map, 4, '817')).toContain('Grouped commentary — ayah 5');
    expect(resolveTafsirText(map, 4, '169')).toContain('Grouped commentary — ayah 1');
    expect(resolveTafsirText({}, 1, '169')).toBeNull();
  });

  it('picks the active verse translation (saheeh, alternate, both)', () => {
    const verse = { tr: 'Saheeh text' };
    expect(getVerseTranslation(verse, 'saheeh', 'Haleem text')).toBe('Saheeh text');
    expect(getVerseTranslation(verse, 'haleem', 'Haleem text')).toBe('Haleem text');
    expect(getVerseTranslation(verse, 'both', 'Haleem text')).toContain('Saheeh text');
    expect(getVerseTranslation(verse, 'both', 'Haleem text')).toContain('[Abdel Haleem] Haleem text');
    expect(getVerseTranslation(verse, 'haleem', null)).toBe('Saheeh text');
  });
});

describe('tajweed & recitation transliteration', () => {
  it('converts quran.com rule tags into safe spans and escapes unexpected HTML', () => {
    const html = renderTajweedHtml('<rule class=ghunnah>نَّ</rule><script>x</script>');
    expect(html).toContain('<span class="tj-ghunnah">نَّ</span>');
    expect(html).not.toContain('<script>');
    // Repeated call hits cache cleanly
    expect(renderTajweedHtml('<rule class=ghunnah>نَّ</rule><script>x</script>')).toBe(html);
  });

  it('applies sun-letter assimilation, idgham, iqlab, and waqf endings', () => {
    const sunVerse = [
      { a: 'ٱلشَّمْسُ', r: 'al-shamsu', tj: '<rule class=laam_shamsiyah>ل</rule>' },
      { a: 'وَالْقَمَرُ', r: 'wal-qamaru' },
    ];
    const sunWord = getRecitationTranslit(sunVerse, 0);
    expect(sunWord.adjusted).toBe(true);
    expect(sunWord.text).toBe('ash-shamsu');

    const iqlabVerse = [
      { a: 'مِنْ', r: 'min' },
      { a: 'بَعْدِ', r: "ba'di" },
    ];
    const iqlabWord = getRecitationTranslit(iqlabVerse, 0);
    expect(iqlabWord.adjusted).toBe(true);
    expect(iqlabWord.text).toBe('mim');

    const waqfVerse = [
      { a: 'رَبِّ', r: 'rabbi' },
      { a: 'ٱلْعَالَمِينَ', r: "al-'ālamīna" },
    ];
    const last = getRecitationTranslit(waqfVerse, 1);
    expect(last.adjusted).toBe(true);
    expect(last.text).toBe("al-'ālamīn");
    expect(TAJWEED_LEGEND.length).toBe(6);
  });
});

describe('safe storage wrapper', () => {
  it('reads, writes, parses JSON, handles corrupt JSON, and clears quran_* keys', () => {
    expect(getStorage('missing', 'fallback')).toBe('fallback');
    expect(setStorage('quran_test_key', 'abc')).toBe(true);
    expect(getStorage('quran_test_key')).toBe('abc');

    expect(setJsonStorage('quran_json', { a: 1 })).toBe(true);
    expect(getJsonStorage('quran_json', null)).toEqual({ a: 1 });

    localStorage.setItem('quran_bad_json', '{invalid');
    expect(getJsonStorage('quran_bad_json', { ok: true })).toEqual({ ok: true });

    localStorage.setItem('other_key', 'keep');
    localStorage.setItem('quran_bookmarks', '[{"id":"1:1"}]');
    localStorage.setItem('quran_notes', '{"1:1":"note"}');
    localStorage.setItem('quran_read_surahs', '[1]');
    localStorage.setItem('quran_riyad_bookmarks', '[1]');
    expect(clearAppStorage()).toBe(true);
    expect(getStorage('quran_test_key')).toBeNull();
    expect(getStorage('other_key')).toBe('keep');
    expect(getStorage('quran_bookmarks')).toBe('[{"id":"1:1"}]');
    expect(getStorage('quran_notes')).toBe('{"1:1":"note"}');
    expect(getStorage('quran_read_surahs')).toBe('[1]');
    expect(getStorage('quran_riyad_bookmarks')).toBe('[1]');
    localStorage.clear();

    expect(removeStorage('other_key')).toBe(true);
    expect(getStorage('other_key')).toBeNull();
  });
});

describe('constants integrity', () => {
  it('has expected reciters, translations, scripts, and fonts', () => {
    expect(Object.keys(RECITERS).length).toBe(12);
    expect(TRANSLATIONS.length).toBeGreaterThanOrEqual(8);
    expect(Object.keys(SCRIPTS)).toEqual(['uthmani', 'indopak', 'imlaei']);
    expect(Object.keys(ARABIC_FONTS)).toEqual(['amiri', 'scheherazade', 'noto', 'nastaliq']);
  });
});
