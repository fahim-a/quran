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
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  prev: 'M15 18l-6-6 6-6',
  next: 'M9 18l6-6-6-6',
};

const PAGE_STEP = 40;
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

function toArabicNum(n) {
  return String(n)
    .split('')
    .map((d) => ARABIC_DIGITS[Number(d)] ?? d)
    .join('');
}

function getInitialSurahId() {
  const hash = window.location.hash.replace(/^#/, '');
  const m = hash.match(/^(\d{1,3})/);
  if (m) {
    const num = Number(m[1]);
    if (num >= 1 && num <= 114) return num;
  }
  const saved = Number(localStorage.getItem('quran_last_surah'));
  if (saved >= 1 && saved <= 114) return saved;
  return 1;
}

export default function App() {
  const [chapters, setChapters] = useState([]);
  const [juzs, setJuzs] = useState([]);
  const [navMode, setNavMode] = useState(() => localStorage.getItem('quran_nav') || 'surahs');
  const [expandedJuz, setExpandedJuz] = useState(() => new Set([1]));
  const [surahId, setSurahId] = useState(getInitialSurahId);
  const [verses, setVerses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);

  const [search, setSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  );
  const [optionsOpen, setOptionsOpen] = useState(() => localStorage.getItem('quran_opts') === '1');
  const [ayahJump, setAyahJump] = useState('');

  const [showTranslit, setShowTranslit] = useState(true);
  const [showWordTrans, setShowWordTrans] = useState(true);
  const [showVerseTrans, setShowVerseTrans] = useState(true);
  const [wordByWord, setWordByWord] = useState(() => localStorage.getItem('quran_wbw') === '1');
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('quran_dark') !== '0');
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('quran_size') || 'lg');
  const [scriptType, setScriptType] = useState(
    () => localStorage.getItem('quran_script') || 'uthmani'
  );
  const [arabicFont, setArabicFont] = useState(
    () => localStorage.getItem('quran_font') || 'scheherazade'
  );
  const [showTashkeel, setShowTashkeel] = useState(() => localStorage.getItem('quran_tashkeel') !== '0');
  const [showTajweed, setShowTajweed] = useState(() => localStorage.getItem('quran_tajweed') !== '0');
  const [connectedTranslit, setConnectedTranslit] = useState(
    () => localStorage.getItem('quran_recite') !== '0'
  );
  const [activeWordKey, setActiveWordKey] = useState(null);

  const surahCacheRef = useRef(new Map());
  const pendingAyahRef = useRef(null);
  const scale = FONT_SIZES[fontSize] || FONT_SIZES.md;
  const activeScript = SCRIPTS[scriptType] || SCRIPTS.uthmani;
  const activeFontFamily = (ARABIC_FONTS[arabicFont] || ARABIC_FONTS.amiri).family;

  useEffect(() => {
    localStorage.setItem('quran_dark', darkMode ? '1' : '0');
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem('quran_size', fontSize);
  }, [fontSize]);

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
    localStorage.setItem('quran_wbw', wordByWord ? '1' : '0');
  }, [wordByWord]);

  useEffect(() => {
    localStorage.setItem('quran_nav', navMode);
  }, [navMode]);

  useEffect(() => {
    localStorage.setItem('quran_opts', optionsOpen ? '1' : '0');
  }, [optionsOpen]);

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
        if (targetAyah) {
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

  const displayedVerses = useMemo(() => verses.slice(0, visibleCount), [verses, visibleCount]);

  function handleSelectSurah(id, ayahNum = null) {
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

  function toggleJuzExpand(juzNum) {
    setExpandedJuz((prev) => {
      const next = new Set(prev);
      if (next.has(juzNum)) next.delete(juzNum);
      else next.add(juzNum);
      return next;
    });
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
    <div className={`app-shell ${darkMode ? 'theme-dark' : 'theme-light'}`}>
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
            <span className="sidebar-sub">114 Surahs · 30 Juz</span>
          </div>
          <div className="sidebar-tabs" role="tablist" aria-label="Navigation mode">
            <button
              type="button"
              role="tab"
              aria-selected={navMode === 'surahs'}
              className={`sidebar-tab ${navMode === 'surahs' ? 'active' : ''}`}
              title="Browse by Surah (1–114)"
              onClick={() => setNavMode('surahs')}
            >
              Surahs (114)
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
          </div>
          <input
            type="search"
            className="search-input"
            placeholder={
              navMode === 'juz' ? 'Filter Juz or surah name...' : 'Search surah (name, #, meaning)...'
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
                    <span className="surah-en">{ch.name}</span>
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
                title={optionsOpen ? 'Hide display options' : 'Show display & mushaf options'}
                aria-expanded={optionsOpen}
                onClick={() => setOptionsOpen((o) => !o)}
              >
                <Icon d={ICONS.sliders} />
                <span>Options {optionsOpen ? '▴' : '▾'}</span>
              </button>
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
                title={darkMode ? 'Switch to light parchment theme' : 'Switch to dark slate theme'}
                onClick={() => setDarkMode((d) => !d)}
                aria-label="Toggle color theme"
              >
                <Icon d={darkMode ? ICONS.sun : ICONS.moon} />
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
                </div>
              </div>

              {wordByWord && (
                <div className="options-section">
                  <span className="options-heading">Word Card Layers</span>
                  <div className="toolbar-group">
                    <button
                      type="button"
                      className={`toggle-btn ${showTranslit ? 'active' : ''}`}
                      title="Show or hide word-by-word transliteration"
                      onClick={() => setShowTranslit((v) => !v)}
                    >
                      <Icon d={ICONS.translit} />
                      <span>Transliteration</span>
                    </button>
                    <button
                      type="button"
                      className={`toggle-btn ${showWordTrans ? 'active' : ''}`}
                      title="Show or hide word-by-word English meaning"
                      onClick={() => setShowWordTrans((v) => !v)}
                    >
                      <Icon d={ICONS.wordTrans} />
                      <span>Word Meaning</span>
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
                      onChange={(e) => setScriptType(e.target.value)}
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

                  <label className="select-wrap" title="Adjust Arabic and card text size">
                    <Icon d={ICONS.size} size={14} />
                    <span className="toolbar-label">Size</span>
                    <select
                      className="mushaf-select"
                      title="Adjust Arabic text size (Small, Medium, Large)"
                      value={fontSize}
                      onChange={(e) => setFontSize(e.target.value)}
                      aria-label="Arabic font size"
                    >
                      <option value="sm">Small</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                    </select>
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
              </>
            )}
          </header>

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
              {!wordByWord && !showVerseTrans ? (
                <main className="mushaf-flow-card" dir="rtl" lang="ar">
                  <p
                    className="mushaf-flow-text"
                    style={{ fontSize: scale.arabic, fontFamily: activeFontFamily }}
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
                            return (
                              <React.Fragment key={idx}>
                                {useTajweed && word.tj ? (
                                  <span
                                    dangerouslySetInnerHTML={{
                                      __html: renderTajweedHtml(word.tj),
                                    }}
                                  />
                                ) : (
                                  arabicText
                                )}{' '}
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
                  {displayedVerses.map((verse) => (
                    <article
                      key={verse.n}
                      id={`ayah-${surahId}-${verse.n}`}
                      className="verse-card"
                    >
                      <div className="verse-header">
                        <span className="verse-ref">
                          {surahId}:{verse.n} · Juz {verse.j} · p. {verse.p}
                        </span>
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

                      {wordByWord ? (
                        <div className="words-row" dir="rtl">
                          {verse.w.map((word, idx) => {
                            const key = `${surahId}-${verse.n}-${idx}`;
                            const isActive = activeWordKey === key;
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
                                className={`word-tile ${isActive ? 'selected' : ''}`}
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
                          style={{ fontSize: scale.arabic, fontFamily: activeFontFamily }}
                        >
                          {verse.w.map((word, idx) => {
                            const useTajweed =
                              showTajweed && scriptType === 'uthmani' && showTashkeel && word.tj;
                            const rawArabic = word[activeScript.key] || word.a || '';
                            const arabicText = showTashkeel ? rawArabic : stripTashkeel(rawArabic);
                            return (
                              <React.Fragment key={idx}>
                                {useTajweed ? (
                                  <span
                                    dangerouslySetInnerHTML={{ __html: renderTajweedHtml(word.tj) }}
                                  />
                                ) : (
                                  arabicText
                                )}{' '}
                              </React.Fragment>
                            );
                          })}
                        </p>
                      )}

                      {showVerseTrans && verse.tr && (
                        <p className="verse-full-translation">
                          <span className="verse-num-inline">{verse.n}.</span> {verse.tr}
                        </p>
                      )}
                    </article>
                  ))}
                </main>
              )}

              {visibleCount < verses.length && (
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
            114 Surahs · 6,236 Ayat · 77,429 Words · Word-by-word reading flows right-to-left (RTL).
            <div className="footer-attribution">
              Arabic scripts, Tajweed markup, word-by-word corpus, and Saheeh International
              translation sourced from{' '}
              <a href="https://quran.com" target="_blank" rel="noopener noreferrer">
                Quran.com
              </a>
              .
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
