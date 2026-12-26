import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getRecitationTranslit, renderTajweedHtml, TAJWEED_LEGEND } from './tajweed';

const FONT_SIZES = {
  sm: { arabic: '1.7rem', translit: '0.78rem', trans: '0.74rem' },
  md: { arabic: '2.2rem', translit: '0.88rem', trans: '0.82rem' },
  lg: { arabic: '2.8rem', translit: '0.98rem', trans: '0.9rem' },
};

const SCRIPTS = {
  uthmani: {
    label: 'Uthmani',
    key: 'u',
    bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ',
  },
  indopak: {
    label: 'IndoPak',
    key: 'i',
    bismillah: 'بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ',
  },
  imlaei: {
    label: 'Imlaei',
    key: 'm',
    bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  },
};

const ARABIC_FONTS = {
  amiri: { label: 'Amiri', family: "'Amiri', serif" },
  scheherazade: { label: 'Scheherazade', family: "'Scheherazade New', serif" },
  noto: { label: 'Noto Naskh', family: "'Noto Naskh Arabic', serif" },
  nastaliq: { label: 'Nastaliq (IndoPak)', family: "'Noto Nastaliq Urdu', 'Scheherazade New', serif" },
};

function stripTashkeel(text) {
  return String(text || '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g, '')
    .replace(/\u0671/g, '\u0627');
}

const Icon = ({ d, size = 15 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const ICONS = {
  translit: ['M5 8l6 6', 'M4 14l6-6 2-3', 'M2 5h12', 'M7 2h1', 'M22 22l-5-10-5 10', 'M14 18h6'],
  wordTrans: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
  fullVerse: ['M3 6h18', 'M3 12h15', 'M3 18h12'],
  tashkeel: ['M12 3v3', 'M18.36 5.64l-2.12 2.12', 'M5.64 5.64l2.12 2.12', 'M6 15a6 6 0 0 0 12 0'],
  jump: ['M5 12h14', 'M13 5l7 7-7 7'],
  sun: ['M12 3v2', 'M12 19v2', 'M4.93 4.93l1.41 1.41', 'M17.66 17.66l1.41 1.41', 'M3 12h2', 'M19 12h2', 'M4.93 19.07l1.41-1.41', 'M17.66 6.34l1.41-1.41', 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z'],
  moon: 'M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z',
  script: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'],
  font: ['M4 7V4h16v3', 'M9 20h6', 'M12 4v16'],
  size: ['M3 7V5h10v2', 'M8 5v14', 'M15 11V9h6v2', 'M18 9v10'],
  tajweed: ['M12 2a10 10 0 1 0 10 10', 'M12 12l7-7', 'M12 6v6h6'],
  connected: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  wbw: ['M3 3h7v7H3z', 'M14 3h7v7h-7z', 'M3 14h7v7H3z', 'M14 14h7v7h-7z'],
  sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
  bookmark: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
  copy: ['M9 9h13v13H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
  quote: [
    'M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z',
    'M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z',
  ],
  check: 'M20 6L9 17l-5-5',
  arrowUp: ['M12 19V5', 'M5 12l7-7 7 7'],
  close: ['M18 6L6 18', 'M6 6l12 12'],
  play: 'M6 4l14 8-14 8z',
  pause: ['M6 4h4v16H6z', 'M14 4h4v16h-4z'],
  focus: ['M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z', 'M12 6v2', 'M12 16v2', 'M6 12h2', 'M16 12h2'],
  playFrom: ['M13 19l9-7-9-7v14z', 'M2 19l9-7-9-7v14z'],
  stop: 'M6 6h12v12H6z',
  repeat: ['M17 1l4 4-4 4', 'M3 11V9a4 4 0 0 1 4-4h14', 'M7 23l-4-4 4-4', 'M21 13v2a4 4 0 0 1-4 4H3'],
  volume: ['M11 5L6 9H2v6h4l5 4V5z', 'M15.54 8.46a5 5 0 0 1 0 7.07'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M21 21l-4.35-4.35'],
  info: ['M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z', 'M12 16v-4', 'M12 8h.01'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  image: ['M3 3h18v18H3z', 'M8.5 8.5a1.5 1.5 0 1 0 0 .01', 'M21 15l-5-5L5 21'],
  dice: ['M4 4h16v16H4z', 'M9 9h.01', 'M15 9h.01', 'M9 15h.01', 'M15 15h.01'],
  help: ['M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z', 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3', 'M12 17h.01'],
  columns: ['M3 3h18v18H3z', 'M12 3v18'],
  eye: ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  prev: 'M15 18l-6-6 6-6',
  next: 'M9 18l6-6-6-6',
};

const PAGE_STEP = 40;
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const SAJDAH_AYAHS = new Set([
  '7:206',
  '13:15',
  '16:50',
  '17:109',
  '19:58',
  '22:18',
  '22:77',
  '25:60',
  '27:26',
  '32:15',
  '38:24',
  '41:38',
  '53:62',
  '84:21',
  '96:19',
]);

const QUICK_JUMPS = [
  { label: 'Al-Fatihah 1:1', s: 1, n: 1 },
  { label: 'Ayat al-Kursi 2:255', s: 2, n: 255 },
  { label: 'Al-Kahf 18', s: 18, n: 1 },
  { label: 'Yasin 36', s: 36, n: 1 },
  { label: 'Ar-Rahman 55', s: 55, n: 1 },
  { label: 'Al-Mulk 67', s: 67, n: 1 },
];

const TOPICS = [
  { label: 'Patience', query: 'patient' },
  { label: 'Gratitude', query: 'grateful' },
  { label: 'Mercy', query: 'merciful' },
  { label: 'Forgiveness', query: 'forgiving' },
  { label: 'Prayer', query: 'prayer' },
  { label: 'Charity', query: 'spend' },
  { label: 'Knowledge', query: 'knowledge' },
  { label: 'Trust (Tawakkul)', query: 'rely upon Allah' },
];

const QURAN_DUAS = [
  { label: 'Good in both worlds (2:201)', s: 2, n: 201 },
  { label: 'Do not burden us (2:286)', s: 2, n: 286 },
  { label: 'Steadfast hearts (3:8)', s: 3, n: 8 },
  { label: 'Forgive our sins (3:193)', s: 3, n: 193 },
  { label: "Adam's repentance (7:23)", s: 7, n: 23 },
  { label: 'Establish prayer (14:40)', s: 14, n: 40 },
  { label: 'Increase knowledge (20:114)', s: 20, n: 114 },
  { label: "Yunus's du'a (21:87)", s: 21, n: 87 },
  { label: 'Comfort of our eyes (25:74)', s: 25, n: 74 },
  { label: 'Forgive believers (59:10)', s: 59, n: 10 },
];

const SUNNAH_SURAHS = [
  { label: 'Al-Kahf (18)', s: 18, n: 1 },
  { label: 'Al-Mulk (67)', s: 67, n: 1 },
  { label: 'Al-Ikhlas (112)', s: 112, n: 1 },
  { label: 'Al-Falaq (113)', s: 113, n: 1 },
  { label: 'An-Nas (114)', s: 114, n: 1 },
];

const RECITERS = {
  alafasy: { label: 'Alafasy', folder: 'audio' },
  husary: { label: 'Al-Husary', folder: 'audio-husary' },
  minshawi: { label: 'Al-Minshawi', folder: 'audio-minshawi' },
  abdulbasit: { label: 'Abdul Basit', folder: 'audio-abdulbasit' },
  sudais: { label: 'As-Sudais', folder: 'audio-sudais' },
};

const CURATED_DAILY = [
  [1, 5],
  [2, 152],
  [2, 186],
  [2, 255],
  [2, 286],
  [3, 139],
  [13, 28],
  [14, 7],
  [16, 97],
  [24, 35],
  [29, 69],
  [39, 53],
  [55, 13],
  [65, 3],
  [94, 5],
  [103, 1],
];

function pad3(n) {
  return String(n).padStart(3, '0');
}

function toArabicNum(n) {
  return String(n)
    .split('')
    .map((d) => ARABIC_DIGITS[Number(d)] ?? d)
    .join('');
}

function getInitialRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  const m = hash.match(/^(\d{1,3})(?::(\d{1,3}))?/);
  if (m) {
    const s = Number(m[1]);
    const n = m[2] ? Number(m[2]) : null;
    if (s >= 1 && s <= 114) return { s, n };
  }
  const saved = Number(localStorage.getItem('quran_last_surah'));
  if (saved >= 1 && saved <= 114) return { s: saved, n: null };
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
  const [navMode, setNavMode] = useState(() => localStorage.getItem('quran_nav') || 'surahs');
  const [expandedJuz, setExpandedJuz] = useState(() => new Set([1]));
  const [surahId, setSurahId] = useState(initialRoute.s);
  const [pageMode, setPageMode] = useState(() => localStorage.getItem('quran_page_mode') === '1');
  const [activePage, setActivePage] = useState(1);
  const [splitView, setSplitView] = useState(() => localStorage.getItem('quran_split') === '1');
  const [focusMode, setFocusMode] = useState(() => localStorage.getItem('quran_focus') === '1');
  const [helpOpen, setHelpOpen] = useState(false);
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [optionsOpen, setOptionsOpen] = useState(() => localStorage.getItem('quran_opts') === '1');
  const [bookmarksOpen, setBookmarksOpen] = useState(false);
  const [ayahJump, setAyahJump] = useState('');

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
    if (saved === 'dark' || saved === 'sepia' || saved === 'light') return saved;
    return localStorage.getItem('quran_dark') === '0' ? 'light' : 'dark';
  });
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
  const [loopAyah, setLoopAyah] = useState(() => localStorage.getItem('quran_loop') === '1');
  const [translationSource, setTranslationSource] = useState(
    () => localStorage.getItem('quran_tr') || 'saheeh'
  );
  const [tr85Map, setTr85Map] = useState({});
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
  const [scrollProgress, setScrollProgress] = useState(0);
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
  const [activeAudioWord, setActiveAudioWord] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [fullQuery, setFullQuery] = useState('');
  const [searchIndex, setSearchIndex] = useState(null);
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
  const tr85CacheRef = useRef(new Map());
  const infoCacheRef = useRef(new Map());
  const tafsirCacheRef = useRef(new Map());
  const tafsir817CacheRef = useRef(new Map());
  const loopAyahRef = useRef(loopAyah);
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
    stopAudio();
  }, [reciter]);

  useEffect(() => {
    localStorage.setItem('quran_speed', String(playbackRate));
    playbackRateRef.current = playbackRate;
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    localStorage.setItem('quran_loop', loopAyah ? '1' : '0');
    loopAyahRef.current = loopAyah;
  }, [loopAyah]);

  useEffect(() => {
    localStorage.setItem('quran_tr', translationSource);
  }, [translationSource]);

  useEffect(() => {
    localStorage.setItem('quran_read_surahs', JSON.stringify([...readSurahs]));
  }, [readSurahs]);

  useEffect(() => {
    if (translationSource === 'saheeh') return;
    const cached = tr85CacheRef.current.get(surahId);
    if (cached) {
      setTr85Map(cached);
      return;
    }
    let cancelled = false;
    fetch(`./data/tr85/${surahId}.json`)
      .then((r) => (r.ok ? r.json() : {}))
      .then((data) => {
        if (cancelled) return;
        tr85CacheRef.current.set(surahId, data);
        setTr85Map(data);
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
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 500);
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0);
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
        setSurahId((id) => (id > 1 ? id - 1 : id));
      } else if (e.key === 'ArrowRight') {
        setSurahId((id) => (id < 114 ? id + 1 : id));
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
      } else if (e.key === '?') {
        setHelpOpen((h) => !h);
      } else if (e.key === 'Escape') {
        setHelpOpen(false);
        setSearchOpen(false);
        setInspectedWord(null);
        if (window.innerWidth <= 900) setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchIndex]);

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
  }, []);

  function scrollToAyah(targetSurah, ayahNum) {
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(`ayah-${targetSurah}-${ayahNum}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    });
  }

  useEffect(() => {
    let cancelled = false;
    localStorage.setItem('quran_last_surah', String(surahId));
    window.history.replaceState(null, '', `#${surahId}`);
    setActiveWordKey(null);
    setInspectedWord(null);
    setOpenTafsirAyah(null);
    setTafsirMap(tafsirCacheRef.current.get(surahId) || {});
    setTafsir817Map(tafsir817CacheRef.current.get(surahId) || {});
    if (pendingAutoPlayRef.current !== surahId) {
      stopAudio();
    }
    const targetAyah = pendingAyahRef.current;
    pendingAyahRef.current = null;
    setVisibleCount(targetAyah && targetAyah > PAGE_STEP ? targetAyah + 15 : PAGE_STEP);
    setAyahJump(targetAyah ? String(targetAyah) : '');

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
    if (!q) return chapters;
    return chapters.filter(
      (c) =>
        String(c.id) === q ||
        c.name.toLowerCase().includes(q) ||
        c.meaning.toLowerCase().includes(q) ||
        c.arabic.includes(q)
    );
  }, [chapters, search]);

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

  const displayedVerses = useMemo(() => {
    if (pageMode) {
      const pageVerses = verses.filter((v) => v.p === activePage);
      if (pageVerses.length > 0) return pageVerses;
    }
    return verses.slice(0, visibleCount);
  }, [verses, visibleCount, pageMode, activePage]);

  useEffect(() => {
    if (verses.length > 0 && !verses.some((v) => v.p === activePage)) {
      setActivePage(verses[0].p);
    }
  }, [verses, activePage]);

  function handleSelectSurah(id, ayahNum = null, targetPage = null) {
    if (targetPage) setActivePage(targetPage);
    if (id === surahId && ayahNum) {
      if (ayahNum > visibleCount) setVisibleCount(ayahNum + 15);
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

  function handleDownloadAyahCard(verse) {
    const arabicLine = verse.w
      .map((w) => {
        const raw = w[activeScript.key] || w.a || '';
        return showTashkeel ? raw : stripTashkeel(raw);
      })
      .join(' ');
    const trText = verse.tr || '';
    const chName = chapterMap.get(surahId)?.name || `Surah ${surahId}`;

    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#111315';
    ctx.fillRect(0, 0, 1200, 675);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, 1144, 619);

    ctx.fillStyle = '#f59e0b';
    ctx.font = '600 22px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`QUR'AN · ${chName.toUpperCase()} ${surahId}:${verse.n}`, 600, 86);

    const wrapLines = (text, maxWidth, font) => {
      ctx.font = font;
      const words = text.split(' ');
      const lines = [];
      let cur = '';
      for (const word of words) {
        const test = cur ? `${cur} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && cur) {
          lines.push(cur);
          cur = word;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
      return lines;
    };

    const arFont = '700 44px "Scheherazade New", "Amiri", serif';
    const arLines = wrapLines(arabicLine, 1020, arFont).slice(0, 4);
    ctx.fillStyle = '#f3f4f6';
    ctx.font = arFont;
    ctx.direction = 'rtl';
    let y = 175;
    for (const line of arLines) {
      ctx.fillText(line, 600, y);
      y += 68;
    }

    ctx.direction = 'ltr';
    const enFont = '400 26px "Newsreader", Georgia, serif';
    const enLines = wrapLines(trText, 980, enFont).slice(0, 4);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = enFont;
    y += 28;
    for (const line of enLines) {
      ctx.fillText(line, 600, y);
      y += 38;
    }

    ctx.fillStyle = '#6b7280';
    ctx.font = '500 18px "IBM Plex Sans", sans-serif';
    ctx.fillText('mushaf.ca', 600, 616);

    const link = document.createElement('a');
    link.download = `mushaf-${surahId}-${verse.n}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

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

  const dailyAyah = useMemo(() => {
    const dayKey = new Date().toISOString().slice(0, 10);
    let hash = 0;
    for (let i = 0; i < dayKey.length; i++) hash = (hash * 31 + dayKey.charCodeAt(i)) >>> 0;
    const [s, n] = CURATED_DAILY[hash % CURATED_DAILY.length];
    return { s, n, ch: chapterMap.get(s) };
  }, [chapterMap]);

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

  function openFullSearch() {
    setSearchOpen(true);
    requestAnimationFrame(() => fullSearchInputRef.current?.focus());
    if (!searchIndex && !searchLoading) {
      setSearchLoading(true);
      fetch('./data/search.json')
        .then((r) => (r.ok ? r.json() : []))
        .then((rows) => {
          setSearchIndex(rows);
          setSearchLoading(false);
        })
        .catch(() => setSearchLoading(false));
    }
  }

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
    setActiveAudioWord(null);
    setAudioProgress({ current: 0, duration: 0 });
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
    if (targetN) {
      setVisibleCount((c) => (targetN > c ? targetN + 15 : c));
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

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${String(rem).padStart(2, '0')}`;
  }

  function playAudio(key, url) {
    if (playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();
    const audio = new Audio(url);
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

  async function playSyncedAyah(targetSurah, ayahNum) {
    const key = `ayah:${targetSurah}:${ayahNum}`;
    if (playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();
    setPlayingKey(key);

    try {
      const timingData = await loadAudioTimings(targetSurah, reciter);
      const entry = timingData?.t?.[ayahNum];
      if (!timingData?.url || !entry) {
        playAudio(
          key,
          `https://verses.quran.com/Alafasy/mp3/${pad3(targetSurah)}${pad3(ayahNum)}.mp3`
        );
        return;
      }

      const [fromMs, toMs, segments] = entry;
      const srcKey = `${reciter}:${targetSurah}`;
      const audio =
        audioRef.current && audioRef.current.dataset?.srcKey === srcKey
          ? audioRef.current
          : new Audio(timingData.url);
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
            if (loopAyahRef.current) {
              lastPos = -1;
              audio.currentTime = startSec;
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
        if (loopAyahRef.current) {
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

  async function playFullSurah(targetSurah, startAyah = 1) {
    const key = startAyah > 1 ? `surah:${targetSurah}:${startAyah}` : `surah:${targetSurah}`;
    if (playingKey === key) {
      stopAudio();
      return;
    }
    stopAudio();
    setPlayingKey(key);

    try {
      const timingData = await loadAudioTimings(targetSurah, reciter);
      if (!timingData?.url) {
        stopAudio();
        return;
      }

      const entries = Object.entries(timingData.t || {})
        .map(([k, v]) => [Number(k), v])
        .sort((a, b) => a[0] - b[0]);

      const startEntry = timingData?.t?.[startAyah];
      const startSec = startAyah > 1 && startEntry ? startEntry[0] / 1000 : 0;

      const srcKey = `${reciter}:${targetSurah}`;
      const audio =
        audioRef.current && audioRef.current.dataset?.srcKey === srcKey
          ? audioRef.current
          : new Audio(timingData.url);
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
              lastAyah = ayahNum;
              lastPos = -1;
              setVisibleCount((c) => (ayahNum > c ? ayahNum + 15 : c));
              requestAnimationFrame(() => {
                const el = document.getElementById(`ayah-${targetSurah}-${ayahNum}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              });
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
    return null;
  }, [fullQuery, chapterMap]);

  const fullSearchResults = useMemo(() => {
    if (!searchIndex) return [];
    const q = fullQuery.trim();
    if (q.length < 2) return [];
    const qLower = q.toLowerCase();
    const qAr = stripTashkeel(q);
    const out = [];
    for (const [s, n, tr, ar] of searchIndex) {
      if (tr.toLowerCase().includes(qLower) || (qAr && ar.includes(qAr))) {
        out.push({ s, n, tr, ar });
        if (out.length >= 40) break;
      }
    }
    return out;
  }, [searchIndex, fullQuery]);

  function handleInspectInlineWord(verse, idx, event) {
    const word = verse.w[idx];
    const key = `${surahId}-${verse.n}-${idx}`;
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
    for (let id = 1; id <= 114; id++) {
      urls.push(
        `./data/surahs/${id}.json`,
        `./data/tafsir/${id}.json`,
        `./data/tafsir-817/${id}.json`,
        `./data/info/${id}.json`,
        `./data/tr85/${id}.json`,
        `./data/audio/${id}.json`,
        `./data/audio-husary/${id}.json`,
        `./data/audio-minshawi/${id}.json`,
        `./data/audio-abdulbasit/${id}.json`,
        `./data/audio-sudais/${id}.json`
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

  function resolveTafsirText(map, ayahNum, source) {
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

  async function handleToggleTafsir(ayahNum) {
    if (openTafsirAyah === ayahNum) {
      setOpenTafsirAyah(null);
      return;
    }
    setOpenTafsirAyah(ayahNum);
    if (!tafsirCacheRef.current.has(surahId)) {
      try {
        const res = await fetch(`./data/tafsir/${surahId}.json`);
        if (res.ok) {
          const data = await res.json();
          tafsirCacheRef.current.set(surahId, data);
          setTafsirMap(data);
        }
      } catch {
        // ignore offline miss
      }
    }
    if (!tafsir817CacheRef.current.has(surahId)) {
      try {
        const res = await fetch(`./data/tafsir-817/${surahId}.json`);
        if (res.ok) {
          const data = await res.json();
          tafsir817CacheRef.current.set(surahId, data);
          setTafsir817Map(data);
        }
      } catch {
        // ignore offline miss
      }
    }
  }

  function handleJumpToAyah(e) {
    e.preventDefault();
    const num = Number(ayahJump);
    if (!Number.isInteger(num) || num < 1 || num > verses.length) return;
    if (num > visibleCount) {
      setVisibleCount(num + 10);
    }
    requestAnimationFrame(() => {
      setTimeout(() => {
        const el = document.getElementById(`ayah-${surahId}-${num}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    });
  }

  return (
    <div
      className={`app-shell theme-${theme} ${
        focusMode ? 'focus-mode' : ''
      }`}
    >
      <div className="reading-progress-track" aria-hidden="true">
        <div className="reading-progress-bar" style={{ width: `${scrollProgress}%` }} />
      </div>
      {sidebarOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Surah navigation">
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <span className="sidebar-arabic" lang="ar" dir="rtl">
              الْقُرْآنُ الْكَرِيمُ
            </span>
            <span className="sidebar-sub">
              114 Surahs · 30 Juz · 604 Pages · {readSurahs.size}/114 read
            </span>
          </div>
          <div className="sidebar-tabs sidebar-tabs-3" role="tablist" aria-label="Navigation mode">
            <button
              type="button"
              role="tab"
              aria-selected={navMode === 'surahs'}
              className={`sidebar-tab ${navMode === 'surahs' ? 'active' : ''}`}
              title="Browse by Surah (1–114)"
              onClick={() => setNavMode('surahs')}
            >
              Surahs
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={navMode === 'juz'}
              className={`sidebar-tab ${navMode === 'juz' ? 'active' : ''}`}
              title="Browse by Juz tree (1–30) with surah ayah ranges"
              onClick={() => setNavMode('juz')}
            >
              Juz (30)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={navMode === 'pages'}
              className={`sidebar-tab ${navMode === 'pages' ? 'active' : ''}`}
              title="Browse by Madani Mushaf Page (1–604)"
              onClick={() => setNavMode('pages')}
            >
              Pages
            </button>
          </div>
          <input
            ref={searchInputRef}
            type="search"
            className="search-input"
            placeholder={
              navMode === 'pages'
                ? 'Filter page # (1–604) or surah...'
                : navMode === 'juz'
                  ? 'Filter Juz or surah name...'
                  : 'Search surah (name, #, meaning)...'
            }
            title="Filter surahs or Juz by number, name, or meaning"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search surahs or Juz"
          />
        </div>

        <nav className="surah-list">
          {navMode === 'surahs'
            ? filteredChapters.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className={`surah-item ${ch.id === surahId ? 'active' : ''}`}
                  title={`Open Surah ${ch.id}: ${ch.name} (${ch.meaning}) — ${ch.versesCount} ayat`}
                  onClick={() => handleSelectSurah(ch.id)}
                >
                  <span className="surah-num">{ch.id}</span>
                  <span className="surah-meta">
                    <span className="surah-en">
                      {ch.name}
                      {readSurahs.has(ch.id) && <span className="read-check" title="Marked read">✓</span>}
                    </span>
                    <span className="surah-meaning">
                      {ch.meaning} · {ch.versesCount} ayat
                    </span>
                  </span>
                  <span className="surah-ar" lang="ar" dir="rtl">
                    {ch.arabic}
                  </span>
                </button>
              ))
            : filteredJuzs.map((j) => {
                const isOpen = Boolean(search.trim()) || expandedJuz.has(j.id);
                const firstCh = chapterMap.get(j.ranges[0]?.s);
                const lastRange = j.ranges[j.ranges.length - 1];
                const lastCh = chapterMap.get(lastRange?.s);
                const summary =
                  firstCh && lastCh
                    ? firstCh.id === lastCh.id
                      ? `${firstCh.name} ${j.ranges[0].from}–${lastRange.to}`
                      : `${firstCh.name} → ${lastCh.name}`
                    : '';
                return (
                  <div key={j.id} className="juz-group">
                    <button
                      type="button"
                      className={`juz-header ${isOpen ? 'open' : ''}`}
                      title={`Expand/collapse Juz ${j.id}`}
                      onClick={() => toggleJuzExpand(j.id)}
                    >
                      <span className="juz-chevron">{isOpen ? '▾' : '▸'}</span>
                      <span className="surah-num">{j.id}</span>
                      <span className="surah-meta">
                        <span className="surah-en">Juz {j.id}</span>
                        <span className="surah-meaning">{summary}</span>
                      </span>
                    </button>
                    {isOpen && (
                      <div className="juz-children">
                        {j.ranges.map((r) => {
                          const ch = chapterMap.get(r.s);
                          if (!ch) return null;
                          const isCurrent = ch.id === surahId;
                          return (
                            <button
                              key={`${j.id}-${r.s}-${r.from}`}
                              type="button"
                              className={`juz-child ${isCurrent ? 'active' : ''}`}
                              title={`Jump to ${ch.name} (${r.s}:${r.from}–${r.to})`}
                              onClick={() => handleSelectSurah(r.s, r.from)}
                            >
                              <span className="juz-child-name">
                                {r.s}. {ch.name}
                              </span>
                              <span className="juz-child-range">
                                {r.from}–{r.to}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
          {navMode === 'pages' &&
            filteredPages.map((p) => {
              const firstRange = p.ranges[0];
              const summary = p.ranges
                .map((r) => {
                  const ch = chapterMap.get(r.s);
                  return ch ? `${ch.name} ${r.from}–${r.to}` : `${r.s}:${r.from}–${r.to}`;
                })
                .join(' · ');
              const isActive = p.ranges.some((r) => r.s === surahId);
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`surah-item ${isActive ? 'active' : ''}`}
                  title={`Jump to Mushaf Page ${p.id}: ${summary}`}
                  onClick={() => firstRange && handleSelectSurah(firstRange.s, firstRange.from, p.id)}
                >
                  <span className="surah-num">{p.id}</span>
                  <span className="surah-meta">
                    <span className="surah-en">Page {p.id}</span>
                    <span className="surah-meaning">{summary}</span>
                  </span>
                </button>
              );
            })}
        </nav>
      </aside>

      <div className="main-area">
        <div className="container">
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
              <button
                type="button"
                className={`toggle-btn ${helpOpen ? 'active' : ''}`}
                title="Tajweed guide & keyboard shortcuts (?)"
                onClick={() => setHelpOpen((h) => !h)}
              >
                <Icon d={ICONS.help} size={14} />
              </button>
              {bookmarks.length > 0 && (
                <div className="bookmarks-dropdown-wrap">
                  <button
                    type="button"
                    className={`toggle-btn bookmark-resume ${bookmarksOpen ? 'active' : ''}`}
                    title="View saved ayah bookmarks"
                    onClick={() => setBookmarksOpen((o) => !o)}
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
              {verses.length > 10 && (
                <form className="jump-form" onSubmit={handleJumpToAyah}>
                  <input
                    type="number"
                    min={1}
                    max={verses.length}
                    className="jump-input"
                    placeholder={`1–${verses.length}`}
                    title={`Enter an ayah number (1–${verses.length}) to jump to`}
                    value={ayahJump}
                    onChange={(e) => setAyahJump(e.target.value)}
                    aria-label={`Jump to ayah 1 to ${verses.length}`}
                  />
                  <button type="submit" className="pill-btn" title="Scroll directly to the entered ayah">
                    <Icon d={ICONS.jump} size={14} />
                    <span>Go</span>
                  </button>
                </form>
              )}
              <button
                type="button"
                className="toggle-btn"
                title={
                  theme === 'dark'
                    ? 'Theme: Dark (click for Sepia)'
                    : theme === 'sepia'
                      ? 'Theme: Sepia (click for Light)'
                      : 'Theme: Light (click for Dark)'
                }
                onClick={() =>
                  setTheme((t) => (t === 'dark' ? 'sepia' : t === 'sepia' ? 'light' : 'dark'))
                }
                aria-label="Cycle color theme (Dark, Sepia, Light)"
              >
                <Icon
                  d={theme === 'dark' ? ICONS.moon : theme === 'sepia' ? ICONS.wordTrans : ICONS.sun}
                />
                <span>{theme === 'dark' ? 'Dark' : theme === 'sepia' ? 'Sepia' : 'Light'}</span>
              </button>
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
            </div>
          </div>

          {optionsOpen && (
            <section className="toolbar options-panel" aria-label="Display controls">
              <div className="options-section">
                <span className="options-heading">Reading &amp; Study</span>
                <div className="toolbar-group">
                  <button
                    type="button"
                    className={`toggle-btn ${wordByWord ? 'active' : ''}`}
                    title="Toggle between word-by-word cards and continuous Arabic reading text"
                    onClick={() => setWordByWord((w) => !w)}
                  >
                    <Icon d={ICONS.wbw} />
                    <span>Word-by-Word</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${showVerseTrans ? 'active' : ''}`}
                    title="Show or hide full-verse Saheeh International translation"
                    onClick={() => setShowVerseTrans((v) => !v)}
                  >
                    <Icon d={ICONS.fullVerse} />
                    <span>Full Verse</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${showTashkeel ? 'active' : ''}`}
                    title="Toggle Arabic vowel marks and diacritics (tashkeel)"
                    onClick={() => setShowTashkeel((t) => !t)}
                  >
                    <Icon d={ICONS.tashkeel} />
                    <span>Tashkeel</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${showTajweed ? 'active' : ''}`}
                    title="Color-code Tajweed rules (Idgham, Ghunnah, Ikhfa, Qalqalah, Madd, Silent letters) on Uthmani script"
                    onClick={() => {
                      setShowTajweed((t) => {
                        const next = !t;
                        if (next && scriptType !== 'uthmani') setScriptType('uthmani');
                        if (next && !showTashkeel) setShowTashkeel(true);
                        return next;
                      });
                    }}
                  >
                    <Icon d={ICONS.tajweed} />
                    <span>Tajweed</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${showTranslit ? 'active' : ''}`}
                    title="Show or hide transliteration (under each word in Word-by-Word mode, or full line in Continuous mode)"
                    onClick={() => setShowTranslit((v) => !v)}
                  >
                    <Icon d={ICONS.translit} />
                    <span>Transliteration</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${connectedTranslit ? 'active' : ''}`}
                    title="Adjust transliteration for connected recitation (Idgham/Iqlab across words + Waqf pause at ayah end)"
                    onClick={() => setConnectedTranslit((c) => !c)}
                  >
                    <Icon d={ICONS.connected} />
                    <span>Connected</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${pageMode ? 'active' : ''}`}
                    title="Show one Madani Mushaf page (1–604) at a time with Prev/Next page buttons"
                    onClick={() => setPageMode((p) => !p)}
                  >
                    <span>Page Mode</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${splitView ? 'active' : ''}`}
                    title="Side-by-side 2-column layout on desktop (Arabic right, Translation left)"
                    onClick={() => setSplitView((s) => !s)}
                  >
                    <Icon d={ICONS.columns} size={14} />
                    <span>Split View</span>
                  </button>
                  <button
                    type="button"
                    className={`toggle-btn ${focusMode ? 'active' : ''}`}
                    title="Dim inactive ayat for distraction-free focus (f)"
                    onClick={() => setFocusMode((f) => !f)}
                  >
                    <Icon d={ICONS.eye} size={14} />
                    <span>Focus</span>
                  </button>
                </div>
              </div>

              {wordByWord && (
                <div className="options-section">
                  <span className="options-heading">Word Card Layers</span>
                  <div className="toolbar-group">
                    <button
                      type="button"
                      className={`toggle-btn ${showWordTrans ? 'active' : ''}`}
                      title="Show or hide word-by-word English meaning"
                      onClick={() => setShowWordTrans((v) => !v)}
                    >
                      <Icon d={ICONS.wordTrans} />
                      <span>Word Meaning</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="options-section">
                <span className="options-heading">Mushaf Typography</span>
                <div className="toolbar-group">
                  <label className="select-wrap" title="Choose Arabic orthography / mushaf script">
                    <Icon d={ICONS.script} size={14} />
                    <span className="toolbar-label">Script</span>
                    <select
                      className="mushaf-select"
                      title="Choose Arabic script: Uthmani (Madani), IndoPak (15/16-line), or Imlaei"
                      value={scriptType}
                      onChange={(e) => {
                        const next = e.target.value;
                        setScriptType(next);
                        if (next === 'indopak') setArabicFont('nastaliq');
                        else if (arabicFont === 'nastaliq') setArabicFont('scheherazade');
                      }}
                      aria-label="Arabic script"
                    >
                      {Object.entries(SCRIPTS).map(([id, cfg]) => (
                        <option key={id} value={id}>
                          {cfg.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="select-wrap" title="Choose Arabic typeface">
                    <Icon d={ICONS.font} size={14} />
                    <span className="toolbar-label">Font</span>
                    <select
                      className="mushaf-select"
                      title="Choose Arabic font family (Amiri, Scheherazade New, or Noto Naskh)"
                      value={arabicFont}
                      onChange={(e) => setArabicFont(e.target.value)}
                      aria-label="Arabic font family"
                    >
                      {Object.entries(ARABIC_FONTS).map(([id, cfg]) => (
                        <option key={id} value={id}>
                          {cfg.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="select-wrap" title="Adjust Arabic font size">
                    <Icon d={ICONS.size} size={14} />
                    <span className="toolbar-label">Size ({arabicRem}rem)</span>
                    <input
                      type="range"
                      min="1.5"
                      max="3.6"
                      step="0.1"
                      className="range-slider"
                      value={arabicRem}
                      onChange={(e) => setArabicRem(Number(e.target.value))}
                      aria-label="Arabic font size"
                    />
                  </label>

                  <label className="select-wrap" title="Adjust Arabic line spacing">
                    <span className="toolbar-label">Spacing ({arabicLineHeight})</span>
                    <input
                      type="range"
                      min="1.6"
                      max="2.8"
                      step="0.1"
                      className="range-slider"
                      value={arabicLineHeight}
                      onChange={(e) => setArabicLineHeight(Number(e.target.value))}
                      aria-label="Arabic line spacing"
                    />
                  </label>
                </div>

                {showTajweed && scriptType === 'uthmani' && showTashkeel && (
                  <div className="tajweed-legend" aria-label="Tajweed color legend">
                    {TAJWEED_LEGEND.map((item) => (
                      <span key={item.cls} className="legend-item">
                        <span className={`legend-dot ${item.cls}`} />
                        <span>{item.label}</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="options-section">
                <span className="options-heading">Translation &amp; Tafsīr</span>
                <div className="toolbar-group">
                  <label className="select-wrap" title="Choose English translation">
                    <Icon d={ICONS.fullVerse} size={14} />
                    <span className="toolbar-label">Translation</span>
                    <select
                      className="mushaf-select"
                      title="Choose English translation: Saheeh International, M.A.S. Abdel Haleem, or Both"
                      value={translationSource}
                      onChange={(e) => setTranslationSource(e.target.value)}
                      aria-label="English translation"
                    >
                      <option value="saheeh">Saheeh Intl</option>
                      <option value="haleem">Abdel Haleem</option>
                      <option value="both">Both</option>
                    </select>
                  </label>

                  <label className="select-wrap" title="Choose Tafsīr commentary source">
                    <span className="toolbar-label">Tafsīr</span>
                    <select
                      className="mushaf-select"
                      value={tafsirSource}
                      onChange={(e) => setTafsirSource(e.target.value)}
                      aria-label="Tafsīr source"
                    >
                      <option value="169">Ibn Kathīr</option>
                      <option value="817">Tazkirul Quran</option>
                    </select>
                  </label>
                </div>
              </div>

              <div className="options-section">
                <span className="options-heading">Audio &amp; Memorization (Hifz)</span>
                <div className="options-stack">
                  <div className="options-subrow">
                    <span className="options-sublabel">Voice</span>
                    <label className="select-wrap" title="Choose Qur'an reciter">
                      <Icon d={ICONS.volume} size={14} />
                      <span className="toolbar-label">Reciter</span>
                      <select
                        className="mushaf-select"
                        title="Choose reciter: Alafasy, Al-Husary, Al-Minshawi, Abdul Basit, or As-Sudais"
                        value={reciter}
                        onChange={(e) => setReciter(e.target.value)}
                        aria-label="Reciter"
                      >
                        <option value="alafasy">Alafasy</option>
                        <option value="husary">Al-Husary</option>
                        <option value="minshawi">Al-Minshawi</option>
                        <option value="abdulbasit">Abdul Basit</option>
                        <option value="sudais">As-Sudais</option>
                      </select>
                    </label>

                    <label className="select-wrap" title="Adjust audio playback speed">
                      <span className="toolbar-label">Speed</span>
                      <select
                        className="mushaf-select"
                        title="Adjust audio playback speed"
                        value={playbackRate}
                        onChange={(e) => setPlaybackRate(Number(e.target.value))}
                        aria-label="Playback speed"
                      >
                        <option value={0.75}>0.75x</option>
                        <option value={1}>1x</option>
                        <option value={1.25}>1.25x</option>
                      </select>
                    </label>
                  </div>

                  <div className="options-subrow">
                    <span className="options-sublabel">Playback</span>
                    <button
                      type="button"
                      className={`toggle-btn ${loopAyah ? 'active' : ''}`}
                      title="Loop the current ayah repeatedly for memorization (Hifz)"
                      onClick={() => setLoopAyah((l) => !l)}
                    >
                      <Icon d={ICONS.repeat} size={14} />
                      <span>Loop Ayah</span>
                    </button>
                    <button
                      type="button"
                      className={`toggle-btn ${autoAdvance ? 'active' : ''}`}
                      title="Automatically continue to the next surah when Play Full Surah finishes"
                      onClick={() => setAutoAdvance((a) => !a)}
                    >
                      <span>Auto-Next</span>
                    </button>
                    <label className="select-wrap" title="Audio sleep timer">
                      <span className="toolbar-label">Sleep</span>
                      <select
                        className="mushaf-select"
                        value={sleepMode}
                        onChange={(e) => setSleepMode(e.target.value)}
                        aria-label="Sleep timer"
                      >
                        <option value="off">Off</option>
                        <option value="15">15 min</option>
                        <option value="30">30 min</option>
                        <option value="surah">End of Surah</option>
                      </select>
                    </label>
                  </div>
                </div>
              </div>

              <div className="options-section">
                <span className="options-heading">Offline Access (Text, Tafsīr &amp; Fonts)</span>
                <div className="toolbar-group">
                  <button
                    type="button"
                    className={`toggle-btn ${offlineStatus === 'ready' ? 'active' : ''}`}
                    disabled={offlineStatus === 'downloading'}
                    title="Cache all 114 surahs, Tafsīr, Context, Search, and Arabic fonts locally (~33 MB). Audio MP3s still require internet."
                    onClick={handleDownloadOffline}
                  >
                    <Icon
                      d={offlineStatus === 'ready' ? ICONS.check : ICONS.download}
                      size={14}
                    />
                    <span>
                      {offlineStatus === 'downloading'
                        ? `Caching ${offlineProgress.done}/${offlineProgress.total}...`
                        : offlineStatus === 'ready'
                          ? 'Offline Ready (~33 MB cached)'
                          : 'Download All for Offline (~33 MB)'}
                    </span>
                  </button>
                </div>
              </div>
            </section>
          )}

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
                        <span key={verse.n} id={`ayah-${surahId}-${verse.n}`}>
                          {verse.w.map((word, idx) => {
                            const rawArabic = word[activeScript.key] || word.a || '';
                            const arabicText = showTashkeel
                              ? rawArabic
                              : stripTashkeel(rawArabic);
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
                            ﴿{toArabicNum(verse.n)}﴾
                          </span>{' '}
                        </span>
                      );
                    })}
                  </p>
                </main>
              ) : (
                <main className="verses-list">
                  {displayedVerses.map((verse) => {
                    const isPlayingVerse =
                      activeAudioWord?.s === surahId && activeAudioWord?.n === verse.n;
                    const rubNum = rubsMap[`${surahId}:${verse.n}`];
                    return (
                    <article
                      key={verse.n}
                      id={`ayah-${surahId}-${verse.n}`}
                      className={`verse-card ${splitView && !wordByWord ? 'split-view' : ''} ${
                        isPlayingVerse ? 'playing-card' : ''
                      }`}
                    >
                      <div className="verse-header">
                        <div className="verse-meta-left">
                          <span className="verse-ref">
                            {surahId}:{verse.n} · Juz {verse.j} · p. {verse.p}
                          </span>
                          {rubNum && (
                            <span
                              className="rub-badge"
                              title={`Rub' el-Hizb ${rubNum} (Hizb ${Math.ceil(rubNum / 4)})`}
                            >
                              ۞ Hizb {Math.ceil(rubNum / 4)}
                            </span>
                          )}
                          {SAJDAH_AYAHS.has(`${surahId}:${verse.n}`) && (
                            <span
                              className="sajdah-badge"
                              title="Ayah of Prostration (Sajdah al-Tilawah)"
                            >
                              ۩ Sajdah
                            </span>
                          )}
                        </div>
                        <div className="verse-actions">
                          <button
                            type="button"
                            className={`icon-action-btn ${
                              playingKey === `ayah:${surahId}:${verse.n}` ? 'active' : ''
                            }`}
                            title={
                              playingKey === `ayah:${surahId}:${verse.n}`
                                ? 'Stop recitation'
                                : 'Play this ayah with word-synced highlighting'
                            }
                            onClick={() => playSyncedAyah(surahId, verse.n)}
                          >
                            <Icon
                              d={
                                playingKey === `ayah:${surahId}:${verse.n}`
                                  ? ICONS.stop
                                  : ICONS.play
                              }
                              size={13}
                            />
                          </button>
                          <button
                            type="button"
                            className={`icon-action-btn ${
                              playingKey === `surah:${surahId}:${verse.n}` ? 'active' : ''
                            }`}
                            title={
                              playingKey === `surah:${surahId}:${verse.n}`
                                ? 'Stop continuous playback'
                                : 'Play continuously from this ayah onward'
                            }
                            onClick={() => playFullSurah(surahId, verse.n)}
                          >
                            <Icon
                              d={
                                playingKey === `surah:${surahId}:${verse.n}`
                                  ? ICONS.stop
                                  : ICONS.playFrom
                              }
                              size={13}
                            />
                          </button>
                          <button
                            type="button"
                            className={`icon-action-btn ${
                              openTafsirAyah === verse.n ? 'active' : ''
                            }`}
                            title="Read Tafsīr Ibn Kathīr for this ayah"
                            onClick={() => handleToggleTafsir(verse.n)}
                          >
                            <Icon d={ICONS.wordTrans} size={14} />
                          </button>
                          <button
                            type="button"
                            className={`icon-action-btn ${
                              copiedAyah === verse.n ? 'active' : ''
                            }`}
                            title="Copy ayah Arabic and translation"
                            onClick={() => handleCopyAyah(verse, false)}
                          >
                            <Icon d={copiedAyah === verse.n ? ICONS.check : ICONS.copy} size={14} />
                          </button>
                          <button
                            type="button"
                            className={`icon-action-btn ${
                              copiedAyah === `md:${verse.n}` ? 'active' : ''
                            }`}
                            title="Copy formatted quote with mushaf.ca link (Markdown)"
                            aria-label="Copy formatted quote with link"
                            onClick={() => handleCopyAyah(verse, true)}
                          >
                            <Icon
                              d={copiedAyah === `md:${verse.n}` ? ICONS.check : ICONS.quote}
                              size={14}
                            />
                          </button>
                          <button
                            type="button"
                            className="icon-action-btn"
                            title="Download shareable PNG quote card"
                            onClick={() => handleDownloadAyahCard(verse)}
                          >
                            <Icon d={ICONS.image} size={14} />
                          </button>
                          <button
                            type="button"
                            className={`icon-action-btn ${
                              bookmarks.some((b) => b.id === `${surahId}:${verse.n}`)
                                ? 'active'
                                : ''
                            }`}
                            title={
                              bookmarks.some((b) => b.id === `${surahId}:${verse.n}`)
                                ? 'Remove bookmark'
                                : 'Bookmark this ayah'
                            }
                            onClick={() => handleToggleBookmark(verse.n)}
                          >
                            <Icon d={ICONS.bookmark} size={14} />
                          </button>
                          <span
                            className="verse-ayah-end"
                            dir="rtl"
                            lang="ar"
                            title={`Ayah ${verse.n}`}
                            style={{ fontFamily: activeFontFamily }}
                          >
                            ﴿{toArabicNum(verse.n)}﴾
                          </span>
                        </div>
                      </div>

                      <div className="verse-content-grid">
                      <div className="verse-arabic-col">
                      {wordByWord ? (
                        <div className="words-row" dir="rtl">
                          {verse.w.map((word, idx) => {
                            const key = `${surahId}-${verse.n}-${idx}`;
                            const isActive = activeWordKey === key;
                            const isSpoken =
                              activeAudioWord?.s === surahId &&
                              activeAudioWord?.n === verse.n &&
                              activeAudioWord?.pos === idx + 1;
                            const useTajweed =
                              showTajweed && scriptType === 'uthmani' && showTashkeel && word.tj;
                            const rawArabic = word[activeScript.key] || word.a || '';
                            const arabicText = showTashkeel ? rawArabic : stripTashkeel(rawArabic);
                            const translitInfo = connectedTranslit
                              ? getRecitationTranslit(verse.w, idx)
                              : { text: word.r || '', adjusted: false, note: '' };
                            const tooltip = [
                              translitInfo.text,
                              word.t,
                              word.rt ? `Root: ${word.rt.split('').join(' ')}` : '',
                              translitInfo.adjusted
                                ? `(written: ${word.r} · ${translitInfo.note})`
                                : '',
                            ]
                              .filter(Boolean)
                              .join(' — ');
                            return (
                              <button
                                key={key}
                                type="button"
                                className={`word-tile ${isActive ? 'selected' : ''} ${
                                  isSpoken ? 'audio-active' : ''
                                }`}
                                title={tooltip}
                                onClick={() => setActiveWordKey(isActive ? null : key)}
                              >
                                {useTajweed ? (
                                  <span
                                    className="word-arabic"
                                    lang="ar"
                                    style={{ fontSize: scale.arabic, fontFamily: activeFontFamily }}
                                    dangerouslySetInnerHTML={{ __html: renderTajweedHtml(word.tj) }}
                                  />
                                ) : (
                                  <span
                                    className="word-arabic"
                                    lang="ar"
                                    style={{ fontSize: scale.arabic, fontFamily: activeFontFamily }}
                                  >
                                    {arabicText}
                                  </span>
                                )}

                                {showTranslit && translitInfo.text && (
                                  <span
                                    className={`word-translit ${translitInfo.adjusted ? 'adjusted' : ''}`}
                                    dir="ltr"
                                    style={{ fontSize: scale.translit }}
                                  >
                                    {translitInfo.text}
                                  </span>
                                )}

                                {showWordTrans && word.t && (
                                  <span
                                    className="word-translation"
                                    dir="ltr"
                                    style={{ fontSize: scale.trans }}
                                  >
                                    {word.t}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <p
                          className="verse-continuous-arabic"
                          dir="rtl"
                          lang="ar"
                          style={{
                            fontSize: scale.arabic,
                            fontFamily: activeFontFamily,
                            lineHeight: arabicLineHeight,
                          }}
                        >
                          {verse.w.map((word, idx) => {
                            const useTajweed =
                              showTajweed && scriptType === 'uthmani' && showTashkeel && word.tj;
                            const rawArabic = word[activeScript.key] || word.a || '';
                            const arabicText = showTashkeel ? rawArabic : stripTashkeel(rawArabic);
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
                                  {useTajweed ? (
                                    <span
                                      dangerouslySetInnerHTML={{ __html: renderTajweedHtml(word.tj) }}
                                    />
                                  ) : (
                                    arabicText
                                  )}
                                </span>{' '}
                              </React.Fragment>
                            );
                          })}
                        </p>
                      )}
                      </div>

                      <div className="verse-translation-col">
                      {!wordByWord && showTranslit && (
                        <p className="verse-continuous-translit" dir="ltr">
                          {verse.w
                            .map((_, idx) =>
                              connectedTranslit
                                ? getRecitationTranslit(verse.w, idx).text
                                : verse.w[idx].r || ''
                            )
                            .filter(Boolean)
                            .join(' ')}
                        </p>
                      )}

                      {showVerseTrans && (verse.tr || tr85Map[verse.n]) && (
                        <div className="verse-full-translation">
                          {(translationSource === 'saheeh' || translationSource === 'both') &&
                            verse.tr && (
                              <p className="tr-line">
                                <span className="verse-num-inline">{verse.n}.</span> {verse.tr}
                                {translationSource === 'both' && (
                                  <span className="tr-tag">Saheeh Intl</span>
                                )}
                              </p>
                            )}
                          {(translationSource === 'haleem' || translationSource === 'both') &&
                            tr85Map[verse.n] && (
                              <p className="tr-line">
                                <span className="verse-num-inline">{verse.n}.</span>{' '}
                                {tr85Map[verse.n]}
                                {translationSource === 'both' && (
                                  <span className="tr-tag">Abdel Haleem</span>
                                )}
                              </p>
                            )}
                        </div>
                      )}

                      {openTafsirAyah === verse.n && (
                        <div className="ayah-tafsir-box">
                          <div className="ayah-tafsir-header">
                            <span className="options-heading">
                              {tafsirSource === '817'
                                ? 'Tazkirul Quran'
                                : 'Tafsīr Ibn Kathīr (Abridged)'}{' '}
                              · {surahId}:{verse.n}
                            </span>
                            <div className="toolbar-group">
                              <button
                                type="button"
                                className={`pill-btn ${tafsirSource === '169' ? 'active' : ''}`}
                                onClick={() => setTafsirSource('169')}
                              >
                                Ibn Kathīr
                              </button>
                              <button
                                type="button"
                                className={`pill-btn ${tafsirSource === '817' ? 'active' : ''}`}
                                onClick={() => setTafsirSource('817')}
                              >
                                Tazkirul
                              </button>
                              <button
                                type="button"
                                className="icon-action-btn"
                                title="Close tafsīr"
                                onClick={() => setOpenTafsirAyah(null)}
                              >
                                <Icon d={ICONS.close} size={14} />
                              </button>
                            </div>
                          </div>
                          <div className="ayah-tafsir-body">
                            {(
                              resolveTafsirText(
                                tafsirSource === '817' ? tafsir817Map : tafsirMap,
                                verse.n,
                                tafsirSource
                              ) || 'Loading tafsīr...'
                            )
                              .split(/\n\n+/)
                              .map((para, i) => (
                                <p key={i}>{para}</p>
                              ))}
                          </div>
                        </div>
                      )}
                      </div>
                      </div>
                    </article>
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

              {!pageMode && visibleCount < verses.length && (
                <div className="load-more-bar">
                  <button
                    type="button"
                    className="toggle-btn active"
                    title="Load the next 40 ayat of this surah"
                    onClick={() => setVisibleCount((c) => c + PAGE_STEP)}
                  >
                    Load next {Math.min(PAGE_STEP, verses.length - visibleCount)} ayat (
                    {visibleCount}/{verses.length})
                  </button>
                  <button
                    type="button"
                    className="toggle-btn"
                    title={`Render all ${verses.length} ayat on this page`}
                    onClick={() => setVisibleCount(verses.length)}
                  >
                    Show all {verses.length}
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

      {searchOpen && (
        <div className="search-modal-backdrop" onClick={() => setSearchOpen(false)}>
          <div
            className="search-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Search full Qur'an"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="search-modal-header">
              <Icon d={ICONS.search} size={16} />
              <input
                ref={fullSearchInputRef}
                type="search"
                className="search-modal-input"
                placeholder="Search any English word, phrase, or Arabic text across 6,236 ayat..."
                value={fullQuery}
                onChange={(e) => setFullQuery(e.target.value)}
                autoFocus
              />
              <button
                type="button"
                className="icon-action-btn"
                title="Close search (Esc)"
                onClick={() => setSearchOpen(false)}
              >
                <Icon d={ICONS.close} size={15} />
              </button>
            </div>
            <div className="search-modal-results">
              {directJumpMatch && (
                <button
                  type="button"
                  className="search-result-item search-direct-jump"
                  onClick={() => {
                    setSearchOpen(false);
                    handleSelectSurah(directJumpMatch.s, directJumpMatch.n);
                  }}
                >
                  <span className="verse-ref">
                    Jump to {directJumpMatch.s}:{directJumpMatch.n}
                  </span>{' '}
                  <strong>
                    {directJumpMatch.ch.name} ({directJumpMatch.ch.meaning})
                  </strong>
                </button>
              )}
              {searchLoading && <div className="search-empty">Loading 6,236 ayat index...</div>}
              {!searchLoading && fullQuery.trim().length < 2 && !directJumpMatch && (
                <div className="search-quick-wrap">
                  <div className="search-daily-row">
                    <button
                      type="button"
                      className="pill-btn active"
                      onClick={() => {
                        setSearchOpen(false);
                        handleSelectSurah(dailyAyah.s, dailyAyah.n);
                      }}
                    >
                      Ayah of the Day: {dailyAyah.ch?.name || `Surah ${dailyAyah.s}`}{' '}
                      {dailyAyah.s}:{dailyAyah.n}
                    </button>
                    <button
                      type="button"
                      className="pill-btn"
                      title="Jump to a random ayah"
                      onClick={handleRandomAyah}
                    >
                      <Icon d={ICONS.dice} size={13} />
                      <span>Random Ayah</span>
                    </button>
                  </div>

                  <div className="search-section-label">Quick Jumps</div>
                  <div className="quick-jump-chips">
                    {QUICK_JUMPS.map((qj) => (
                      <button
                        key={qj.label}
                        type="button"
                        className="pill-btn"
                        onClick={() => {
                          setSearchOpen(false);
                          handleSelectSurah(qj.s, qj.n);
                        }}
                      >
                        {qj.label}
                      </button>
                    ))}
                  </div>

                  <div className="search-section-label">Topics</div>
                  <div className="quick-jump-chips">
                    {TOPICS.map((t) => (
                      <button
                        key={t.label}
                        type="button"
                        className="pill-btn"
                        onClick={() => setFullQuery(t.query)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="search-section-label">Qur'anic Du'as (Rabbana)</div>
                  <div className="quick-jump-chips">
                    {QURAN_DUAS.map((d) => (
                      <button
                        key={d.label}
                        type="button"
                        className="pill-btn"
                        onClick={() => {
                          setSearchOpen(false);
                          handleSelectSurah(d.s, d.n);
                        }}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>

                  <div className="search-section-label">Sunnah Surahs</div>
                  <div className="quick-jump-chips">
                    {SUNNAH_SURAHS.map((ss) => (
                      <button
                        key={ss.label}
                        type="button"
                        className="pill-btn"
                        onClick={() => {
                          setSearchOpen(false);
                          handleSelectSurah(ss.s, ss.n);
                        }}
                      >
                        {ss.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {!searchLoading &&
                fullQuery.trim().length >= 2 &&
                !directJumpMatch &&
                fullSearchResults.length === 0 && (
                  <div className="search-empty">No matching ayat found.</div>
                )}
              {fullSearchResults.map((res) => {
                const ch = chapterMap.get(res.s);
                return (
                  <button
                    key={`${res.s}:${res.n}`}
                    type="button"
                    className="search-result-item"
                    onClick={() => {
                      setSearchOpen(false);
                      handleSelectSurah(res.s, res.n);
                    }}
                  >
                    <div className="search-result-top">
                      <span className="verse-ref">
                        {res.s}:{res.n} · {ch?.name}
                      </span>
                    </div>
                    <div className="search-result-ar" dir="rtl" lang="ar">
                      {res.ar}
                    </div>
                    <div className="search-result-tr">{res.tr}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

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
                <span className="lookup-root" dir="rtl" lang="ar">
                  {' '}
                  · {inspectedWord.root}
                </span>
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

      {helpOpen && (
        <div className="search-modal-backdrop" onClick={() => setHelpOpen(false)}>
          <div
            className="search-modal help-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Tajweed & Quick Guide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="search-modal-header">
              <Icon d={ICONS.help} size={16} />
              <strong style={{ flex: 1 }}>Tajweed &amp; Quick Guide</strong>
              <button
                type="button"
                className="icon-action-btn"
                title="Close guide (Esc)"
                onClick={() => setHelpOpen(false)}
              >
                <Icon d={ICONS.close} size={15} />
              </button>
            </div>
            <div className="help-modal-body">
              <div className="help-block">
                <h3>Tajweed Color Guide (Uthmani)</h3>
                <ul className="tajweed-guide-list">
                  <li className="tajweed-guide-item">
                    <div>
                      <strong className="tj-idgham_wo_ghunnah">Green — Idgham (Merge):</strong>{' '}
                      Nun sakinah or tanwīn merges into the following letter (<code>ي ر م ل و ن</code>).
                      Without ghunnah on <code>ل / ر</code>; with a 2-beat nasal hum on <code>ي ن م و</code>.
                    </div>
                    <div className="tajweed-guide-example">
                      <span className="tajweed-cue">
                        <strong>2:2</strong> · <code>hudan</code> + <code>lil...</code> → <em>hudal-lil-muttaqīn</em> (tanwīn merges into ل)
                      </span>
                      <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                        هُ<span className="tj-idgham_wo_ghunnah">دًى لِّ</span>لْمُتَّقِينَ
                      </span>
                    </div>
                  </li>
                  <li className="tajweed-guide-item">
                    <div>
                      <strong className="tj-ghunnah">Orange — Ghunnah / Iqlab:</strong>{' '}
                      Hold a 2-beat nasal hum on doubled <code>نّ / مّ</code>, or shift <code>n → m</code> when
                      followed by <code>ب</code> (Iqlab).
                    </div>
                    <div className="tajweed-guide-example">
                      <span className="tajweed-cue">
                        <strong>114:1</strong> · <em>birabbin-nās</em> (2-beat nasal on نّ) ·{' '}
                        <strong>Iqlab:</strong> <code>min baʿdi</code> → <em>mim-baʿdi</em>
                      </span>
                      <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                        بِرَبِّ ال<span className="tj-ghunnah">نَّ</span>اسِ ·{' '}
                        مِ<span className="tj-iqlab">نۢ بَ</span>عْدِ
                      </span>
                    </div>
                  </li>
                  <li className="tajweed-guide-item">
                    <div>
                      <strong className="tj-ikhafa">Emerald — Ikhfa (Concealed Nasal):</strong>{' '}
                      Hide the <code>n</code> halfway before 15 letters (e.g. <code>ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك</code>)
                      with a soft 2-beat nasal sound.
                    </div>
                    <div className="tajweed-guide-example">
                      <span className="tajweed-cue">
                        <strong>113:2</strong> · <em>min-sharri</em> (tongue hovers near ش without touching ن)
                      </span>
                      <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                        مِ<span className="tj-ikhafa">ن شَ</span>رِّ مَا خَلَقَ
                      </span>
                    </div>
                  </li>
                  <li className="tajweed-guide-item">
                    <div>
                      <strong className="tj-qalaqah">Blue — Qalqalah (Echo Bounce):</strong>{' '}
                      Crisp echoing release on <code>ق ط ب ج د</code> whenever they carry sukūn or when pausing at an ayah end.
                    </div>
                    <div className="tajweed-guide-example">
                      <span className="tajweed-cue">
                        <strong>112:1</strong> · <em>qul huwallāhu aḥad(ə)</em> (crisp bounce on د when stopping)
                      </span>
                      <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                        قُلْ هُوَ اللَّهُ أَحَ<span className="tj-qalaqah">دٌ</span>
                      </span>
                    </div>
                  </li>
                  <li className="tajweed-guide-item">
                    <div>
                      <strong className="tj-madda_normal">Purple / Red — Madd (Elongation):</strong>{' '}
                      Stretch vowel sounds for <strong>2</strong> counts (natural), <strong>4–5</strong> counts (before hamzah),
                      or <strong>6</strong> counts (necessary, before shaddah/sukūn).
                    </div>
                    <div className="tajweed-guide-example">
                      <span className="tajweed-cue">
                        <strong>1:7</strong> · <em>walāḍ-ḍāāāllīn</em> (stretch 6 counts before لِّ)
                      </span>
                      <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                        وَلَا ال<span className="tj-madda_necessary">ضَّآ</span>لِّينَ
                      </span>
                    </div>
                  </li>
                  <li className="tajweed-guide-item">
                    <div>
                      <strong className="tj-ham_wasl">Muted — Wasl / Silent:</strong>{' '}
                      Connecting alif (<code>ٱ</code>) or silent letters are skipped when reading continuously across words.
                    </div>
                    <div className="tajweed-guide-example">
                      <span className="tajweed-cue">
                        <strong>1:1</strong> · <em>bismillāhi</em> (ٱ is silent between مِ and لَّ)
                      </span>
                      <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                        بِسْمِ <span className="tj-ham_wasl">ٱ</span>للَّهِ
                      </span>
                    </div>
                  </li>
                </ul>
              </div>
              <div className="help-block">
                <h3>Reader Tips</h3>
                <ul>
                  <li>
                    Click any Arabic word in Continuous mode for an anchored popup with its root,
                    meaning, and pronunciation audio.
                  </li>
                  <li>
                    Use <strong>Options ▾ → Download All for Offline (~33 MB)</strong> to cache all
                    surahs, Tafsīr, search, and fonts.
                  </li>
                  <li>
                    Shortcuts: <code>←/→</code> surah · <code>Ctrl+K</code> search ·{' '}
                    <code>/</code> filter · <code>w</code> word-by-word · <code>o</code> options ·{' '}
                    <code>f</code> focus · <code>?</code> guide.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {playingKey && (
        <div className="mini-player-bar" role="status" aria-live="polite">
          <button
            type="button"
            className={`icon-action-btn ${!audioPaused ? 'active' : ''}`}
            title={audioPaused ? 'Resume audio playback' : 'Pause audio playback'}
            aria-label={audioPaused ? 'Resume audio playback' : 'Pause audio playback'}
            onClick={togglePauseAudio}
          >
            <Icon d={audioPaused ? ICONS.play : ICONS.pause} size={13} />
          </button>
          <span className="mini-player-label">
            {RECITERS[reciter]?.label || 'Alafasy'} ·{' '}
            {activeAudioWord
              ? `${activeAudioWord.s}:${activeAudioWord.n}`
              : playingKey.replace(/^(ayah|surah|word):/, '')}
            {audioPaused ? ' (Paused)' : ''}
          </span>
          <button
            type="button"
            className="pill-btn"
            title="Scroll current recited word/ayah into view"
            aria-label="Focus current recited word"
            onClick={focusActiveAudio}
          >
            <Icon d={ICONS.focus} size={13} />
            <span>Focus</span>
          </button>
          {audioProgress.duration > 0 && (
            <>
              <button
                type="button"
                className="pill-btn"
                title="Rewind 10 seconds"
                onClick={() => {
                  if (audioRef.current) {
                    audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime - 10);
                  }
                }}
              >
                -10s
              </button>
              <input
                type="range"
                min={0}
                max={audioProgress.duration}
                step={0.5}
                value={Math.min(audioProgress.current, audioProgress.duration)}
                className="mini-scrubber"
                title="Seek audio position"
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (audioRef.current) audioRef.current.currentTime = val;
                  setAudioProgress((p) => ({ ...p, current: val }));
                }}
              />
              <span className="mini-time">
                {formatSec(audioProgress.current)}/{formatSec(audioProgress.duration)}
              </span>
            </>
          )}
          {sleepMode !== 'off' && (
            <span className="mini-time" title="Sleep timer active">
              ⏱{sleepMode === 'surah' ? 'End' : `${sleepMode}m`}
            </span>
          )}
          <button
            type="button"
            className="pill-btn"
            title="Cycle playback speed (0.75x / 1x / 1.25x)"
            onClick={() =>
              setPlaybackRate((r) => (r === 1 ? 1.25 : r === 1.25 ? 0.75 : 1))
            }
          >
            {playbackRate}x
          </button>
          {playingKey.startsWith('ayah:') && (
            <button
              type="button"
              className={`pill-btn ${loopAyah ? 'active' : ''}`}
              title="Toggle loop on current ayah"
              onClick={() => setLoopAyah((l) => !l)}
            >
              Loop
            </button>
          )}
          <button
            type="button"
            className="icon-action-btn active"
            title="Stop audio playback"
            onClick={stopAudio}
          >
            <Icon d={ICONS.stop} size={13} />
          </button>
        </div>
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
