import React from 'react';
import { ICONS, RECITERS } from '../constants';
import { formatSec } from '../utils/arabic';
import { Icon } from './Icon';

export function MiniPlayer({
  playingKey,
  audioPaused,
  reciter,
  activeAudioWord,
  audioProgress,
  sleepMode,
  playbackRate,
  loopAyah,
  onTogglePause,
  onFocusActive,
  onRewind10,
  onSeek,
  onCycleSpeed,
  onToggleLoop,
  onStop,
}) {
  if (!playingKey) return null;

  return (
    <div className="mini-player-bar" role="status" aria-live="polite">
      <button
        type="button"
        className={`icon-action-btn ${!audioPaused ? 'active' : ''}`}
        title={audioPaused ? 'Resume audio playback (Space)' : 'Pause audio playback (Space)'}
        aria-label={audioPaused ? 'Resume audio playback' : 'Pause audio playback'}
        onClick={onTogglePause}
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
        onClick={onFocusActive}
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
            onClick={onRewind10}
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
            onChange={(e) => onSeek(Number(e.target.value))}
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
        onClick={onCycleSpeed}
      >
        {playbackRate}x
      </button>
      {playingKey.startsWith('ayah:') && (
        <button
          type="button"
          className={`pill-btn ${loopAyah ? 'active' : ''}`}
          title="Toggle loop on current ayah"
          onClick={onToggleLoop}
        >
          Loop
        </button>
      )}
      <button
        type="button"
        className="icon-action-btn active"
        title="Stop audio playback"
        onClick={onStop}
      >
        <Icon d={ICONS.stop} size={13} />
      </button>
    </div>
  );
}
