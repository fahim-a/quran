import { useCallback, useEffect, useState } from 'react';
import { getStorage, setStorage } from '../utils/storage';

const THEME_COLORS = {
  dark: '#111315',
  dusk: '#1c1814',
  sepia: '#f4ecd8',
  light: '#faf9f6',
};

export const ON_DEMAND_FONT_URLS = {
  amiri: 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&display=swap',
  noto: 'https://fonts.googleapis.com/css2?family=Noto+Naskh+Arabic:wght@400;600;700&display=swap',
  nastaliq: 'https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;700&display=swap',
};

function getInitialParam(key, fallback) {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has(key)) return params.get(key);
  } catch {
    // ignore
  }
  return fallback;
}

export function useReaderSettings() {
  const [theme, setTheme] = useState(() => {
    const saved = getStorage('quran_theme');
    if (saved === 'dark' || saved === 'dusk' || saved === 'sepia' || saved === 'light') return saved;
    return getStorage('quran_dark') === '0' ? 'light' : 'dusk';
  });
  const [scriptType, setScriptType] = useState(
    () => getInitialParam('script', null) || getStorage('quran_script') || 'uthmani'
  );
  const [arabicFont, setArabicFont] = useState(() => getStorage('quran_font') || 'scheherazade');
  const [arabicRem, setArabicRem] = useState(() => Number(getStorage('quran_arabic_rem')) || 2.8);
  const [arabicLineHeight, setArabicLineHeight] = useState(
    () => Number(getStorage('quran_line_height')) || 2.1
  );
  const [showTashkeel, setShowTashkeel] = useState(() => getStorage('quran_tashkeel') !== '0');
  const [showTajweed, setShowTajweed] = useState(() => getStorage('quran_tajweed') !== '0');
  const [connectedTranslit, setConnectedTranslit] = useState(
    () => getStorage('quran_recite') !== '0'
  );
  const [showTranslit, setShowTranslit] = useState(
    () => getStorage('quran_show_translit') !== '0'
  );
  const [showWordTrans, setShowWordTrans] = useState(
    () => getStorage('quran_show_wtrans') !== '0'
  );
  const [showVerseTrans, setShowVerseTrans] = useState(
    () => getStorage('quran_show_vtrans') !== '0'
  );
  const [translationSource, setTranslationSource] = useState(() => getStorage('quran_tr') || 'saheeh');
  const [tafsirSource, setTafsirSource] = useState(() => getStorage('quran_tafsir_src') || '169');
  const [tafsirSize, setTafsirSize] = useState(() => getStorage('quran_tafsir_size') || 'md');
  const [wordByWord, setWordByWord] = useState(() => {
    const qp = getInitialParam('wbw', null);
    if (qp !== null) return qp === '1';
    return getStorage('quran_wbw') === '1';
  });
  const [pageMode, setPageMode] = useState(() => getStorage('quran_page_mode') === '1');
  const [splitView, setSplitView] = useState(() => getStorage('quran_split') === '1');
  const [focusMode, setFocusMode] = useState(() => getStorage('quran_focus') === '1');
  const [singleVerseMode, setSingleVerseMode] = useState(
    () => getStorage('quran_single_verse') === '1'
  );
  const [printMode, setPrintMode] = useState(() => getStorage('quran_print') || 'standard');
  const [navMode, setNavMode] = useState(() => getStorage('quran_nav') || 'surahs');
  const [surahSort, setSurahSort] = useState(() => getStorage('quran_sort') || 'mushaf');
  const [optionsOpen, setOptionsOpen] = useState(() => getStorage('quran_opts') === '1');
  const [reciter, setReciter] = useState(() => getStorage('quran_reciter') || 'alafasy');
  const [playbackRate, setPlaybackRate] = useState(() => Number(getStorage('quran_speed')) || 1);
  const [repeatMode, setRepeatMode] = useState(() => {
    const raw = getStorage('quran_repeat');
    if (raw !== null && ['0', '1', '3', '5'].includes(raw)) return Number(raw);
    return getStorage('quran_loop') === '1' ? 0 : 1;
  });
  const [recitePauseSec, setRecitePauseSec] = useState(
    () => Number(getStorage('quran_pause_sec')) || 0
  );
  const [autoAdvance, setAutoAdvance] = useState(() => getStorage('quran_autonext') === '1');

  useEffect(() => {
    setStorage('quran_theme', theme);
    setStorage('quran_dark', theme === 'dark' ? '1' : '0');
    const bgColor = THEME_COLORS[theme] || THEME_COLORS.dark;
    if (typeof document !== 'undefined') {
      document.body.style.backgroundColor = bgColor;
      document.documentElement.style.colorScheme =
        theme === 'light' || theme === 'sepia' ? 'light' : 'dark';
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', bgColor);
    }
  }, [theme]);

  useEffect(() => {
    const url = ON_DEMAND_FONT_URLS[arabicFont];
    if (!url) return;
    const id = `font-link-${arabicFont}`;
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href = url;
      document.head.appendChild(link);
    }
  }, [arabicFont]);

  useEffect(() => { setStorage('quran_arabic_rem', String(arabicRem)); }, [arabicRem]);
  useEffect(() => { setStorage('quran_line_height', String(arabicLineHeight)); }, [arabicLineHeight]);
  useEffect(() => { setStorage('quran_script', scriptType); }, [scriptType]);
  useEffect(() => { setStorage('quran_font', arabicFont); }, [arabicFont]);
  useEffect(() => { setStorage('quran_tashkeel', showTashkeel ? '1' : '0'); }, [showTashkeel]);
  useEffect(() => { setStorage('quran_tajweed', showTajweed ? '1' : '0'); }, [showTajweed]);
  useEffect(() => { setStorage('quran_recite', connectedTranslit ? '1' : '0'); }, [connectedTranslit]);
  useEffect(() => { setStorage('quran_show_translit', showTranslit ? '1' : '0'); }, [showTranslit]);
  useEffect(() => { setStorage('quran_show_wtrans', showWordTrans ? '1' : '0'); }, [showWordTrans]);
  useEffect(() => { setStorage('quran_show_vtrans', showVerseTrans ? '1' : '0'); }, [showVerseTrans]);
  useEffect(() => { setStorage('quran_tr', translationSource); }, [translationSource]);
  useEffect(() => { setStorage('quran_tafsir_src', tafsirSource); }, [tafsirSource]);
  useEffect(() => { setStorage('quran_tafsir_size', tafsirSize); }, [tafsirSize]);
  useEffect(() => { setStorage('quran_wbw', wordByWord ? '1' : '0'); }, [wordByWord]);
  useEffect(() => { setStorage('quran_page_mode', pageMode ? '1' : '0'); }, [pageMode]);
  useEffect(() => { setStorage('quran_split', splitView ? '1' : '0'); }, [splitView]);
  useEffect(() => { setStorage('quran_focus', focusMode ? '1' : '0'); }, [focusMode]);
  useEffect(() => { setStorage('quran_single_verse', singleVerseMode ? '1' : '0'); }, [singleVerseMode]);
  useEffect(() => { setStorage('quran_print', printMode); }, [printMode]);
  useEffect(() => { setStorage('quran_nav', navMode); }, [navMode]);
  useEffect(() => { setStorage('quran_sort', surahSort); }, [surahSort]);
  useEffect(() => { setStorage('quran_opts', optionsOpen ? '1' : '0'); }, [optionsOpen]);
  useEffect(() => { setStorage('quran_reciter', reciter); }, [reciter]);
  useEffect(() => { setStorage('quran_speed', String(playbackRate)); }, [playbackRate]);
  useEffect(() => { setStorage('quran_repeat', String(repeatMode)); }, [repeatMode]);
  useEffect(() => { setStorage('quran_pause_sec', String(recitePauseSec)); }, [recitePauseSec]);
  useEffect(() => { setStorage('quran_autonext', autoAdvance ? '1' : '0'); }, [autoAdvance]);

  const handleSelectViewMode = useCallback((mode) => {
    if (mode === 'continuous') {
      setWordByWord(false);
      setSingleVerseMode(false);
      setPageMode(false);
    } else if (mode === 'wbw') {
      setWordByWord(true);
      setSingleVerseMode(false);
      setPageMode(false);
      setSplitView(false);
    } else if (mode === 'single') {
      setSingleVerseMode(true);
      setPageMode(false);
      setSplitView(false);
    } else if (mode === 'page') {
      setPageMode(true);
      setSingleVerseMode(false);
      setWordByWord(false);
    }
  }, []);

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((m) => (m === 1 ? 3 : m === 3 ? 5 : m === 5 ? 0 : 1));
  }, []);

  const resetDefaults = useCallback((onResetExtra) => {
    setTheme('dusk');
    setWordByWord(false);
    setShowVerseTrans(true);
    setShowTashkeel(true);
    setShowTajweed(true);
    setShowTranslit(true);
    setConnectedTranslit(true);
    setShowWordTrans(true);
    setPageMode(false);
    setSplitView(false);
    setFocusMode(false);
    setSingleVerseMode(false);
    setScriptType('uthmani');
    setArabicFont('scheherazade');
    setArabicRem(2.8);
    setArabicLineHeight(2.1);
    setTranslationSource('saheeh');
    setTafsirSource('169');
    setTafsirSize('md');
    setReciter('alafasy');
    setPlaybackRate(1);
    setRepeatMode(1);
    setRecitePauseSec(0);
    setAutoAdvance(false);
    setPrintMode('standard');
    if (onResetExtra) onResetExtra();
  }, []);

  return {
    theme, setTheme,
    scriptType, setScriptType,
    arabicFont, setArabicFont,
    arabicRem, setArabicRem,
    arabicLineHeight, setArabicLineHeight,
    showTashkeel, setShowTashkeel,
    showTajweed, setShowTajweed,
    connectedTranslit, setConnectedTranslit,
    showTranslit, setShowTranslit,
    showWordTrans, setShowWordTrans,
    showVerseTrans, setShowVerseTrans,
    translationSource, setTranslationSource,
    tafsirSource, setTafsirSource,
    tafsirSize, setTafsirSize,
    wordByWord, setWordByWord,
    pageMode, setPageMode,
    splitView, setSplitView,
    focusMode, setFocusMode,
    singleVerseMode, setSingleVerseMode,
    printMode, setPrintMode,
    navMode, setNavMode,
    surahSort, setSurahSort,
    optionsOpen, setOptionsOpen,
    reciter, setReciter,
    playbackRate, setPlaybackRate,
    repeatMode, setRepeatMode,
    recitePauseSec, setRecitePauseSec,
    autoAdvance, setAutoAdvance,
    handleSelectViewMode,
    cycleRepeatMode,
    resetDefaults,
  };
}
