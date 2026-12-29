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
  const barRef = React.useRef(null);
  const onCloseRef = React.useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!inspectedWord?.pos) {
      setLivePos(null);
      return undefined;
    }
    const clampPos = (p) => {
      const half = Math.min(230, Math.max(185, (barRef.current?.offsetWidth || 360) / 2 + 16));
      return {
        ...p,
        left: Math.max(half, Math.min(window.innerWidth - half, p.left)),
      };
    };
    setLivePos(clampPos(inspectedWord.pos));
    requestAnimationFrame(() => {
      if (barRef.current) setLivePos((cur) => (cur ? clampPos(cur) : cur));
    });

    let rafId = 0;
    const syncPosition = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const el = document.querySelector('.inline-word.inspected');
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 48 || rect.top > window.innerHeight - 36) {
          onCloseRef.current();
          return;
        }
        const barHalf = Math.min(220, Math.max(170, (barRef.current?.offsetWidth || 360) / 2 + 16));
        setLivePos({
          left: Math.max(barHalf, Math.min(window.innerWidth - barHalf, rect.left + rect.width / 2)),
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
  }, [inspectedWord]);

  if (!inspectedWord) return null;

  const isPlayingWord = playingKey === `word:${inspectedWord.key}`;

  return (
    <div
      ref={barRef}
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
        aria-label="Play word pronunciation"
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
              dir="ltr"
              title="Explore other verses sharing this 3-letter Arabic root"
              onClick={() => onOpenRoot(inspectedWord.rawRoot)}
            >
              · Root:{' '}
              <span dir="rtl" lang="ar">
                {inspectedWord.root}
              </span>{' '}
              ↗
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
