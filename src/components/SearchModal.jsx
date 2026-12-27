import React from 'react';
import { ICONS, PROPHETS_INDEX, QUICK_JUMPS, QURAN_DUAS, SAJDAH_LIST, SUNNAH_SURAHS, TOPICS } from '../constants';
import { Icon } from './Icon';

function HighlightText({ text, query }) {
  const q = query.trim();
  if (!q || q.length < 2 || !text) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="search-hit">{text.slice(idx, idx + q.length)}</mark>
      {text.slice(idx + q.length)}
    </>
  );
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
  if (!open) return null;

  return (
    <div className="search-modal-backdrop" onClick={onClose}>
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
            placeholder="Search English, Arabic, or jump (e.g. 2:255) across 6,236 ayat..."
            value={fullQuery}
            onChange={(e) => onChangeQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              if (directJumpMatch) {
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
        <div className="search-modal-results">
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
          {fullSearchResults.map((res) => {
            const ch = chapterMap.get(res.s);
            return (
              <button
                key={`${res.s}:${res.n}`}
                type="button"
                className="search-result-item"
                onClick={() => {
                  onClose();
                  onSelectSurah(res.s, res.n);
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
                <div className="search-result-tr">
                  <HighlightText text={res.tr} query={fullQuery} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
