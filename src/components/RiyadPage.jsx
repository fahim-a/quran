import React, { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { ICONS } from '../constants';
import { findHighlightRanges, normalizeArabic, normalizeLatin } from '../utils/arabic';
import { getJsonStorage, getStorage, setJsonStorage, setStorage } from '../utils/storage';
import { Icon } from './Icon';
import { MushafLogo } from './MushafLogo';

const RIYAD_TOPICS = [
  { label: 'Intentions & Sincerity', query: 'intention' },
  { label: 'Good Character', query: 'character' },
  { label: 'Parents & Family', query: 'parents' },
  { label: 'Patience & Trials', query: 'patience' },
  { label: 'Mercy & Kindness', query: 'merciful' },
  { label: 'Charity & Giving', query: 'charity' },
  { label: 'Forgiveness', query: 'forgive' },
  { label: 'Knowledge', query: 'knowledge' },
  { label: 'Dhikr & Duʿāʾ', query: 'remembrance' },
  { label: 'Trust (Tawakkul)', query: 'rely Allah' },
  { label: 'Gratitude', query: 'grateful' },
  { label: 'Truthfulness', query: 'truthful' },
];

const PAGE_SIZE = 40;
const RIYAD_SIZES = {
  sm: { label: 'S', ar: 1.35, tr: '0.88rem' },
  md: { label: 'M', ar: 1.65, tr: '0.98rem' },
  lg: { label: 'L', ar: 2.05, tr: '1.12rem' },
};

function HighlightTokens({ text, tokens, mode = 'latin' }) {
  const raw = String(text || '');
  if (!raw || !tokens || tokens.length === 0) return raw;
  const allRanges = [];
  for (const tok of tokens) {
    if (tok.length < 2) continue;
    allRanges.push(...findHighlightRanges(raw, tok, mode));
  }
  if (allRanges.length === 0) return raw;
  allRanges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [];
  for (const [s, e] of allRanges) {
    if (merged.length > 0 && s <= merged[merged.length - 1][1]) {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
    } else {
      merged.push([s, e]);
    }
  }
  const out = [];
  let cursor = 0;
  merged.forEach(([s, e], i) => {
    if (s > cursor) out.push(raw.slice(cursor, s));
    out.push(
      <mark key={i} className="search-hit">
        {raw.slice(s, e)}
      </mark>
    );
    cursor = e;
  });
  if (cursor < raw.length) out.push(raw.slice(cursor));
  return <>{out}</>;
}

const NARRATION_BREAK_RE = /^(?:Another narration|In a narration|In Muslim|Al-Bukhari added|Muslim added|And in another narration)/i;

function splitReadableParagraphs(text, maxChars = 420) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const blocks = raw.split(/\n+/).map((b) => b.trim()).filter(Boolean);
  const out = [];
  for (const block of blocks) {
    if (block.length <= maxChars) {
      out.push(block);
      continue;
    }
    const sentences = block.split(/(?<=[.!?]["”']?)\s+(?=[A-Z"“‘'(])/).filter(Boolean);
    if (sentences.length <= 1) {
      out.push(block);
      continue;
    }
    let buf = '';
    for (const s of sentences) {
      const trimmed = s.trim();
      if (!trimmed) continue;
      if (buf && (NARRATION_BREAK_RE.test(trimmed) || buf.length + 1 + trimmed.length > maxChars)) {
        out.push(buf);
        buf = trimmed;
      } else {
        buf = buf ? `${buf} ${trimmed}` : trimmed;
      }
    }
    if (buf) out.push(buf);
  }
  return out;
}

const RiyadHadithCard = React.memo(function RiyadHadithCard({
  h,
  bookEn,
  isSaved,
  isCopied,
  showArabic,
  activeFontFamily,
  arabicRem = 2.8,
  textSize = 'md',
  latinTokens,
  arabicTokens,
  onSelectBook,
  onSelectChapter,
  onCopy,
  onToggleBookmark,
  explain,
  explainOpen,
  onToggleExplain,
}) {
  return (
    <article id={`riyad-h-${h.n}`} className="verse-card">
      <div className="verse-header">
        <div className="verse-meta-left">
          <span className="verse-ref">Hadith #{h.n}</span>
          <button
            type="button"
            className="rub-badge"
            style={{ border: 'none', cursor: 'pointer' }}
            title="Open this book"
            onClick={() => onSelectBook(h.c)}
          >
            {bookEn}
          </button>
          {h.ch && (
            <button
              type="button"
              className="rub-badge"
              style={{ border: 'none', cursor: 'pointer', opacity: 0.9 }}
              title="Filter by this chapter"
              onClick={() => onSelectChapter(h.c, h.ch)}
            >
              <HighlightTokens text={h.ch} tokens={latinTokens} />
            </button>
          )}
        </div>
        <div className="verse-actions">
          {explain && (
            <button
              type="button"
              className={`icon-action-btn ${explainOpen ? 'active' : ''}`}
              title="Explanation & lessons (HadeethEnc)"
              aria-label={`Toggle explanation for hadith ${h.n}`}
              aria-expanded={explainOpen}
              onClick={() => onToggleExplain(h.n)}
            >
              <Icon d={ICONS.info} size={14} />
            </button>
          )}
          <button
            type="button"
            className={`icon-action-btn ${isCopied ? 'active' : ''}`}
            title="Copy hadith text"
            aria-label={`Copy hadith ${h.n}`}
            onClick={() => onCopy(h)}
          >
            <Icon d={isCopied ? ICONS.check : ICONS.copy} size={14} />
          </button>
          <button
            type="button"
            className={`icon-action-btn ${isSaved ? 'active' : ''}`}
            title={isSaved ? 'Remove saved hadith' : 'Save hadith'}
            aria-label={isSaved ? `Remove saved hadith ${h.n}` : `Save hadith ${h.n}`}
            onClick={() => onToggleBookmark(h.n)}
          >
            <Icon d={ICONS.bookmark} size={14} />
          </button>
        </div>
      </div>

      {showArabic && h.ar && (
        <p
          className="riyad-arabic"
          dir="rtl"
          lang="ar"
          style={{
            fontFamily: activeFontFamily,
            fontSize: `${(RIYAD_SIZES[textSize]?.ar || 1.65) * Math.max(0.85, Math.min(1.25, arabicRem / 2.8))}rem`,
          }}
        >
          <HighlightTokens text={h.ar} tokens={arabicTokens} mode="arabic" />
        </p>
      )}

      {h.nar && (
        <p className="riyad-narrator">
          <HighlightTokens text={h.nar} tokens={latinTokens} />
        </p>
      )}
      <div
        className="verse-full-translation"
        style={{
          marginTop: '0.45rem',
          paddingTop: 0,
          borderTop: 'none',
          fontSize: RIYAD_SIZES[textSize]?.tr || '0.98rem',
        }}
      >
        {splitReadableParagraphs(h.en).map((para, i) => (
          <p key={i} className="tr-line">
            <HighlightTokens text={para} tokens={latinTokens} />
          </p>
        ))}
      </div>

      {explainOpen && explain && (
        <div className="ayah-tafsir-box">
          <div className="ayah-tafsir-header">
            <span className="options-heading">
              Explanation &amp; Lessons{explain.grade ? ` · ${explain.grade}` : ''}
            </span>
            <span className="muted" style={{ fontSize: '0.75rem' }}>
              HadeethEnc.com
            </span>
          </div>
          <div className="ayah-tafsir-body">
            {explain.exp &&
              splitReadableParagraphs(explain.exp).map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            {explain.hints?.length > 0 && (
              <div style={{ marginTop: '0.55rem' }}>
                <div className="toolbar-label" style={{ marginBottom: '0.25rem' }}>
                  Key Lessons
                </div>
                <ul style={{ margin: 0, paddingLeft: '1.15rem', display: 'grid', gap: '0.25rem' }}>
                  {explain.hints.map((hint, idx) => (
                    <li key={idx} style={{ margin: 0 }}>
                      {hint}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {explain.ref && (
              <p className="muted" style={{ marginTop: '0.5rem', marginBottom: 0, fontSize: '0.76rem' }}>
                Source: {explain.ref}
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  );
});

export function RiyadPage({
  open,
  onClose,
  onOpenLearn,
  onOpenGuide,
  activeFontFamily,
  arabicRem = 2.8,
}) {
  const [indexData, setIndexData] = useState(null);
  const [bookId, setBookId] = useState(() => {
    const saved = getStorage('quran_riyad_book');
    if (saved !== null && saved !== '') {
      const num = Number(saved);
      if (num >= 0 && num <= 19) return num;
    }
    return 0;
  });
  const [activeChapter, setActiveChapter] = useState('');
  const [hadiths, setHadiths] = useState([]);
  const [loadedBookId, setLoadedBookId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [bookOnlySearch, setBookOnlySearch] = useState(false);
  const [allRows, setAllRows] = useState(null);
  const [allLoading, setAllLoading] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [showArabic, setShowArabic] = useState(() => getStorage('quran_riyad_ar') !== '0');
  const [textSize, setTextSize] = useState(() => {
    const saved = getStorage('quran_riyad_size');
    return saved === 'sm' || saved === 'lg' ? saved : 'md';
  });
  const [savedOnly, setSavedOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => {
    const raw = getJsonStorage('quran_riyad_bookmarks', []);
    return Array.isArray(raw) ? raw.filter((n) => Number.isInteger(n) && n > 0) : [];
  });
  const [copiedId, setCopiedId] = useState(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [jumpTick, setJumpTick] = useState(0);
  const [explainByBook, setExplainByBook] = useState({});
  const [openExplainId, setOpenExplainId] = useState(null);

  const bookCacheRef = useRef(new Map());
  const explainFetchingRef = useRef(new Set());
  const pendingHadithRef = useRef(null);
  const lastDeepLinkRef = useRef('');
  const sentinelRef = useRef(null);
  const searchInputRef = useRef(null);
  const searchFailedRef = useRef(false);
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    if (!open) return;
    fetch('./data/riyad/index.json')
      .then((r) => {
        if (!r.ok) throw new Error('Failed to load Riyad-us-Saliheen index');
        return r.json();
      })
      .then(setIndexData)
      .catch((err) => setError(err.message));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setStorage('quran_riyad_book', String(bookId));
    const cached = bookCacheRef.current.get(bookId);
    if (cached) {
      setHadiths(cached);
      setLoadedBookId(bookId);
      setLoading(false);
      setError('');
      if (!pendingHadithRef.current) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(`./data/riyad/${bookId}.json`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load Book ${bookId + 1}`);
        return r.json();
      })
      .then((list) => {
        const safeList = Array.isArray(list) ? list : [];
        bookCacheRef.current.set(bookId, safeList);
        setHadiths(safeList);
        setLoadedBookId(bookId);
        setLoading(false);
        if (!pendingHadithRef.current) {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      })
      .catch((err) => {
        if (err?.name !== 'AbortError') {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => controller.abort();
  }, [open, bookId]);

  useEffect(() => {
    setStorage('quran_riyad_ar', showArabic ? '1' : '0');
  }, [showArabic]);

  useEffect(() => {
    setStorage('quran_riyad_size', textSize);
  }, [textSize]);

  useEffect(() => {
    setJsonStorage('quran_riyad_bookmarks', bookmarks);
  }, [bookmarks]);

  const books = indexData?.books || [];
  const bookMap = useMemo(() => new Map(books.map((b) => [b.id, b])), [books]);
  const activeBookIdx = useMemo(() => books.findIndex((b) => b.id === bookId), [books, bookId]);
  const activeBook = activeBookIdx >= 0 ? books[activeBookIdx] : null;
  const displayBookNum = activeBookIdx >= 0 ? activeBookIdx + 1 : bookId + 1;

  const trimmedQuery = deferredQuery.trim();
  const isGlobalSearch = !bookOnlySearch && (trimmedQuery.length >= 2 || /^\d+$/.test(trimmedQuery));

  useEffect(() => {
    if (!open) {
      searchFailedRef.current = false;
      return;
    }
    if (books.length === 0 || allRows || allLoading || searchFailedRef.current) return;
    if (!isGlobalSearch && !savedOnly) return;
    setAllLoading(true);
    fetch('./data/riyad/search.json')
      .then((r) => {
        if (!r.ok) throw new Error('Search index unavailable');
        return r.json();
      })
      .then((data) => {
        const chapters = Array.isArray(data) ? [] : data.chapters || [];
        const rows = Array.isArray(data) ? data : data.rows || [];
        setAllRows(
          rows.map((row) => {
            let h;
            if (Array.isArray(row)) {
              if (typeof row[2] === 'number') {
                h = {
                  n: row[0],
                  c: row[1],
                  ch: row[2] >= 0 ? chapters[row[2]] || '' : '',
                  nar: row[3] || '',
                  en: row[4] || '',
                  ar: row[5] || '',
                };
              } else {
                h = { n: row[0], c: row[1], ch: '', nar: row[2] || '', en: row[3] || '', ar: row[4] || '' };
              }
            } else {
              h = row;
            }
            const b = bookMap.get(h.c);
            return {
              ...h,
              enNorm: normalizeLatin(`${b?.en || ''} ${h.ch || ''} ${h.nar || ''} ${h.en || ''}`),
              arNorm: normalizeArabic(`${b?.ar || ''} ${h.ar || ''}`),
            };
          })
        );
        setAllLoading(false);
      })
      .catch(() => {
        searchFailedRef.current = true;
        setAllLoading(false);
      });
  }, [open, books.length, isGlobalSearch, savedOnly, allRows, allLoading, bookMap]);

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);

  const queryTokens = useMemo(() => {
    const q = deferredQuery.trim();
    if (!q) return { latin: [], arabic: '' };
    const latin = normalizeLatin(q)
      .split(/\s+/)
      .filter((t) => t.length >= 2);
    const arabic = /[\u0600-\u06FF]/.test(q) ? normalizeArabic(q).trim() : '';
    return { latin, arabic };
  }, [deferredQuery]);

  const matchingBooks = useMemo(() => {
    const q = deferredQuery.trim();
    if (q.length < 2 || bookOnlySearch) return [];
    return books.filter((b) => {
      const enNorm = normalizeLatin(b.en);
      const arNorm = normalizeArabic(b.ar);
      const latinOk =
        queryTokens.latin.length > 0 && queryTokens.latin.every((t) => enNorm.includes(t));
      const arOk = Boolean(queryTokens.arabic) && arNorm.includes(queryTokens.arabic);
      return latinOk || arOk;
    });
  }, [books, deferredQuery, bookOnlySearch, queryTokens]);

  const matchingChapters = useMemo(() => {
    const q = deferredQuery.trim();
    if (q.length < 2 || bookOnlySearch || queryTokens.latin.length === 0) return [];
    const hits = [];
    for (const b of books) {
      for (const ch of b.chapters || []) {
        const chNorm = normalizeLatin(ch.title);
        if (queryTokens.latin.every((t) => chNorm.includes(t))) {
          hits.push({ ...ch, bookId: b.id, bookEn: b.en });
          if (hits.length >= 12) return hits;
        }
      }
    }
    return hits;
  }, [books, deferredQuery, bookOnlySearch, queryTokens]);

  const searchResults = useMemo(() => {
    const q = deferredQuery.trim();
    const numQuery = q.replace(/^#/, '');
    const matchesRow = (enNorm, arNorm, num) => {
      if (!q) return true;
      if (numQuery && String(num) === numQuery) return true;
      if (q.length < 2 && !queryTokens.arabic && !/^\d+$/.test(numQuery)) {
        return true;
      }
      const latinOk =
        queryTokens.latin.length > 0 && queryTokens.latin.every((t) => enNorm.includes(t));
      const arOk = Boolean(queryTokens.arabic) && arNorm.includes(queryTokens.arabic);
      return latinOk || arOk;
    };

    if ((isGlobalSearch || savedOnly) && allRows) {
      const matched = allRows.filter((h) => {
        if (savedOnly && !bookmarkSet.has(h.n)) return false;
        return matchesRow(h.enNorm, h.arNorm, h.n);
      });
      return {
        items: savedOnly ? matched : matched.slice(0, 60),
        total: matched.length,
        scope: 'all',
      };
    }

    const matched = hadiths.filter((h) => {
      if (savedOnly && !bookmarkSet.has(h.n)) return false;
      if (activeChapter && h.ch !== activeChapter) return false;
      const b = bookMap.get(h.c);
      return matchesRow(
        normalizeLatin(`${b?.en || ''} ${h.ch || ''} ${h.nar} ${h.en}`),
        normalizeArabic(`${b?.ar || ''} ${h.ar}`),
        h.n
      );
    });
    return {
      items: matched,
      total: matched.length,
      scope: 'book',
    };
  }, [
    hadiths,
    allRows,
    isGlobalSearch,
    savedOnly,
    activeChapter,
    deferredQuery,
    queryTokens,
    bookmarkSet,
    bookMap,
  ]);

  useEffect(() => {
    setOpenExplainId(null);
  }, [bookId, activeChapter]);

  useEffect(() => {
    if (!pendingHadithRef.current) {
      setVisibleCount(PAGE_SIZE);
    }
  }, [bookId, activeChapter, deferredQuery, savedOnly]);

  useEffect(() => {
    if (!open) {
      lastDeepLinkRef.current = '';
      return;
    }
    if (books.length === 0) return;
    const applyHashTarget = () => {
      const m = window.location.hash.match(/^#riyad:(\d+)$/i);
      if (!m) {
        lastDeepLinkRef.current = '';
        return;
      }
      const key = m[0].toLowerCase();
      if (lastDeepLinkRef.current === key) return;
      lastDeepLinkRef.current = key;
      const num = Number(m[1]);
      if (!num || num < 1 || num > (indexData?.total || 1896)) return;
      const matchBook = books.find((b) => num >= b.from && num <= b.to);
      setQuery('');
      setActiveChapter('');
      setSavedOnly(false);
      pendingHadithRef.current = num;
      if (matchBook && matchBook.id !== bookId) {
        setBookId(matchBook.id);
      } else {
        setJumpTick((t) => t + 1);
      }
    };
    applyHashTarget();
    window.addEventListener('hashchange', applyHashTarget);
    return () => window.removeEventListener('hashchange', applyHashTarget);
  }, [open, books, indexData, bookId]);

  const scrollCancelRef = useRef(null);

  useEffect(() => () => {
    scrollCancelRef.current?.();
  }, []);

  useEffect(() => {
    if (!open) {
      scrollCancelRef.current?.();
      scrollCancelRef.current = null;
      return;
    }
    if (loading || loadedBookId !== bookId || deferredQuery !== query || !pendingHadithRef.current) return;
    const target = pendingHadithRef.current;
    const idx = searchResults.items.findIndex((h) => h.n === target);
    if (idx >= 0 && visibleCount <= idx) {
      setVisibleCount(idx + 20);
      return;
    }
    pendingHadithRef.current = null;
    scrollCancelRef.current?.();
    let cancelled = false;
    let raf1 = 0;
    let raf2 = 0;
    let retryTimer = 0;
    let highlightTimer = 0;
    scrollCancelRef.current = () => {
      cancelled = true;
      if (raf1) cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
      if (retryTimer) clearTimeout(retryTimer);
      if (highlightTimer) clearTimeout(highlightTimer);
    };
    const attempt = (tries = 0) => {
      if (cancelled) return;
      const el = document.getElementById(`riyad-h-${target}`);
      if (!el) {
        if (tries < 6) retryTimer = setTimeout(() => attempt(tries + 1), 80);
        return;
      }
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
      raf2 = requestAnimationFrame(() => {
        if (cancelled) return;
        highlightTimer = setTimeout(() => {
          if (cancelled) return;
          el.scrollIntoView({ behavior: 'auto', block: 'start' });
          el.classList.remove('jump-highlight');
          void el.offsetWidth;
          el.classList.add('jump-highlight');
        }, 80);
      });
    };
    raf1 = requestAnimationFrame(() => attempt(0));
  }, [open, loading, loadedBookId, bookId, deferredQuery, query, searchResults.items, visibleCount, jumpTick]);

  useEffect(() => {
    if (!open || loading || allLoading || visibleCount >= searchResults.items.length) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisibleCount((c) => c + PAGE_SIZE);
        }
      },
      { rootMargin: '800px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [open, loading, allLoading, visibleCount, searchResults.items.length]);

  const visibleItems = useMemo(
    () => searchResults.items.slice(0, visibleCount),
    [searchResults.items, visibleCount]
  );

  useEffect(() => {
    if (!open) return;
    const neededBooks = [...new Set([bookId, ...visibleItems.map((h) => h.c)])];
    for (const c of neededBooks) {
      if (explainByBook[c] || explainFetchingRef.current.has(c)) continue;
      explainFetchingRef.current.add(c);
      fetch(`./data/riyad/explain/${c}.json`)
        .then((r) => {
          if (!r.ok) throw new Error('Explain unavailable');
          return r.json();
        })
        .then((data) => {
          if (data && typeof data === 'object') {
            setExplainByBook((prev) => ({
              ...prev,
              [c]: data,
            }));
          }
        })
        .catch(() => {
          // leave uncached so reconnecting or reopening can retry
        })
        .finally(() => {
          explainFetchingRef.current.delete(c);
        });
    }
  }, [open, bookId, visibleItems, explainByBook]);

  const arabicTokens = useMemo(
    () => (queryTokens.arabic ? [queryTokens.arabic] : []),
    [queryTokens.arabic]
  );

  const toggleBookmark = useCallback((num) => {
    setBookmarks((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  }, []);

  const handleToggleExplain = useCallback((num) => {
    setOpenExplainId((prev) => (prev === num ? null : num));
  }, []);

  const copyTimerRef = useRef(null);

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
  }, []);

  const handleCopy = useCallback(
    (h) => {
      const lines = [
        showArabic && h.ar ? h.ar : '',
        h.nar ? `${h.nar}\n${h.en}` : h.en,
        `— Riyad-us-Saliheen #${h.n} (Book ${h.c + 1}) · https://mushaf.ca/#riyad:${h.n}`,
      ].filter(Boolean);
      navigator.clipboard?.writeText(lines.join('\n\n')).then(() => {
        setCopiedId(h.n);
        if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
        copyTimerRef.current = setTimeout(() => setCopiedId(null), 1500);
      }).catch(() => {});
    },
    [showArabic]
  );

  const clearHadithHash = useCallback(() => {
    lastDeepLinkRef.current = '';
    if (/^#riyad:\d+$/i.test(window.location.hash)) {
      window.history.replaceState(null, '', `${window.location.pathname}#riyad`);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && openExplainId !== null) {
        e.preventDefault();
        e.stopPropagation();
        setOpenExplainId(null);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) {
        return;
      }
      if (!e.metaKey && !e.ctrlKey && !e.altKey && e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [open, openExplainId]);

  const handleSelectBook = useCallback(
    (nextBookId) => {
      clearHadithHash();
      setSavedOnly(false);
      setQuery('');
      setActiveChapter('');
      setBookId(nextBookId);
    },
    [clearHadithHash]
  );

  const handleSelectChapter = useCallback(
    (nextBookId, chapterTitle) => {
      clearHadithHash();
      setSavedOnly(false);
      setQuery('');
      setBookId(nextBookId);
      setActiveChapter(chapterTitle);
    },
    [clearHadithHash]
  );

  if (!open) return null;

  const chaptersList = activeBook?.chapters || [];
  const activeChapterIdx = activeChapter
    ? chaptersList.findIndex((c) => c.title === activeChapter)
    : -1;

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (books.length === 0) return;
    const raw = query.trim().replace(/^#\s*/, '');
    if (!/^\d{1,4}$/.test(raw)) return;
    const num = Number(raw);
    if (!num || num < 1 || num > (indexData?.total || 1896)) return;
    const matchBook = books.find((b) => num >= b.from && num <= b.to);
    setQuery('');
    setActiveChapter('');
    setSavedOnly(false);
    pendingHadithRef.current = num;
    const nextHash = `#riyad:${num}`;
    lastDeepLinkRef.current = nextHash.toLowerCase();
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', `${window.location.pathname}${nextHash}`);
    }
    if (matchBook && matchBook.id !== bookId) {
      setBookId(matchBook.id);
    } else {
      setJumpTick((t) => t + 1);
    }
  };

  return (
    <section className="subpage-view riyad-page" aria-label="Riyad-us-Saliheen Hadith Collection">
      <div className="subpage-header">
        <button
          type="button"
          className="toggle-btn"
          title="Back to Mushaf (Esc)"
          onClick={onClose}
        >
          <Icon d={ICONS.prev} size={14} />
          <span>Back to Mushaf</span>
        </button>
        <div className="subpage-brand">
          <MushafLogo height={24} />
          <span className="help-modal-subtitle">Riyad-us-Saliheen</span>
        </div>
        <div className="toolbar-group">
          {onOpenLearn && (
            <button type="button" className="pill-btn" onClick={onOpenLearn}>
              Learn Arabic
            </button>
          )}
          {onOpenGuide && (
            <button type="button" className="pill-btn" onClick={onOpenGuide}>
              Live Guide
            </button>
          )}
        </div>
      </div>

      <div className="riyad-hero">
        <div className="hero-badge">Imam An-Nawawī · 20 Books · 366 Chapters · 1,896 Hadiths</div>
        <h1 className="arabic-title" dir="rtl" lang="ar">
          رِيَاضُ الصَّالِحِينَ
        </h1>
        <p className="english-title">
          Riyad-us-Saliheen <span className="muted">— The Gardens of the Righteous</span>
        </p>
      </div>

      <div className="subpage-card riyad-controls-card">
        <div className="riyad-controls-row">
          <label className="select-wrap" style={{ flex: 1.2, minWidth: '220px' }}>
            <span className="toolbar-label">Book</span>
            <select
              className="mushaf-select"
              style={{ flex: 1, minWidth: 0 }}
              aria-label="Select Riyad-us-Saliheen book"
              value={bookId}
              onChange={(e) => {
                clearHadithHash();
                setSavedOnly(false);
                setQuery('');
                setActiveChapter('');
                setBookId(Number(e.target.value));
              }}
            >
              {books.map((b, idx) => (
                <option key={b.id} value={b.id}>
                  {idx + 1}. {b.en} ({b.from}–{b.to})
                </option>
              ))}
            </select>
          </label>

          {activeBook?.chapters?.length > 1 && (
            <label className="select-wrap" style={{ flex: 1, minWidth: '200px' }}>
              <span className="toolbar-label">Chapter</span>
              <select
                className="mushaf-select"
                style={{ flex: 1, minWidth: 0 }}
                aria-label="Filter by chapter"
                value={activeChapter}
                onChange={(e) => {
                  clearHadithHash();
                  setSavedOnly(false);
                  setQuery('');
                  setActiveChapter(e.target.value);
                }}
              >
                <option value="">All Chapters ({activeBook.chapters.length})</option>
                {activeBook.chapters.map((ch) => (
                  <option key={ch.title} value={ch.title}>
                    {ch.title} ({ch.count})
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="toolbar-group">
            <button
              type="button"
              className="toggle-btn"
              title="Previous Book"
              aria-label="Previous book"
              disabled={activeBookIdx <= 0}
              onClick={() => {
                if (activeBookIdx > 0) {
                  clearHadithHash();
                  setSavedOnly(false);
                  setQuery('');
                  setActiveChapter('');
                  setBookId(books[activeBookIdx - 1].id);
                }
              }}
            >
              <Icon d={ICONS.prev} size={13} />
            </button>
            <button
              type="button"
              className="toggle-btn"
              title="Next Book"
              aria-label="Next book"
              disabled={activeBookIdx < 0 || activeBookIdx >= books.length - 1}
              onClick={() => {
                if (activeBookIdx >= 0 && activeBookIdx < books.length - 1) {
                  clearHadithHash();
                  setSavedOnly(false);
                  setQuery('');
                  setActiveChapter('');
                  setBookId(books[activeBookIdx + 1].id);
                }
              }}
            >
              <Icon d={ICONS.next} size={13} />
            </button>
          </div>
        </div>

        <form className="riyad-controls-row" onSubmit={handleSearchSubmit}>
          <input
            ref={searchInputRef}
            type="search"
            className="search-input"
            style={{ flex: 1, minWidth: '200px' }}
            placeholder={
              bookOnlySearch
                ? `Filter Book ${displayBookNum} by topic, keyword, narrator, or # (Enter to jump)...`
                : 'Search all 1,896 hadiths by topic, keyword, Arabic, or # (Enter to jump)...'
            }
            aria-label="Search Riyad-us-Saliheen hadiths"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="riyad-controls-row">
          <div className="toolbar-group">
            <button
              type="button"
              className={`pill-btn ${topicsOpen ? 'active' : ''}`}
              onClick={() => setTopicsOpen((o) => !o)}
            >
              Topics {topicsOpen ? '▴' : '▾'}
            </button>
            <button
              type="button"
              className={`pill-btn ${bookOnlySearch ? 'active' : ''}`}
              title="Toggle between searching all 1,896 hadiths or only the open book"
              onClick={() => setBookOnlySearch((b) => !b)}
            >
              {bookOnlySearch ? 'This Book Only' : 'All 1,896 Hadiths'}
            </button>
            <button
              type="button"
              className={`pill-btn ${showArabic ? 'active' : ''}`}
              onClick={() => setShowArabic((a) => !a)}
            >
              Arabic
            </button>
            <button
              type="button"
              className="pill-btn"
              title="Change text size (S / M / L)"
              aria-label="Change Riyad text size"
              onClick={() =>
                setTextSize((s) => (s === 'sm' ? 'md' : s === 'md' ? 'lg' : 'sm'))
              }
            >
              Size: {RIYAD_SIZES[textSize]?.label || 'M'}
            </button>
            <button
              type="button"
              className={`pill-btn ${savedOnly ? 'active' : ''}`}
              onClick={() => setSavedOnly((s) => !s)}
            >
              Saved ({bookmarks.length})
            </button>
            {activeChapter && !isGlobalSearch && !savedOnly && (
              <>
                <button
                  type="button"
                  className="pill-btn"
                  disabled={activeChapterIdx <= 0}
                  onClick={() => {
                    if (activeChapterIdx > 0) setActiveChapter(chaptersList[activeChapterIdx - 1].title);
                  }}
                >
                  Prev Chapter
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  disabled={activeChapterIdx < 0 || activeChapterIdx >= chaptersList.length - 1}
                  onClick={() => {
                    if (activeChapterIdx >= 0 && activeChapterIdx < chaptersList.length - 1) {
                      setActiveChapter(chaptersList[activeChapterIdx + 1].title);
                    }
                  }}
                >
                  Next Chapter
                </button>
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => setActiveChapter('')}
                >
                  Clear Chapter
                </button>
              </>
            )}
            {query && (
              <button
                type="button"
                className="pill-btn"
                onClick={() => setQuery('')}
              >
                Clear Search
              </button>
            )}
          </div>
          {activeBook && !isGlobalSearch && (
            <span className="riyad-book-ar" dir="rtl" lang="ar" style={{ fontFamily: activeFontFamily }}>
              {activeBook.ar}
            </span>
          )}
        </div>

        {topicsOpen && (
          <div className="riyad-topics-row" aria-label="Browse by topic">
            {RIYAD_TOPICS.map((t) => (
              <button
                key={t.label}
                type="button"
                className={`pill-btn ${query === t.query ? 'active' : ''}`}
                onClick={() => setQuery((cur) => (cur === t.query ? '' : t.query))}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {matchingBooks.length > 0 && (
        <div className="riyad-book-matches">
          <span className="toolbar-label">Matching Books</span>
          <div className="riyad-topics-row">
            {matchingBooks.map((b) => (
              <button
                key={b.id}
                type="button"
                className="pill-btn active"
                onClick={() => handleSelectBook(b.id)}
              >
                {b.en} ({b.count})
              </button>
            ))}
          </div>
        </div>
      )}

      {matchingChapters.length > 0 && (
        <div className="riyad-book-matches">
          <span className="toolbar-label">Matching Chapters / Topics</span>
          <div className="riyad-topics-row">
            {matchingChapters.map((ch) => (
              <button
                key={`${ch.bookId}-${ch.title}`}
                type="button"
                className="pill-btn"
                title={ch.bookEn}
                onClick={() => handleSelectChapter(ch.bookId, ch.title)}
              >
                {ch.title} ({ch.count})
              </button>
            ))}
          </div>
        </div>
      )}

      {deferredQuery.trim().length >= 2 && !allLoading && (
        <div className="search-count-bar" style={{ marginBottom: '0.75rem' }}>
          {searchResults.total > searchResults.items.length
            ? `Showing top ${searchResults.items.length} of ${searchResults.total} matching hadiths`
            : `${searchResults.total} matching ${searchResults.total === 1 ? 'hadith' : 'hadiths'}${
                searchResults.scope === 'all' ? ' across all 20 books' : ` in Book ${displayBookNum}`
              }`}
        </div>
      )}

      {error && <div className="status-box error">{error}</div>}
      {(loading || allLoading) && <div className="status-box">Loading hadiths...</div>}

      {!loading && !allLoading && !error && (
        <div className="verses-list">
          {searchResults.items.length === 0 ? (
            <div className="status-box">
              {savedOnly && bookmarks.length === 0
                ? 'No saved hadiths yet. Click the bookmark icon on any hadith to save it.'
                : 'No matching hadiths found.'}
            </div>
          ) : (
            visibleItems.map((h) => (
              <RiyadHadithCard
                key={h.n}
                h={h}
                bookEn={bookMap.get(h.c)?.en || `Book ${h.c + 1}`}
                isSaved={bookmarkSet.has(h.n)}
                isCopied={copiedId === h.n}
                showArabic={showArabic}
                activeFontFamily={activeFontFamily}
                arabicRem={arabicRem}
                textSize={textSize}
                latinTokens={queryTokens.latin}
                arabicTokens={arabicTokens}
                onSelectBook={handleSelectBook}
                onSelectChapter={handleSelectChapter}
                onCopy={handleCopy}
                onToggleBookmark={toggleBookmark}
                explain={explainByBook[h.c]?.[String(h.n)] || null}
                explainOpen={openExplainId === h.n}
                onToggleExplain={handleToggleExplain}
              />
            ))
          )}
          {visibleCount < searchResults.items.length && (
            <div
              ref={sentinelRef}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                marginTop: '0.75rem',
              }}
            >
              <span className="muted" style={{ fontSize: '0.85rem' }}>
                Loading more hadiths… ({searchResults.items.length - visibleCount} remaining)
              </span>
              <button
                type="button"
                className="pill-btn"
                onClick={() => setVisibleCount(searchResults.items.length)}
              >
                Load all ({searchResults.items.length - visibleCount})
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
