import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getRecitationTranslit, renderTajweedHtml } from './tajweed';
import {
  ARABIC_FONTS,
  CURATED_DAILY,
  ICONS,
  MUQATTAAT,
  RECITERS,
  SAJDAH_AYAHS,
  SCRIPTS,
  TRANSLATIONS,
  TRANSLIT_JUMPS,
} from './constants';
import { normalizeArabic, pad3, resolveTafsirText, stripTashkeel, toArabicDigits } from './utils/arabic';
import { downloadAyahCard } from './utils/shareCard';
import { Icon } from './components/Icon';
import { VerseCard } from './components/VerseCard';
import { OptionsPanel } from './components/OptionsPanel';
import { Sidebar } from './components/Sidebar';
import { SearchModal } from './components/SearchModal';
import { HelpModal } from './components/HelpModal';
import { LearnModal } from './components/LearnModal';
import { MiniPlayer } from './components/MiniPlayer';
import { MushafLogo } from './components/MushafLogo';

function getInitialRoute() {
  try {
    const params = new URLSearchParams(window.location.search);
    const qs = Number(params.get('s'));
    const qa = Number(params.get('a'));
    if (qs >= 1 && qs <= 114) {
      return { s: qs, n: qa >= 1 ? qa : null };
    }
  } catch {
    // ignore
  }
  const hash = window.location.hash.replace(/^#/, '');
  const m = hash.match(/^(\d{1,3})(?::(\d{1,3}))?/);
  if (m) {
    const s = Number(m[1]);
    const n = m[2] ? Number(m[2]) : null;
    if (s >= 1 && s <= 114) return { s, n };
  }
  const saved = Number(localStorage.getItem('quran_last_surah'));
  if (saved >= 1 && saved <= 114) {
    const savedAyah = Number(localStorage.getItem('quran_last_ayah'));
    return { s: saved, n: savedAyah >= 1 ? savedAyah : null };
  }
  return { s: 1, n: null };
}

function getInitialParam(key, fallback) {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has(key)) return params.get(key);
  } catch {
    // ignore
  }
  return fallback;
}

