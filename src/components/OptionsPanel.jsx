import React, { useRef, useState } from 'react';
import { ARABIC_FONTS, ICONS, RECITERS, SCRIPTS, TAFSIRS, TRANSLATIONS } from '../constants';
import { TAJWEED_LEGEND } from '../tajweed';
import { getStorage, setStorage } from '../utils/storage';
import { Icon } from './Icon';
import { RichSelect } from './RichSelect';

export function OptionsPanel({
  open,
  onClose,
  wordByWord,
  showVerseTrans,
  onToggleVerseTrans,
  showTashkeel,
  onToggleTashkeel,
  showTajweed,
  onToggleTajweed,
  showTranslit,
  onToggleTranslit,
  connectedTranslit,
  onToggleConnectedTranslit,
  pageMode,
  splitView,
  onToggleSplitView,
  focusMode,
  onToggleFocusMode,
  singleVerseMode,
  onSelectViewMode,
  autoScrollSpeed,
  onChangeAutoScrollSpeed,
  showWordTrans,
  onToggleWordTrans,
  scriptType,
  onChangeScript,
  arabicFont,
  onChangeArabicFont,
  arabicRem,
  onChangeArabicRem,
  arabicLineHeight,
  onChangeArabicLineHeight,
  translationSource,
  onChangeTranslationSource,
  tafsirSource,
  onChangeTafsirSource,
  reciter,
  onChangeReciter,
  playbackRate,
  onChangePlaybackRate,
  repeatMode,
  onCycleRepeat,
  recitePauseSec,
  onChangeRecitePauseSec,
  abLoop,
  onChangeAbLoop,
  onStartAbLoop,
  totalVerses,
  autoAdvance,
  onToggleAutoAdvance,
  sleepMode,
  onChangeSleepMode,
  offlineStatus,
  offlineProgress,
  onDownloadOffline,
  printMode,
  onChangePrintMode,
  onResetDefaults,
}) {
  const [optTab, setOptTab] = useState('reading');
  const [backupMsg, setBackupMsg] = useState(null);
  const fileInputRef = useRef(null);

  if (!open) return null;

  const activeViewMode = singleVerseMode
    ? 'single'
    : pageMode
      ? 'page'
      : wordByWord
        ? 'wbw'
        : 'continuous';

  return (
    <section className="toolbar options-panel" aria-label="Display controls">
      <div className="options-tabs-bar">
        <div className="toolbar-group" role="tablist" aria-label="Options categories">
          {[
            ['reading', 'Reading'],
            ['appearance', 'Appearance'],
            ['audio', 'Audio'],
            ['more', 'More'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={optTab === id}
              className={`pill-btn ${optTab === id ? 'active' : ''}`}
              onClick={() => setOptTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        {onClose && (
          <button
            type="button"
            className="pill-btn options-minimize-btn"
            title="Minimize options panel"
            aria-label="Minimize options panel"
            onClick={onClose}
          >
            <span className="options-minimize-text">Minimize </span>▲
          </button>
        )}
      </div>

      {optTab === 'reading' && (
        <div className="options-section">
          <div className="toolbar-group options-grid-group">
            <span className="options-sublabel">View</span>
            {[
              ['continuous', 'Continuous', 'Flowing reading view of the whole surah'],
              ['wbw', 'Word-by-Word', 'Word cards with meaning underneath (w)'],
              ['single', 'Single Verse', 'Centered 1-verse Zen card view (z)'],
              ['page', 'Page (604)', '15-line Madani Mushaf page view'],
            ].map(([id, label, tip]) => (
              <button
                key={id}
                type="button"
                className={`toggle-btn ${activeViewMode === id ? 'active' : ''}`}
                title={tip}
                onClick={() => onSelectViewMode(id)}
              >
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="toolbar-group options-grid-group">
            <span className="options-sublabel">Layers</span>
            <button
              type="button"
              className={`toggle-btn ${showVerseTrans ? 'active' : ''}`}
              title="Show or hide full-verse English translation"
              onClick={onToggleVerseTrans}
            >
              <Icon d={ICONS.fullVerse} />
              <span>Translation</span>
            </button>
            <button
              type="button"
              className={`toggle-btn ${showTranslit ? 'active' : ''}`}
              title="Show English-letter pronunciation guide below the Arabic"
              onClick={onToggleTranslit}
            >
              <Icon d={ICONS.translit} />
              <span>Pronunciation</span>
            </button>
            <button
              type="button"
              className={`toggle-btn ${showTajweed ? 'active' : ''}`}
              title="Color-code Tajweed pronunciation rules (stretch, hum, pause)"
              onClick={onToggleTajweed}
            >
              <Icon d={ICONS.tajweed} />
              <span>Tajweed</span>
            </button>
            <button
              type="button"
              className={`toggle-btn ${showTashkeel ? 'active' : ''}`}
              title="Show or hide Tashkeel — the tiny vowel marks above and below letters"
              onClick={onToggleTashkeel}
            >
              <Icon d={ICONS.tashkeel} />
              <span>Vowel Marks</span>
            </button>
            {wordByWord && (
              <button
                type="button"
                className={`toggle-btn ${showWordTrans ? 'active' : ''}`}
                title="Show or hide word-by-word English meaning"
                onClick={onToggleWordTrans}
              >
                <Icon d={ICONS.wordTrans} />
                <span>Word Meaning</span>
              </button>
            )}
          </div>

          <div className="toolbar-group">
            <div className="select-wrap" title="Choose English translation">
              <Icon d={ICONS.fullVerse} size={14} />
              <span className="toolbar-label">Translation</span>
              <RichSelect
                value={translationSource}
                onChange={onChangeTranslationSource}
                ariaLabel="English translation"
                title="Choose English translation"
                options={TRANSLATIONS}
              />
            </div>

            <div className="select-wrap" title="Choose Tafsīr — verse-by-verse scholar explanation">
              <span className="toolbar-label">Tafsīr</span>
              <RichSelect
                value={tafsirSource}
                onChange={onChangeTafsirSource}
                ariaLabel="Tafsīr source"
                title="Choose Tafsīr — verse-by-verse scholar explanation"
                options={TAFSIRS}
              />
            </div>
          </div>
        </div>
      )}

      {optTab === 'appearance' && (
        <div className="options-section">
          <div className="toolbar-group">
            <div className="select-wrap" title="Choose Arabic orthography / mushaf script">
              <Icon d={ICONS.script} size={14} />
              <span className="toolbar-label">Script</span>
              <RichSelect
                value={scriptType}
                onChange={onChangeScript}
                ariaLabel="Arabic script style"
                title="Choose Arabic orthography / mushaf script"
                options={Object.entries(SCRIPTS).map(([id, cfg]) => ({
                  id,
                  label: cfg.label,
                  sub: cfg.sub,
                  tooltip: cfg.tooltip,
                }))}
              />
            </div>

            <div className="select-wrap" title="Choose Arabic typeface">
              <Icon d={ICONS.font} size={14} />
              <span className="toolbar-label">Font</span>
              <RichSelect
                value={arabicFont}
                onChange={onChangeArabicFont}
                ariaLabel="Arabic font family"
                title="Choose Arabic typeface"
                options={Object.entries(ARABIC_FONTS).map(([id, cfg]) => ({
                  id,
                  label: cfg.label,
                  sub: cfg.sub,
                  tooltip: cfg.tooltip,
                }))}
              />
            </div>

            <label className="select-wrap" title="Adjust Arabic font size">
              <Icon d={ICONS.size} size={14} />
              <span className="toolbar-label">Size ({Math.round((arabicRem / 2.8) * 100)}%)</span>
              <input
                type="range"
                min="1.5"
                max="3.6"
                step="0.1"
                className="range-slider"
                value={arabicRem}
                onChange={(e) => onChangeArabicRem(Number(e.target.value))}
                aria-label="Arabic font size"
              />
            </label>

            <label className="select-wrap" title="Adjust Arabic line spacing">
              <span className="toolbar-label">
                Spacing ({Math.round((arabicLineHeight / 2.1) * 100)}%)
              </span>
              <input
                type="range"
                min="1.6"
                max="2.8"
                step="0.1"
                className="range-slider"
                value={arabicLineHeight}
                onChange={(e) => onChangeArabicLineHeight(Number(e.target.value))}
                aria-label="Arabic line spacing"
              />
            </label>
          </div>

          {showTajweed && scriptType === 'uthmani' && showTashkeel && (
            <div className="tajweed-legend" aria-label="Tajweed color legend">
              {TAJWEED_LEGEND.map((item) => (
                <span key={item.cls} className="legend-item">
                  <span className={`legend-dot ${item.cls}`} />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {optTab === 'audio' && (
        <div className="options-section">
          <div className="options-subrow">
            <div className="select-wrap" title="Choose Qur'an reciter">
              <Icon d={ICONS.volume} size={14} />
              <span className="toolbar-label">Reciter</span>
              <RichSelect
                value={reciter}
                onChange={onChangeReciter}
                ariaLabel="Reciter"
                title="Choose Qur'an reciter"
                options={Object.entries(RECITERS).map(([id, cfg]) => ({
                  id,
                  label: cfg.label,
                  sub: `${cfg.origin} · ${cfg.style}`,
                  tooltip: `${cfg.fullName} — ${cfg.bio}`,
                }))}
              />
            </div>

            <label className="select-wrap" title="Adjust audio playback speed">
              <span className="toolbar-label">Speed</span>
              <select
                className="mushaf-select"
                value={playbackRate}
                onChange={(e) => onChangePlaybackRate(Number(e.target.value))}
                aria-label="Playback speed"
              >
                <option value={0.75}>0.75x</option>
                <option value={1}>1x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
              </select>
            </label>

            <button
              type="button"
              className={`toggle-btn ${repeatMode !== 1 ? 'active' : ''}`}
              title="Cycle ayah repeat count for memorization (1x / 3x / 5x / ∞)"
              onClick={onCycleRepeat}
            >
              <Icon d={ICONS.repeat} size={14} />
              <span>Repeat: {repeatMode === 0 ? '∞' : `${repeatMode}×`}</span>
            </button>

            <label className="select-wrap" title="Silent pause after each ayah so learners can repeat aloud">
              <span className="toolbar-label">Pause</span>
              <select
                className="mushaf-select"
                value={recitePauseSec}
                onChange={(e) => onChangeRecitePauseSec(Number(e.target.value))}
                aria-label="Repeat-after-reciter pause"
              >
                <option value={0}>Off</option>
                <option value={2}>2s</option>
                <option value={4}>4s</option>
                <option value={6}>6s</option>
              </select>
            </label>
          </div>

          {RECITERS[reciter]?.bio && (
            <div className="tajweed-cue" style={{ fontSize: '0.75rem', lineHeight: 1.45 }}>
              <strong>{RECITERS[reciter].fullName}</strong> ({RECITERS[reciter].origin}) —{' '}
              {RECITERS[reciter].bio}
            </div>
          )}

          <div className="options-subrow">
            <div className="ab-loop-wrap" title="Loop a range of verses (A–B) continuously for Hifz">
              <span className="toolbar-label">A–B</span>
              <input
                type="number"
                min={1}
                max={totalVerses || 286}
                className="share-range-input"
                placeholder="From"
                aria-label="A-B loop start ayah"
                value={abLoop?.from ?? ''}
                onChange={(e) => {
                  const raw = e.target.value;
                  const maxV = totalVerses || 286;
                  const val =
                    raw === '' ? '' : Math.min(maxV, Math.max(1, Number(raw) || 1));
                  onChangeAbLoop({
                    from: val,
                    to: abLoop?.to ?? '',
                    active: raw === '' ? false : Boolean(abLoop?.active),
                  });
                }}
                onBlur={() => {
                  if (!abLoop?.active) return;
                  const maxV = totalVerses || 286;
                  const f = Math.min(maxV, Math.max(1, Number(abLoop.from) || 1));
                  const t = Math.min(maxV, Math.max(1, Number(abLoop.to) || f));
                  onChangeAbLoop({
                    from: Math.min(f, t),
                    to: Math.max(f, t),
                    active: true,
                  });
                }}
              />
              <span>–</span>
              <input
                type="number"
                min={1}
                max={totalVerses || 286}
                className="share-range-input"
                placeholder="To"
                aria-label="A-B loop end ayah"
                value={abLoop?.to ?? ''}
                onChange={(e) => {
                  const raw = e.target.value;
                  const maxV = totalVerses || 286;
                  const val =
                    raw === '' ? '' : Math.min(maxV, Math.max(1, Number(raw) || 1));
                  onChangeAbLoop({
                    from: abLoop?.from ?? '',
                    to: val,
                    active: raw === '' ? false : Boolean(abLoop?.active),
                  });
                }}
                onBlur={() => {
                  if (!abLoop?.active) return;
                  const maxV = totalVerses || 286;
                  const f = Math.min(maxV, Math.max(1, Number(abLoop.from) || 1));
                  const t = Math.min(maxV, Math.max(1, Number(abLoop.to) || f));
                  onChangeAbLoop({
                    from: Math.min(f, t),
                    to: Math.max(f, t),
                    active: true,
                  });
                }}
              />
              <button
                type="button"
                className={`pill-btn ${abLoop?.active ? 'active' : ''}`}
                onClick={() => {
                  if (abLoop?.active) {
                    onChangeAbLoop(null);
                  } else {
                    const maxV = totalVerses || 7;
                    const rawFrom = Math.min(maxV, Math.max(1, Number(abLoop?.from) || 1));
                    const rawTo = Math.min(
                      maxV,
                      Math.max(1, Number(abLoop?.to) || Math.min(maxV, rawFrom + 2))
                    );
                    const from = Math.min(rawFrom, rawTo);
                    const to = Math.max(rawFrom, rawTo);
                    if (onStartAbLoop) onStartAbLoop(from, to);
                    else onChangeAbLoop({ from, to, active: true });
                  }
                }}
              >
                {abLoop?.active ? 'Clear' : 'Loop'}
              </button>
            </div>

            <button
              type="button"
              className={`toggle-btn ${autoAdvance ? 'active' : ''}`}
              title="Automatically continue to the next surah when Play Full Surah finishes"
              onClick={onToggleAutoAdvance}
            >
              <span>Auto-Next</span>
            </button>

            <label className="select-wrap" title="Audio sleep timer">
              <span className="toolbar-label">Sleep</span>
              <select
                className="mushaf-select"
                value={sleepMode}
                onChange={(e) => onChangeSleepMode(e.target.value)}
                aria-label="Sleep timer"
              >
                <option value="off">Off</option>
                <option value="15">15 min</option>
                <option value="30">30 min</option>
                <option value="surah">End of Surah</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {optTab === 'more' && (
        <div className="options-section">
          <div className="toolbar-group">
            <span className="toolbar-label">Reading</span>
            <button
              type="button"
              className={`toggle-btn ${splitView && !wordByWord && !singleVerseMode ? 'active' : ''}`}
              disabled={wordByWord || singleVerseMode}
              title="Side-by-side 2-column layout on desktop (Continuous / Page view)"
              onClick={onToggleSplitView}
            >
              <Icon d={ICONS.columns} size={14} />
              <span>Split View</span>
            </button>
            <button
              type="button"
              className={`toggle-btn ${focusMode && !singleVerseMode ? 'active' : ''}`}
              disabled={singleVerseMode}
              title="Dim inactive ayat for distraction-free focus (f)"
              onClick={onToggleFocusMode}
            >
              <Icon d={ICONS.eye} size={14} />
              <span>Focus Mode</span>
            </button>
            <button
              type="button"
              className={`toggle-btn ${connectedTranslit ? 'active' : ''}`}
              title="Show how words blend together when recited aloud"
              onClick={onToggleConnectedTranslit}
            >
              <Icon d={ICONS.connected} />
              <span>Connected</span>
            </button>
            <label className="select-wrap" title="Hands-free silent auto-scroll">
              <span className="toolbar-label">Auto-Scroll</span>
              <select
                className="mushaf-select"
                value={autoScrollSpeed}
                onChange={(e) => onChangeAutoScrollSpeed(e.target.value)}
                aria-label="Silent auto-scroll speed"
              >
                <option value="off">Off</option>
                <option value="slow">Slow</option>
                <option value="medium">Medium</option>
              </select>
            </label>
          </div>

          <div className="toolbar-group">
            <span className="toolbar-label">Offline &amp; Print</span>
            <button
              type="button"
              className={`toggle-btn ${offlineStatus === 'ready' || offlineStatus === 'downloading' ? 'active' : ''}`}
              title={
                offlineStatus === 'downloading'
                  ? 'Click to cancel offline download'
                  : 'Cache all 114 surahs, Tafsīr, Context, Search, active reciter timings, and fonts locally (~32 MB).'
              }
              onClick={onDownloadOffline}
            >
              <Icon
                d={
                  offlineStatus === 'ready'
                    ? ICONS.check
                    : offlineStatus === 'downloading'
                      ? ICONS.close
                      : ICONS.download
                }
                size={14}
              />
              <span>
                {offlineStatus === 'downloading'
                  ? `Caching ${offlineProgress.done}/${offlineProgress.total} (Cancel)`
                  : offlineStatus === 'ready'
                    ? 'Offline Ready'
                    : offlineStatus === 'stale'
                      ? 'Update Offline'
                      : offlineStatus === 'error'
                        ? 'Retry Offline'
                        : 'Offline (~32 MB)'}
              </span>
            </button>
            <label className="select-wrap" title="Choose what to include when printing (Ctrl+P)">
              <span className="toolbar-label">Print</span>
              <select
                className="mushaf-select"
                value={printMode}
                onChange={(e) => onChangePrintMode(e.target.value)}
                aria-label="Print layout preset"
              >
                <option value="standard">Arabic + Translation</option>
                <option value="compact">Compact 2-Column</option>
                <option value="arabic">Arabic-Only Mushaf</option>
              </select>
            </label>
            <button
              type="button"
              className="toggle-btn"
              title="Print current surah or page (Ctrl+P)"
              onClick={() => window.print()}
            >
              <Icon d={ICONS.printer} size={14} />
              <span>Print</span>
            </button>
          </div>

          <div className="toolbar-group">
            <span className="toolbar-label">Data</span>
            <button
              type="button"
              className="toggle-btn"
              title="Export bookmarks, notes, read progress, and settings as JSON"
              onClick={() => {
                const DEVICE_LOCAL_KEYS = new Set(['quran_offline_ready', 'quran_offline_sig']);
                const data = {};
                try {
                  for (let i = 0; i < localStorage.length; i++) {
                    const k = localStorage.key(i);
                    if (k && k.startsWith('quran_') && !DEVICE_LOCAL_KEYS.has(k)) {
                      data[k] = getStorage(k);
                    }
                  }
                  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `mushaf-ca-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  a.click();
                  setTimeout(() => URL.revokeObjectURL(url), 1000);
                  setBackupMsg({ type: 'ok', text: `Exported ${Object.keys(data).length} settings & notes.` });
                } catch {
                  setBackupMsg({ type: 'err', text: 'Could not export backup.' });
                }
              }}
            >
              <Icon d={ICONS.download} size={14} />
              <span>Export Backup</span>
            </button>
            <button
              type="button"
              className="toggle-btn"
              title="Restore bookmarks, notes, and settings from a JSON backup"
              onClick={() => fileInputRef.current?.click()}
            >
              <span>Import Backup</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              aria-label="Import backup JSON file"
              style={{ display: 'none' }}
              onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    try {
                      const parsed = JSON.parse(String(reader.result || ''));
                      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                        setBackupMsg({ type: 'err', text: 'Invalid backup file format.' });
                        return;
                      }
                      const DEVICE_LOCAL_KEYS = new Set(['quran_offline_ready', 'quran_offline_sig']);
                      const JSON_ARRAY_KEYS = new Set([
                        'quran_bookmarks',
                        'quran_read_surahs',
                        'quran_riyad_bookmarks',
                      ]);
                      const JSON_OBJECT_KEYS = new Set(['quran_notes']);
                      const entries = Object.entries(parsed).filter(([k, v]) => {
                        if (!k.startsWith('quran_') || DEVICE_LOCAL_KEYS.has(k) || typeof v !== 'string') {
                          return false;
                        }
                        if (JSON_ARRAY_KEYS.has(k)) {
                          try {
                            return Array.isArray(JSON.parse(v));
                          } catch {
                            return false;
                          }
                        }
                        if (JSON_OBJECT_KEYS.has(k)) {
                          try {
                            const obj = JSON.parse(v);
                            return Boolean(obj && typeof obj === 'object' && !Array.isArray(obj));
                          } catch {
                            return false;
                          }
                        }
                        return true;
                      });
                      if (entries.length === 0) {
                        setBackupMsg({ type: 'err', text: 'No valid mushaf.ca settings found in file.' });
                        return;
                      }
                      const existingKeys = [];
                      for (let i = 0; i < localStorage.length; i++) {
                        const k = localStorage.key(i);
                        if (k && k.startsWith('quran_') && !DEVICE_LOCAL_KEYS.has(k)) {
                          existingKeys.push(k);
                        }
                      }
                      existingKeys.forEach((k) => {
                        try {
                          localStorage.removeItem(k);
                        } catch {
                          // ignore storage errors
                        }
                      });
                      entries.forEach(([k, v]) => setStorage(k, v));
                      setBackupMsg({ type: 'ok', text: `Restored ${entries.length} entries. Reloading...` });
                      setTimeout(() => window.location.reload(), 600);
                    } catch {
                      setBackupMsg({ type: 'err', text: 'Invalid JSON backup file.' });
                    }
                  };
                  reader.readAsText(file);
                }}
              />
            <button
              type="button"
              className="toggle-btn"
              title="Reset typography, translation, reciter, and display toggles back to defaults"
              onClick={onResetDefaults}
            >
              <span>Reset Defaults</span>
            </button>
          </div>
          {backupMsg && (
            <div className={`backup-msg ${backupMsg.type === 'err' ? 'error' : 'ok'}`} role="status">
              {backupMsg.text}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
