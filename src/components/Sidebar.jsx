import React from 'react';
import { FAMOUS_PASSAGES, PROPHETS_INDEX, SAJDAH_LIST } from '../constants';
import { normalizeLatin, normalizeSlug } from '../utils/arabic';
import { MushafLogo } from './MushafLogo';

export function Sidebar({
  sidebarOpen,
  onClose,
  minimized = false,
  onToggleMinimized,
  readCount,
  navMode,
  onChangeNavMode,
  surahSort,
  onChangeSurahSort,
  searchInputRef,
  search,
  onChangeSearch,
  filteredChapters,
  filteredJuzs,
  filteredPages,
  chapterMap,
  surahId,
  readSurahs,
  expandedJuz,
  onToggleJuzExpand,
  onSelectSurah,
}) {
  return (
    <>
      {sidebarOpen && (
        <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        className={`sidebar ${sidebarOpen ? 'open' : ''} ${minimized ? 'minimized' : ''}`}
        aria-label="Surah navigation"
      >
        {minimized && (
          <div className="sidebar-rail">
            <MushafLogo height={26} />
            <button
              type="button"
              className="sidebar-expand-btn"
              title="Expand sidebar"
              aria-label="Expand sidebar"
              onClick={onToggleMinimized}
            >
              »
            </button>
          </div>
        )}

        <div className="sidebar-top">
          <div className="sidebar-brand">
            <div className="sidebar-brand-row">
              <MushafLogo height={26} />
              <span className="sidebar-arabic" lang="ar" dir="rtl">
                الْقُرْآنُ الْكَرِيمُ
              </span>
              {!minimized && (
                <button
                  type="button"
                  className="sidebar-min-btn"
                  title="Minimize sidebar"
                  aria-label="Minimize sidebar"
                  onClick={onToggleMinimized}
                >
                  «
                </button>
              )}
              <button
                type="button"
                className="sidebar-close-btn"
                title="Close sidebar"
                aria-label="Close sidebar"
                onClick={onClose}
              >
                ×
              </button>
            </div>
            <span className="sidebar-sub">
              114 Surahs · 30 Juz · 604 Pages · {readCount}/114 read
            </span>
          </div>
          <div className="sidebar-tabs sidebar-tabs-4" role="tablist" aria-label="Navigation mode">
            <button
              type="button"
              role="tab"
              aria-selected={navMode === 'surahs'}
              className={`sidebar-tab ${navMode === 'surahs' ? 'active' : ''}`}
              title="Browse all 114 chapters (Surahs)"
              onClick={() => {
                if (navMode !== 'surahs') onChangeSearch?.('');
                onChangeNavMode('surahs');
              }}
            >
              Surahs
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={navMode === 'juz'}
              className={`sidebar-tab ${navMode === 'juz' ? 'active' : ''}`}
              title="Browse the 30 daily reading parts (Juz) of the Qur'an"
              onClick={() => {
                if (navMode !== 'juz') onChangeSearch?.('');
                onChangeNavMode('juz');
              }}
            >
              Juz
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={navMode === 'pages'}
              className={`sidebar-tab ${navMode === 'pages' ? 'active' : ''}`}
              title="Browse by printed book page (Madani Mushaf, pages 1–604)"
              onClick={() => {
                if (navMode !== 'pages') onChangeSearch?.('');
                onChangeNavMode('pages');
              }}
            >
              Pages
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={navMode === 'passages'}
              className={`sidebar-tab ${navMode === 'passages' ? 'active' : ''}`}
              title="Browse well-known verses and frequently recited chapters"
              onClick={() => {
                if (navMode !== 'passages') onChangeSearch?.('');
                onChangeNavMode('passages');
              }}
            >
              Passages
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
                  : navMode === 'passages'
                    ? 'Filter famous passages...'
                    : 'Search surah (name, #, meaning)...'
            }
            title="Filter surahs, Juz, pages, or passages"
            value={search}
            onChange={(e) => onChangeSearch(e.target.value)}
            aria-label="Search navigation"
          />
          {navMode === 'surahs' && (
            <div className="sidebar-sort-row" role="group" aria-label="Surah sort order">
              <button
                type="button"
                className={`sidebar-sort-btn ${surahSort === 'mushaf' ? 'active' : ''}`}
                title="Traditional chapter order in the printed Qur'an (1–114)"
                onClick={() => onChangeSurahSort('mushaf')}
              >
                Mushaf (1–114)
              </button>
              <button
                type="button"
                className={`sidebar-sort-btn ${surahSort === 'revelation' ? 'active' : ''}`}
                title="Chronological order revealed over 23 years"
                onClick={() => onChangeSurahSort('revelation')}
              >
                Revelation Order
              </button>
            </div>
          )}
        </div>

        <nav className="surah-list">
          {navMode === 'surahs' &&
            filteredChapters.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`surah-item ${ch.id === surahId ? 'active' : ''}`}
                title={`Open Surah ${ch.id}: ${ch.name} (${ch.meaning}) — ${ch.versesCount} ayat`}
                onClick={() => onSelectSurah(ch.id)}
              >
                <span className="surah-num">{ch.id}</span>
                <span className="surah-meta">
                  <span className="surah-en">
                    {ch.name}
                    {readSurahs.has(ch.id) && (
                      <span className="read-check" title="Marked read">
                        ✓
                      </span>
                    )}
                  </span>
                  <span className="surah-meaning">
                    {ch.meaning} · {ch.versesCount} ayat
                    {surahSort === 'revelation' && ch.revOrder ? ` · Rev #${ch.revOrder}` : ''}
                  </span>
                </span>
                <span className="surah-ar" lang="ar" dir="rtl">
                  {ch.arabic}
                </span>
              </button>
            ))}

          {navMode === 'juz' &&
            filteredJuzs.map((j) => {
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
                    aria-expanded={isOpen}
                    onClick={() => onToggleJuzExpand(j.id)}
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
                            onClick={() => onSelectSurah(r.s, r.from)}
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
                  onClick={() => firstRange && onSelectSurah(firstRange.s, firstRange.from, p.id)}
                >
                  <span className="surah-num">{p.id}</span>
                  <span className="surah-meta">
                    <span className="surah-en">Page {p.id}</span>
                    <span className="surah-meaning">{summary}</span>
                  </span>
                </button>
              );
            })}
          {navMode === 'passages' && (() => {
            const q = normalizeLatin(search).trim();
            const qSlug = normalizeSlug(search);
            const matchesText = (...fields) =>
              !q ||
              fields.some((f) => {
                const nf = normalizeLatin(f);
                return nf.includes(q) || (qSlug.length >= 3 && normalizeSlug(f).includes(qSlug));
              });
            const matchingPassages = FAMOUS_PASSAGES.filter((p) =>
              matchesText(p.title, p.subtitle)
            );
            const matchingSajdah = SAJDAH_LIST.filter((sj) => {
              const ch = chapterMap.get(sj.s);
              return (
                !q ||
                sj.ref.includes(q) ||
                matchesText('sajdah', 'bow', 'prostration', ch?.name || '')
              );
            });
            const matchingProphets = PROPHETS_INDEX.filter((pr) =>
              matchesText(pr.label, pr.sub)
            );
            return (
              <>
                <div className="sidebar-passages-intro">
                  Well-known chapters &amp; verses often recited for reflection, protection, or
                  Friday prayers — plus the 15 verses where readers bow (<em>Sajdah</em>).
                </div>
                {matchingPassages.map((p) => (
                  <button
                    key={`${p.s}:${p.n}-${p.title}`}
                    type="button"
                    className={`surah-item ${p.s === surahId ? 'active' : ''}`}
                    title={`Jump to ${p.title} (${p.s}:${p.n})`}
                    onClick={() => onSelectSurah(p.s, p.n)}
                  >
                    <span className="surah-num">{p.s}</span>
                    <span className="surah-meta">
                      <span className="surah-en">{p.title}</span>
                      <span className="surah-meaning">{p.subtitle}</span>
                    </span>
                  </button>
                ))}
                {matchingSajdah.length > 0 && (
                  <div className="sidebar-section-divider">
                    Verses Where You Bow (Sajdah · 15)
                  </div>
                )}
                {matchingSajdah.map((sj) => {
                  const ch = chapterMap.get(sj.s);
                  return (
                    <button
                      key={sj.ref}
                      type="button"
                      className={`surah-item ${sj.s === surahId ? 'active' : ''}`}
                      title={`Jump to Sajdah verse ${sj.ref} (${ch?.name || ''})`}
                      onClick={() => onSelectSurah(sj.s, sj.n)}
                    >
                      <span className="surah-num">۩</span>
                      <span className="surah-meta">
                        <span className="surah-en">
                          {ch ? ch.name : `Surah ${sj.s}`} · {sj.ref}
                        </span>
                        <span className="surah-meaning">Verse of Prostration (Sajdah)</span>
                      </span>
                    </button>
                  );
                })}
                {matchingProphets.length > 0 && (
                  <div className="sidebar-section-divider">Stories of the Prophets</div>
                )}
                {matchingProphets.map((pr) => (
                  <button
                    key={pr.label}
                    type="button"
                    className={`surah-item ${pr.s === surahId ? 'active' : ''}`}
                    title={`Jump to ${pr.label} — ${pr.sub}`}
                    onClick={() => onSelectSurah(pr.s, pr.n)}
                  >
                    <span className="surah-num">{pr.s}</span>
                    <span className="surah-meta">
                      <span className="surah-en">{pr.label}</span>
                      <span className="surah-meaning">{pr.sub}</span>
                    </span>
                  </button>
                ))}
              </>
            );
          })()}
        </nav>
      </aside>
    </>
  );
}
