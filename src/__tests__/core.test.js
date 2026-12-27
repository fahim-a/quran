import { describe, expect, it } from 'vitest';
import {
  formatSec,
  getVerseTranslation,
  normalizeArabic,
  pad3,
  resolveTafsirText,
  stripTashkeel,
  toArabicDigits,
} from '../utils/arabic';
import { getRecitationTranslit, renderTajweedHtml } from '../tajweed';
import { getJsonStorage, getStorage, removeStorage, setJsonStorage, setStorage } from '../utils/storage';
import { ARABIC_FONTS, RECITERS, SCRIPTS, TRANSLATIONS } from '../constants';

describe('arabic utilities', () => {
  it('strips tashkeel and converts alif wasla to plain alif', () => {
    expect(stripTashkeel('بِسْمِ ٱللَّهِ')).toBe('بسم الله');
  });

  it('normalizes hamza forms and alif maqsura for search', () => {
    expect(normalizeArabic('أَإِآٱلْهُدَىٰ')).toBe('اااالهدي');
  });

  it('converts numbers to Arabic-Indic digits and pads 3 digits', () => {
    expect(toArabicDigits(114)).toBe('١١٤');
    expect(pad3(2)).toBe('002');
    expect(pad3(114)).toBe('114');
  });

  it('formats seconds as m:ss', () => {
    expect(formatSec(0)).toBe('0:00');
    expect(formatSec(65)).toBe('1:05');
    expect(formatSec(-3)).toBe('0:00');
  });

  it('resolves direct and grouped tafsir entries', () => {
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
  });

  it('applies waqf ending on last word of verse', () => {
    const words = [
      { a: 'رَبِّ', r: 'rabbi' },
      { a: 'ٱلْعَالَمِينَ', r: "al-'ālamīna" },
    ];
    const last = getRecitationTranslit(words, 1);
    expect(last.adjusted).toBe(true);
    expect(last.text).toBe("al-'ālamīn");
  });
});

describe('safe storage wrapper', () => {
  it('handles missing localStorage gracefully in node', () => {
    expect(getStorage('missing', 'fallback')).toBe('fallback');
    expect(getJsonStorage('missing_json', { ok: true })).toEqual({ ok: true });
    expect(typeof setStorage('k', 'v')).toBe('boolean');
    expect(typeof setJsonStorage('k', { a: 1 })).toBe('boolean');
    expect(typeof removeStorage('k')).toBe('boolean');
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