export default function App() {
  const initialRoute = useMemo(() => getInitialRoute(), []);
  const [chapters, setChapters] = useState([]);
  const [juzs, setJuzs] = useState([]);
  const [mushafPages, setMushafPages] = useState([]);
  const [rubsMap, setRubsMap] = useState({});
  const [rukusMap, setRukusMap] = useState({});
  const [tafsirSize, setTafsirSize] = useState(
    () => localStorage.getItem('quran_tafsir_size') || 'md'
  );
  const [notesMap, setNotesMap] = useState(() => {
    try {
      const raw = localStorage.getItem('quran_notes');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });
  const [openNoteAyah, setOpenNoteAyah] = useState(null);
  const [abLoop, setAbLoop] = useState(null);
  const [navMode, setNavMode] = useState(() => localStorage.getItem('quran_nav') || 'surahs');
  const [surahSort, setSurahSort] = useState(() => localStorage.getItem('quran_sort') || 'mushaf');
  const [printMode, setPrintMode] = useState(() => localStorage.getItem('quran_print') || 'standard');
  const [previewReciter, setPreviewReciter] = useState(null);
  const [expandedJuz, setExpandedJuz] = useState(() => new Set([1]));
  const [surahId, setSurahId] = useState(initialRoute.s);
  const [pageMode, setPageMode] = useState(() => localStorage.getItem('quran_page_mode') === '1');
  const [activePage, setActivePage] = useState(1);
  const [splitView, setSplitView] = useState(() => localStorage.getItem('quran_split') === '1');
  const [focusMode, setFocusMode] = useState(() => localStorage.getItem('quran_focus') === '1');
  const [singleVerseMode, setSingleVerseMode] = useState(
    () => localStorage.getItem('quran_single_verse') === '1'
  );
  const [quickAyahInput, setQuickAyahInput] = useState('');
  const [singleVerseNum, setSingleVerseNum] = useState(initialRoute.n || 1);
  const [helpOpen, setHelpOpen] = useState(false);
  const [learnOpen, setLearnOpen] = useState(false);
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [optionsOpen, setOptionsOpen] = useState(() => localStorage.getItem('quran_opts') === '1');
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [openShareAyah, setOpenShareAyah] = useState(null);

  const [showTranslit, setShowTranslit] = useState(true);
  const [showWordTrans, setShowWordTrans] = useState(true);
  const [showVerseTrans, setShowVerseTrans] = useState(true);
  const [wordByWord, setWordByWord] = useState(() => {
    const qp = getInitialParam('wbw', null);
    if (qp !== null) return qp === '1';
    return localStorage.getItem('quran_wbw') === '1';
  });
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('quran_theme');
    if (saved === 'dark' || saved === 'dusk' || saved === 'sepia' || saved === 'light') return saved;
    return localStorage.getItem('quran_dark') === '0' ? 'light' : 'dark';
  });
  const [topbarMinimized, setTopbarMinimized] = useState(false);
  const [arabicRem, setArabicRem] = useState(
    () => Number(localStorage.getItem('quran_arabic_rem')) || 2.8
  );
  const [arabicLineHeight, setArabicLineHeight] = useState(
    () => Number(localStorage.getItem('quran_line_height')) || 2.1
  );
  const [scriptType, setScriptType] = useState(
    () => getInitialParam('script', null) || localStorage.getItem('quran_script') || 'uthmani'
  );
  const [arabicFont, setArabicFont] = useState(
    () => localStorage.getItem('quran_font') || 'scheherazade'
  );
  const [showTashkeel, setShowTashkeel] = useState(() => localStorage.getItem('quran_tashkeel') !== '0');
  const [showTajweed, setShowTajweed] = useState(() => localStorage.getItem('quran_tajweed') !== '0');
  const [connectedTranslit, setConnectedTranslit] = useState(
    () => localStorage.getItem('quran_recite') !== '0'
  );
  const [reciter, setReciter] = useState(() => localStorage.getItem('quran_reciter') || 'alafasy');
  const [playbackRate, setPlaybackRate] = useState(
    () => Number(localStorage.getItem('quran_speed')) || 1
  );
  const [repeatMode, setRepeatMode] = useState(() => {
    const raw = localStorage.getItem('quran_repeat');
    if (raw !== null && ['0', '1', '3', '5'].includes(raw)) return Number(raw);
    return localStorage.getItem('quran_loop') === '1' ? 0 : 1;
  });
  const [recitePauseSec, setRecitePauseSec] = useState(
    () => Number(localStorage.getItem('quran_pause_sec')) || 0
  );
  const [visibleMeta, setVisibleMeta] = useState({ n: 1, j: 1, p: 1 });
  const [peekWordKey, setPeekWordKey] = useState(null);
  const [translationSource, setTranslationSource] = useState(
    () => localStorage.getItem('quran_tr') || 'saheeh'
  );
  const [altTrMap, setAltTrMap] = useState({});
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoExpanded, setInfoExpanded] = useState(false);
  const [surahInfo, setSurahInfo] = useState(null);
  const [openTafsirAyah, setOpenTafsirAyah] = useState(null);
  const [tafsirSource, setTafsirSource] = useState(
    () => localStorage.getItem('quran_tafsir_src') || '169'
  );
  const [tafsirMap, setTafsirMap] = useState({});
  const [tafsir817Map, setTafsir817Map] = useState({});
  const [autoAdvance, setAutoAdvance] = useState(() => localStorage.getItem('quran_autonext') === '1');
  const [sleepMode, setSleepMode] = useState('off');
  const [sleepDeadline, setSleepDeadline] = useState(null);
  const [audioProgress, setAudioProgress] = useState({ current: 0, duration: 0 });
  const progressBarRef = useRef(null);
  const [offlineStatus, setOfflineStatus] = useState(() =>
    localStorage.getItem('quran_offline_ready') === '1' ? 'ready' : 'idle'
  );
  const [offlineProgress, setOfflineProgress] = useState({ done: 0, total: 0 });
  const [readSurahs, setReadSurahs] = useState(() => {
    try {
      const raw = localStorage.getItem('quran_read_surahs');
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  });
  const [activeWordKey, setActiveWordKey] = useState(null);
  const [inspectedWord, setInspectedWord] = useState(null);
  const [copiedAyah, setCopiedAyah] = useState(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [playingKey, setPlayingKey] = useState(null);
  const [audioPaused, setAudioPaused] = useState(false);
  const [audioBuffering, setAudioBuffering] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState('off');
  const [activeAudioWord, setActiveAudioWord] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [fullQuery, setFullQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState(null);
  const [rootsIndex, setRootsIndex] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const rawList = localStorage.getItem('quran_bookmarks');
      if (rawList) return JSON.parse(rawList);
      const legacy = localStorage.getItem('quran_bookmark');
      if (legacy) {
        const b = JSON.parse(legacy);
        if (b?.s && b?.n) return [{ id: `${b.s}:${b.n}`, s: b.s, n: b.n, label: `Ayah ${b.s}:${b.n}` }];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const surahCacheRef = useRef(new Map());
  const audioCacheRef = useRef(new Map());
  const altTrCacheRef = useRef(new Map());
  const infoCacheRef = useRef(new Map());
  const tafsirCacheRef = useRef(new Map());
  const tafsir817CacheRef = useRef(new Map());
  const repeatModeRef = useRef(repeatMode);
  const repeatDoneRef = useRef(0);
  const recitePauseRef = useRef(recitePauseSec);
  const recitePauseTimerRef = useRef(null);
  const abLoopRef = useRef(abLoop);
  const playingKeyRef = useRef(playingKey);
  const activeAudioWordRef = useRef(activeAudioWord);
  const currentVisibleAyahRef = useRef(initialRoute.n || 1);
  const modeMountedRef = useRef(false);
  const peekTimerRef = useRef(null);
  const swipeStartRef = useRef(null);
  const playbackRateRef = useRef(playbackRate);
  const autoAdvanceRef = useRef(autoAdvance);
  const sleepModeRef = useRef(sleepMode);
  const sleepDeadlineRef = useRef(sleepDeadline);
  const pendingAutoPlayRef = useRef(null);
  const pendingAyahRef = useRef(initialRoute.n);
  const searchInputRef = useRef(null);
  const fullSearchInputRef = useRef(null);
  const audioRef = useRef(null);
  const rafRef = useRef(null);
  const tickFnRef = useRef(null);
  const scale = useMemo(
    () => ({
      arabic: `${arabicRem}rem`,
      translit: `${Math.max(0.75, Math.min(1.08, arabicRem * 0.34)).toFixed(2)}rem`,
      trans: `${Math.max(0.72, Math.min(0.98, arabicRem * 0.31)).toFixed(2)}rem`,
    }),
    [arabicRem]
  );
  const activeScript = SCRIPTS[scriptType] || SCRIPTS.uthmani;
  const activeFontFamily = (ARABIC_FONTS[arabicFont] || ARABIC_FONTS.amiri).family;

  useEffect(() => {
    localStorage.setItem('quran_theme', theme);
    localStorage.setItem('quran_dark', theme === 'dark' ? '1' : '0');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        'content',
        theme === 'sepia'
          ? '#f4ecd8'
          : theme === 'dusk'
            ? '#1c1814'
            : theme === 'light'
              ? '#faf9f6'
              : '#111315'
      );
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('quran_arabic_rem', String(arabicRem));
  }, [arabicRem]);

  useEffect(() => {
    localStorage.setItem('quran_line_height', String(arabicLineHeight));
  }, [arabicLineHeight]);

  useEffect(() => {
    localStorage.setItem('quran_script', scriptType);
  }, [scriptType]);

  useEffect(() => {
    localStorage.setItem('quran_font', arabicFont);
  }, [arabicFont]);

  useEffect(() => {
    localStorage.setItem('quran_tashkeel', showTashkeel ? '1' : '0');
  }, [showTashkeel]);

  useEffect(() => {
    localStorage.setItem('quran_tajweed', showTajweed ? '1' : '0');
  }, [showTajweed]);

  useEffect(() => {
    localStorage.setItem('quran_recite', connectedTranslit ? '1' : '0');
  }, [connectedTranslit]);

  useEffect(() => {
    localStorage.setItem('quran_reciter', reciter);
    const curKey = playingKeyRef.current;
    if (curKey && (curKey.startsWith('surah:') || curKey.startsWith('ayah:'))) {
      const parts = curKey.split(':');
      const s = activeAudioWordRef.current?.s || Number(parts[1]) || surahId;
      const n = activeAudioWordRef.current?.n || Number(parts[2]) || 1;
      setPreviewReciter(null);
      if (curKey.startsWith('surah:')) playFullSurah(s, n, reciter);
      else playSyncedAyah(s, n, reciter);
    } else {
      stopAudio();
    }
  }, [reciter]);

  useEffect(() => {
    abLoopRef.current = abLoop;
  }, [abLoop]);

  useEffect(() => {
    playingKeyRef.current = playingKey;
  }, [playingKey]);

  useEffect(() => {
    activeAudioWordRef.current = activeAudioWord;
  }, [activeAudioWord]);

  useEffect(() => {
    localStorage.setItem('quran_tafsir_size', tafsirSize);
  }, [tafsirSize]);

  useEffect(() => {
    try {
      localStorage.setItem('quran_notes', JSON.stringify(notesMap));
    } catch {
      // ignore storage quota errors
    }
  }, [notesMap]);

  useEffect(() => {
    localStorage.setItem('quran_speed', String(playbackRate));
    playbackRateRef.current = playbackRate;
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    localStorage.setItem('quran_repeat', String(repeatMode));
    repeatModeRef.current = repeatMode;
  }, [repeatMode]);

  useEffect(() => {
    localStorage.setItem('quran_pause_sec', String(recitePauseSec));
    recitePauseRef.current = recitePauseSec;
  }, [recitePauseSec]);

  useEffect(() => {
    if (!verses.length) return;
    setVisibleMeta({ n: verses[0].n, j: verses[0].j, p: verses[0].p });
    if (typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((en) => en.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const el = visible[0].target;
          const n = Number(el.dataset.ayah);
          const j = Number(el.dataset.juz);
          const p = Number(el.dataset.page);
          if (n) {
            currentVisibleAyahRef.current = n;
            localStorage.setItem('quran_last_ayah', String(n));
            setVisibleMeta({ n, j: j || 1, p: p || 1 });
          }
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
    );
    document.querySelectorAll('[data-ayah]').forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [verses, wordByWord, splitView, singleVerseMode]);

  useEffect(() => {
    if (!modeMountedRef.current) {
      modeMountedRef.current = true;
      return;
    }
    const targetAyah = currentVisibleAyahRef.current;
    if (!targetAyah || singleVerseMode) return;
    requestAnimationFrame(() => {
      const el = document.getElementById(`ayah-${surahId}-${targetAyah}`);
      if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
    });
  }, [wordByWord, splitView, showTashkeel]);

  const cycleRepeatMode = useCallback(() => {
    setRepeatMode((m) => (m === 1 ? 3 : m === 3 ? 5 : m === 5 ? 0 : 1));
  }, []);

  useEffect(() => {
    localStorage.setItem('quran_tr', translationSource);
  }, [translationSource]);

  useEffect(() => {
    localStorage.setItem('quran_read_surahs', JSON.stringify([...readSurahs]));
  }, [readSurahs]);

  useEffect(() => {
    const trCfg = TRANSLATIONS.find((t) => t.id === translationSource);
    const folder = trCfg?.folder;
    if (!folder) return;
    const cacheKey = `${folder}:${surahId}`;
    const cached = altTrCacheRef.current.get(cacheKey);
    if (cached) {
      setAltTrMap(cached);
      return;
    }
    let cancelled = false;
    fetch(`./data/${folder}/${surahId}.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => {
        if (cancelled) return;
        altTrCacheRef.current.set(cacheKey, data);
        setAltTrMap(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [surahId, translationSource]);

  useEffect(() => {
    setInfoExpanded(false);
    if (!infoOpen) return;
    const cached = infoCacheRef.current.get(surahId);
    if (cached) {
      setSurahInfo(cached);
      return;
    }
    let cancelled = false;
    fetch(`./data/info/${surahId}.json`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        infoCacheRef.current.set(surahId, data);
        setSurahInfo(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [surahId, infoOpen]);

  useEffect(() => {
    localStorage.setItem('quran_wbw', wordByWord ? '1' : '0');
  }, [wordByWord]);

  useEffect(() => {
    localStorage.setItem('quran_nav', navMode);
  }, [navMode]);

  useEffect(() => {
    localStorage.setItem('quran_opts', optionsOpen ? '1' : '0');
  }, [optionsOpen]);

  useEffect(() => {
    localStorage.setItem('quran_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('quran_page_mode', pageMode ? '1' : '0');
  }, [pageMode]);

  useEffect(() => {
    localStorage.setItem('quran_split', splitView ? '1' : '0');
  }, [splitView]);

  useEffect(() => {
    localStorage.setItem('quran_focus', focusMode ? '1' : '0');
  }, [focusMode]);

  useEffect(() => {
    localStorage.setItem('quran_tafsir_src', tafsirSource);
  }, [tafsirSource]);

  useEffect(() => {
    localStorage.setItem('quran_autonext', autoAdvance ? '1' : '0');
    autoAdvanceRef.current = autoAdvance;
  }, [autoAdvance]);

  useEffect(() => {
    sleepModeRef.current = sleepMode;
    if (sleepMode === '15') setSleepDeadline(Date.now() + 15 * 60 * 1000);
    else if (sleepMode === '30') setSleepDeadline(Date.now() + 30 * 60 * 1000);
    else setSleepDeadline(null);
  }, [sleepMode]);

  useEffect(() => {
    sleepDeadlineRef.current = sleepDeadline;
  }, [sleepDeadline]);

  useEffect(() => {
    if (sleepMode !== '15' && sleepMode !== '30') return;
    const id = setInterval(() => {
      if (sleepDeadlineRef.current && Date.now() >= sleepDeadlineRef.current) {
        stopAudio();
        setSleepMode('off');
      }
    }, 5000);
    return () => clearInterval(id);
  }, [sleepMode]);

  useEffect(() => {
    let scheduled = false;
    const onScroll = () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        const y = window.scrollY;
        setShowBackToTop((prev) => {
          const next = y > 500;
          return prev === next ? prev : next;
        });
        if (progressBarRef.current) {
          const docH = document.documentElement.scrollHeight - window.innerHeight;
          const pct = docH > 0 ? Math.min(100, Math.max(0, (y / docH) * 100)) : 0;
          progressBarRef.current.style.width = `${pct}%`;
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openFullSearch();
        return;
      }
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        if (e.key === 'Escape') {
          e.target.blur();
          setSearchOpen(false);
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowLeft') {
        if (singleVerseMode) {
          setSingleVerseNum((n) => (n > 1 ? n - 1 : n));
        } else {
          setSurahId((id) => (id > 1 ? id - 1 : id));
        }
      } else if (e.key === 'ArrowRight') {
        if (singleVerseMode) {
          setSingleVerseNum((n) => (n < (verses.length || 1) ? n + 1 : n));
        } else {
          setSurahId((id) => (id < 114 ? id + 1 : id));
        }
      } else if (e.key === ' ' && playingKey) {
        if (tag !== 'BUTTON' && tag !== 'A') {
          e.preventDefault();
          togglePauseAudio();
        }
      } else if (e.key === '/') {
        e.preventDefault();
        setSidebarOpen(true);
        requestAnimationFrame(() => searchInputRef.current?.focus());
      } else if (e.key.toLowerCase() === 'w') {
        setWordByWord((w) => !w);
      } else if (e.key.toLowerCase() === 'o') {
        setOptionsOpen((o) => !o);
      } else if (e.key.toLowerCase() === 'f') {
        setFocusMode((f) => !f);
      } else if (e.key.toLowerCase() === 'z') {
        setSingleVerseMode((v) => !v);
      } else if (e.key === '?') {
        setHelpOpen((h) => !h);
      } else if (e.key === 'Escape') {
        setHelpOpen(false);
        setLearnOpen(false);
        setSearchOpen(false);
        setBookmarksOpen(false);
        setOpenShareAyah(null);
        setInspectedWord(null);
        setOptionsOpen(false);
        if (window.innerWidth <= 900) setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchIndex, playingKey, singleVerseMode, verses.length]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (!e.target?.closest?.('[data-popover="bookmarks"]')) {
        setBookmarksOpen(false);
      }
      if (!e.target?.closest?.('[data-popover="share"]')) {
        setOpenShareAyah(null);
      }
      if (!e.target?.closest?.('[data-popover="options"]')) {
        setOptionsOpen(false);
      }
      if (
        !e.target?.closest?.('.word-lookup-bar') &&
        !e.target?.closest?.('.inline-word')
      ) {
        setInspectedWord(null);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  useEffect(() => {
    fetch('./data/chapters.json')
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load chapters list');
        return r.json();
      })
      .then(setChapters)
      .catch((err) => setError(err.message));

    fetch('./data/juzs.json')
      .then((r) => (r.ok ? r.json() : []))
      .then(setJuzs)
      .catch(() => {});

    fetch('./data/pages.json')
      .then((r) => (r.ok ? r.json() : []))
      .then(setMushafPages)
      .catch(() => {});

    fetch('./data/rubs.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then(setRubsMap)
      .catch(() => {});

    fetch('./data/rukus.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then(setRukusMap)
      .catch(() => {});
  }, []);

  function scrollToAyah(targetSurah, ayahNum) {
    const attempt = (tries = 0) => {
      const el = document.getElementById(`ayah-${targetSurah}-${ayahNum}`);
      if (!el) {
        if (tries < 6) setTimeout(() => attempt(tries + 1), 80);
        return;
      }
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
      requestAnimationFrame(() => {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
          el.classList.remove('jump-highlight');
          void el.offsetWidth;
          el.classList.add('jump-highlight');
        }, 80);
      });
    };
    requestAnimationFrame(() => attempt(0));
  }

  useEffect(() => {
    let cancelled = false;
    const targetAyah = pendingAyahRef.current;
    pendingAyahRef.current = null;
    localStorage.setItem('quran_last_surah', String(surahId));
    window.history.replaceState(
      null,
      '',
      targetAyah && targetAyah > 1 ? `#${surahId}:${targetAyah}` : `#${surahId}`
    );
    setActiveWordKey(null);
    setInspectedWord(null);
    setOpenTafsirAyah(null);
    setOpenNoteAyah(null);
    setAbLoop(null);
    setTafsirMap(tafsirCacheRef.current.get(surahId) || {});
    setTafsir817Map(tafsir817CacheRef.current.get(surahId) || {});
    if (pendingAutoPlayRef.current !== surahId) {
      stopAudio();
    }

    const cached = surahCacheRef.current.get(surahId);
    if (cached) {
      setVerses(cached);
      setLoading(false);
      setError('');
      if (targetAyah) {
        scrollToAyah(surahId, targetAyah);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    setLoading(true);
    setError('');
    fetch(`./data/surahs/${surahId}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load Surah ${surahId}`);
        return r.json();
      })
      .then((data) => {
        if (cancelled) return;
        const list = data.verses || [];
        surahCacheRef.current.set(surahId, list);
        setVerses(list);
        setLoading(false);
        if (pendingAutoPlayRef.current === surahId) {
          pendingAutoPlayRef.current = null;
          playFullSurah(surahId, 1);
        } else if (targetAyah) {
          scrollToAyah(surahId, targetAyah);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [surahId]);

  const chapterMap = useMemo(() => new Map(chapters.map((c) => [c.id, c])), [chapters]);

  const currentChapter = useMemo(() => chapterMap.get(surahId) || null, [chapterMap, surahId]);

  const filteredChapters = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = !q
      ? [...chapters]
      : chapters.filter(
          (c) =>
            String(c.id) === q ||
            c.name.toLowerCase().includes(q) ||
            c.meaning.toLowerCase().includes(q) ||
            c.arabic.includes(q)
        );
    if (surahSort === 'revelation') {
      list.sort((a, b) => (a.revOrder || a.id) - (b.revOrder || b.id));
    }
    return list;
  }, [chapters, search, surahSort]);

  const filteredJuzs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return juzs;
    return juzs.filter((j) => {
      if (String(j.id) === q || `juz ${j.id}`.includes(q)) return true;
      return j.ranges.some((r) => {
        const ch = chapterMap.get(r.s);
        return (
          ch &&
          (ch.name.toLowerCase().includes(q) ||
            ch.meaning.toLowerCase().includes(q) ||
            ch.arabic.includes(q))
        );
      });
    });
  }, [juzs, chapterMap, search]);

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mushafPages;
    return mushafPages.filter((p) => {
      if (String(p.id) === q || `page ${p.id}`.includes(q) || `p.${p.id}`.includes(q)) return true;
      return p.ranges.some((r) => {
        const ch = chapterMap.get(r.s);
        return (
          ch &&
          (ch.name.toLowerCase().includes(q) ||
            ch.meaning.toLowerCase().includes(q) ||
            ch.arabic.includes(q))
        );
      });
    });
  }, [mushafPages, chapterMap, search]);

  useEffect(() => {
    localStorage.setItem('quran_single_verse', singleVerseMode ? '1' : '0');
  }, [singleVerseMode]);

  useEffect(() => {
    if (singleVerseMode && activeAudioWord?.s === surahId && activeAudioWord?.n) {
      setSingleVerseNum(activeAudioWord.n);
    }
  }, [singleVerseMode, activeAudioWord, surahId]);

  const displayedVerses = useMemo(() => {
    if (singleVerseMode && verses.length > 0) {
      const target = verses.find((v) => v.n === singleVerseNum) || verses[0];
      return [target];
    }
    if (pageMode) {
      const pageVerses = verses.filter((v) => v.p === activePage);
      if (pageVerses.length > 0) return pageVerses;
    }
    return verses;
  }, [verses, pageMode, activePage, singleVerseMode, singleVerseNum]);

  useEffect(() => {
    if (verses.length > 0 && !verses.some((v) => v.p === activePage)) {
      setActivePage(verses[0].p);
    }
  }, [verses, activePage]);

  function handleSelectSurah(id, ayahNum = null, targetPage = null) {
    if (targetPage) setActivePage(targetPage);
    setSingleVerseNum(ayahNum || 1);
    const nextHash = ayahNum && ayahNum > 1 ? `#${id}:${ayahNum}` : `#${id}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    if (id === surahId && ayahNum) {
      scrollToAyah(id, ayahNum);
    } else {
      pendingAyahRef.current = ayahNum;
      setSurahId(id);
    }
    if (window.innerWidth <= 900) {
      setSidebarOpen(false);
    }
  }

  function handleGoToPage(pageNum) {
    const pObj = mushafPages.find((p) => p.id === pageNum);
    const first = pObj?.ranges?.[0];
    setActivePage(pageNum);
    if (first) {
      handleSelectSurah(first.s, first.from, pageNum);
    }
  }

  function toggleJuzExpand(juzNum) {
    setExpandedJuz((prev) => {
      const next = new Set(prev);
      if (next.has(juzNum)) next.delete(juzNum);
      else next.add(juzNum);
      return next;
    });
  }

  function handleToggleBookmark(ayahNum) {
    const id = `${surahId}:${ayahNum}`;
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === id)) {
        return prev.filter((b) => b.id !== id);
      }
      const chName = chapterMap.get(surahId)?.name || `Surah ${surahId}`;
      return [{ id, s: surahId, n: ayahNum, label: `${chName} ${surahId}:${ayahNum}` }, ...prev];
    });
  }

  const handleDownloadAyahCard = useCallback(
    (verse) => {
      const chName = chapterMap.get(surahId)?.name || `Surah ${surahId}`;
      downloadAyahCard({ verse, surahId, chName, activeScript, showTashkeel, theme });
    },
    [chapterMap, surahId, activeScript, showTashkeel, theme]
  );

  function handleRandomAyah() {
    if (searchIndex && searchIndex.length > 0) {
      const pick = searchIndex[Math.floor(Math.random() * searchIndex.length)];
      setSearchOpen(false);
      handleSelectSurah(pick[0], pick[1]);
      return;
    }
    const pick = CURATED_DAILY[Math.floor(Math.random() * CURATED_DAILY.length)];
    setSearchOpen(false);
    handleSelectSurah(pick[0], pick[1]);
  }

  function handleCopyAyah(verse, asMarkdown = false) {
    const arabicLine = verse.w
      .map((w) => {
        const raw = w[activeScript.key] || w.a || '';
        return showTashkeel ? raw : stripTashkeel(raw);
      })
      .join(' ');
    const chName = chapterMap.get(surahId)?.name || `Surah ${surahId}`;
    const text = asMarkdown
      ? `> ${arabicLine}\n>\n> "${verse.tr || ''}"\n>\n> — [Qur'an ${chName} ${surahId}:${verse.n}](https://mushaf.ca/#${surahId}:${verse.n})`
      : verse.tr
        ? `${arabicLine}\n\n"${verse.tr}"\n— Qur'an ${surahId}:${verse.n}`
        : `${arabicLine}\n— Qur'an ${surahId}:${verse.n}`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedAyah(asMarkdown ? `md:${verse.n}` : verse.n);
      setTimeout(() => setCopiedAyah(null), 1500);
    });
  }

  function handleCopyRange(startN, endN) {
    const s = Math.max(1, Math.min(startN, endN));
    const e = Math.min(verses.length, Math.max(startN, endN));
    const slice = verses.filter((v) => v.n >= s && v.n <= e);
    if (slice.length === 0) return;
    const chName = chapterMap.get(surahId)?.name || `Surah ${surahId}`;
    const arText = slice
      .map(
        (v) =>
          v.w
            .map((w) => {
              const raw = w[activeScript.key] || w.a || '';
              return showTashkeel ? raw : stripTashkeel(raw);
            })
            .join(' ') + ` (${v.n})`
      )
      .join(' ');
    const trText = slice
      .map((v) => (v.tr ? `${v.n}. ${v.tr}` : ''))
      .filter(Boolean)
      .join('\n');
    const url = `https://mushaf.ca/#${surahId}:${s === e ? s : `${s}-${e}`}`;
    const out = `> ${arText}\n>\n> ${trText.replace(/\n/g, '\n> ')}\n>\n> — [Qur'an ${chName} ${surahId}:${s}–${e}](${url})`;
    navigator.clipboard?.writeText(out).then(() => {
      setCopiedAyah(`md:${startN}`);
      setTimeout(() => setCopiedAyah(null), 1500);
    });
  }

  function handleShareNative(verse) {
    const chName = chapterMap.get(surahId)?.name || `Surah ${surahId}`;
    const url = `https://mushaf.ca/#${surahId}:${verse.n}`;
    const title = `Qur'an ${chName} ${surahId}:${verse.n}`;
    const text = verse.tr ? `"${verse.tr}" — ${title}` : title;
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title, text, url }).catch(() => {});
      return;
    }
    navigator.clipboard?.writeText(`${text}\n${url}`).then(() => {
      setCopiedAyah(verse.n);
      setTimeout(() => setCopiedAyah(null), 1500);
    });
  }

  useEffect(() => {
    if (surahId >= 114 || surahCacheRef.current.has(surahId + 1)) return;
    const timer = setTimeout(() => {
      const nextId = surahId + 1;
      fetch(`./data/surahs/${nextId}.json`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.v) surahCacheRef.current.set(nextId, data.v);
        })
        .catch(() => {});
    }, 1200);
    return () => clearTimeout(timer);
  }, [surahId]);

  function openFullSearch() {
    setSearchOpen(true);
    requestAnimationFrame(() => fullSearchInputRef.current?.focus());
    if (!searchIndex && !searchLoading) {
      setSearchLoading(true);
      fetch('./data/search.json')
        .then((r) => (r.ok ? r.json() : []))
        .then((rows) => {
          const normalized = rows.map(([s, n, tr, ar]) => [
            s,
            n,
            tr,
            ar,
            String(tr || '').toLowerCase(),
            normalizeArabic(ar),
          ]);
          setSearchIndex(normalized);
          setSearchLoading(false);
        })
        .catch(() => setSearchLoading(false));
    }
  }

  useEffect(() => {
    if (autoScrollSpeed === 'off') return;
    let rafId = 0;
    const step = autoScrollSpeed === 'medium' ? 0.75 : 0.35;
    let acc = 0;
    const loop = () => {
      acc += step;
      if (acc >= 1) {
        const dy = Math.floor(acc);
        acc -= dy;
        window.scrollBy(0, dy);
      }
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 4) {
        rafId = requestAnimationFrame(loop);
      } else {
        setAutoScrollSpeed('off');
      }
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [autoScrollSpeed]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !playingKey) return;
    const chName = currentChapter?.name || `Surah ${surahId}`;
    const recLabel = RECITERS[previewReciter || reciter]?.label || 'Alafasy';
    const ayahLabel = activeAudioWord ? `${activeAudioWord.s}:${activeAudioWord.n}` : `Surah ${surahId}`;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${chName} (${ayahLabel})`,
        artist: recLabel,
        album: 'mushaf.ca',
      });
      navigator.mediaSession.setActionHandler('play', () => {
        if (audioRef.current?.paused) togglePauseAudio();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (audioRef.current && !audioRef.current.paused) togglePauseAudio();
      });
      navigator.mediaSession.setActionHandler('stop', () => stopAudio());
      navigator.mediaSession.setActionHandler('previoustrack', () => stepAyahAudio(-1));
      navigator.mediaSession.setActionHandler('nexttrack', () => stepAyahAudio(1));
    } catch {
      // ignore unsupported MediaSession handlers
    }
  }, [playingKey, surahId, currentChapter, reciter, previewReciter, activeAudioWord]);

  function stopAudio() {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    tickFnRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setPlayingKey(null);
    setAudioPaused(false);
    setAudioBuffering(false);
    setPreviewReciter(null);
    setActiveAudioWord(null);
    setAudioProgress({ current: 0, duration: 0 });
  }

  function attachAudioStatus(audio) {
    audio.onloadstart = () => setAudioBuffering(true);
    audio.onwaiting = () => setAudioBuffering(true);
    audio.oncanplay = () => setAudioBuffering(false);
    audio.onplaying = () => setAudioBuffering(false);
  }

  function togglePauseAudio() {
    const audio = audioRef.current;
    if (!audio || !playingKey) return;
    if (audio.paused) {
      audio.playbackRate = playbackRateRef.current;
      audio
        .play()
        .then(() => {
          setAudioPaused(false);
          if (tickFnRef.current) {
            if (recitePauseTimerRef.current) {
      clearTimeout(recitePauseTimerRef.current);
      recitePauseTimerRef.current = null;
    }
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = requestAnimationFrame(tickFnRef.current);
          }
        })
        .catch(() => stopAudio());
    } else {
      audio.pause();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setAudioPaused(true);
    }
  }

  function focusActiveAudio() {
    let targetS = activeAudioWord?.s;
    let targetN = activeAudioWord?.n;
    if ((!targetS || !targetN) && playingKey) {
      const parts = playingKey.split(':');
      if (parts.length >= 3) {
        targetS = Number(parts[1]);
        targetN = Number(parts[2]);
      } else if (parts[0] === 'surah' && parts[1]) {
        targetS = Number(parts[1]);
        targetN = 1;
      }
    }
    if (!targetS) return;
    if (targetS !== surahId) {
      setSurahId(targetS);
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const wordEl = document.querySelector('.audio-active');
        if (wordEl) {
          wordEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
          return;
        }
        if (targetN) {
          const ayahEl = document.getElementById(`ayah-${targetS}-${targetN}`);
          if (ayahEl) {
            ayahEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      });
    });
  }

  function handleResetDefaults() {
    setTheme('dark');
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
    setReciter('alafasy');
    setPlaybackRate(1);
    setRepeatMode(1);
    setRecitePauseSec(0);
    setAutoAdvance(false);
    setPrintMode('standard');
    setSleepMode('off');
  }

  async function stepAyahAudio(delta) {
    if (!playingKey) return;
    let targetS = activeAudioWord?.s;
    let targetN = activeAudioWord?.n;
    if ((!targetS || !targetN) && playingKey) {
      const parts = playingKey.split(':');
      if (parts.length >= 3) {
        targetS = Number(parts[1]);
        targetN = Number(parts[2]);
      } else if (parts[0] === 'surah' && parts[1]) {
        targetS = Number(parts[1]);
        targetN = 1;
      }
    }
    if (!targetS) return;
    const maxAyah = chapterMap.get(targetS)?.versesCount || verses.length || 286;
    const nextN = Math.max(1, Math.min(maxAyah, (targetN || 1) + delta));
    const activeRec = previewReciter || reciter;
    if (playingKey.startsWith('surah:')) {
      const cached = audioCacheRef.current.get(`${activeRec}:${targetS}`);
      const entry = cached?.t?.[nextN];
      if (audioRef.current && entry && audioRef.current.dataset?.srcKey === `${activeRec}:${targetS}`) {
        audioRef.current.currentTime = entry[0] / 1000;
        if (audioRef.current.paused) togglePauseAudio();
        return;
      }
      playFullSurah(targetS, nextN, activeRec);
    } else if (playingKey.startsWith('ayah:')) {
      playSyncedAyah(targetS, nextN, activeRec);
    }
  }

  function handlePreviewReciter(nextRec) {
    if (!playingKey) return;
    let targetS = activeAudioWord?.s;
    let targetN = activeAudioWord?.n;
    if (!targetS || !targetN) {
      const parts = playingKey.split(':');
      if (parts.length >= 3) {
        targetS = Number(parts[1]);
        targetN = Number(parts[2]);
      } else if (parts[0] === 'surah' && parts[1]) {
        targetS = Number(parts[1]);
        targetN = 1;
      }
    }
    if (!targetS) return;
    setPreviewReciter(nextRec === reciter ? null : nextRec);
    if (playingKey.startsWith('surah:')) {
      playFullSurah(targetS, targetN || 1, nextRec);
    } else {
      playSyncedAyah(targetS, targetN || 1, nextRec);
    }
  }

  function playAudio(key, url) {
    if (playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();
    const audio = new Audio(url);
    attachAudioStatus(audio);
    audioRef.current = audio;
    setPlayingKey(key);
    audio.onended = () => stopAudio();
    audio.onerror = () => stopAudio();
    audio.play().catch(() => stopAudio());
  }

  async function loadAudioTimings(targetSurah, targetReciter) {
    const cacheKey = `${targetReciter}:${targetSurah}`;
    let timingData = audioCacheRef.current.get(cacheKey);
    if (!timingData) {
      const folder = RECITERS[targetReciter]?.folder || 'audio';
      const res = await fetch(`./data/${folder}/${targetSurah}.json`);
      if (!res.ok) throw new Error('No timing data');
      timingData = await res.json();
      audioCacheRef.current.set(cacheKey, timingData);
    }
    return timingData;
  }

  async function playSyncedAyah(targetSurah, ayahNum, overrideReciter = null) {
    const activeRec = overrideReciter || reciter;
    const key = `ayah:${targetSurah}:${ayahNum}`;
    if (!overrideReciter && playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();
    repeatDoneRef.current = 0;
    if (overrideReciter && overrideReciter !== reciter) setPreviewReciter(overrideReciter);
    setPlayingKey(key);

    try {
      const timingData = await loadAudioTimings(targetSurah, activeRec);
      const entry = timingData?.t?.[ayahNum];
      if (!timingData?.url || !entry) {
        playAudio(
          key,
          `https://verses.quran.com/Alafasy/mp3/${pad3(targetSurah)}${pad3(ayahNum)}.mp3`
        );
        return;
      }

      const [fromMs, toMs, segments] = entry;
      const srcKey = `${activeRec}:${targetSurah}`;
      const audio =
        audioRef.current && audioRef.current.dataset?.srcKey === srcKey
          ? audioRef.current
          : new Audio(timingData.url);
      attachAudioStatus(audio);
      audio.dataset.srcKey = srcKey;
      audioRef.current = audio;

      const startSec = fromMs / 1000;
      const beginPlayback = () => {
        audio.currentTime = startSec;
        audio.playbackRate = playbackRateRef.current;
        audio.play().catch(() => stopAudio());

        let lastPos = -1;
        const tick = () => {
          if (audio.paused || audio.ended) return;
          const ms = audio.currentTime * 1000;
          if (ms >= toMs) {
            const targetRepeats = repeatModeRef.current;
            if (targetRepeats === 0 || repeatDoneRef.current + 1 < targetRepeats) {
              repeatDoneRef.current += 1;
              lastPos = -1;
              const gapMs = recitePauseRef.current * 1000;
              if (gapMs > 0) {
                audio.pause();
                recitePauseTimerRef.current = setTimeout(() => {
                  if (!audioRef.current) return;
                  audio.currentTime = startSec;
                  audio.play().catch(() => stopAudio());
                }, gapMs);
              } else {
                audio.currentTime = startSec;
              }
            } else {
              stopAudio();
              return;
            }
          }
          let foundPos = null;
          for (let i = 0; i < segments.length; i++) {
            const [pos, s, e] = segments[i];
            if (ms >= s && ms < e) {
              foundPos = pos;
              break;
            }
          }
          if (foundPos !== null && foundPos !== lastPos) {
            lastPos = foundPos;
            setActiveAudioWord({ s: targetSurah, n: ayahNum, pos: foundPos });
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        tickFnRef.current = tick;
        rafRef.current = requestAnimationFrame(tick);
      };

      audio.onended = () => {
        const targetRepeats = repeatModeRef.current;
        if (targetRepeats === 0 || repeatDoneRef.current + 1 < targetRepeats) {
          repeatDoneRef.current += 1;
          audio.currentTime = startSec;
          audio.play().catch(() => stopAudio());
        } else {
          stopAudio();
        }
      };
      audio.onerror = () => stopAudio();

      if (audio.readyState >= 1) {
        beginPlayback();
      } else {
        audio.addEventListener('loadedmetadata', beginPlayback, { once: true });
        audio.load();
      }
    } catch {
      playAudio(
        key,
        `https://verses.quran.com/Alafasy/mp3/${pad3(targetSurah)}${pad3(ayahNum)}.mp3`
      );
    }
  }

  async function playFullSurah(targetSurah, startAyah = 1, overrideReciter = null) {
    const activeRec = overrideReciter || reciter;
    const key = startAyah > 1 ? `surah:${targetSurah}:${startAyah}` : `surah:${targetSurah}`;
    if (!overrideReciter && playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();
    repeatDoneRef.current = 0;
    if (overrideReciter && overrideReciter !== reciter) setPreviewReciter(overrideReciter);
    setPlayingKey(key);

    try {
      const timingData = await loadAudioTimings(targetSurah, activeRec);
      if (!timingData?.url) {
        stopAudio();
        return;
      }

      const entries = Object.entries(timingData.t || {})
        .map(([k, v]) => [Number(k), v])
        .sort((a, b) => a[0] - b[0]);

      const activeAb = abLoopRef.current?.active ? abLoopRef.current : null;
      const effectiveStartAyah = activeAb ? activeAb.from : startAyah;
      const startEntry = timingData?.t?.[effectiveStartAyah];
      const startSec = effectiveStartAyah > 1 && startEntry ? startEntry[0] / 1000 : 0;
      const abEndMs = activeAb && timingData?.t?.[activeAb.to] ? timingData.t[activeAb.to][1] : null;

      const srcKey = `${activeRec}:${targetSurah}`;
      const audio =
        audioRef.current && audioRef.current.dataset?.srcKey === srcKey
          ? audioRef.current
          : new Audio(timingData.url);
      attachAudioStatus(audio);
      audio.dataset.srcKey = srcKey;
      audioRef.current = audio;

      const beginPlayback = () => {
        audio.currentTime = startSec;
        audio.playbackRate = playbackRateRef.current;
        audio.play().catch(() => stopAudio());

        let lastAyah = -1;
        let lastPos = -1;
        let lastProgUpdate = 0;
        const tick = () => {
          if (audio.paused || audio.ended) return;
          const ms = audio.currentTime * 1000;
          if (abLoopRef.current?.active && abEndMs && ms >= abEndMs) {
            const gapMs = recitePauseRef.current * 1000;
            lastAyah = -1;
            lastPos = -1;
            if (gapMs > 0) {
              audio.pause();
              recitePauseTimerRef.current = setTimeout(() => {
                if (audioRef.current === audio) {
                  audio.currentTime = startSec;
                  audio.play().catch(() => stopAudio());
                }
              }, gapMs);
              return;
            }
            audio.currentTime = startSec;
          }
          if (ms - lastProgUpdate > 400 || lastProgUpdate === 0) {
            lastProgUpdate = ms;
            setAudioProgress({
              current: audio.currentTime || 0,
              duration: Number.isFinite(audio.duration) ? audio.duration : 0,
            });
          }
          let activeEntry = null;
          for (let i = 0; i < entries.length; i++) {
            const [num, data] = entries[i];
            if (ms >= data[0] && ms < data[1]) {
              activeEntry = [num, data];
              break;
            }
          }
          if (activeEntry) {
            const [ayahNum, [, , segments]] = activeEntry;
            if (ayahNum !== lastAyah) {
              const prevAyah = lastAyah;
              lastAyah = ayahNum;
              lastPos = -1;
              requestAnimationFrame(() => {
                const el = document.getElementById(`ayah-${targetSurah}-${ayahNum}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              });
              if (prevAyah !== -1 && recitePauseRef.current > 0) {
                audio.pause();
                recitePauseTimerRef.current = setTimeout(() => {
                  if (audioRef.current === audio) {
                    audio.play().catch(() => stopAudio());
                  }
                }, recitePauseRef.current * 1000);
                return;
              }
            }
            let foundPos = null;
            for (let i = 0; i < segments.length; i++) {
              const [pos, s, e] = segments[i];
              if (ms >= s && ms < e) {
                foundPos = pos;
                break;
              }
            }
            if (foundPos !== null && foundPos !== lastPos) {
              lastPos = foundPos;
              setActiveAudioWord({ s: targetSurah, n: ayahNum, pos: foundPos });
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        tickFnRef.current = tick;
        rafRef.current = requestAnimationFrame(tick);
      };

      audio.onended = () => {
        if (sleepModeRef.current === 'surah') {
          setSleepMode('off');
          stopAudio();
        } else if (autoAdvanceRef.current && targetSurah < 114) {
          pendingAutoPlayRef.current = targetSurah + 1;
          setSurahId(targetSurah + 1);
        } else {
          stopAudio();
        }
      };
      audio.onerror = () => stopAudio();

      if (audio.readyState >= 1) {
        beginPlayback();
      } else {
        audio.addEventListener('loadedmetadata', beginPlayback, { once: true });
        audio.load();
      }
    } catch {
      stopAudio();
    }
  }

  const directJumpMatch = useMemo(() => {
    const q = fullQuery.trim();
    const m = q.match(/^(\d{1,3})\s*[: ]\s*(\d{1,3})$/);
    if (m) {
      const s = Number(m[1]);
      const n = Number(m[2]);
      const ch = chapterMap.get(s);
      if (ch && n >= 1 && n <= ch.versesCount) return { s, n, ch };
    }
    const mSurah = q.match(/^(\d{1,3})$/);
    if (mSurah) {
      const s = Number(mSurah[1]);
      const ch = chapterMap.get(s);
      if (ch) return { s, n: 1, ch };
    }
    const qLower = q.toLowerCase();
    if (qLower.length >= 3) {
      const tj = TRANSLIT_JUMPS.find((item) =>
        item.keys.some((k) => k === qLower || (qLower.length >= 4 && k.includes(qLower)))
      );
      if (tj) {
        const ch = chapterMap.get(tj.s);
        if (ch) return { s: tj.s, n: tj.n, ch };
      }
    }
    return null;
  }, [fullQuery, chapterMap]);

  const fullSearchResults = useMemo(() => {
    if (!searchIndex) return [];
    const q = fullQuery.trim();
    if (q.length < 2) return [];
    if (q.startsWith('root:') && rootsIndex) {
      const rt = q.slice(5).trim();
      const refs = rootsIndex[rt] || [];
      if (!refs.length) return [];
      const refSet = new Map(refs.map(([s, n, w]) => [`${s}:${n}`, w]));
      const out = [];
      for (const [s, n, tr, ar] of searchIndex) {
        const key = `${s}:${n}`;
        if (refSet.has(key)) {
          out.push({ s, n, tr, ar });
          if (out.length >= 25) break;
        }
      }
      return out;
    }
    const qLower = q.toLowerCase();
    const qAr = normalizeArabic(q);
    const out = [];
    for (const [s, n, tr, ar, trLower, arNorm] of searchIndex) {
      if (trLower.includes(qLower) || (qAr && arNorm.includes(qAr))) {
        out.push({ s, n, tr, ar });
        if (out.length >= 40) break;
      }
    }
    return out;
  }, [searchIndex, rootsIndex, fullQuery]);

  async function openRootExplorer(rawRoot) {
    if (!rawRoot) return;
    setInspectedWord(null);
    setFullQuery(`root:${rawRoot}`);
    setSearchOpen(true);
    if (!searchIndex || !rootsIndex) {
      setSearchLoading(true);
      try {
        const [sRes, rRes] = await Promise.all([
          searchIndex ? null : fetch('./data/search.json').then((r) => r.json()),
          rootsIndex ? null : fetch('./data/roots-index.json').then((r) => r.json()),
        ]);
        if (sRes) {
          setSearchIndex(
            sRes.map(([s, n, tr, ar]) => [s, n, tr, ar, tr.toLowerCase(), normalizeArabic(ar)])
          );
        }
        if (rRes) setRootsIndex(rRes);
      } catch {
        // ignore
      } finally {
        setSearchLoading(false);
      }
    }
  }

  function handleSelectViewMode(mode) {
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
    }
  }

  function handleSaveNote(key, text) {
    setNotesMap((prev) => {
      const next = { ...prev };
      const trimmed = (text || '').trim();
      if (trimmed) next[key] = trimmed;
      else delete next[key];
      return next;
    });
    setOpenNoteAyah(null);
  }

  function handleExportNotes() {
    const entries = Object.entries(notesMap);
    if (!entries.length) return;
    const md = entries
      .map(([ref, txt]) => `### Qur'an ${ref}\n${txt}\n`)
      .join('\n');
    const blob = new Blob([`# mushaf.ca Study Notes\n\n${md}`], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mushaf-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function handleNextRuku() {
    const rukuAyahs = verses
      .filter((v) => rukusMap[`${surahId}:${v.n}`])
      .map((v) => v.n);
    if (!rukuAyahs.length) return;
    const cur = currentVisibleAyahRef.current || 1;
    const next = rukuAyahs.find((n) => n > cur) || rukuAyahs[0];
    handleSelectSurah(surahId, next);
  }

  function triggerPeekWord(key) {
    if (showTashkeel) return;
    if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
    setPeekWordKey(key);
    peekTimerRef.current = setTimeout(() => setPeekWordKey(null), 3000);
  }

  function handleInspectInlineWord(verse, idx, event) {
    const word = verse.w[idx];
    const key = `${surahId}-${verse.n}-${idx}`;
    triggerPeekWord(key);
    if (inspectedWord?.key === key) {
      setInspectedWord(null);
      return;
    }
    const rect = event?.currentTarget?.getBoundingClientRect();
    const pos = rect
      ? {
          left: Math.max(140, Math.min(window.innerWidth - 140, rect.left + rect.width / 2)),
          top: rect.top > 130 ? rect.top - 10 : rect.bottom + 10,
          above: rect.top > 130,
        }
      : null;

    const translitInfo = connectedTranslit
      ? getRecitationTranslit(verse.w, idx)
      : { text: word.r || '', adjusted: false, note: '' };
    const rawArabic = word[activeScript.key] || word.a || '';
    setInspectedWord({
      key,
      surah: surahId,
      ayah: verse.n,
      wordPos: idx + 1,
      ref: `${surahId}:${verse.n}`,
      arabic: showTashkeel ? rawArabic : stripTashkeel(rawArabic),
      translit: translitInfo.text,
      written: translitInfo.adjusted ? word.r : '',
      note: translitInfo.note,
      meaning: word.t || '',
      root: word.rt ? word.rt.split('').join(' ') : '',
      rawRoot: word.rt || '',
      pos,
    });
  }

  function toggleSurahRead(id) {
    setReadSurahs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleDownloadOffline() {
    if (offlineStatus === 'downloading') return;
    setOfflineStatus('downloading');

    const urls = [
      './data/chapters.json',
      './data/juzs.json',
      './data/pages.json',
      './data/rubs.json',
      './data/search.json',
    ];
    const reciterFolder = RECITERS[reciter]?.folder || 'audio';
    const trFolder = TRANSLATIONS.find((t) => t.id === translationSource)?.folder || 'tr85';
    for (let id = 1; id <= 114; id++) {
      urls.push(
        `./data/surahs/${id}.json`,
        `./data/tafsir/${id}.json`,
        `./data/tafsir-817/${id}.json`,
        `./data/info/${id}.json`,
        `./data/${trFolder}/${id}.json`,
        `./data/${reciterFolder}/${id}.json`
      );
    }

    // Also cache Google Fonts CSS + woff2 font files
    try {
      const fontLink = document.querySelector('link[href*="fonts.googleapis.com"]');
      if (fontLink?.href) {
        const cssRes = await fetch(fontLink.href);
        if (cssRes.ok) {
          const cssText = await cssRes.text();
          const fontUrls = [...cssText.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map(
            (m) => m[1]
          );
          urls.push(...new Set(fontUrls));
        }
      }
    } catch {
      // ignore font pre-fetch errors
    }

    const total = urls.length;
    let done = 0;
    setOfflineProgress({ done: 0, total });

    const CONCURRENCY = 12;
    try {
      for (let i = 0; i < urls.length; i += CONCURRENCY) {
        const batch = urls.slice(i, i + CONCURRENCY);
        await Promise.all(
          batch.map(async (u) => {
            try {
              await fetch(u);
            } catch {
              // continue
            } finally {
              done++;
            }
          })
        );
        setOfflineProgress({ done, total });
      }
      localStorage.setItem('quran_offline_ready', '1');
      setOfflineStatus('ready');
    } catch {
      setOfflineStatus('idle');
    }
  }

  async function loadTafsirForSource(targetSurah, source) {
    if (source === '817') {
      if (tafsir817CacheRef.current.has(targetSurah)) return;
      try {
        const res = await fetch(`./data/tafsir-817/${targetSurah}.json`);
        if (res.ok) {
          const data = await res.json();
          tafsir817CacheRef.current.set(targetSurah, data);
          if (targetSurah === surahId) setTafsir817Map(data);
        }
      } catch {
        // ignore offline miss
      }
      return;
    }
    if (tafsirCacheRef.current.has(targetSurah)) return;
    try {
      const res = await fetch(`./data/tafsir/${targetSurah}.json`);
      if (res.ok) {
        const data = await res.json();
        tafsirCacheRef.current.set(targetSurah, data);
        if (targetSurah === surahId) setTafsirMap(data);
      }
    } catch {
      // ignore offline miss
    }
  }

  useEffect(() => {
    if (openTafsirAyah !== null) {
      loadTafsirForSource(surahId, tafsirSource);
    }
  }, [openTafsirAyah, tafsirSource, surahId]);

  async function handleToggleTafsir(ayahNum) {
    if (openTafsirAyah === ayahNum) {
      setOpenTafsirAyah(null);
      return;
    }
    setOpenTafsirAyah(ayahNum);
    loadTafsirForSource(surahId, tafsirSource);
  }

  const handleToggleTafsirCb = useCallback((ayahNum) => {
    if (ayahNum === null) {
      setOpenTafsirAyah(null);
      return;
    }
    handleToggleTafsir(ayahNum);
  }, [surahId, openTafsirAyah]);

  const handleToggleShare = useCallback((ayahNum) => {
    setOpenShareAyah((prev) => (prev === ayahNum ? null : ayahNum));
  }, []);

  return (
    <div
      className={`app-shell theme-${theme} ${focusMode && !singleVerseMode ? 'focus-mode' : ''} ${
        printMode === 'arabic'
          ? 'print-arabic-only'
          : printMode === 'compact'
            ? 'print-compact-2col'
            : ''
      }`}
    >
      <div className="reading-progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="reading-progress-bar" style={{ width: '0%' }} />
      </div>
      <Sidebar
        sidebarOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        readCount={readSurahs.size}
        navMode={navMode}
        onChangeNavMode={setNavMode}
        surahSort={surahSort}
        onChangeSurahSort={(next) => {
          setSurahSort(next);
          localStorage.setItem('quran_sort', next);
        }}
        searchInputRef={searchInputRef}
        search={search}
        onChangeSearch={setSearch}
        filteredChapters={filteredChapters}
        filteredJuzs={filteredJuzs}
        filteredPages={filteredPages}
        chapterMap={chapterMap}
        surahId={surahId}
        readSurahs={readSurahs}
        expandedJuz={expandedJuz}
        onToggleJuzExpand={toggleJuzExpand}
        onSelectSurah={handleSelectSurah}
      />

      <div className="main-area">
        <div className="container">
          {!focusMode && (
            <div className="page-masthead">
              <div className="masthead-brand">
                <MushafLogo height={38} />
                <span className="masthead-arabic" lang="ar" dir="rtl">
                  الْقُرْآنُ الْكَرِيمُ
                </span>
              </div>
              <div className="masthead-meta">
                <span className="masthead-page" title="Current Juz and Madani Mushaf page">
                  Juz {visibleMeta.j} · Page {pageMode ? activePage : visibleMeta.p} / 604
                </span>
                <button
                  type="button"
                  className={`pill-btn ${learnOpen ? 'active' : ''}`}
                  title="Learn how to read Arabic (28 letters, Tashkeel & Tajweed basics)"
                  onClick={() => setLearnOpen((l) => !l)}
                >
                  <Icon d={ICONS.wordTrans} size={13} />
                  <span>Learn Arabic</span>
                </button>
              </div>
            </div>
          )}
          <div className="sticky-controls-wrap" data-popover="options">
          {topbarMinimized ? (
            <div className="mobile-topbar mobile-topbar-minimized">
              <button
                type="button"
                className="toggle-btn"
                title="Expand top controls bar"
                onClick={() => setTopbarMinimized(false)}
              >
                <Icon d={ICONS.sliders} size={13} />
                <span>Controls ▾</span>
              </button>
              <span className="mini-time">
                {currentChapter?.name} ({surahId}/114)
              </span>
            </div>
          ) : (
          <div className="mobile-topbar">
            <div className="topbar-left">
              <button
                type="button"
                className={`toggle-btn ${sidebarOpen ? 'active' : ''}`}
                title={sidebarOpen ? 'Hide surah sidebar' : 'Show surah sidebar'}
                onClick={() => setSidebarOpen((o) => !o)}
              >
                <Icon d={ICONS.menu} />
                <span>Surahs ({surahId}/114)</span>
              </button>
              <button
                type="button"
                className={`toggle-btn ${optionsOpen ? 'active' : ''}`}
                title={optionsOpen ? 'Hide display options (o)' : 'Show display & mushaf options (o)'}
                aria-expanded={optionsOpen}
                onClick={() => setOptionsOpen((o) => !o)}
              >
                <Icon d={ICONS.sliders} />
                <span>Options {optionsOpen ? '▴' : '▾'}</span>
              </button>
              <button
                type="button"
                className="toggle-btn"
                title="Search all 6,236 ayat (Ctrl+K / Cmd+K)"
                onClick={openFullSearch}
              >
                <Icon d={ICONS.search} size={14} />
                <span>Search</span>
              </button>
              {bookmarks.length > 0 && (
                <div className="bookmarks-dropdown-wrap" data-popover="bookmarks">
                  <button
                    type="button"
                    className={`toggle-btn bookmark-resume ${bookmarksOpen ? 'active' : ''}`}
                    title="View saved ayah bookmarks"
                    onClick={(e) => {
                      e.stopPropagation();
                      setBookmarksOpen((o) => !o);
                    }}
                  >
                    <Icon d={ICONS.bookmark} size={14} />
                    <span>Bookmarks ({bookmarks.length})</span>
                  </button>
                  {bookmarksOpen && (
                    <div className="bookmarks-menu">
                      {bookmarks.map((b) => (
                        <div key={b.id} className="bookmark-menu-row">
                          <button
                            type="button"
                            className="bookmark-jump-btn"
                            onClick={() => {
                              setBookmarksOpen(false);
                              handleSelectSurah(b.s, b.n);
                            }}
                          >
                            {b.label}
                          </button>
                          <button
                            type="button"
                            className="icon-action-btn"
                            title="Remove bookmark"
                            onClick={() =>
                              setBookmarks((prev) => prev.filter((x) => x.id !== b.id))
                            }
                          >
                            <Icon d={ICONS.close} size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="nav-arrows">
              <button
                type="button"
                className={`toggle-btn ${helpOpen ? 'active' : ''}`}
                title="Tajweed guide & keyboard shortcuts (?)"
                aria-label="Guide & shortcuts"
                onClick={() => setHelpOpen((h) => !h)}
              >
                <Icon d={ICONS.help} size={14} />
              </button>
              <label className="theme-select-pill" title="Choose color theme (Dark, Dark Sepia, Sepia, or Light)">
                <Icon d={ICONS.palette} size={14} />
                <select
                  className="mushaf-select"
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                  aria-label="Color theme"
                >
                  <option value="dark">Dark</option>
                  <option value="dusk">Dark Sepia</option>
                  <option value="sepia">Sepia</option>
                  <option value="light">Light</option>
                </select>
              </label>
              <button
                type="button"
                className="toggle-btn"
                title={surahId <= 1 ? 'Already at first surah' : `Go to Surah ${surahId - 1}`}
                disabled={surahId <= 1}
                onClick={() => handleSelectSurah(surahId - 1)}
              >
                <Icon d={ICONS.prev} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                className="toggle-btn"
                title={surahId >= 114 ? 'Already at last surah' : `Go to Surah ${surahId + 1}`}
                disabled={surahId >= 114}
                onClick={() => handleSelectSurah(surahId + 1)}
              >
                <span>Next</span>
                <Icon d={ICONS.next} />
              </button>
              <button
                type="button"
                className="icon-action-btn"
                title="Minimize top controls bar"
                aria-label="Minimize top controls bar"
                onClick={() => {
                  setOptionsOpen(false);
                  setTopbarMinimized(true);
                }}
              >
                ▲
              </button>
            </div>
          </div>
          )}

          <OptionsPanel
            open={optionsOpen}
            onClose={() => setOptionsOpen(false)}
            wordByWord={wordByWord}
            showVerseTrans={showVerseTrans}
            onToggleVerseTrans={() => setShowVerseTrans((v) => !v)}
            showTashkeel={showTashkeel}
            onToggleTashkeel={() => setShowTashkeel((t) => !t)}
            showTajweed={showTajweed}
            onToggleTajweed={() => {
              setShowTajweed((t) => {
                const next = !t;
                if (next && scriptType !== 'uthmani') setScriptType('uthmani');
                if (next && !showTashkeel) setShowTashkeel(true);
                return next;
              });
            }}
            showTranslit={showTranslit}
            onToggleTranslit={() => setShowTranslit((v) => !v)}
            connectedTranslit={connectedTranslit}
            onToggleConnectedTranslit={() => setConnectedTranslit((c) => !c)}
            pageMode={pageMode}
            splitView={splitView}
            onToggleSplitView={() => setSplitView((s) => !s)}
            focusMode={focusMode}
            onToggleFocusMode={() => setFocusMode((f) => !f)}
            singleVerseMode={singleVerseMode}
            onSelectViewMode={handleSelectViewMode}
            autoScrollSpeed={autoScrollSpeed}
            onChangeAutoScrollSpeed={setAutoScrollSpeed}
            showWordTrans={showWordTrans}
            onToggleWordTrans={() => setShowWordTrans((v) => !v)}
            scriptType={scriptType}
            onChangeScript={(next) => {
              setScriptType(next);
              if (next === 'indopak') setArabicFont('nastaliq');
              else if (arabicFont === 'nastaliq') setArabicFont('scheherazade');
            }}
            arabicFont={arabicFont}
            onChangeArabicFont={setArabicFont}
            arabicRem={arabicRem}
            onChangeArabicRem={setArabicRem}
            arabicLineHeight={arabicLineHeight}
            onChangeArabicLineHeight={setArabicLineHeight}
            translationSource={translationSource}
            onChangeTranslationSource={setTranslationSource}
            tafsirSource={tafsirSource}
            onChangeTafsirSource={setTafsirSource}
            reciter={reciter}
            onChangeReciter={setReciter}
            playbackRate={playbackRate}
            onChangePlaybackRate={setPlaybackRate}
            repeatMode={repeatMode}
            onCycleRepeat={cycleRepeatMode}
            recitePauseSec={recitePauseSec}
            onChangeRecitePauseSec={setRecitePauseSec}
            abLoop={abLoop}
            onChangeAbLoop={setAbLoop}
            totalVerses={verses.length}
            autoAdvance={autoAdvance}
            onToggleAutoAdvance={() => setAutoAdvance((a) => !a)}
            sleepMode={sleepMode}
            onChangeSleepMode={setSleepMode}
            offlineStatus={offlineStatus}
            offlineProgress={offlineProgress}
            onDownloadOffline={handleDownloadOffline}
            printMode={printMode}
            onChangePrintMode={(next) => {
              setPrintMode(next);
              localStorage.setItem('quran_print', next);
            }}
            onResetDefaults={handleResetDefaults}
          />
          </div>

          <header className="hero">
            {currentChapter && (
              <>
                <div className="hero-badge">
                  Surah {currentChapter.id} · {currentChapter.place} · {currentChapter.versesCount}{' '}
                  Ayat
                </div>
                <h1 className="arabic-title" dir="rtl" lang="ar">
                  سُورَةُ {currentChapter.arabic}
                </h1>
                <p className="english-title">
                  {currentChapter.name}{' '}
                  <span className="muted">— {currentChapter.meaning}</span>
                </p>
                <div className="hero-actions">
                  <button
                    type="button"
                    className={`toggle-btn ${playingKey === `surah:${surahId}` ? 'active' : ''}`}
                    title={
                      playingKey === `surah:${surahId}`
                        ? 'Stop full-surah recitation'
                        : 'Play full surah with word-synced highlighting'
                    }
                    onClick={() => playFullSurah(surahId)}
                  >
                    <Icon
                      d={playingKey === `surah:${surahId}` ? ICONS.stop : ICONS.play}
                      size={14}
                    />
                    <span>
                      {playingKey === `surah:${surahId}` ? 'Stop Surah' : 'Play Full Surah'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${readSurahs.has(surahId) ? 'active' : ''}`}
                    title={
                      readSurahs.has(surahId)
                        ? 'Unmark this surah as read'
                        : 'Mark this surah as read in your progress tracker'
                    }
                    onClick={() => toggleSurahRead(surahId)}
                  >
                    <Icon d={ICONS.check} size={14} />
                    <span>{readSurahs.has(surahId) ? 'Read' : 'Mark Read'}</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${infoOpen ? 'active' : ''}`}
                    title="Show or hide historical context for this surah"
                    aria-expanded={infoOpen}
                    onClick={() => setInfoOpen((o) => !o)}
                  >
                    <Icon d={ICONS.info} size={14} />
                    <span>Context {infoOpen ? '▴' : '▾'}</span>
                  </button>
                  {verses.filter((v) => rukusMap[`${surahId}:${v.n}`]).length > 1 && (
                    <button
                      type="button"
                      className="toggle-btn"
                      title="Jump to the next thematic section (Rukūʿ)"
                      onClick={handleNextRuku}
                    >
                      <span>Next Section ›</span>
                    </button>
                  )}
                  {currentChapter.versesCount > 10 && (
                    <form
                      className="quick-ayah-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const num = Number(quickAyahInput);
                        if (num >= 1 && num <= currentChapter.versesCount) {
                          handleSelectSurah(surahId, num);
                          setQuickAyahInput('');
                        }
                      }}
                    >
                      <input
                        type="number"
                        min={1}
                        max={currentChapter.versesCount}
                        className="quick-ayah-input"
                        placeholder={`Ayah 1–${currentChapter.versesCount}`}
                        aria-label="Jump to ayah number"
                        title={`Jump directly to any ayah (1–${currentChapter.versesCount})`}
                        value={quickAyahInput}
                        onChange={(e) => setQuickAyahInput(e.target.value)}
                      />
                      <button type="submit" className="pill-btn" title="Jump to ayah">
                        Go
                      </button>
                    </form>
                  )}
                  {new Date().getDay() === 5 && surahId !== 18 && (
                    <button
                      type="button"
                      className="toggle-btn friday-pill"
                      title="Jumu'ah reminder: Read Surah Al-Kahf"
                      onClick={() => handleSelectSurah(18, 1)}
                    >
                      <span>Friday · Al-Kahf 18</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </header>

          {infoOpen && surahInfo && (
            <section className="surah-info-card" aria-label="Surah historical context">
              <div className="surah-info-top">
                <span className="options-heading">Historical Context &amp; Stats</span>
                <button
                  type="button"
                  className="icon-action-btn"
                  title="Close historical context"
                  onClick={() => setInfoOpen(false)}
                >
                  <Icon d={ICONS.close} size={14} />
                </button>
              </div>
              {verses.length > 0 && (
                <div className="surah-stats-row">
                  <span>{verses.length} Ayat</span>
                  <span>· {verses.reduce((acc, v) => acc + v.w.length, 0)} Words</span>
                  {currentChapter?.revOrder && (
                    <span>· Revelation Order #{currentChapter.revOrder}</span>
                  )}
                  <span>
                    · Juz{' '}
                    {verses[0].j === verses[verses.length - 1].j
                      ? verses[0].j
                      : `${verses[0].j}–${verses[verses.length - 1].j}`}
                  </span>
                </div>
              )}
              {surahInfo.short && <p className="surah-info-short">{surahInfo.short}</p>}
              {surahInfo.text && (
                <>
                  {infoExpanded && (
                    <div className="surah-info-full">
                      {surahInfo.text.split(/\n\n+/).map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  )}
                  <div className="surah-info-footer">
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={() => setInfoExpanded((e) => !e)}
                    >
                      {infoExpanded ? 'Show summary only' : 'Read full background'}
                    </button>
                    {surahInfo.source && (
                      <span className="surah-info-source">Source: {surahInfo.source}</span>
                    )}
                  </div>
                </>
              )}
            </section>
          )}

          {currentChapter?.bismillahPre && (
            <div
              className="bismillah-banner"
              dir="rtl"
              lang="ar"
              style={{ fontFamily: activeFontFamily }}
            >
              {showTashkeel
                ? activeScript.bismillah
                : stripTashkeel(activeScript.bismillah)}
            </div>
          )}

          {error && <div className="status-box error">{error}</div>}
          {loading && <div className="status-box">Loading Surah {surahId}...</div>}

          {!loading && !error && (
            <>
              {singleVerseMode && verses.length > 0 && (
                <div className="single-verse-nav" style={{ marginBottom: '0.85rem' }}>
                  <button
                    type="button"
                    className="toggle-btn"
                    disabled={singleVerseNum <= 1 && surahId <= 1}
                    onClick={() => {
                      if (singleVerseNum > 1) setSingleVerseNum((n) => n - 1);
                      else if (surahId > 1) handleSelectSurah(surahId - 1, 1);
                    }}
                  >
                    <Icon d={ICONS.prev} />
                    <span>Prev Ayah</span>
                  </button>
                  <span className="single-verse-status">
                    Ayah {displayedVerses[0]?.n || 1} of {verses.length}
                  </span>
                  <button
                    type="button"
                    className="toggle-btn"
                    disabled={singleVerseNum >= verses.length && surahId >= 114}
                    onClick={() => {
                      if (singleVerseNum < verses.length) setSingleVerseNum((n) => n + 1);
                      else if (surahId < 114) handleSelectSurah(surahId + 1, 1);
                    }}
                  >
                    <span>Next Ayah</span>
                    <Icon d={ICONS.next} />
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    title="Show all verses in surah (z)"
                    onClick={() => setSingleVerseMode(false)}
                  >
                    Show All
                  </button>
                </div>
              )}
              {!wordByWord && !showVerseTrans && !showTranslit ? (
                <main className="mushaf-flow-card" dir="rtl" lang="ar">
                  <p
                    className="mushaf-flow-text"
                    style={{
                      fontSize: scale.arabic,
                      fontFamily: activeFontFamily,
                      lineHeight: arabicLineHeight,
                    }}
                  >
                    {displayedVerses.map((verse) => {
                      const useTajweed =
                        showTajweed && scriptType === 'uthmani' && showTashkeel;
                      return (
                        <span
                          key={verse.n}
                          id={`ayah-${surahId}-${verse.n}`}
                          data-ayah={verse.n}
                          data-juz={verse.j}
                          data-page={verse.p}
                        >
                          {verse.w.map((word, idx) => {
                            const rawArabic = word[activeScript.key] || word.a || '';
                            const isPeeking =
                              !showTashkeel && peekWordKey === `${surahId}-${verse.n}-${idx}`;
                            const arabicText =
                              showTashkeel || isPeeking ? rawArabic : stripTashkeel(rawArabic);
                            const wKey = `${surahId}-${verse.n}-${idx}`;
                            const isInspected = inspectedWord?.key === wKey;
                            const isSpoken =
                              activeAudioWord?.s === surahId &&
                              activeAudioWord?.n === verse.n &&
                              activeAudioWord?.pos === idx + 1;
                            return (
                              <React.Fragment key={idx}>
                                <span
                                  className={`inline-word ${isInspected ? 'inspected' : ''} ${
                                    isSpoken ? 'audio-active' : ''
                                  }`}
                                  role="button"
                                  tabIndex={0}
                                  title="Click to inspect word transliteration & meaning"
                                  onClick={(e) => handleInspectInlineWord(verse, idx, e)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      handleInspectInlineWord(verse, idx, e);
                                    }
                                  }}
                                >
                                  {useTajweed && word.tj ? (
                                    <span
                                      dangerouslySetInnerHTML={{
                                        __html: renderTajweedHtml(word.tj),
                                      }}
                                    />
                                  ) : (
                                    arabicText
                                  )}
                                </span>{' '}
                              </React.Fragment>
                            );
                          })}
                          <span className="mushaf-ayah-marker" title={`Ayah ${surahId}:${verse.n}`}>
                            ﴿{toArabicDigits(verse.n)}﴾
                          </span>{' '}
                        </span>
                      );
                    })}
                  </p>
                </main>
              ) : (
                <main
                  className="verses-list"
                  onTouchStart={(e) => {
                    if (!singleVerseMode || !e.touches?.[0]) return;
                    swipeStartRef.current = {
                      x: e.touches[0].clientX,
                      y: e.touches[0].clientY,
                    };
                  }}
                  onTouchEnd={(e) => {
                    if (!singleVerseMode || !swipeStartRef.current || !e.changedTouches?.[0]) return;
                    const dx = e.changedTouches[0].clientX - swipeStartRef.current.x;
                    const dy = e.changedTouches[0].clientY - swipeStartRef.current.y;
                    swipeStartRef.current = null;
                    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                      if (dx < 0) {
                        if (singleVerseNum < verses.length) setSingleVerseNum((n) => n + 1);
                      } else if (singleVerseNum > 1) {
                        setSingleVerseNum((n) => n - 1);
                      }
                    }
                  }}
                >
                  {displayedVerses.map((verse) => {
                    const isPlayingThisAyah =
                      playingKey === `ayah:${surahId}:${verse.n}` ||
                      playingKey === `surah:${surahId}:${verse.n}`;
                    const activeWordPos =
                      activeAudioWord?.s === surahId && activeAudioWord?.n === verse.n
                        ? activeAudioWord.pos
                        : null;
                    const inspectedWordPos =
                      inspectedWord?.surah === surahId && inspectedWord?.ayah === verse.n
                        ? inspectedWord.wordPos
                        : null;
                    const activeWordTileIdx =
                      activeWordKey && activeWordKey.startsWith(`${surahId}-${verse.n}-`)
                        ? Number(activeWordKey.split('-')[2])
                        : null;
                    const copiedMode =
                      copiedAyah === verse.n
                        ? 'plain'
                        : copiedAyah === `md:${verse.n}`
                          ? 'md'
                          : null;
                    const tafsirText =
                      openTafsirAyah === verse.n
                        ? resolveTafsirText(
                            tafsirSource === '817' ? tafsir817Map : tafsirMap,
                            verse.n,
                            tafsirSource
                          )
                        : null;
                    return (
                      <VerseCard
                        key={verse.n}
                        verse={verse}
                        surahId={surahId}
                        totalVerses={verses.length}
                        rubNum={rubsMap[`${surahId}:${verse.n}`]}
                        rukuNum={rukusMap[`${surahId}:${verse.n}`]}
                        isSajdah={SAJDAH_AYAHS.has(`${surahId}:${verse.n}`)}
                        muqattaat={MUQATTAAT[`${surahId}:${verse.n}`]}
                        splitView={splitView}
                        wordByWord={wordByWord}
                        showTajweed={showTajweed}
                        scriptType={scriptType}
                        activeScriptKey={activeScript.key}
                        showTashkeel={showTashkeel}
                        connectedTranslit={connectedTranslit}
                        showTranslit={showTranslit}
                        showWordTrans={showWordTrans}
                        showVerseTrans={showVerseTrans}
                        translationSource={translationSource}
                        altTrText={altTrMap[verse.n]}
                        scale={scale}
                        activeFontFamily={activeFontFamily}
                        arabicLineHeight={arabicLineHeight}
                        isPlayingThisAyah={isPlayingThisAyah}
                        activeWordPos={activeWordPos}
                        inspectedWordPos={inspectedWordPos}
                        activeWordTileIdx={activeWordTileIdx}
                        isTafsirOpen={openTafsirAyah === verse.n}
                        tafsirSource={tafsirSource}
                        tafsirText={tafsirText}
                        tafsirSize={tafsirSize}
                        onCycleTafsirSize={() =>
                          setTafsirSize((s) => (s === 'sm' ? 'md' : s === 'md' ? 'lg' : 'sm'))
                        }
                        onStepTafsir={(delta) => {
                          const next = Math.max(1, Math.min(verses.length, verse.n + delta));
                          if (singleVerseMode) setSingleVerseNum(next);
                          handleToggleTafsir(next);
                        }}
                        noteText={notesMap[`${surahId}:${verse.n}`] || ''}
                        isNoteOpen={openNoteAyah === verse.n}
                        onToggleNote={(n) => setOpenNoteAyah((cur) => (cur === n ? null : n))}
                        onSaveNote={handleSaveNote}
                        onExportNotes={handleExportNotes}
                        peekWordKey={peekWordKey}
                        copiedMode={copiedMode}
                        isBookmarked={bookmarks.some((b) => b.id === `${surahId}:${verse.n}`)}
                        isShareOpen={openShareAyah === verse.n}
                        onToggleShare={handleToggleShare}
                        onPlayAyah={playSyncedAyah}
                        onPlayFromHere={playFullSurah}
                        onToggleTafsir={handleToggleTafsirCb}
                        onSetTafsirSource={setTafsirSource}
                        onCopyAyah={handleCopyAyah}
                        onCopyRange={handleCopyRange}
                        onShareNative={handleShareNative}
                        onDownloadCard={handleDownloadAyahCard}
                        onToggleBookmark={handleToggleBookmark}
                        onInspectInlineWord={handleInspectInlineWord}
                        onSelectWordTile={(key) => {
                          setActiveWordKey(key);
                          if (key) {
                            triggerPeekWord(key);
                            const [sNum, aNum, wIdx] = key.split('-').map(Number);
                            if (sNum && aNum && !Number.isNaN(wIdx)) {
                              playAudio(
                                `word:${key}`,
                                `https://audio.qurancdn.com/wbw/${pad3(sNum)}_${pad3(aNum)}_${pad3(
                                  wIdx + 1
                                )}.mp3`
                              );
                            }
                          }
                        }}
                      />
                    );
                  })}
                </main>
              )}

              {pageMode && (
                <div className="load-more-bar">
                  <button
                    type="button"
                    className="toggle-btn"
                    disabled={activePage <= 1}
                    onClick={() => handleGoToPage(activePage - 1)}
                  >
                    ← Page {activePage - 1}
                  </button>
                  <span className="verse-ref">Mushaf Page {activePage} / 604</span>
                  <button
                    type="button"
                    className="toggle-btn"
                    disabled={activePage >= 604}
                    onClick={() => handleGoToPage(activePage + 1)}
                  >
                    Page {activePage + 1} →
                  </button>
                </div>
              )}

              <div className="bottom-surah-nav">
                <button
                  type="button"
                  className="toggle-btn"
                  title={surahId <= 1 ? 'Already at first surah' : `Go to Surah ${surahId - 1}`}
                  disabled={surahId <= 1}
                  onClick={() => handleSelectSurah(surahId - 1)}
                >
                  ← Previous Surah
                </button>
                <button
                  type="button"
                  className="toggle-btn"
                  title={surahId >= 114 ? 'Already at last surah' : `Go to Surah ${surahId + 1}`}
                  disabled={surahId >= 114}
                  onClick={() => handleSelectSurah(surahId + 1)}
                >
                  Next Surah →
                </button>
              </div>
            </>
          )}

          <footer className="footer">
            114 Surahs · 6,236 Ayat · 77,429 Words
            <span className="footer-shortcuts">
              {' '}
              · Shortcuts: <code>←/→</code> surah · <code>Ctrl+K</code> full search ·{' '}
              <code>/</code> filter · <code>w</code> word-by-word · <code>o</code> options
            </span>
            <div className="footer-attribution">
              Arabic scripts, Tajweed markup, word-by-word corpus, audio, and Saheeh International
              translation sourced from{' '}
              <a href="https://quran.com" target="_blank" rel="noopener noreferrer">
                Quran.com
              </a>
              .
            </div>
          </footer>
        </div>
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        fullSearchInputRef={fullSearchInputRef}
        fullQuery={fullQuery}
        onChangeQuery={setFullQuery}
        directJumpMatch={directJumpMatch}
        searchLoading={searchLoading}
        onRandomAyah={handleRandomAyah}
        fullSearchResults={fullSearchResults}
        chapterMap={chapterMap}
        onSelectSurah={handleSelectSurah}
      />

      {inspectedWord && (
        <div
          className={`word-lookup-bar ${inspectedWord.pos ? 'anchored' : ''} ${
            inspectedWord.pos?.above ? 'above' : 'below'
          }`}
          style={
            inspectedWord.pos
              ? { left: `${inspectedWord.pos.left}px`, top: `${inspectedWord.pos.top}px` }
              : undefined
          }
          role="status"
          aria-live="polite"
        >
          <span className="lookup-ref">{inspectedWord.ref}</span>
          <button
            type="button"
            className={`icon-action-btn ${
              playingKey === `word:${inspectedWord.key}` ? 'active' : ''
            }`}
            title="Play word pronunciation"
            onClick={() =>
              playAudio(
                `word:${inspectedWord.key}`,
                `https://audio.qurancdn.com/wbw/${pad3(inspectedWord.surah)}_${pad3(
                  inspectedWord.ayah
                )}_${pad3(inspectedWord.wordPos)}.mp3`
              )
            }
          >
            <Icon
              d={playingKey === `word:${inspectedWord.key}` ? ICONS.stop : ICONS.play}
              size={13}
            />
          </button>
          <span
            className="lookup-arabic"
            lang="ar"
            dir="rtl"
            style={{ fontFamily: activeFontFamily }}
          >
            {inspectedWord.arabic}
          </span>
          <div className="lookup-details">
            <span className="lookup-translit">
              {inspectedWord.translit}
              {inspectedWord.written && (
                <span className="lookup-note"> (written: {inspectedWord.written})</span>
              )}
            </span>
            <span className="lookup-meaning">
              {inspectedWord.meaning}
              {inspectedWord.root && (
                <button
                  type="button"
                  className="lookup-root-btn"
                  dir="rtl"
                  lang="ar"
                  title="Explore other verses sharing this 3-letter Arabic root"
                  onClick={() => openRootExplorer(inspectedWord.rawRoot)}
                >
                  · Root: {inspectedWord.root} ↗
                </button>
              )}
            </span>
          </div>
          <button
            type="button"
            className="icon-action-btn"
            title="Close word lookup (Esc)"
            onClick={() => setInspectedWord(null)}
          >
            <Icon d={ICONS.close} size={14} />
          </button>
        </div>
      )}

      <HelpModal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        activeFontFamily={activeFontFamily}
      />

      <LearnModal
        open={learnOpen}
        onClose={() => setLearnOpen(false)}
        activeFontFamily={activeFontFamily}
      />

      <MiniPlayer
        playingKey={playingKey}
        audioPaused={audioPaused}
        audioBuffering={audioBuffering}
        reciter={previewReciter || reciter}
        activeAudioWord={activeAudioWord}
        audioProgress={audioProgress}
        sleepMode={sleepMode}
        playbackRate={playbackRate}
        repeatMode={repeatMode}
        abLoop={abLoop}
        onClearAbLoop={() => setAbLoop(null)}
        onTogglePause={togglePauseAudio}
        onPrevAyah={() => stepAyahAudio(-1)}
        onNextAyah={() => stepAyahAudio(1)}
        onPreviewReciter={handlePreviewReciter}
        onFocusActive={focusActiveAudio}
        onRewind10={() => {
          if (audioRef.current) {
            audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
          }
        }}
        onSeek={(val) => {
          if (audioRef.current) audioRef.current.currentTime = val;
          setAudioProgress((p) => ({ ...p, current: val }));
        }}
        onCycleSpeed={() =>
          setPlaybackRate((r) => (r === 0.75 ? 1 : r === 1 ? 1.25 : r === 1.25 ? 1.5 : 0.75))
        }
        onCycleRepeat={cycleRepeatMode}
        onStop={stopAudio}
      />

      {focusMode && (
        <button
          type="button"
          className="exit-focus-pill"
          title="Exit Focus Mode (f)"
          onClick={() => setFocusMode(false)}
        >
          <Icon d={ICONS.eye} size={13} />
          <span>Exit Focus</span>
        </button>
      )}

      {showBackToTop && (
        <button
          type="button"
          className="back-to-top"
          title="Scroll back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <Icon d={ICONS.arrowUp} size={16} />
        </button>
      )}
    </div>
  );
}
