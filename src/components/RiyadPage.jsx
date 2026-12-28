import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ICONS } from '../constants';
import { normalizeArabic, normalizeLatin } from '../utils/arabic';
import { getJsonStorage, getStorage, setJsonStorage, setStorage } from '../utils/storage';
import { Icon } from './Icon';
import { MushafLogo } from './MushafLogo';

export function RiyadPage({
  open,
  onClose,
  onOpenLearn,
  onOpenGuide,
  activeFontFamily,
}) {
  const [indexData, setIndexData] = useState(null);
  const [bookId, setBookId] = useState(() => {
    const saved = getStorage('quran_riyad_book');
    if (saved !== null && saved !== '') {
      const num = Number(saved);
      if (num >= 0 && num <= 19) return num;
    }
    return 1;
  });
  const [hadiths, setHadiths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [searchAll, setSearchAll] = useState(false);
  const [allRows, setAllRows] = useState(null);
  const [allLoading, setAllLoading] = useState(false);
  const [jumpInput, setJumpInput] = useState('');
  const [showArabic, setShowArabic] = useState(() => getStorage('quran_riyad_ar') !== '0');
  const [savedOnly, setSavedOnly] = useState(false);
  const [bookmarks, setBookmarks] = useState(() => getJsonStorage('quran_riyad_bookmarks', []));
  const [copiedId, setCopiedId] = useState(null);

  const bookCacheRef = useRef(new Map());
  const pendingHadithRef = useRef(null);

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
      setLoading(false);
      setError('');
      if (pendingHadithRef.current) {
        const target = pendingHadithRef.current;
        pendingHadithRef.current = null;
        requestAnimationFrame(() => {
          document.getElementById(`riyad-h-${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(`./data/riyad/${bookId}.json`, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load Book ${bookId}`);
        return r.json();
      })
      .then((list) => {
        bookCacheRef.current.set(bookId, list);
        setHadiths(list);
        setLoading(false);
        if (pendingHadithRef.current) {
          const target = pendingHadithRef.current;
          pendingHadithRef.current = null;
          requestAnimationFrame(() => {
            document.getElementById(`riyad-h-${target}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        } else {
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
    setJsonStorage('quran_riyad_bookmarks', bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    if (!open || !searchAll || allRows || allLoading) return;
    setAllLoading(true);
    fetch('./data/riyad/search.json')
      .then((r) => {
        if (!r.ok) throw new Error('Search index unavailable');
        return r.json();
      })
      .then((rows) => {
        setAllRows(
          rows.map(([n, c, nar, en, ar]) => ({
            n,
            c,
            nar,
            en,
            ar,
            enNorm: normalizeLatin(`${nar} ${en}`),
            arNorm: normalizeArabic(ar),
          }))
        );
        setAllLoading(false);
      })
      .catch(() => {
        setAllLoading(false);
      });
  }, [open, searchAll, allRows, allLoading]);

  const bookmarkSet = useMemo(() => new Set(bookmarks), [bookmarks]);
  const books = indexData?.books || [];
  const activeBookIdx = useMemo(() => books.findIndex((b) => b.id === bookId), [books, bookId]);
  const activeBook = activeBookIdx >= 0 ? books[activeBookIdx] : null;

  const displayedHadiths = useMemo(() => {
    const q = query.trim();
    const qLatin = normalizeLatin(q);
    const qAr = normalizeArabic(q);

    if (searchAll && q.length >= 2 && allRows) {
      return allRows
        .filter((h) => {
          if (savedOnly && !bookmarkSet.has(h.n)) return false;
          return (
            String(h.n) === q ||
            (qLatin.length >= 2 && h.enNorm.includes(qLatin)) ||
            (qAr && h.arNorm.includes(qAr))
          );
        })
        .slice(0, 60);
    }

    return hadiths.filter((h) => {
      if (savedOnly && !bookmarkSet.has(h.n)) return false;
      if (!q) return true;
      return (
        String(h.n) === q ||
        (qLatin && normalizeLatin(`${h.nar} ${h.en}`).includes(qLatin)) ||
        (qAr && normalizeArabic(h.ar).includes(qAr))
      );
    });
  }, [hadiths, allRows, searchAll, query, savedOnly, bookmarkSet]);

  if (!open) return null;

  const toggleBookmark = (num) => {
    setBookmarks((prev) =>
      prev.includes(num) ? prev.filter((x) => x !== num) : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleCopy = (h) => {
    const lines = [
      showArabic && h.ar ? h.ar : '',
      h.nar ? `${h.nar}\n${h.en}` : h.en,
      `— Riyad-us-Saliheen #${h.n} (Book ${h.c}) · https://mushaf.ca/#riyad`,
    ].filter(Boolean);
    navigator.clipboard?.writeText(lines.join('\n\n')).then(() => {
      setCopiedId(h.n);
      setTimeout(() => setCopiedId(null), 1500);
    });
  };

  const handleJumpHadith = (e) => {
    e.preventDefault();
    const num = Number(jumpInput);
    if (!num || num < 1 || num > (indexData?.total || 1896)) return;
    const matchBook = books.find((b) => num >= b.from && num <= b.to);
    setSearchAll(false);
    setQuery('');
    setSavedOnly(false);
    setJumpInput('');
    if (matchBook && matchBook.id !== bookId) {
      pendingHadithRef.current = num;
      setBookId(matchBook.id);
    } else {
      document.getElementById(`riyad-h-${num}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
        <div className="hero-badge">Imam An-Nawawī · 20 Books · 1,896 Hadiths</div>
        <h1 className="arabic-title" dir="rtl" lang="ar">
          رِيَاضُ الصَّالِحِينَ
        </h1>
        <p className="english-title">
          Riyad-us-Saliheen <span className="muted">— The Gardens of the Righteous</span>
        </p>
      </div>

      <div className="subpage-card riyad-controls-card">
        <div className="riyad-controls-row">
          <label className="select-wrap" style={{ flex: 1, minWidth: '220px' }}>
            <span className="toolbar-label">Book</span>
            <select
              className="mushaf-select"
              style={{ flex: 1, minWidth: 0 }}
              aria-label="Select Riyad-us-Saliheen book"
              value={bookId}
              onChange={(e) => {
                setSearchAll(false);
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

          <div className="toolbar-group">
            <button
              type="button"
              className="toggle-btn"
              disabled={activeBookIdx <= 0}
              onClick={() => {
                if (activeBookIdx > 0) {
                  setSearchAll(false);
                  setBookId(books[activeBookIdx - 1].id);
                }
              }}
            >
              <Icon d={ICONS.prev} size={13} />
              <span>Prev Book</span>
            </button>
            <button
              type="button"
              className="toggle-btn"
              disabled={activeBookIdx < 0 || activeBookIdx >= books.length - 1}
              onClick={() => {
                if (activeBookIdx >= 0 && activeBookIdx < books.length - 1) {
                  setSearchAll(false);
                  setBookId(books[activeBookIdx + 1].id);
                }
              }}
            >
              <span>Next Book</span>
              <Icon d={ICONS.next} size={13} />
            </button>
          </div>
        </div>

        <div className="riyad-controls-row">
          <input
            type="search"
            className="search-input"
            style={{ flex: 1, minWidth: '200px' }}
            placeholder={
              searchAll
                ? 'Search all 1,896 hadiths (English or Arabic)...'
                : `Filter Book ${bookId} hadiths...`
            }
            aria-label="Search Riyad-us-Saliheen hadiths"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />

          <form className="quick-ayah-form" onSubmit={handleJumpHadith}>
            <input
              type="number"
              min={1}
              max={indexData?.total || 1896}
              className="quick-ayah-input"
              placeholder="Hadith 1–1896"
              aria-label="Jump to hadith number"
              value={jumpInput}
              onChange={(e) => setJumpInput(e.target.value)}
            />
            <button type="submit" className="pill-btn">
              Go
            </button>
          </form>
        </div>

        <div className="riyad-controls-row">
          <div className="toolbar-group">
            <button
              type="button"
              className={`pill-btn ${searchAll ? 'active' : ''}`}
              onClick={() => setSearchAll((s) => !s)}
            >
              Search All 1,896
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
              className={`pill-btn ${savedOnly ? 'active' : ''}`}
              onClick={() => setSavedOnly((s) => !s)}
            >
              Saved ({bookmarks.length})
            </button>
          </div>
          {activeBook && !searchAll && (
            <span className="riyad-book-ar" dir="rtl" lang="ar" style={{ fontFamily: activeFontFamily }}>
              {activeBook.ar}
            </span>
          )}
        </div>
      </div>

      {error && <div className="status-box error">{error}</div>}
      {(loading || allLoading) && <div className="status-box">Loading hadiths...</div>}

      {!loading && !error && (
        <div className="verses-list">
          {displayedHadiths.length === 0 ? (
            <div className="status-box">
              {savedOnly && bookmarks.length === 0
                ? 'No saved hadiths yet. Click the bookmark icon on any hadith to save it.'
                : 'No matching hadiths found.'}
            </div>
          ) : (
            displayedHadiths.map((h) => {
              const bookMeta = books.find((b) => b.id === h.c);
              const isSaved = bookmarkSet.has(h.n);
              return (
                <article key={h.n} id={`riyad-h-${h.n}`} className="verse-card">
                  <div className="verse-header">
                    <div className="verse-meta-left">
                      <span className="verse-ref">Hadith #{h.n}</span>
                      <span className="rub-badge">
                        Book {h.c}
                        {bookMeta ? ` · ${bookMeta.en}` : ''}
                      </span>
                    </div>
                    <div className="verse-actions">
                      <button
                        type="button"
                        className={`icon-action-btn ${copiedId === h.n ? 'active' : ''}`}
                        title="Copy hadith text"
                        aria-label={`Copy hadith ${h.n}`}
                        onClick={() => handleCopy(h)}
                      >
                        <Icon d={copiedId === h.n ? ICONS.check : ICONS.copy} size={14} />
                      </button>
                      <button
                        type="button"
                        className={`icon-action-btn ${isSaved ? 'active' : ''}`}
                        title={isSaved ? 'Remove saved hadith' : 'Save hadith'}
                        aria-label={isSaved ? `Remove saved hadith ${h.n}` : `Save hadith ${h.n}`}
                        onClick={() => toggleBookmark(h.n)}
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
                      style={{ fontFamily: activeFontFamily }}
                    >
                      {h.ar}
                    </p>
                  )}

                  {h.nar && <p className="riyad-narrator">{h.nar}</p>}
                  <div className="verse-full-translation" style={{ marginTop: '0.45rem', paddingTop: 0, borderTop: 'none' }}>
                    {h.en.split(/\n\n+/).map((para, i) => (
                      <p key={i} className="tr-line">
                        {para}
                      </p>
                    ))}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
    </section>
  );
}
