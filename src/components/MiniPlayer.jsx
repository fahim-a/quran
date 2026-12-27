import React from 'react';
import { ICONS, RECITERS } from '../constants';
import { formatSec } from '../utils/arabic';
import { Icon } from './Icon';

export function MiniPlayer({
  playingKey,
  audioPaused,
  audioBuffering,
  reciter,
  activeAudioWord,
  audioProgress,
  sleepMode,
  playbackRate,
  repeatMode,
  abLoop,
  onClearAbLoop,
  onTogglePause,
  onPrevAyah,
  onNextAyah,
  onPreviewReciter,
  onFocusActive,
  onRewind10,
  onSeek,
  onCycleSpeed,
  onCycleRepeat,
  onStop,
}) {
  if (!playingKey) return null;

  const showAyahStep = playingKey.startsWith('surah:') || playingKey.startsWith('ayah:');

  return (
    <div className="mini-player-bar" role="region" aria-label="Audio recitation player">
      <div className="mini-player-row mini-player-primary">
        <div className="mini-player-transport">
          <button
            type="button"
            className={`icon-action-btn ${!audioPaused ? 'active' : ''} ${
              audioBuffering ? 'is-buffering' : ''
            }`}
            title={
              audioBuffering
                ? 'Buffering audio...'
                : audioPaused
                  ? 'Resume audio playback (Space)'
                  : 'Pause audio playback (Space)'
            }
            aria-label={audioPaused ? 'Resume audio playback' : 'Pause audio playback'}
            onClick={onTogglePause}
          >
            {audioBuffering ? (
              <span className="mini-spinner" aria-hidden="true" />
            ) : (
              <Icon d={audioPaused ? ICONS.play : ICONS.pause} size={13} />
            )}
          </button>
          {showAyahStep && (
            <>
              <button
                type="button"
                className="icon-action-btn"
                title="Previous ayah"
                aria-label="Previous ayah"
                onClick={onPrevAyah}
              >
                <Icon d={ICONS.skipPrev} size={13} />
              </button>
              <button
                type="button"
                className="icon-action-btn"
                title="Next ayah"
                aria-label="Next ayah"
                onClick={onNextAyah}
              >
                <Icon d={ICONS.skipNext} size={13} />
              </button>
            </>
          )}
          <span className="mini-player-label">
            {activeAudioWord
              ? `${activeAudioWord.s}:${activeAudioWord.n}`
              : playingKey.replace(/^(ayah|surah|word):/, '')}
            {audioPaused ? ' (Paused)' : ''}
          </span>
        </div>

        <div className="mini-player-end">
          {showAyahStep && (
            <select
              className="mini-reciter-select"
              title="Preview current ayah with another reciter (does not change default)"
              aria-label="Preview reciter"
              value={reciter}
              onChange={(e) => onPreviewReciter(e.target.value)}
            >
              {Object.entries(RECITERS).map(([id, cfg]) => (
                <option key={id} value={id}>
                  {cfg.label}
                </option>
              ))}
            </select>
          )}
          <button
            type="button"
            className="icon-action-btn active"
            title="Stop audio playback"
            aria-label="Stop audio playback"
            onClick={onStop}
          >
            <Icon d={ICONS.stop} size={13} />
          </button>
        </div>
      </div>

      <div className="mini-player-row mini-player-secondary">
        {audioProgress.duration > 0 && (
          <div className="mini-player-scrub">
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
              aria-label="Seek audio position"
              onChange={(e) => onSeek(Number(e.target.value))}
            />
            <span className="mini-time">
              {formatSec(audioProgress.current)}/{formatSec(audioProgress.duration)}
            </span>
          </div>
        )}
        <div className="mini-player-utils">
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
          {sleepMode !== 'off' && (
            <span className="mini-time" title="Sleep timer active">
              ⏱{sleepMode === 'surah' ? 'End' : `${sleepMode}m`}
            </span>
          )}
          <button
            type="button"
            className="pill-btn"
            title="Cycle playback speed (0.75x / 1x / 1.25x / 1.5x)"
            aria-label={`Playback speed ${playbackRate}x`}
            onClick={onCycleSpeed}
          >
            {playbackRate}x
          </button>
          {playingKey.startsWith('ayah:') && (
            <button
              type="button"
              className={`pill-btn ${repeatMode !== 1 ? 'active' : ''}`}
              title="Cycle ayah repeat (1x / 3x / 5x / ∞)"
              aria-label={`Ayah repeat ${repeatMode === 0 ? 'infinite' : `${repeatMode} times`}`}
              onClick={onCycleRepeat}
            >
              {repeatMode === 0 ? '∞' : `${repeatMode}×`}
            </button>
          )}
          {abLoop?.active && (
            <button
              type="button"
              className="pill-btn active"
              title="Clear A–B verse range loop"
              aria-label={`Clear A-B loop ${abLoop.from} to ${abLoop.to}`}
              onClick={onClearAbLoop}
            >
              A–B {abLoop.from}–{abLoop.to} ×
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
