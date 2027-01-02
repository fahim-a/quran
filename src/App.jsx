import React, { Suspense, lazy, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { getRecitationTranslit } from './tajweed';
import {
  ARABIC_FONTS,
  CURATED_DAILY,
  ICONS,
  MUQATTAAT,
  SAJDAH_AYAHS,
  SCRIPTS,
  SURAH_ALIASES,
  TRANSLATIONS,
  TRANSLIT_JUMPS,
} from './constants';
import {
  getVerseTranslation,
  normalizeArabic,
  normalizeLatin,
  normalizeSlug,
  pad3,
  resolveTafsirText,
  stripTashkeel,
} from './utils/arabic';
import { getStorage, setStorage } from './utils/storage';
import { useReaderSettings } from './hooks/useReaderSettings';
import { useBookmarksAndNotes } from './hooks/useBookmarksAndNotes';
import { useOfflineCache } from './hooks/useOfflineCache';
import { useQuranAudio } from './hooks/useQuranAudio';
import { Icon } from './components/Icon';
import { VerseCard } from './components/VerseCard';
import { OptionsPanel } from './components/OptionsPanel';
import { Sidebar } from './components/Sidebar';
import { MiniPlayer } from './components/MiniPlayer';
import { MushafLogo } from './components/MushafLogo';
import { MushafFlowView } from './components/MushafFlowView';
import { WordLookupBar } from './components/WordLookupBar';
import { SurahInfoCard } from './components/SurahInfoCard';

const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal }))
);
const HelpModal = lazy(() =>
  import('./components/HelpModal').then((m) => ({ default: m.HelpModal }))
);
const LearnModal = lazy(() =>
  import('./components/LearnModal').then((m) => ({ default: m.LearnModal }))
);
const RiyadPage = lazy(() =>
  import('./components/RiyadPage').then((m) => ({ default: m.RiyadPage }))
);

const getBasePath = () =>
  /^\/(\d{1,3})(?:[:/](\d{1,3}))?\/?$/.test(window.location.pathname)
    ? '/'
    : window.location.pathname;

