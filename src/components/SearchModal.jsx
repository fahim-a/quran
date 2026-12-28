import React, { useEffect, useRef, useState } from 'react';
import { ICONS, PROPHETS_INDEX, QUICK_JUMPS, QURAN_DUAS, SAJDAH_LIST, SUNNAH_SURAHS, TOPICS } from '../constants';
import { findHighlightRanges, normalizeLatin } from '../utils/arabic';
import { Icon } from './Icon';

function HighlightText({ text, query, mode = 'latin' }) {
  const q = String(query || '').trim();
  if (!q || q.startsWith('root:') || !text) return text;
  const raw = String(text);
  let ranges = [];
  if (mode === 'latin') {
    const tokens = normalizeLatin(q).split(/\s+/).filter((t) => t.length >= 2);
    for (const tok of tokens) {
      ranges.push(...findHighlightRanges(raw, tok, 'latin'));
    }
  } else {
    ranges = findHighlightRanges(raw, q, mode);
  }
  if (ranges.length === 0) return text;
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [];
  for (const [s, e] of ranges) {
    if (merged.length > 0 && s <= merged[merged.length - 1][1]) {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], e);
    } else {
      merged.push([s, e]);
    }
  }
  const nodes = [];
  let cursor = 0;
  merged.forEach(([start, end], idx) => {
    if (start > cursor) nodes.push(raw.slice(cursor, start));
    nodes.push(
      <mark key={idx} className="search-hit">
        {raw.slice(start, end)}
      </mark>
    );
    cursor = end;
  });
  if (cursor < raw.length) nodes.push(raw.slice(cursor));
  return <>{nodes}</>;
}

