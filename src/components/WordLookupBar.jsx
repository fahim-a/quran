import React, { useEffect, useState } from 'react';
import { ICONS } from '../constants';
import { pad3 } from '../utils/arabic';
import { Icon } from './Icon';

export function WordLookupBar({
  inspectedWord,
  playingKey,
  activeFontFamily,
  onPlayAudio,
  onOpenRoot,
  onClose,
}) {
  const [livePos, setLivePos] = useState(inspectedWord?.pos || null);

  useEffect(() => {
    setLivePos(inspectedWord?.pos || null);
    if (!inspectedWord?.pos) return undefined;

    let rafId = 0;
    const syncPosition = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const el = document.querySelector('.inline-word.inspected');
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 48 || rect.top > window.innerHeight - 36) {
          onClose();
          return;
        }
        setLivePos({
          left: Math.max(140, Math.min(window.innerWidth - 140, rect.left + rect.width / 2)),
          top: rect.top > 130 ? rect.top - 10 : rect.bottom + 10,
          above: rect.top > 130,
        });
      });
    };

    window.addEventListener('scroll', syncPosition, { passive: true });
    window.addEventListener('resize', syncPosition, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', syncPosition);
      window.removeEventListener('resize', syncPosition);
    };
  }, [inspectedWord, onClose]);

  if (!inspectedWord) return null;

  const isPlayingWord = playingKey === `word:${inspectedWord.key}`;

  return (
    <div
      className={`word-lookup-bar ${livePos ? 'anchored' : ''} ${
        livePos?.above ? 'above' : 'below'
      }`}
      style={
        livePos
          ? { left: `${livePos.left}px`, top: `${livePos.top}px` }
          : undefined
      }
      role="status"
      aria-live="polite"
    >
      <span className="lookup-ref">{inspectedWord.ref}</span>
      <button
        type="button"
        className={`icon-action-btn ${isPlayingWord ? 'active' : ''}`}
        title="Play word pronunciation"
        onClick={() =>
          onPlayAudio(
            `word:${inspectedWord.key}`,
            `https://audio.qurancdn.com/wbw/${pad3(inspectedWord.surah)}_${pad3(
              inspectedWord.ayah
            )}_${pad3(inspectedWord.wordPos)}.mp3`
          )
        }
      >
        <Icon d={isPlayingWord ? ICONS.stop : ICONS.play} size={13} />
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
              onClick={() => onOpenRoot(inspectedWord.rawRoot)}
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
        aria-label="Close word lookup"
        onClick={onClose}
      >
        <Icon d={ICONS.close} size={14} />
      </button>
    </div>
  );
}
