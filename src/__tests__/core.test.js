import { describe, expect, it, vi } from 'vitest';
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
import { downloadAyahCard } from '../utils/shareCard';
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
    // Skips empty-string keys (e.g. Surah 96:6-19 where 7..19 are "")
    expect(resolveTafsirText({ 6: 'Commentary 6-19', 18: '', 19: '' }, 19, '169')).toContain(
      'Grouped commentary — ayah 6'
    );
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

describe('tajweed & arabic edge branches', () => {
  it('handles all idgham letters, waqf endings, and non-matching sun letters', () => {
    expect(getRecitationTranslit([{ a: 'x', r: '' }], 0)).toEqual({
      text: '',
      adjusted: false,
      note: '',
    });
    expect(
      getRecitationTranslit(
        [{ a: 'الْقَمَرُ', r: 'bad-prefix', tj: '<rule class=laam_shamsiyah>ل</rule>' }],
        0
      ).adjusted
    ).toBe(false);
    expect(
      getRecitationTranslit(
        [
          { a: 'الْبَابُ', r: 'al-babu', tj: '<rule class=laam_shamsiyah>ل</rule>' },
          { a: 'بَابٌ', r: 'babun' },
        ],
        0
      ).adjusted
    ).toBe(false);

    expect(getRecitationTranslit([{ a: 'مِنْ', r: 'min' }, { a: 'لَدُنْهُ', r: 'ladunhu' }], 0).text).toBe('mil');
    expect(getRecitationTranslit([{ a: 'مِنْ', r: 'min' }, { a: 'رَبِّهِمْ', r: 'rabbihim' }], 0).text).toBe('mir');
    expect(getRecitationTranslit([{ a: 'مِنْ', r: 'min' }, { a: 'مَاءٍ', r: "mā'in" }], 0).text).toBe('mim');
    expect(getRecitationTranslit([{ a: 'مِنْ', r: 'min' }, { a: 'وَلِيٍّ', r: 'waliyyin' }], 0).text).toBe('miw');
    expect(getRecitationTranslit([{ a: 'مِنْ', r: 'min' }, { a: 'يَوْمٍ', r: 'yawmin' }], 0).text).toBe('miy');

    expect(getRecitationTranslit([{ a: 'رَحْمَةٌ', r: 'raḥmatun' }], 0).text).toBe('raḥmah');
    expect(getRecitationTranslit([{ a: 'عَلِيمًا', r: 'ʿalīman' }], 0).text).toBe('ʿalīmā');

    expect(findHighlightRanges('abc', '', 'latin')).toEqual([]);
    expect(findHighlightRanges('', 'abc', 'latin')).toEqual([]);
    expect(findHighlightRanges('aaa', 'aa', 'latin')).toEqual([[0, 2]]);
  });
});

describe('storage error & clearAll branches', () => {
  it('catches storage exceptions and clears user keys when preserveUserData is false', () => {
    localStorage.setItem('quran_bookmarks', '[{"id":"1:1"}]');
    localStorage.setItem('quran_tmp', '1');
    expect(clearAppStorage(false)).toBe(true);
    expect(localStorage.getItem('quran_bookmarks')).toBeNull();
    expect(localStorage.getItem('quran_tmp')).toBeNull();

    localStorage.setItem('quran_tmp', '1');
    const getSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    const remSpy = vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const keySpy = vi.spyOn(Storage.prototype, 'key').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(getStorage('k', 'fb')).toBe('fb');
    expect(setStorage('k', 'v')).toBe(false);
    expect(removeStorage('k')).toBe(false);
    expect(getJsonStorage('k', { a: 1 })).toEqual({ a: 1 });
    expect(setJsonStorage('k', { a: 1 })).toBe(false);
    expect(clearAppStorage(true)).toBe(false);

    getSpy.mockRestore();
    setSpy.mockRestore();
    remSpy.mockRestore();
    keySpy.mockRestore();
  });
});

describe('shareCard canvas export', () => {
  it('renders and triggers download across themes, line wrapping, and missing context', async () => {
    const origFonts = document.fonts;
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { ready: Promise.reject(new Error('font err')) },
    });

    const ctxMock = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 0,
      font: '',
      textAlign: '',
      direction: 'ltr',
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      fillText: vi.fn(),
      measureText: vi.fn((txt) => ({ width: txt.length * 120 })),
    };
    const clickSpy = vi.fn();
    const origCreate = document.createElement.bind(document);
    const createSpy = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ctxMock,
          toDataURL: () => 'data:image/png;base64,abc',
        };
      }
      if (tag === 'a') {
        return { download: '', href: '', click: clickSpy };
      }
      return origCreate(tag);
    });

    await downloadAyahCard({
      verse: {
        n: 2,
        tr: 'word1 word2 word3 word4 word5 word6 word7 word8 word9 word10',
        w: [
          { u: 'بِسْمِ' },
          { u: 'اللَّهِ' },
          { u: 'الرَّحْمَٰنِ' },
          { u: 'الرَّحِيمِ' },
          { u: 'الْحَمْدُ' },
          { u: 'لِلَّهِ' },
        ],
      },
      surahId: 1,
      chName: 'Al-Fatihah',
      activeScript: { key: 'u' },
      showTashkeel: false,
      theme: 'sepia',
    });

    expect(ctxMock.fillRect).toHaveBeenCalled();
    expect(clickSpy).toHaveBeenCalled();

    createSpy.mockImplementationOnce(() => ({
      width: 0,
      height: 0,
      getContext: () => null,
    }));
    await downloadAyahCard({
      verse: { n: 1, tr: 'hi', w: [{ a: 'ا' }] },
      surahId: 1,
      chName: 'Al-Fatihah',
      activeScript: { key: 'u' },
      showTashkeel: true,
      theme: 'unknown',
    });

    createSpy.mockRestore();
    Object.defineProperty(document, 'fonts', { configurable: true, value: origFonts });
  });
});