export function SearchModal({
  open,
  onClose,
  fullSearchInputRef,
  fullQuery,
  onChangeQuery,
  directJumpMatch,
  searchLoading,
  searchError = '',
  onRandomAyah,
  fullSearchResults,
  fullSearchTotal = 0,
  chapterMap,
  onSelectSurah,
}) {
  const [activeIdx, setActiveIdx] = useState(-1);
  const modalRef = useRef(null);
  const resultsRef = useRef(null);

  useEffect(() => {
    setActiveIdx(-1);
  }, [fullQuery, open]);

  if (!open) return null;

  const handleModalKeyDown = (e) => {
    if (e.key !== 'Tab' || !modalRef.current) return;
    const focusables = [
      ...modalRef.current.querySelectorAll(
        'input, button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      ),
    ];
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const stepActiveResult = (delta) => {
    const count = fullSearchResults.length;
    if (count === 0) return;
    setActiveIdx((cur) => {
      const next = cur < 0 ? (delta > 0 ? 0 : count - 1) : (cur + delta + count) % count;
      requestAnimationFrame(() => {
        const items = resultsRef.current?.querySelectorAll('[data-result-idx]');
        items?.[next]?.scrollIntoView({ block: 'nearest' });
      });
      return next;
    });
  };

  return (
    <div className="search-modal-backdrop" onClick={onClose}>
      <div
        ref={modalRef}
        className="search-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Search full Qur'an"
        onKeyDown={handleModalKeyDown}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-modal-header">
          <Icon d={ICONS.search} size={16} />
          <input
            ref={fullSearchInputRef}
            type="search"
            className="search-modal-input"
            placeholder="Search English, Arabic, or jump (e.g. 2:255) across 6,236 ayat..."
            value={fullQuery}
            onChange={(e) => onChangeQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                if (fullSearchResults.length > 0) {
                  e.preventDefault();
                  stepActiveResult(1);
                }
                return;
              }
              if (e.key === 'ArrowUp') {
                if (fullSearchResults.length > 0) {
                  e.preventDefault();
                  stepActiveResult(-1);
                }
                return;
              }
              if (e.key !== 'Enter') return;
              if (activeIdx >= 0 && fullSearchResults[activeIdx]) {
                e.preventDefault();
                const hit = fullSearchResults[activeIdx];
                onClose();
                onSelectSurah(hit.s, hit.n);
              } else if (directJumpMatch) {
                e.preventDefault();
                onClose();
                onSelectSurah(directJumpMatch.s, directJumpMatch.n);
              } else if (fullSearchResults.length > 0) {
                e.preventDefault();
                const first = fullSearchResults[0];
                onClose();
                onSelectSurah(first.s, first.n);
              }
            }}
            autoFocus
          />
          <button
            type="button"
            className="icon-action-btn"
            title="Close search (Esc)"
            aria-label="Close search"
            onClick={onClose}
          >
            <Icon d={ICONS.close} size={15} />
          </button>
        </div>
        <div ref={resultsRef} className="search-modal-results">
          {directJumpMatch && (
            <button
              type="button"
              className="search-result-item search-direct-jump"
              onClick={() => {
                onClose();
                onSelectSurah(directJumpMatch.s, directJumpMatch.n);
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
          {!searchLoading && searchError && <div className="search-empty">{searchError}</div>}
          {!searchLoading && !searchError && fullQuery.trim().length < 2 && !directJumpMatch && (
            <div className="search-quick-wrap">
              <div className="search-daily-row">
                <button
                  type="button"
                  className="pill-btn"
                  title="Jump to a random ayah"
                  onClick={onRandomAyah}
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
                      onClose();
                      onSelectSurah(qj.s, qj.n);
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
                    onClick={() => onChangeQuery(t.query)}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="search-section-label">Qur'anic Prayers (Du'as)</div>
              <div className="quick-jump-chips">
                {QURAN_DUAS.map((d) => (
                  <button
                    key={d.label}
                    type="button"
                    className="pill-btn"
                    onClick={() => {
                      onClose();
                      onSelectSurah(d.s, d.n);
                    }}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <div className="search-section-label">Often-Recited Chapters (Sunnah)</div>
              <div className="quick-jump-chips">
                {SUNNAH_SURAHS.map((ss) => (
                  <button
                    key={ss.label}
                    type="button"
                    className="pill-btn"
                    onClick={() => {
                      onClose();
                      onSelectSurah(ss.s, ss.n);
                    }}
                  >
                    {ss.label}
                  </button>
                ))}
              </div>

              <div className="search-section-label">Verses of Prostration (Sajdah · 15)</div>
              <div className="quick-jump-chips">
                {SAJDAH_LIST.map((sj) => (
                  <button
                    key={sj.ref}
                    type="button"
                    className="pill-btn"
                    onClick={() => {
                      onClose();
                      onSelectSurah(sj.s, sj.n);
                    }}
                  >
                    ۩ {sj.ref}
                  </button>
                ))}
              </div>

              <div className="search-section-label">Stories of the Prophets</div>
              <div className="quick-jump-chips">
                {PROPHETS_INDEX.map((pr) => (
                  <button
                    key={pr.label}
                    type="button"
                    className="pill-btn"
                    title={pr.sub}
                    onClick={() => {
                      onClose();
                      onSelectSurah(pr.s, pr.n);
                    }}
                  >
                    {pr.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          {!searchLoading &&
            !searchError &&
            fullQuery.trim().length >= 2 &&
            !directJumpMatch &&
            fullSearchResults.length === 0 && (
              <div className="search-empty">No matching ayat found.</div>
            )}
          {fullSearchResults.length > 0 && (
            <div className="search-count-bar">
              {fullSearchTotal > fullSearchResults.length
                ? `Showing top ${fullSearchResults.length} of ${fullSearchTotal} matches`
                : `${fullSearchTotal} ${fullSearchTotal === 1 ? 'match' : 'matches'}`}
            </div>
          )}
          {fullSearchResults.map((res, idx) => {
            const ch = chapterMap.get(res.s);
            const isSelected = idx === activeIdx;
            return (
              <button
                key={`${res.s}:${res.n}`}
                type="button"
                data-result-idx={idx}
                className={`search-result-item ${isSelected ? 'active' : ''}`}
                onClick={() => {
                  onClose();
                  onSelectSurah(res.s, res.n);
                }}
              >
                <div className="search-result-top">
                  <span className="verse-ref">
                    {res.s}:{res.n} · {ch?.name}
                  </span>
                  {res.matchedWord && (
                    <span className="search-root-badge" dir="rtl" lang="ar">
                      {res.matchedWord}
                    </span>
                  )}
                </div>
                <div className="search-result-ar" dir="rtl" lang="ar">
                  <HighlightText
                    text={res.ar}
                    query={res.matchedWord || ( /[\u0600-\u06FF]/.test(fullQuery) ? fullQuery : '' )}
                    mode="arabic"
                  />
                </div>
                <div className="search-result-tr">
                  <HighlightText text={res.tr} query={fullQuery} mode="latin" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
