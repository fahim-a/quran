import React from 'react';
import { ICONS } from '../constants';
import { Icon } from './Icon';

export function SurahInfoCard({
  surahInfo,
  verses,
  surahWordCount,
  currentChapter,
  infoExpanded,
  onToggleExpanded,
  onClose,
}) {
  if (!surahInfo) return null;

  return (
    <section className="surah-info-card" aria-label="Surah historical context">
      <div className="surah-info-top">
        <span className="options-heading">Historical Context &amp; Stats</span>
        <button
          type="button"
          className="icon-action-btn"
          title="Close historical context"
          onClick={onClose}
        >
          <Icon d={ICONS.close} size={14} />
        </button>
      </div>
      {verses.length > 0 && (
        <div className="surah-stats-row">
          <span>{verses.length} Ayat</span>
          <span>· {surahWordCount} Words</span>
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
              onClick={onToggleExpanded}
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
  );
}