function getInitialRoute() {
  try {
    const params = new URLSearchParams(window.location.search);
    const qs = Number(params.get('s'));
    const qa = Number(params.get('a'));
    if (Number.isInteger(qs) && qs >= 1 && qs <= 114) {
      return { s: qs, n: Number.isInteger(qa) && qa >= 1 ? qa : null };
    }
    const pm = window.location.pathname.match(/^\/(\d{1,3})(?:[:/](\d{1,3}))?\/?$/);
    if (pm) {
      const ps = Number(pm[1]);
      const pn = pm[2] ? Number(pm[2]) : null;
      if (ps >= 1 && ps <= 114) return { s: ps, n: pn && pn >= 1 ? pn : null };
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
  const saved = Number(getStorage('quran_last_surah'));
  if (saved >= 1 && saved <= 114) {
    const savedAyah = Number(getStorage('quran_last_ayah'));
    return { s: saved, n: savedAyah >= 1 ? savedAyah : null };
  }
  return { s: 1, n: null };
}

function getInitialPageView() {
  const hash = window.location.hash.replace(/^#/, '').toLowerCase();
  if (hash === 'learn') return 'learn';
  if (hash === 'guide') return 'guide';
  if (hash === 'riyad' || hash.startsWith('riyad:')) return 'riyad';
  return 'mushaf';
}

export default function App() {
  const initialRoute = useMemo(() => getInitialRoute(), []);
  const [chapters, setChapters] = useState([]);
  const [juzs, setJuzs] = useState([]);
  const [mushafPages, setMushafPages] = useState([]);
  const [rubsMap, setRubsMap] = useState({});
  const [rukusMap, setRukusMap] = useState({});
  const [abLoop, setAbLoop] = useState(null);
  const [expandedJuz, setExpandedJuz] = useState(() => new Set([1]));
  const [surahId, setSurahId] = useState(initialRoute.s);
  const [activePage, setActivePage] = useState(1);
  const [quickAyahInput, setQuickAyahInput] = useState('');
  const [singleVerseNum, setSingleVerseNum] = useState(initialRoute.n || 1);
  const [activeView, setActiveView] = useState(getInitialPageView);
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [sidebarMinimized, setSidebarMinimized] = useState(
    () => getStorage('quran_sidebar_min') === '1'
  );
  useEffect(() => {
    setStorage('quran_sidebar_min', sidebarMinimized ? '1' : '0');
  }, [sidebarMinimized]);
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [editingBookmarkId, setEditingBookmarkId] = useState(null);
  const [bookmarkDraft, setBookmarkDraft] = useState('');
  const [openShareAyah, setOpenShareAyah] = useState(null);
  const [topbarMinimized, setTopbarMinimized] = useState(false);
  const [visibleMeta, setVisibleMeta] = useState({ n: 1, j: 1, p: 1 });
  const [peekWordKey, setPeekWordKey] = useState(null);
  const [altTrMap, setAltTrMap] = useState({});
  const [pageExtraMap, setPageExtraMap] = useState({});
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoExpanded, setInfoExpanded] = useState(false);
  const [surahInfo, setSurahInfo] = useState(null);
  const [openTafsirAyah, setOpenTafsirAyah] = useState(null);
  const [tafsirMap, setTafsirMap] = useState({});
  const [tafsir817Map, setTafsir817Map] = useState({});
  const [activeWordKey, setActiveWordKey] = useState(null);
  const [inspectedWord, setInspectedWord] = useState(null);
  const [copiedAyah, setCopiedAyah] = useState(null);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [autoScrollSpeed, setAutoScrollSpeed] = useState('off');
  const [searchOpen, setSearchOpen] = useState(false);
  const [fullQuery, setFullQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState(null);
  const [rootsIndex, setRootsIndex] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [tafsirError, setTafsirError] = useState('');
  const [tafsirVersion, setTafsirVersion] = useState(0);

  const {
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
    pageMode,
    splitView, setSplitView,
    focusMode, setFocusMode,
    singleVerseMode, setSingleVerseMode,
    printMode, setPrintMode,
    navMode, setNavMode,
    surahSort, setSurahSort,
    optionsOpen, setOptionsOpen,
    reciter, setReciter,
    playbackRate, setPlaybackRate,
    repeatMode,
    recitePauseSec, setRecitePauseSec,
    autoAdvance, setAutoAdvance,
    handleSelectViewMode,
    cycleRepeatMode,
    resetDefaults,
  } = useReaderSettings();

  const {
    bookmarks,
    readSurahs,
    notesMap,
    openNoteAyah,
    setOpenNoteAyah,
    toggleBookmark,
    removeBookmark,
    renameBookmark,
    deleteNote,
    toggleSurahRead,
    handleSaveNote,
    handleExportNotes,
  } = useBookmarksAndNotes();

  const { offlineStatus, offlineProgress, handleDownloadOffline } = useOfflineCache(
    reciter,
    translationSource
  );

  const surahCacheRef = useRef(new Map());
  const altTrCacheRef = useRef(new Map());
  const infoCacheRef = useRef(new Map());
  const tafsirCacheRef = useRef(new Map());
  const tafsir817CacheRef = useRef(new Map());
  const currentVisibleAyahRef = useRef(initialRoute.n || 1);
  const visiblePageRef = useRef(1);
  const modeMountedRef = useRef(false);
  const peekTimerRef = useRef(null);
  const swipeStartRef = useRef(null);
  const pendingAyahRef = useRef(initialRoute.n);
  const progressBarRef = useRef(null);
  const searchInputRef = useRef(null);
  const fullSearchInputRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const activeViewRef = useRef(activeView);
  const surahIdRef = useRef(surahId);
  surahIdRef.current = surahId;
  const copiedTimerRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const handleSelectSurahRef = useRef(null);
  const handleGoToPageRef = useRef(null);
  const cancelRenameRef = useRef(false);

  useEffect(
    () => () => {
      if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    },
    []
  );

  const chapterMap = useMemo(() => new Map(chapters.map((c) => [c.id, c])), [chapters]);
  const currentChapter = useMemo(() => chapterMap.get(surahId) || null, [chapterMap, surahId]);

  const {
    playingKey,
    audioPaused,
    audioBuffering,
    previewReciter,
    activeAudioWord,
    audioProgress,
    sleepMode,
    setSleepMode,
    audioError,
    clearAudioError,
    pendingAutoPlayRef,
    stopAudio,
    togglePauseAudio,
    focusActiveAudio,
    playAudio,
    playSyncedAyah,
    playFullSurah,
    stepAyahAudio,
    handlePreviewReciter,
    rewind10,
    seekAudio,
  } = useQuranAudio({
    surahId,
    setSurahId,
    currentChapter,
    chapterMap,
    versesLength: verses.length,
    reciter,
    playbackRate,
    repeatMode,
    recitePauseSec,
    autoAdvance,
    abLoop,
  });

  const scale = useMemo(
    () => ({
      arabic: `${arabicRem}rem`,
      translit: `${Math.max(0.75, Math.min(1.08, arabicRem * 0.34)).toFixed(2)}rem`,
      trans: `${Math.max(0.72, Math.min(0.98, arabicRem * 0.31)).toFixed(2)}rem`,
    }),
    [arabicRem]
  );
  const activeScript = SCRIPTS[scriptType] || SCRIPTS.uthmani;
  const activeFontFamily = (ARABIC_FONTS[arabicFont] || ARABIC_FONTS.scheherazade).family;

  const handleResetDefaults = useCallback(() => {
    resetDefaults(() => setSleepMode('off'));
  }, [resetDefaults, setSleepMode]);

  const openPageView = useCallback((view) => {
    if (activeViewRef.current === 'mushaf') {
      savedScrollYRef.current = window.scrollY;
    }
    setInspectedWord(null);
    setBookmarksOpen(false);
    setNotesOpen(false);
    setOpenShareAyah(null);
    setOptionsOpen(false);
    if (window.innerWidth <= 900) setSidebarOpen(false);
    setActiveView(view);
    const nextHash = `#${view}`;
    const basePath = getBasePath();
    if (window.location.pathname !== basePath || window.location.hash !== nextHash || window.location.search) {
      window.history.pushState(null, '', `${basePath}${nextHash}`);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [setOptionsOpen]);

  const closePageView = useCallback(() => {
    setActiveView('mushaf');
    const nextHash = `#${surahId}`;
    const basePath = getBasePath();
    if (window.location.pathname !== basePath || window.location.hash !== nextHash || window.location.search) {
      window.history.pushState(null, '', `${basePath}${nextHash}`);
    }
    const y = savedScrollYRef.current;
    requestAnimationFrame(() => {
      window.scrollTo({ top: y, behavior: 'auto' });
    });
  }, [surahId]);

  useEffect(() => {
    activeViewRef.current = activeView;
    if (activeView === 'learn') {
      document.title = 'Learn Arabic — mushaf.ca';
    } else if (activeView === 'guide') {
      document.title = 'Live Guide — mushaf.ca';
    } else if (activeView === 'riyad') {
      document.title = 'Riyad-us-Saliheen — mushaf.ca';
    } else {
      document.title = "mushaf.ca — Al-Qur'an Al-Kareem";
    }
  }, [activeView]);

  useEffect(() => {
    if (searchOpen) {
      if (!lastFocusedRef.current && document.activeElement instanceof HTMLElement) {
        lastFocusedRef.current = document.activeElement;
      }
    } else if (lastFocusedRef.current) {
      const target = lastFocusedRef.current;
      lastFocusedRef.current = null;
      requestAnimationFrame(() => {
        if (target.isConnected) target.focus?.({ preventScroll: true });
      });
    }
  }, [searchOpen]);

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
  }, [wordByWord, splitView, singleVerseMode, showTashkeel, showVerseTrans, showTranslit]);

  useEffect(() => {
    const trCfg = TRANSLATIONS.find((t) => t.id === translationSource);
    const folder = trCfg?.folder;
    if (!folder) {
      setAltTrMap({});
      return;
    }
    const cacheKey = `${folder}:${surahId}`;
    const cached = altTrCacheRef.current.get(cacheKey);
    if (cached) {
      setAltTrMap(cached);
      return;
    }
    setAltTrMap({});
    const controller = new AbortController();
    fetch(`./data/${folder}/${surahId}.json`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || controller.signal.aborted) return;
        altTrCacheRef.current.set(cacheKey, data);
        setAltTrMap(data);
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') setAltTrMap({});
      });
    return () => controller.abort();
  }, [surahId, translationSource]);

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

  const handleSelectViewModeSync = useCallback(
    (mode) => {
      if (mode === 'single') {
        setSingleVerseNum(currentVisibleAyahRef.current || 1);
      } else if (mode === 'page' && visiblePageRef.current) {
        setActivePage(visiblePageRef.current);
      }
      handleSelectViewMode(mode);
    },
    [handleSelectViewMode]
  );

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (activeViewRef.current === 'riyad') return;
        e.preventDefault();
        openFullSearch();
        return;
      }
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        if (e.key === 'Escape') {
          e.target.blur();
          if (searchOpen) setSearchOpen(false);
        }
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (searchOpen) {
        if (e.key === 'Escape') setSearchOpen(false);
        return;
      }

      if (e.key === 'ArrowLeft' && activeView === 'mushaf') {
        if (singleVerseMode) {
          if (singleVerseNum > 1) {
            setSingleVerseNum((n) => n - 1);
          } else if (surahId > 1) {
            const prevCount = chapterMap.get(surahId - 1)?.versesCount || 1;
            handleSelectSurahRef.current?.(surahId - 1, prevCount);
          }
        } else if (pageMode) {
          if (activePage > 1) handleGoToPageRef.current?.(activePage - 1);
        } else if (surahId > 1) {
          handleSelectSurah(surahId - 1);
        }
      } else if (e.key === 'ArrowRight' && activeView === 'mushaf') {
        if (singleVerseMode) {
          const maxVerses = verses.length || chapterMap.get(surahId)?.versesCount || 0;
          if (!maxVerses) return;
          if (singleVerseNum < maxVerses) {
            setSingleVerseNum((n) => n + 1);
          } else if (surahId < 114) {
            handleSelectSurahRef.current?.(surahId + 1, 1);
          }
        } else if (pageMode) {
          if (activePage < 604) handleGoToPageRef.current?.(activePage + 1);
        } else if (surahId < 114) {
          handleSelectSurah(surahId + 1);
        }
      } else if (e.key === ' ' && playingKey) {
        if (!e.target?.closest?.('button, a, summary, [role="button"]')) {
          e.preventDefault();
          togglePauseAudio();
        }
      } else if (e.key === '/' && activeView === 'mushaf') {
        e.preventDefault();
        setSidebarOpen(true);
        setSidebarMinimized(false);
        requestAnimationFrame(() => searchInputRef.current?.focus());
      } else if (e.key.toLowerCase() === 'w' && activeView === 'mushaf') {
        handleSelectViewModeSync(wordByWord ? 'continuous' : 'wbw');
      } else if (e.key.toLowerCase() === 'o' && activeView === 'mushaf') {
        setOptionsOpen((o) => !o);
      } else if (e.key.toLowerCase() === 'f' && activeView === 'mushaf') {
        setFocusMode((f) => !f);
      } else if (e.key.toLowerCase() === 'z' && activeView === 'mushaf') {
        handleSelectViewModeSync(singleVerseMode ? 'continuous' : 'single');
      } else if (e.key === '?') {
        if (activeView === 'guide') closePageView();
        else openPageView('guide');
      } else if (e.key === 'Escape') {
        if (searchOpen) {
          setSearchOpen(false);
        } else if (
          bookmarksOpen ||
          notesOpen ||
          openShareAyah !== null ||
          inspectedWord !== null ||
          openNoteAyah !== null
        ) {
          setBookmarksOpen(false);
          setEditingBookmarkId(null);
          setNotesOpen(false);
          setOpenShareAyah(null);
          setInspectedWord(null);
          setOpenNoteAyah(null);
        } else if (optionsOpen) {
          setOptionsOpen(false);
        } else if (autoScrollSpeed !== 'off') {
          setAutoScrollSpeed('off');
        } else if (activeView !== 'mushaf') {
          closePageView();
        } else if (window.innerWidth <= 900 && sidebarOpen) {
          setSidebarOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    searchIndex,
    searchLoading,
    playingKey,
    singleVerseMode,
    singleVerseNum,
    pageMode,
    activePage,
    surahId,
    chapterMap,
    wordByWord,
    verses.length,
    handleSelectViewModeSync,
    activeView,
    searchOpen,
    bookmarksOpen,
    notesOpen,
    openShareAyah,
    inspectedWord,
    openNoteAyah,
    optionsOpen,
    autoScrollSpeed,
    sidebarOpen,
    openPageView,
    closePageView,
    togglePauseAudio,
    setOpenNoteAyah,
    setOptionsOpen,
  ]);

  useEffect(() => {
    const onDocClick = (e) => {
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      if (!e.target?.isConnected && path.length === 0) return;
      const inPopover = (name) =>
        path.length > 0
          ? path.some((el) => el?.dataset?.popover === name)
          : Boolean(e.target?.closest?.(`[data-popover="${name}"]`));
      const inClass = (cls) =>
        path.length > 0
          ? path.some((el) => el?.classList?.contains?.(cls))
          : Boolean(e.target?.closest?.(`.${cls}`));

      if (!inPopover('bookmarks')) {
        setBookmarksOpen(false);
        setEditingBookmarkId(null);
      }
      if (!inPopover('notes')) {
        setNotesOpen(false);
      }
      if (!inPopover('share')) {
        setOpenShareAyah(null);
      }
      if (!inPopover('options')) {
        setOptionsOpen(false);
      }
      if (!inClass('word-lookup-bar') && !inClass('inline-word')) {
        setInspectedWord(null);
      }
    };
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, [setOptionsOpen]);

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
    const controller = new AbortController();
    const targetAyah = pendingAyahRef.current;
    pendingAyahRef.current = null;
    currentVisibleAyahRef.current = targetAyah || 1;
    setStorage('quran_last_surah', String(surahId));
    setStorage('quran_last_ayah', String(targetAyah || 1));
    const curHash = window.location.hash.replace(/^#/, '').toLowerCase();
    if (curHash !== 'learn' && curHash !== 'guide' && curHash !== 'riyad' && !curHash.startsWith('riyad:')) {
      const nextHash = targetAyah && targetAyah > 1 ? `#${surahId}:${targetAyah}` : `#${surahId}`;
      window.history.replaceState(null, '', `${getBasePath()}${nextHash}`);
    }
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
      visiblePageRef.current =
        cached.find((v) => v.n === (targetAyah || 1))?.p || cached[0]?.p || 1;
      if (pendingAutoPlayRef.current === surahId) {
        pendingAutoPlayRef.current = null;
        playFullSurah(surahId, 1);
      } else if (activeViewRef.current === 'mushaf') {
        if (targetAyah) {
          if (pageMode) {
            const foundPage = cached.find((v) => v.n === targetAyah)?.p;
            if (foundPage) setActivePage(foundPage);
          }
          scrollToAyah(surahId, targetAyah);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
      return;
    }

    setVerses([]);
    setLoading(true);
    setError('');
    fetch(`./data/surahs/${surahId}.json`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load Surah ${surahId}`);
        return r.json();
      })
      .then((data) => {
        const list = data.verses || [];
        surahCacheRef.current.set(surahId, list);
        setVerses(list);
        setLoading(false);
        visiblePageRef.current =
          list.find((v) => v.n === (targetAyah || 1))?.p || list[0]?.p || 1;
        if (pendingAutoPlayRef.current === surahId) {
          pendingAutoPlayRef.current = null;
          playFullSurah(surahId, 1);
        } else if (activeViewRef.current === 'mushaf') {
          if (targetAyah) {
            if (pageMode) {
              const foundPage = list.find((v) => v.n === targetAyah)?.p;
              if (foundPage) setActivePage(foundPage);
            }
            scrollToAyah(surahId, targetAyah);
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        if (pendingAutoPlayRef.current === surahId) {
          pendingAutoPlayRef.current = null;
          stopAudio();
        }
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [surahId]);

  const matchesChapterQuery = useCallback((ch, qRaw) => {
    if (!ch) return false;
    const qLatin = normalizeLatin(qRaw).trim();
    const qSlug = normalizeSlug(qRaw);
    const qAr = normalizeArabic(qRaw).trim();
    return (
      String(ch.id) === qLatin ||
      normalizeLatin(ch.name).includes(qLatin) ||
      (qSlug.length >= 2 && normalizeSlug(ch.name).includes(qSlug)) ||
      normalizeLatin(ch.meaning).includes(qLatin) ||
      (Boolean(qAr) && normalizeArabic(ch.arabic).includes(qAr)) ||
      (SURAH_ALIASES[ch.id] || []).some(
        (alias) =>
          normalizeLatin(alias).includes(qLatin) ||
          (qSlug.length >= 2 && normalizeSlug(alias).includes(qSlug))
      )
    );
  }, []);

  const filteredChapters = useMemo(() => {
    const q = search.trim();
    const list = !q
      ? [...chapters]
      : chapters.filter((c) => matchesChapterQuery(c, q));
    if (surahSort === 'revelation') {
      list.sort((a, b) => (a.revOrder || a.id) - (b.revOrder || b.id));
    }
    return list;
  }, [chapters, search, surahSort, matchesChapterQuery]);

  const filteredJuzs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return juzs;
    return juzs.filter((j) => {
      if (String(j.id) === q || `juz ${j.id}`.includes(q)) return true;
      return j.ranges.some((r) => matchesChapterQuery(chapterMap.get(r.s), q));
    });
  }, [juzs, chapterMap, search, matchesChapterQuery]);

  const filteredPages = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mushafPages;
    return mushafPages.filter((p) => {
      if (String(p.id) === q || `page ${p.id}`.includes(q) || `p.${p.id}`.includes(q)) return true;
      return p.ranges.some((r) => matchesChapterQuery(chapterMap.get(r.s), q));
    });
  }, [mushafPages, chapterMap, search, matchesChapterQuery]);

  useEffect(() => {
    if (singleVerseMode && activeAudioWord?.s === surahId && activeAudioWord?.n) {
      setSingleVerseNum(activeAudioWord.n);
    }
  }, [singleVerseMode, activeAudioWord, surahId]);

  useEffect(() => {
    if (!singleVerseMode || !singleVerseNum) return;
    currentVisibleAyahRef.current = singleVerseNum;
    setStorage('quran_last_ayah', String(singleVerseNum));
    const p = verses.find((v) => v.n === singleVerseNum)?.p;
    if (p) visiblePageRef.current = p;
  }, [singleVerseMode, singleVerseNum, verses]);

  useEffect(() => {
    if (!pageMode || !mushafPages.length) {
      setPageExtraMap({});
      return;
    }
    const pageObj = mushafPages.find((p) => p.id === activePage);
    const extraSurahIds = pageObj
      ? [...new Set(pageObj.ranges.map((r) => r.s).filter((s) => s !== surahId))]
      : [];
    if (extraSurahIds.length === 0) {
      setPageExtraMap({});
      return;
    }
    const controller = new AbortController();
    const trFolder = TRANSLATIONS.find((t) => t.id === translationSource)?.folder || null;

    Promise.all(
      extraSurahIds.map(async (sId) => {
        let sVerses = surahCacheRef.current.get(sId);
        if (!sVerses) {
          const res = await fetch(`./data/surahs/${sId}.json`, { signal: controller.signal });
          if (res.ok) {
            const data = await res.json();
            sVerses = data.verses || [];
            surahCacheRef.current.set(sId, sVerses);
          } else {
            sVerses = [];
          }
        }
        let sAltTr = {};
        if (trFolder) {
          const trKey = `${trFolder}:${sId}`;
          sAltTr = altTrCacheRef.current.get(trKey);
          if (!sAltTr) {
            const trRes = await fetch(`./data/${trFolder}/${sId}.json`, { signal: controller.signal });
            if (trRes.ok) {
              sAltTr = await trRes.json();
              altTrCacheRef.current.set(trKey, sAltTr);
            } else {
              sAltTr = {};
            }
          }
        }
        return [sId, { verses: sVerses, altTr: sAltTr }];
      })
    )
      .then((entries) => {
        if (controller.signal.aborted) return;
        const next = {};
        entries.forEach(([sId, bundle]) => {
          next[sId] = bundle;
        });
        setPageExtraMap(next);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [pageMode, activePage, mushafPages, surahId, translationSource]);

  const displayedVerses = useMemo(() => {
    if (singleVerseMode && verses.length > 0) {
      const target = verses.find((v) => v.n === singleVerseNum) || verses[0];
      return [target];
    }
    if (pageMode) {
      const pageObj = mushafPages.find((p) => p.id === activePage);
      if (pageObj?.ranges?.length > 1) {
        const out = [];
        for (let idx = 0; idx < pageObj.ranges.length; idx += 1) {
          const r = pageObj.ranges[idx];
          const srcList =
            r.s === surahId
              ? verses
              : pageExtraMap[r.s]?.verses || surahCacheRef.current.get(r.s) || [];
          const slice = srcList.filter((v) => v.n >= r.from && v.n <= r.to);
          const hasPriorVerses = out.length > 0;
          slice.forEach((v, vIdx) => {
            out.push({
              ...v,
              _s: r.s,
              _showHeader: hasPriorVerses && vIdx === 0 && r.from === 1,
            });
          });
        }
        if (out.length > 0) return out;
      }
      const pageVerses = verses.filter((v) => v.p === activePage);
      if (pageVerses.length > 0) return pageVerses;
    }
    return verses;
  }, [verses, pageMode, activePage, singleVerseMode, singleVerseNum, mushafPages, surahId, pageExtraMap]);

  useEffect(() => {
    if (activeView !== 'mushaf' || !displayedVerses.length) return;
    setVisibleMeta({ n: displayedVerses[0].n, j: displayedVerses[0].j, p: displayedVerses[0].p });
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
          if (n && (!el.id || el.id.startsWith(`ayah-${surahId}-`))) {
            currentVisibleAyahRef.current = n;
            visiblePageRef.current = p || 1;
            setStorage('quran_last_ayah', String(n));
            setVisibleMeta({ n, j: j || 1, p: p || 1 });
          }
        }
      },
      { rootMargin: '-18% 0px -65% 0px', threshold: 0 }
    );
    document.querySelectorAll('[data-ayah]').forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [
    displayedVerses,
    wordByWord,
    splitView,
    singleVerseMode,
    activeView,
    pageMode,
    activePage,
    showVerseTrans,
    showTranslit,
  ]);

  useEffect(() => {
    if (verses.length > 0 && !verses.some((v) => v.p === activePage)) {
      const pageObj = mushafPages.find((p) => p.id === activePage);
      const surahOnPage = pageObj?.ranges?.some((r) => r.s === surahId);
      if (!surahOnPage) {
        setActivePage(verses[0].p);
      }
    }
  }, [verses, activePage, mushafPages, surahId]);

  function handleSelectSurah(id, ayahNum = null, targetPage = null) {
    setActiveView('mushaf');
    let startsMidPage = false;
    if (targetPage) {
      setActivePage(targetPage);
    } else if (pageMode && ayahNum) {
      if (id === surahId) {
        const foundPage = verses.find((v) => v.n === ayahNum)?.p;
        if (foundPage) setActivePage(foundPage);
      } else if (mushafPages.length > 0) {
        const matchPage = mushafPages.find((p) =>
          p.ranges.some((r) => r.s === id && ayahNum >= r.from && ayahNum <= r.to)
        );
        if (matchPage) setActivePage(matchPage.id);
      }
    } else if (pageMode && !ayahNum && mushafPages.length > 0) {
      const matchPage = mushafPages.find((p) =>
        p.ranges.some((r) => r.s === id && r.from <= 1 && 1 <= r.to)
      );
      if (matchPage) {
        if (id !== surahId) setActivePage(matchPage.id);
        startsMidPage = matchPage.ranges.length > 1 && matchPage.ranges[0].s !== id;
      }
    }
    setSingleVerseNum(ayahNum || 1);
    const nextHash = ayahNum && ayahNum > 1 ? `#${id}:${ayahNum}` : `#${id}`;
    const basePath = getBasePath();
    if (window.location.pathname !== basePath || window.location.hash !== nextHash || window.location.search) {
      window.history.replaceState(null, '', `${basePath}${nextHash}`);
    }
    if (id === surahId) {
      currentVisibleAyahRef.current = ayahNum || 1;
      setStorage('quran_last_ayah', String(ayahNum || 1));
      const syncedPage = verses.find((v) => v.n === (ayahNum || 1))?.p;
      if (syncedPage) visiblePageRef.current = syncedPage;
      if (ayahNum || startsMidPage) {
        if (!ayahNum && pageMode && !targetPage && verses.length > 0) {
          setActivePage(verses[0].p);
        }
        scrollToAyah(id, ayahNum || 1);
      } else {
        if (pageMode && !targetPage && verses.length > 0) {
          setActivePage(verses[0].p);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      pendingAyahRef.current = ayahNum || (startsMidPage ? 1 : null);
      setSurahId(id);
    }
    if (window.innerWidth <= 900) {
      setSidebarOpen(false);
    }
  }
  handleSelectSurahRef.current = handleSelectSurah;

  useEffect(() => {
    let lastHandledHash = null;
    let dedupTimer = null;
    const syncFromHash = () => {
      const curHash = window.location.hash;
      const wasSubView = activeViewRef.current !== 'mushaf';
      if (curHash === lastHandledHash && !wasSubView) return;
      lastHandledHash = curHash;
      if (dedupTimer) clearTimeout(dedupTimer);
      dedupTimer = setTimeout(() => {
        lastHandledHash = null;
      }, 50);
      const raw = curHash.replace(/^#/, '');
      const lower = raw.toLowerCase();
      if (lower === 'learn' || lower === 'guide' || lower === 'riyad' || lower.startsWith('riyad:')) {
        const nextView = lower.startsWith('riyad') ? 'riyad' : lower;
        activeViewRef.current = nextView;
        setActiveView(nextView);
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }
      activeViewRef.current = 'mushaf';
      setActiveView('mushaf');
      const m = raw.match(/^(\d{1,3})(?::(\d{1,3}))?/);
      if (m) {
        const s = Number(m[1]);
        const n = m[2] ? Number(m[2]) : null;
        if (s >= 1 && s <= 114) {
          if (wasSubView && s === surahIdRef.current && !n) {
            const y = savedScrollYRef.current;
            requestAnimationFrame(() => window.scrollTo({ top: y, behavior: 'auto' }));
            return;
          }
          handleSelectSurahRef.current?.(s, n);
        }
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      if (dedupTimer) clearTimeout(dedupTimer);
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  function handleGoToPage(pageNum) {
    const pObj = mushafPages.find((p) => p.id === pageNum);
    const first = pObj?.ranges?.[0];
    setActivePage(pageNum);
    if (first) {
      handleSelectSurah(first.s, first.from, pageNum);
    }
  }
  handleGoToPageRef.current = handleGoToPage;

  function toggleJuzExpand(juzNum) {
    setExpandedJuz((prev) => {
      const next = new Set(prev);
      if (next.has(juzNum)) next.delete(juzNum);
      else next.add(juzNum);
      return next;
    });
  }

  const handleToggleBookmark = useCallback(
    (ayahNum, overrideSurahId = null) => toggleBookmark(overrideSurahId || surahId, ayahNum, chapterMap),
    [toggleBookmark, surahId, chapterMap]
  );

  const handleDownloadAyahCard = useCallback(
    async (verse, overrideSurahId = null) => {
      const sId = overrideSurahId || surahId;
      const chName = chapterMap.get(sId)?.name || `Surah ${sId}`;
      const trMap = sId === surahId ? altTrMap : pageExtraMap[sId]?.altTr || {};
      const translationText = getVerseTranslation(verse, translationSource, trMap[verse.n]);
      const { downloadAyahCard } = await import('./utils/shareCard');
      await downloadAyahCard({
        verse,
        surahId: sId,
        chName,
        activeScript,
        showTashkeel,
        theme,
        translationText,
        activeFontFamily,
      });
    },
    [chapterMap, surahId, activeScript, showTashkeel, theme, translationSource, altTrMap, pageExtraMap, activeFontFamily]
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

  const handleCopyAyah = useCallback(
    (verse, asMarkdown = false, overrideSurahId = null) => {
      const sId = overrideSurahId || surahId;
      const arabicLine = verse.w
        .map((w) => {
          const raw = w[activeScript.key] || w.a || '';
          return showTashkeel ? raw : stripTashkeel(raw);
        })
        .join(' ');
      const chName = chapterMap.get(sId)?.name || `Surah ${sId}`;
      const trMap = sId === surahId ? altTrMap : pageExtraMap[sId]?.altTr || {};
      const tr = getVerseTranslation(verse, translationSource, trMap[verse.n]);
      const text = asMarkdown
        ? `> ${arabicLine}\n>\n> "${tr}"\n>\n> — [Qur'an ${chName} ${sId}:${verse.n}](https://mushaf.ca/${sId}:${verse.n})`
        : tr
          ? `${arabicLine}\n\n"${tr}"\n— Qur'an ${sId}:${verse.n}`
          : `${arabicLine}\n— Qur'an ${sId}:${verse.n}`;
      navigator.clipboard?.writeText(text).then(() => {
        const copyKey = sId === surahId ? verse.n : `${sId}:${verse.n}`;
        setCopiedAyah(asMarkdown ? `md:${copyKey}` : copyKey);
        if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = setTimeout(() => setCopiedAyah(null), 1500);
      }).catch(() => {});
    },
    [activeScript.key, showTashkeel, chapterMap, surahId, translationSource, altTrMap, pageExtraMap]
  );

  const handleCopyRange = useCallback(
    (startN, endN, overrideSurahId = null) => {
      const sId = overrideSurahId || surahId;
      const srcVerses = sId === surahId ? verses : pageExtraMap[sId]?.verses || [];
      const cleanEnd = Number.isFinite(endN) && endN >= 1 ? endN : startN;
      const s = Math.max(1, Math.min(startN, cleanEnd));
      const e = Math.min(srcVerses.length, Math.max(startN, cleanEnd));
      const slice = srcVerses.filter((v) => v.n >= s && v.n <= e);
      if (slice.length === 0) return;
      const chName = chapterMap.get(sId)?.name || `Surah ${sId}`;
      const trMap = sId === surahId ? altTrMap : pageExtraMap[sId]?.altTr || {};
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
        .map((v) => {
          const tr = getVerseTranslation(v, translationSource, trMap[v.n]);
          return tr ? `${v.n}. ${tr}` : '';
        })
        .filter(Boolean)
        .join('\n');
      const url = `https://mushaf.ca/${sId}:${s}`;
      const out = `> ${arText}\n>\n> ${trText.replace(/\n/g, '\n> ')}\n>\n> — [Qur'an ${chName} ${sId}:${s}–${e}](${url})`;
      navigator.clipboard?.writeText(out).then(() => {
        const copyKey = sId === surahId ? startN : `${sId}:${startN}`;
        setCopiedAyah(`md:${copyKey}`);
        if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = setTimeout(() => setCopiedAyah(null), 1500);
      }).catch(() => {});
    },
    [verses, chapterMap, surahId, activeScript.key, showTashkeel, translationSource, altTrMap, pageExtraMap]
  );

  const handleShareNative = useCallback(
    (verse, overrideSurahId = null) => {
      const sId = overrideSurahId || surahId;
      const chName = chapterMap.get(sId)?.name || `Surah ${sId}`;
      const url = `https://mushaf.ca/${sId}:${verse.n}`;
      const title = `Qur'an ${chName} ${sId}:${verse.n}`;
      const trMap = sId === surahId ? altTrMap : pageExtraMap[sId]?.altTr || {};
      const tr = getVerseTranslation(verse, translationSource, trMap[verse.n]);
      const text = tr ? `"${tr}" — ${title}` : title;
      if (typeof navigator !== 'undefined' && navigator.share) {
        navigator.share({ title, text, url }).catch(() => {});
        return;
      }
      navigator.clipboard?.writeText(`${text}\n${url}`).then(() => {
        const copyKey = sId === surahId ? verse.n : `${sId}:${verse.n}`;
        setCopiedAyah(copyKey);
        if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = setTimeout(() => setCopiedAyah(null), 1500);
      }).catch(() => {});
    },
    [chapterMap, surahId, translationSource, altTrMap, pageExtraMap]
  );

  useEffect(() => {
    if (surahId >= 114 || surahCacheRef.current.has(surahId + 1)) return;
    const timer = setTimeout(() => {
      const nextId = surahId + 1;
      fetch(`./data/surahs/${nextId}.json`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.verses) surahCacheRef.current.set(nextId, data.verses);
        })
        .catch(() => {});
    }, 1200);
    return () => clearTimeout(timer);
  }, [surahId]);

  function openFullSearch() {
    if (!lastFocusedRef.current && document.activeElement instanceof HTMLElement) {
      lastFocusedRef.current = document.activeElement;
    }
    setSearchOpen(true);
    setSearchError('');
    requestAnimationFrame(() => fullSearchInputRef.current?.focus());
    if (!searchIndex && !searchLoading) {
      setSearchLoading(true);
      fetch('./data/search.json')
        .then((r) => {
          if (!r.ok) throw new Error('Search index unavailable');
          return r.json();
        })
        .then((rows) => {
          const normalized = rows.map(([s, n, tr, ar]) => [
            s,
            n,
            tr,
            ar,
            normalizeLatin(tr),
            normalizeArabic(ar),
          ]);
          setSearchIndex(normalized);
          setSearchLoading(false);
        })
        .catch(() => {
          setSearchError('Could not load search index (you may be offline — download offline data in Options → More).');
          setSearchLoading(false);
        });
    }
  }

  useEffect(() => {
    if (playingKey && autoScrollSpeed !== 'off') {
      setAutoScrollSpeed('off');
    }
  }, [playingKey, autoScrollSpeed]);

  useEffect(() => {
    if (autoScrollSpeed === 'off' || activeView !== 'mushaf') return;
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
  }, [autoScrollSpeed, activeView]);

  const handleCycleTafsirSize = useCallback(
    () => setTafsirSize((s) => (s === 'sm' ? 'md' : s === 'md' ? 'lg' : 'sm')),
    [setTafsirSize]
  );

  const handleToggleNote = useCallback(
    (n, overrideSurahId = null) => {
      if (n === null) {
        setOpenNoteAyah(null);
        return;
      }
      const key = overrideSurahId && overrideSurahId !== surahId ? `${overrideSurahId}:${n}` : n;
      setOpenNoteAyah((cur) => (cur === key ? null : key));
    },
    [setOpenNoteAyah, surahId]
  );

  const handleSelectWordTile = useCallback(
    (key) => {
      setActiveWordKey(key);
      if (key) {
        triggerPeekWord(key);
        const [sNum, aNum, wIdx] = key.split('-').map(Number);
        if (sNum && aNum && !Number.isNaN(wIdx)) {
          playAudio(
            `word:${key}`,
            `https://audio.qurancdn.com/wbw/${pad3(sNum)}_${pad3(aNum)}_${pad3(wIdx + 1)}.mp3`
          );
        }
      }
    },
    [playAudio, showTashkeel]
  );


  const deferredFullQuery = useDeferredValue(fullQuery);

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
    const mNamedAyah = q.match(/^([a-zA-Z'’-][a-zA-Z'’\s-]{1,24}?)\s*[: ]\s*(\d{1,3})$/);
    if (mNamedAyah && chapters.length > 0) {
      const nameSlug = normalizeSlug(mNamedAyah[1]);
      const ayahN = Number(mNamedAyah[2]);
      if (nameSlug.length >= 3) {
        const ch = chapters.find((c) => {
          const cs = normalizeSlug(c.name);
          const stripped = cs.replace(/^al/, '');
          const aliasMatch = (SURAH_ALIASES[c.id] || []).some((a) => {
            const as = normalizeSlug(a);
            const aStripped = as.replace(/^al/, '');
            return as === nameSlug || aStripped === nameSlug || as.includes(nameSlug);
          });
          return cs === nameSlug || stripped === nameSlug || cs.includes(nameSlug) || aliasMatch;
        });
        if (ch && ayahN >= 1 && ayahN <= ch.versesCount) {
          return { s: ch.id, n: ayahN, ch };
        }
      }
    }
    const qLower = normalizeLatin(q);
    const qSlug = normalizeSlug(q);
    if (qLower.length >= 3) {
      const tj = TRANSLIT_JUMPS.find((item) =>
        item.keys.some(
          (k) =>
            normalizeLatin(k) === qLower ||
            normalizeSlug(k) === qSlug ||
            (qLower.length >= 4 && normalizeLatin(k).includes(qLower))
        )
      );
      if (tj) {
        const ch = chapterMap.get(tj.s);
        if (ch) return { s: tj.s, n: tj.n, ch };
      }
      if (qSlug.length >= 3 && chapters.length > 0) {
        const ch = chapters.find((c) => {
          const cs = normalizeSlug(c.name);
          const stripped = cs.replace(/^al/, '');
          const ms = normalizeSlug(c.meaning);
          const aliasMatch = (SURAH_ALIASES[c.id] || []).some((a) => {
            const as = normalizeSlug(a);
            const aStripped = as.replace(/^al/, '');
            return as === qSlug || aStripped === qSlug || (qSlug.length >= 4 && as.includes(qSlug));
          });
          return (
            cs === qSlug ||
            stripped === qSlug ||
            ms === qSlug ||
            (qSlug.length >= 4 && cs.includes(qSlug)) ||
            aliasMatch
          );
        });
        if (ch) return { s: ch.id, n: 1, ch };
      }
    }
    return null;
  }, [fullQuery, chapterMap, chapters]);

  const rootsFetchingRef = useRef(false);
  const isRootQuery = fullQuery.trim().startsWith('root:');

  useEffect(() => {
    if (!searchOpen || rootsIndex || rootsFetchingRef.current || !isRootQuery) return;
    let cancelled = false;
    rootsFetchingRef.current = true;
    setSearchLoading(true);
    setSearchError('');
    fetch('./data/roots-index.json')
      .then((r) => {
        if (!r.ok) throw new Error('Roots index unavailable');
        return r.json();
      })
      .then((data) => {
        if (!cancelled && data) setRootsIndex(data);
      })
      .catch(() => {
        if (!cancelled) {
          setSearchError('Could not load root index (you may be offline — download offline data in Options → More).');
        }
      })
      .finally(() => {
        rootsFetchingRef.current = false;
        if (!cancelled) setSearchLoading(false);
      });
    return () => {
      cancelled = true;
      if (rootsFetchingRef.current) {
        rootsFetchingRef.current = false;
        setSearchLoading(false);
      }
    };
  }, [searchOpen, isRootQuery, rootsIndex]);

  const fullSearchData = useMemo(() => {
    if (!searchIndex) return { items: [], total: 0 };
    const q = deferredFullQuery.trim();
    if (q.length < 2) return { items: [], total: 0 };
    if (q.startsWith('root:')) {
      if (!rootsIndex) return { items: [], total: 0 };
      const rt = q.slice(5).replace(/\s+/g, '');
      const refs = rootsIndex[rt] || [];
      if (!refs.length) return { items: [], total: 0 };
      const refSet = new Map(refs.map(([s, n, w]) => [`${s}:${n}`, w]));
      const items = [];
      let total = 0;
      for (const [s, n, tr, ar] of searchIndex) {
        const key = `${s}:${n}`;
        if (refSet.has(key)) {
          total += 1;
          if (items.length < 25) {
            items.push({ s, n, tr, ar, matchedWord: refSet.get(key) || '' });
          }
        }
      }
      return { items, total };
    }
    const qNorm = normalizeLatin(q);
    const qTokens = qNorm.split(/\s+/).filter((t) => t.length >= 2);
    const qAr = normalizeArabic(q);
    const items = [];
    let total = 0;
    for (const [s, n, tr, ar, trNorm, arNorm] of searchIndex) {
      const latinOk = qTokens.length > 0 && qTokens.every((t) => trNorm.includes(t));
      if (latinOk || (qAr && arNorm.includes(qAr))) {
        total += 1;
        if (items.length < 40) items.push({ s, n, tr, ar });
      }
    }
    return { items, total };
  }, [searchIndex, rootsIndex, deferredFullQuery]);

  async function openRootExplorer(rawRoot) {
    if (!rawRoot) return;
    setInspectedWord(null);
    setFullQuery(`root:${rawRoot}`);
    if (!lastFocusedRef.current && document.activeElement instanceof HTMLElement) {
      lastFocusedRef.current = document.activeElement;
    }
    setSearchOpen(true);
    setSearchError('');
    if (!searchIndex || !rootsIndex) {
      const fetchingRoots = !rootsIndex;
      if (fetchingRoots) rootsFetchingRef.current = true;
      setSearchLoading(true);
      try {
        const [sRes, rRes] = await Promise.all([
          searchIndex
            ? null
            : fetch('./data/search.json').then((r) => {
                if (!r.ok) throw new Error('Search unavailable');
                return r.json();
              }),
          rootsIndex
            ? null
            : fetch('./data/roots-index.json').then((r) => {
                if (!r.ok) throw new Error('Roots index unavailable');
                return r.json();
              }),
        ]);
        if (sRes) {
          setSearchIndex(
            sRes.map(([s, n, tr, ar]) => [s, n, tr, ar, normalizeLatin(tr), normalizeArabic(ar)])
          );
        }
        if (rRes) setRootsIndex(rRes);
      } catch {
        setSearchError('Could not load root index (you may be offline — download offline data in Options → More).');
      } finally {
        if (fetchingRoots) rootsFetchingRef.current = false;
        setSearchLoading(false);
      }
    }
  }

  function handleNextRuku() {
    const rukuAyahs = heroVerses
      .filter((v) => rukusMap[`${heroSurahId}:${v.n}`])
      .map((v) => v.n);
    if (!rukuAyahs.length) return;
    const cur =
      (heroSurahId === surahId
        ? currentVisibleAyahRef.current
        : displayedVerses.find((v) => (v._s || surahId) === heroSurahId)?.n) || 1;
    const next = rukuAyahs.find((n) => n > cur) || rukuAyahs[0];
    handleSelectSurah(heroSurahId, next);
  }

  function triggerPeekWord(key) {
    if (showTashkeel) return;
    if (peekTimerRef.current) clearTimeout(peekTimerRef.current);
    setPeekWordKey(key);
    peekTimerRef.current = setTimeout(() => setPeekWordKey(null), 3000);
  }

  function handleInspectInlineWord(verse, idx, event, overrideSurahId = null) {
    const sId = overrideSurahId || surahId;
    const word = verse.w[idx];
    const key = `${sId}-${verse.n}-${idx}`;
    triggerPeekWord(key);
    if (inspectedWord?.key === key) {
      setInspectedWord(null);
      return;
    }
    const rect = event?.currentTarget?.getBoundingClientRect();
    const pos = rect
      ? {
          left: Math.max(200, Math.min(window.innerWidth - 200, rect.left + rect.width / 2)),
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
      surah: sId,
      ayah: verse.n,
      wordPos: idx + 1,
      ref: `${sId}:${verse.n}`,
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

  const openTafsirSurahRef = useRef(null);
  openTafsirSurahRef.current =
    openTafsirAyah === null
      ? null
      : typeof openTafsirAyah === 'string' && openTafsirAyah.includes(':')
        ? Number(openTafsirAyah.split(':')[0]) || surahId
        : surahId;

  async function loadTafsirForSource(targetSurah, source, signal = undefined) {
    setTafsirError('');
    if (source === '817') {
      if (tafsir817CacheRef.current.has(targetSurah)) return;
      try {
        const res = await fetch(`./data/tafsir-817/${targetSurah}.json`, signal ? { signal } : undefined);
        if (!res.ok) throw new Error('Tafsir unavailable');
        const data = await res.json();
        if (signal?.aborted) return;
        tafsir817CacheRef.current.set(targetSurah, data);
        if (targetSurah === surahIdRef.current) setTafsir817Map(data);
        else setTafsirVersion((v) => v + 1);
      } catch (err) {
        if (err?.name === 'AbortError' || signal?.aborted) return;
        if (targetSurah === surahIdRef.current || openTafsirSurahRef.current === targetSurah) {
          setTafsirError('Could not load Tafsīr (you may be offline — download offline data in Options → More).');
        }
      }
      return;
    }
    if (tafsirCacheRef.current.has(targetSurah)) return;
    try {
      const res = await fetch(`./data/tafsir/${targetSurah}.json`, signal ? { signal } : undefined);
      if (!res.ok) throw new Error('Tafsir unavailable');
      const data = await res.json();
      if (signal?.aborted) return;
      tafsirCacheRef.current.set(targetSurah, data);
      if (targetSurah === surahIdRef.current) setTafsirMap(data);
      else setTafsirVersion((v) => v + 1);
    } catch (err) {
      if (err?.name === 'AbortError' || signal?.aborted) return;
      if (targetSurah === surahIdRef.current || openTafsirSurahRef.current === targetSurah) {
        setTafsirError('Could not load Tafsīr (you may be offline — download offline data in Options → More).');
      }
    }
  }

  useEffect(() => {
    if (openTafsirAyah !== null) {
      const controller = new AbortController();
      const targetS =
        typeof openTafsirAyah === 'string' && openTafsirAyah.includes(':')
          ? Number(openTafsirAyah.split(':')[0]) || surahId
          : surahId;
      loadTafsirForSource(targetS, tafsirSource, controller.signal);
      return () => controller.abort();
    }
  }, [openTafsirAyah, tafsirSource, surahId]);

  const handleToggleTafsirCb = useCallback(
    (ayahNum, overrideSurahId = null) => {
      if (ayahNum === null) {
        setOpenTafsirAyah(null);
        return;
      }
      const targetS = overrideSurahId || surahId;
      const key = targetS !== surahId ? `${targetS}:${ayahNum}` : ayahNum;
      setOpenTafsirAyah((cur) => (cur === key ? null : key));
    },
    [surahId, tafsirSource]
  );

  const handleStepTafsir = useCallback(
    (currentAyah, delta) => {
      const next = Math.max(1, Math.min(verses.length || 1, currentAyah + delta));
      if (singleVerseMode) setSingleVerseNum(next);
      if (pageMode) {
        const nextPage = verses.find((v) => v.n === next)?.p;
        if (nextPage) setActivePage(nextPage);
      }
      setOpenTafsirAyah(next);
      requestAnimationFrame(() => {
        document
          .getElementById(`ayah-${surahId}-${next}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    },
    [verses, pageMode, singleVerseMode, surahId]
  );

  const handleStartAbLoop = useCallback(
    (from, to) => {
      setAbLoop({ from, to, active: true });
      playFullSurah(surahId, from, null, true);
    },
    [playFullSurah, surahId]
  );

  const handleToggleShare = useCallback(
    (ayahNum, overrideSurahId = null) => {
      if (ayahNum === null) {
        setOpenShareAyah(null);
        return;
      }
      const key = overrideSurahId && overrideSurahId !== surahId ? `${overrideSurahId}:${ayahNum}` : ayahNum;
      setOpenShareAyah((prev) => (prev === key ? null : key));
    },
    [surahId]
  );

  const handleFocusActiveAudio = useCallback(() => {
    const w = activeAudioWord;
    if (w?.s === surahId && w.n) {
      if (singleVerseMode) setSingleVerseNum(w.n);
      if (pageMode) {
        const p = verses.find((v) => v.n === w.n)?.p;
        if (p) setActivePage(p);
      }
    }
    if (activeViewRef.current !== 'mushaf') {
      setActiveView('mushaf');
      const nextHash = `#${surahId}`;
      const basePath = getBasePath();
      if (window.location.pathname !== basePath || window.location.hash !== nextHash || window.location.search) {
        window.history.pushState(null, '', `${basePath}${nextHash}`);
      }
      requestAnimationFrame(() => focusActiveAudio());
      return;
    }
    focusActiveAudio();
  }, [focusActiveAudio, surahId, activeAudioWord, singleVerseMode, pageMode, verses]);

  const handleVerseTouchStart = useCallback(
    (e) => {
      if (!singleVerseMode || !e.touches?.[0]) return;
      swipeStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    },
    [singleVerseMode]
  );

  const handleVerseTouchEnd = useCallback(
    (e) => {
      if (!singleVerseMode || !swipeStartRef.current || !e.changedTouches?.[0]) return;
      const dx = e.changedTouches[0].clientX - swipeStartRef.current.x;
      const dy = e.changedTouches[0].clientY - swipeStartRef.current.y;
      swipeStartRef.current = null;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) {
          if (singleVerseNum < verses.length) setSingleVerseNum((n) => n + 1);
          else if (surahId < 114) handleSelectSurahRef.current?.(surahId + 1, 1);
        } else if (singleVerseNum > 1) {
          setSingleVerseNum((n) => n - 1);
        } else if (surahId > 1) {
          const prevCount = chapterMap.get(surahId - 1)?.versesCount || 1;
          handleSelectSurahRef.current?.(surahId - 1, prevCount);
        }
      }
    },
    [singleVerseMode, singleVerseNum, verses.length, surahId, chapterMap]
  );

  const effectiveFocusMode = focusMode && !singleVerseMode;
  void tafsirVersion;
  const heroChapter =
    (pageMode && displayedVerses[0]?._s
      ? chapterMap.get(displayedVerses[0]._s)
      : currentChapter) || currentChapter;
  const heroSurahId = heroChapter?.id || surahId;
  const heroVerses = heroSurahId === surahId ? verses : pageExtraMap[heroSurahId]?.verses || [];
  const heroWordCount = useMemo(
    () => heroVerses.reduce((sum, v) => sum + v.w.filter((w) => w.c !== 'end').length, 0),
    [heroVerses]
  );

  useEffect(() => {
    setInfoExpanded(false);
    if (!infoOpen) return;
    const cached = infoCacheRef.current.get(heroSurahId);
    if (cached) {
      setSurahInfo(cached);
      return;
    }
    setSurahInfo(null);
    const controller = new AbortController();
    fetch(`./data/info/${heroSurahId}.json`, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        infoCacheRef.current.set(heroSurahId, data);
        setSurahInfo(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [heroSurahId, infoOpen]);
  const showTopBismillah = Boolean(
    heroChapter?.bismillahPre &&
      ((!pageMode && !singleVerseMode) || (displayedVerses[0]?.n || 1) === 1)
  );
  const noteEntries = useMemo(() => Object.entries(notesMap), [notesMap]);
  const bookmarkedIds = useMemo(() => new Set(bookmarks.map((b) => b.id)), [bookmarks]);
  const hasMultipleRukus = useMemo(() => {
    let count = 0;
    for (let i = 0; i < heroVerses.length; i += 1) {
      if (rukusMap[`${heroSurahId}:${heroVerses[i].n}`]) {
        count += 1;
        if (count > 1) return true;
      }
    }
    return false;
  }, [heroVerses, rukusMap, heroSurahId]);
  const surahWordCount = useMemo(
    () => verses.reduce((acc, v) => acc + v.w.length, 0),
    [verses]
  );

  return (
    <div
      className={`app-shell theme-${theme} ${effectiveFocusMode ? 'focus-mode' : ''} ${
        playingKey ? 'has-mini-player' : ''
      } ${sidebarOpen ? 'sidebar-open' : ''} ${
        sidebarOpen && sidebarMinimized ? 'sidebar-minimized' : ''
      } ${
        printMode === 'arabic'
          ? 'print-arabic-only'
          : printMode === 'compact'
            ? 'print-compact-2col'
            : ''
      }`}
    >
      <a href="#main-content" className="skip-link">
        Skip to verses
      </a>
      <div className="reading-progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="reading-progress-bar" style={{ width: '0%' }} />
      </div>
      <Sidebar
        sidebarOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        minimized={sidebarMinimized}
        onToggleMinimized={() => setSidebarMinimized((m) => !m)}
        readCount={readSurahs.size}
        navMode={navMode}
        onChangeNavMode={setNavMode}
        surahSort={surahSort}
        onChangeSurahSort={setSurahSort}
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
          {activeView === 'learn' ? (
            <Suspense fallback={<div className="status">Loading Learn Arabic...</div>}>
              <LearnModal
                open
                onClose={closePageView}
                onOpenGuide={() => openPageView('guide')}
                activeFontFamily={activeFontFamily}
              />
            </Suspense>
          ) : activeView === 'guide' ? (
            <Suspense fallback={<div className="status">Loading Live Guide...</div>}>
              <HelpModal
                open
                onClose={closePageView}
                onOpenLearn={() => openPageView('learn')}
                activeFontFamily={activeFontFamily}
              />
            </Suspense>
          ) : activeView === 'riyad' ? (
            <Suspense fallback={<div className="status">Loading Riyad-us-Saliheen...</div>}>
              <RiyadPage
                open
                onClose={closePageView}
                onOpenLearn={() => openPageView('learn')}
                onOpenGuide={() => openPageView('guide')}
                activeFontFamily={activeFontFamily}
                arabicRem={arabicRem}
              />
            </Suspense>
          ) : (
            <>
          {!effectiveFocusMode && (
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
                <div className="masthead-actions">
                  <button
                    type="button"
                    className="pill-btn"
                    title="Learn how to read Arabic (28 letters, Tashkeel & Tajweed basics)"
                    onClick={() => openPageView('learn')}
                  >
                    <Icon d={ICONS.wordTrans} size={13} />
                    <span>Learn Arabic</span>
                  </button>
                  <button
                    type="button"
                    className="pill-btn"
                    title="Read Imam An-Nawawi's Riyad-us-Saliheen (20 Books, 1,896 Hadiths)"
                    onClick={() => openPageView('riyad')}
                  >
                    <Icon d={ICONS.hadith} size={13} />
                    <span>Riyad-us-Saliheen</span>
                  </button>
                </div>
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
                    onClick={() => {
                      setBookmarksOpen((o) => !o);
                    }}
                  >
                    <Icon d={ICONS.bookmark} size={14} />
                    <span>Bookmarks ({bookmarks.length})</span>
                  </button>
                  {bookmarksOpen && (
                    <div className="bookmarks-menu">
                      <div className="bookmarks-menu-header">
                        <span>Saved Bookmarks ({bookmarks.length})</span>
                        <button
                          type="button"
                          className="icon-action-btn"
                          aria-label="Close bookmarks menu"
                          onClick={() => setBookmarksOpen(false)}
                        >
                          <Icon d={ICONS.close} size={12} />
                        </button>
                      </div>
                      {bookmarks.map((b) => (
                        <div key={b.id} className="bookmark-menu-row">
                          {editingBookmarkId === b.id ? (
                            <form
                              className="bookmark-rename-form"
                              onSubmit={(e) => {
                                e.preventDefault();
                                renameBookmark(b.id, bookmarkDraft);
                                setEditingBookmarkId(null);
                              }}
                            >
                              <input
                                type="text"
                                className="bookmark-rename-input"
                                value={bookmarkDraft}
                                autoFocus
                                onFocus={(e) => e.currentTarget.select()}
                                onChange={(e) => setBookmarkDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Escape') {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    cancelRenameRef.current = true;
                                    setEditingBookmarkId(null);
                                  }
                                }}
                                onBlur={() => {
                                  if (cancelRenameRef.current) {
                                    cancelRenameRef.current = false;
                                    return;
                                  }
                                  renameBookmark(b.id, bookmarkDraft);
                                  setEditingBookmarkId(null);
                                }}
                              />
                            </form>
                          ) : (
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
                          )}
                          <button
                            type="button"
                            className="icon-action-btn"
                            title="Rename bookmark"
                            aria-label="Rename bookmark"
                            onMouseDown={(e) => {
                              if (editingBookmarkId === b.id) e.preventDefault();
                            }}
                            onClick={() => {
                              cancelRenameRef.current = false;
                              if (editingBookmarkId === b.id) {
                                renameBookmark(b.id, bookmarkDraft);
                                setEditingBookmarkId(null);
                                return;
                              }
                              setEditingBookmarkId(b.id);
                              setBookmarkDraft(b.label);
                            }}
                          >
                            <Icon d={ICONS.script} size={12} />
                          </button>
                          <button
                            type="button"
                            className="icon-action-btn"
                            title="Remove bookmark"
                            aria-label="Remove bookmark"
                            onClick={() => {
                              if (editingBookmarkId === b.id) setEditingBookmarkId(null);
                              if (bookmarks.length <= 1) setBookmarksOpen(false);
                              removeBookmark(b.id);
                            }}
                          >
                            <Icon d={ICONS.close} size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {noteEntries.length > 0 && (
                <div className="bookmarks-dropdown-wrap" data-popover="notes">
                  <button
                    type="button"
                    className={`toggle-btn ${notesOpen ? 'active' : ''}`}
                    title="View all saved study notes"
                    onClick={() => {
                      setNotesOpen((o) => !o);
                    }}
                  >
                    <Icon d={ICONS.script} size={14} />
                    <span>Notes ({noteEntries.length})</span>
                  </button>
                  {notesOpen && (
                    <div className="bookmarks-menu">
                      <div className="bookmarks-menu-header">
                        <span>Study Notes ({noteEntries.length})</span>
                        <button
                          type="button"
                          className="icon-action-btn"
                          aria-label="Close notes menu"
                          onClick={() => setNotesOpen(false)}
                        >
                          <Icon d={ICONS.close} size={12} />
                        </button>
                      </div>
                      {noteEntries.map(([ref, txt]) => {
                        const [ns, na] = ref.split(':').map(Number);
                        const chName = chapterMap.get(ns)?.name || `Surah ${ns}`;
                        return (
                          <div key={ref} className="bookmark-menu-row">
                            <button
                              type="button"
                              className="bookmark-jump-btn"
                              title={txt}
                              onClick={() => {
                                setNotesOpen(false);
                                if (ns && na) handleSelectSurah(ns, na);
                              }}
                            >
                              <strong>{chName} {ref}</strong> — {txt.slice(0, 34)}
                              {txt.length > 34 ? '…' : ''}
                            </button>
                            <button
                              type="button"
                              className="icon-action-btn"
                              title="Delete note"
                              aria-label={`Delete note for ${ref}`}
                              onClick={() => {
                                if (noteEntries.length <= 1) setNotesOpen(false);
                                deleteNote(ref);
                              }}
                            >
                              <Icon d={ICONS.close} size={12} />
                            </button>
                          </div>
                        );
                      })}
                      <div className="notes-menu-footer">
                        <button
                          type="button"
                          className="pill-btn"
                          onClick={handleExportNotes}
                        >
                          Export .md
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="nav-arrows">
              <button
                type="button"
                className="toggle-btn"
                title="Tajweed guide & keyboard shortcuts (?)"
                aria-label="Guide & shortcuts"
                onClick={() => openPageView('guide')}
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
                title={
                  pageMode
                    ? activePage <= 1
                      ? 'Already at first page'
                      : `Go to Page ${activePage - 1}`
                    : surahId <= 1
                      ? 'Already at first surah'
                      : `Go to Surah ${surahId - 1}`
                }
                disabled={pageMode ? activePage <= 1 : surahId <= 1}
                onClick={() =>
                  pageMode ? handleGoToPage(activePage - 1) : handleSelectSurah(surahId - 1)
                }
              >
                <Icon d={ICONS.prev} />
                <span>Prev</span>
              </button>
              <button
                type="button"
                className="toggle-btn"
                title={
                  pageMode
                    ? activePage >= 604
                      ? 'Already at last page'
                      : `Go to Page ${activePage + 1}`
                    : surahId >= 114
                      ? 'Already at last surah'
                      : `Go to Surah ${surahId + 1}`
                }
                disabled={pageMode ? activePage >= 604 : surahId >= 114}
                onClick={() =>
                  pageMode ? handleGoToPage(activePage + 1) : handleSelectSurah(surahId + 1)
                }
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
            showTajweed={showTajweed && scriptType === 'uthmani' && showTashkeel}
            onToggleTajweed={() => {
              const next = !(showTajweed && scriptType === 'uthmani' && showTashkeel);
              setShowTajweed(next);
              if (next && scriptType !== 'uthmani') {
                setScriptType('uthmani');
                if (arabicFont === 'nastaliq') setArabicFont('scheherazade');
              }
              if (next && !showTashkeel) setShowTashkeel(true);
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
            onSelectViewMode={handleSelectViewModeSync}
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
            onStartAbLoop={handleStartAbLoop}
            totalVerses={verses.length}
            autoAdvance={autoAdvance}
            onToggleAutoAdvance={() => setAutoAdvance((a) => !a)}
            sleepMode={sleepMode}
            onChangeSleepMode={setSleepMode}
            offlineStatus={offlineStatus}
            offlineProgress={offlineProgress}
            onDownloadOffline={handleDownloadOffline}
            printMode={printMode}
            onChangePrintMode={setPrintMode}
            onResetDefaults={handleResetDefaults}
          />
          </div>

          <header className="hero">
            {heroChapter && (() => {
              const heroId = heroChapter.id;
              return (
              <>
                <div className="hero-badge">
                  Surah {heroChapter.id} · {heroChapter.place} · {heroChapter.versesCount}{' '}
                  Ayat
                </div>
                <h1 className="arabic-title" dir="rtl" lang="ar">
                  سُورَةُ {heroChapter.arabic}
                </h1>
                <p className="english-title">
                  {heroChapter.name}{' '}
                  <span className="muted">— {heroChapter.meaning}</span>
                </p>
                {SURAH_ALIASES[heroId]?.length > 0 && (
                  <p className="muted" style={{ fontSize: '0.82rem', margin: '-0.2rem 0 0.75rem' }}>
                    Also known as: {SURAH_ALIASES[heroId].join(' · ')}
                  </p>
                )}
                <div className="hero-actions">
                  <button
                    type="button"
                    className={`toggle-btn ${
                      playingKey === `surah:${heroId}` || playingKey?.startsWith(`surah:${heroId}:`)
                        ? 'active'
                        : ''
                    }`}
                    title={
                      playingKey === `surah:${heroId}` || playingKey?.startsWith(`surah:${heroId}:`)
                        ? 'Stop full-surah recitation'
                        : 'Play full surah with word-synced highlighting'
                    }
                    onClick={() =>
                      playingKey === `surah:${heroId}` || playingKey?.startsWith(`surah:${heroId}:`)
                        ? stopAudio()
                        : playFullSurah(heroId)
                    }
                  >
                    <Icon
                      d={
                        playingKey === `surah:${heroId}` ||
                        playingKey?.startsWith(`surah:${heroId}:`)
                          ? ICONS.stop
                          : ICONS.play
                      }
                      size={14}
                    />
                    <span>
                      {playingKey === `surah:${heroId}` || playingKey?.startsWith(`surah:${heroId}:`)
                        ? 'Stop Surah'
                        : 'Play Full Surah'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${readSurahs.has(heroId) ? 'active' : ''}`}
                    title={
                      readSurahs.has(heroId)
                        ? 'Unmark this surah as read'
                        : 'Mark this surah as read in your progress tracker'
                    }
                    onClick={() => toggleSurahRead(heroId)}
                  >
                    <Icon d={ICONS.check} size={14} />
                    <span>{readSurahs.has(heroId) ? 'Read' : 'Mark Read'}</span>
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
                  {hasMultipleRukus && (
                    <button
                      type="button"
                      className="toggle-btn"
                      title="Jump to the next thematic section (Rukūʿ)"
                      onClick={handleNextRuku}
                    >
                      <span>Next Section ›</span>
                    </button>
                  )}
                  {heroChapter.versesCount > 10 && (
                    <form
                      className="quick-ayah-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        const num = Number(quickAyahInput);
                        if (num >= 1 && num <= heroChapter.versesCount) {
                          handleSelectSurah(heroId, num);
                          setQuickAyahInput('');
                        }
                      }}
                    >
                      <input
                        type="number"
                        min={1}
                        max={heroChapter.versesCount}
                        className="quick-ayah-input"
                        placeholder={`Ayah 1–${heroChapter.versesCount}`}
                        aria-label="Jump to ayah number"
                        title={`Jump directly to any ayah (1–${heroChapter.versesCount})`}
                        value={quickAyahInput}
                        onChange={(e) => setQuickAyahInput(e.target.value)}
                      />
                      <button type="submit" className="pill-btn" title="Jump to ayah">
                        Go
                      </button>
                    </form>
                  )}
                  {new Date().getDay() === 5 && heroId !== 18 && (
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
              );
            })()}
          </header>

          {infoOpen && (
            <SurahInfoCard
              surahInfo={surahInfo}
              verses={heroVerses}
              surahWordCount={heroWordCount}
              currentChapter={heroChapter}
              infoExpanded={infoExpanded}
              onToggleExpanded={() => setInfoExpanded((e) => !e)}
              onClose={() => setInfoOpen(false)}
            />
          )}

          {showTopBismillah && (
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
                      if (singleVerseNum > 1) {
                        setSingleVerseNum((n) => n - 1);
                      } else if (surahId > 1) {
                        const prevCount = chapterMap.get(surahId - 1)?.versesCount || 1;
                        handleSelectSurah(surahId - 1, prevCount);
                      }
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
                <MushafFlowView
                  displayedVerses={displayedVerses}
                  surahId={surahId}
                  chapterMap={chapterMap}
                  activeScript={activeScript}
                  activeFontFamily={activeFontFamily}
                  arabicFontSize={scale.arabic}
                  arabicLineHeight={arabicLineHeight}
                  showTashkeel={showTashkeel}
                  showTajweed={showTajweed}
                  scriptType={scriptType}
                  peekWordKey={peekWordKey}
                  inspectedWord={inspectedWord}
                  activeAudioWord={activeAudioWord}
                  rubsMap={rubsMap}
                  rukusMap={rukusMap}
                  sajdahAyahs={SAJDAH_AYAHS}
                  onInspectInlineWord={handleInspectInlineWord}
                  onTouchStart={handleVerseTouchStart}
                  onTouchEnd={handleVerseTouchEnd}
                />
              ) : (
                <main
                  id="main-content"
                  className="verses-list"
                  onTouchStart={handleVerseTouchStart}
                  onTouchEnd={handleVerseTouchEnd}
                >
                  {displayedVerses.map((verse) => {
                    const vSurahId = verse._s || surahId;
                    const vCh = verse._showHeader ? chapterMap.get(vSurahId) : null;
                    const vTotalVerses =
                      vSurahId === surahId
                        ? verses.length
                        : chapterMap.get(vSurahId)?.versesCount || pageExtraMap[vSurahId]?.verses?.length || 1;
                    const vAltTr =
                      vSurahId === surahId
                        ? altTrMap[verse.n]
                        : pageExtraMap[vSurahId]?.altTr?.[verse.n];
                    const ayahStateKey = vSurahId === surahId ? verse.n : `${vSurahId}:${verse.n}`;
                    const isPlayingThisAyah =
                      playingKey === `ayah:${vSurahId}:${verse.n}` ||
                      (Boolean(playingKey?.startsWith(`surah:${vSurahId}`)) &&
                        (activeAudioWord
                          ? activeAudioWord.s === vSurahId && activeAudioWord.n === verse.n
                          : playingKey === `surah:${vSurahId}:${verse.n}` ||
                            (verse.n === 1 && playingKey === `surah:${vSurahId}`)));
                    const activeWordPos =
                      activeAudioWord?.s === vSurahId && activeAudioWord?.n === verse.n
                        ? activeAudioWord.pos
                        : null;
                    const inspectedWordPos =
                      inspectedWord?.surah === vSurahId && inspectedWord?.ayah === verse.n
                        ? inspectedWord.wordPos
                        : null;
                    const activeWordTileIdx =
                      activeWordKey && activeWordKey.startsWith(`${vSurahId}-${verse.n}-`)
                        ? Number(activeWordKey.split('-')[2])
                        : null;
                    const copiedMode =
                      copiedAyah === ayahStateKey
                        ? 'plain'
                        : copiedAyah === `md:${ayahStateKey}`
                          ? 'md'
                          : null;
                    const vTafsirSourceMap =
                      vSurahId === surahId
                        ? tafsirSource === '817'
                          ? tafsir817Map
                          : tafsirMap
                        : (tafsirSource === '817' ? tafsir817CacheRef : tafsirCacheRef).current.get(
                            vSurahId
                          ) || {};
                    const tafsirText =
                      openTafsirAyah === ayahStateKey
                        ? resolveTafsirText(vTafsirSourceMap, verse.n, tafsirSource) ||
                          (tafsirError || null)
                        : null;
                    return (
                      <React.Fragment key={`${vSurahId}:${verse.n}`}>
                        {vCh && (
                          <div className="page-surah-divider">
                            <h2 className="arabic-title" dir="rtl" lang="ar">
                              سُورَةُ {vCh.arabic}
                            </h2>
                            <p className="english-title">
                              {vCh.name} <span className="muted">— {vCh.meaning}</span>
                            </p>
                            {vCh.bismillahPre && (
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
                          </div>
                        )}
                        <VerseCard
                          verse={verse}
                          surahId={vSurahId}
                          totalVerses={vTotalVerses}
                          rubNum={rubsMap[`${vSurahId}:${verse.n}`]}
                          rukuNum={rukusMap[`${vSurahId}:${verse.n}`]}
                          isSajdah={SAJDAH_AYAHS.has(`${vSurahId}:${verse.n}`)}
                          muqattaat={MUQATTAAT[`${vSurahId}:${verse.n}`]}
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
                          altTrText={vAltTr}
                          scale={scale}
                          activeFontFamily={activeFontFamily}
                          arabicLineHeight={arabicLineHeight}
                          isPlayingThisAyah={isPlayingThisAyah}
                          activeWordPos={activeWordPos}
                          inspectedWordPos={inspectedWordPos}
                          activeWordTileIdx={activeWordTileIdx}
                          isTafsirOpen={openTafsirAyah === ayahStateKey}
                          tafsirSource={tafsirSource}
                          tafsirText={tafsirText}
                          tafsirSize={tafsirSize}
                          onCycleTafsirSize={handleCycleTafsirSize}
                          onStepTafsir={vSurahId === surahId ? handleStepTafsir : null}
                          noteText={notesMap[`${vSurahId}:${verse.n}`] || ''}
                          isNoteOpen={openNoteAyah === ayahStateKey}
                          onToggleNote={handleToggleNote}
                          onSaveNote={handleSaveNote}
                          onExportNotes={handleExportNotes}
                          peekWordKey={peekWordKey}
                          copiedMode={copiedMode}
                          isBookmarked={bookmarkedIds.has(`${vSurahId}:${verse.n}`)}
                          isShareOpen={openShareAyah === ayahStateKey}
                          onToggleShare={handleToggleShare}
                          onPlayAyah={playSyncedAyah}
                          onPlayFromHere={playFullSurah}
                          onStopAudio={stopAudio}
                          onToggleTafsir={handleToggleTafsirCb}
                          onSetTafsirSource={setTafsirSource}
                          onCopyAyah={handleCopyAyah}
                          onCopyRange={handleCopyRange}
                          onShareNative={handleShareNative}
                          onDownloadCard={handleDownloadAyahCard}
                          onToggleBookmark={handleToggleBookmark}
                          onInspectInlineWord={handleInspectInlineWord}
                          onSelectWordTile={handleSelectWordTile}
                        />
                      </React.Fragment>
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

      <Suspense fallback={null}>
        {searchOpen && (
          <SearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            fullSearchInputRef={fullSearchInputRef}
            fullQuery={fullQuery}
            onChangeQuery={setFullQuery}
            directJumpMatch={directJumpMatch}
            searchLoading={searchLoading}
            searchError={searchError}
            onRandomAyah={handleRandomAyah}
            fullSearchResults={fullSearchData.items}
            fullSearchTotal={fullSearchData.total}
            chapterMap={chapterMap}
            onSelectSurah={handleSelectSurah}
          />
        )}
      </Suspense>

      <WordLookupBar
        inspectedWord={inspectedWord}
        playingKey={playingKey}
        activeFontFamily={activeFontFamily}
        onPlayAudio={playAudio}
        onOpenRoot={openRootExplorer}
        onClose={() => setInspectedWord(null)}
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
        onFocusActive={handleFocusActiveAudio}
        onRewind10={rewind10}
        onSeek={seekAudio}
        onCycleSpeed={() =>
          setPlaybackRate((r) => (r === 0.75 ? 1 : r === 1 ? 1.25 : r === 1.25 ? 1.5 : 0.75))
        }
        onCycleRepeat={cycleRepeatMode}
        onStop={stopAudio}
      />

      {audioError && (
        <div className="audio-error-toast" role="alert">
          <span>{audioError}</span>
          <button
            type="button"
            className="icon-action-btn"
            aria-label="Dismiss audio error"
            onClick={clearAudioError}
          >
            <Icon d={ICONS.close} size={12} />
          </button>
        </div>
      )}

      {effectiveFocusMode && (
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

      {autoScrollSpeed !== 'off' && activeView === 'mushaf' && (
        <button
          type="button"
          className={`exit-focus-pill autoscroll-pill ${effectiveFocusMode ? 'stacked' : ''}`}
          title="Stop hands-free auto-scroll (Esc)"
          onClick={() => setAutoScrollSpeed('off')}
        >
          <span>Auto-Scroll ({autoScrollSpeed}) ×</span>
        </button>
      )}

      {showBackToTop && (
        <button
          type="button"
          className="back-to-top"
          title="Scroll back to top"
          aria-label="Scroll back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <Icon d={ICONS.arrowUp} size={16} />
        </button>
      )}
    </div>
  );
}
