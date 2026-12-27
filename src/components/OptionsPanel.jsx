import React from 'react';
import { ARABIC_FONTS, ICONS, RECITERS, SCRIPTS, TAFSIRS, TRANSLATIONS } from '../constants';
import { TAJWEED_LEGEND } from '../tajweed';
import { Icon } from './Icon';
import { RichSelect } from './RichSelect';

export function OptionsPanel({
  open,
  onClose,
  wordByWord,
  onToggleWordByWord,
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
  onTogglePageMode,
  splitView,
  onToggleSplitView,
  focusMode,
  onToggleFocusMode,
  singleVerseMode,
  onToggleSingleVerseMode,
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
  if (!open) return null;

  return (
    <section className="toolbar options-panel" aria-label="Display controls">
      <div className="options-section">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
          <span className="options-heading">Reading &amp; Study</span>
          {onClose && (
            <button
              type="button"
              className="pill-btn"
              title="Minimize options panel"
              onClick={onClose}
            >
              Minimize ▲
            </button>
          )}
        </div>
        <div className="toolbar-group">
          <button
            type="button"
            className={`toggle-btn ${wordByWord ? 'active' : ''}`}
            title="Toggle between word-by-word cards and continuous Arabic reading text"
            onClick={onToggleWordByWord}
          >
            <Icon d={ICONS.wbw} />
            <span>Word-by-Word</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${showVerseTrans ? 'active' : ''}`}
            title="Show or hide full-verse English translation"
            onClick={onToggleVerseTrans}
          >
            <Icon d={ICONS.fullVerse} />
            <span>Full Verse</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${showTashkeel ? 'active' : ''}`}
            title="Show or hide Tashkeel — the tiny vowel marks above and below Arabic letters"
            onClick={onToggleTashkeel}
          >
            <Icon d={ICONS.tashkeel} />
            <span>Tashkeel</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${showTajweed ? 'active' : ''}`}
            title="Color-code Tajweed — pronunciation rules showing where to stretch, hum, or pause"
            onClick={onToggleTajweed}
          >
            <Icon d={ICONS.tajweed} />
            <span>Tajweed</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${showTranslit ? 'active' : ''}`}
            title="Show English-letter pronunciation guide below the Arabic"
            onClick={onToggleTranslit}
          >
            <Icon d={ICONS.translit} />
            <span>Transliteration</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${connectedTranslit ? 'active' : ''}`}
            title="Show how words blend together when recited aloud (instead of reading each word in isolation)"
            onClick={onToggleConnectedTranslit}
          >
            <Icon d={ICONS.connected} />
            <span>Connected</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${pageMode ? 'active' : ''}`}
            title="Show one Madani Mushaf page (1–604) at a time"
            onClick={onTogglePageMode}
          >
            <span>Page Mode</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${splitView ? 'active' : ''}`}
            title="Side-by-side 2-column layout on desktop"
            onClick={onToggleSplitView}
          >
            <Icon d={ICONS.columns} size={14} />
            <span>Split View</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${focusMode ? 'active' : ''}`}
            title="Dim inactive ayat for distraction-free focus (f)"
            onClick={onToggleFocusMode}
          >
            <Icon d={ICONS.eye} size={14} />
            <span>Focus</span>
          </button>
          <button
            type="button"
            className={`toggle-btn ${singleVerseMode ? 'active' : ''}`}
            title="Show one verse at a time in a centered Zen card view (z)"
            onClick={onToggleSingleVerseMode}
          >
            <span>Single Verse</span>
          </button>
          <label className="select-wrap" title="Hands-free silent auto-scroll (Teleprompter)">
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
      </div>

      {wordByWord && (
        <div className="options-section">
          <span className="options-heading">Word Card Layers</span>
          <div className="toolbar-group">
            <button
              type="button"
              className={`toggle-btn ${showWordTrans ? 'active' : ''}`}
              title="Show or hide word-by-word English meaning"
              onClick={onToggleWordTrans}
            >
              <Icon d={ICONS.wordTrans} />
              <span>Word Meaning</span>
            </button>
          </div>
        </div>
      )}

      <div className="options-section">
        <span className="options-heading">Arabic Script &amp; Font</span>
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
            <span className="toolbar-label">Spacing ({Math.round((arabicLineHeight / 2.1) * 100)}%)</span>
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

      <div className="options-section">
        <span className="options-heading">English Translation &amp; Explanation (Tafsīr)</span>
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

          <div className="select-wrap" title="Choose Tafsīr — verse-by-verse scholar explanation and context">
            <span className="toolbar-label">Tafsīr</span>
            <RichSelect
              value={tafsirSource}
              onChange={onChangeTafsirSource}
              ariaLabel="Tafsīr source"
              title="Choose Tafsīr — verse-by-verse scholar explanation and context"
              options={TAFSIRS}
            />
          </div>
        </div>
      </div>

      <div className="options-section">
        <span className="options-heading">Audio &amp; Memorization (Hifz)</span>
        <div className="options-stack">
          <div className="options-subrow">
            <span className="options-sublabel">Voice</span>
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
          </div>
          {RECITERS[reciter]?.bio && (
            <div className="tajweed-cue" style={{ fontSize: '0.75rem', lineHeight: 1.45 }}>
              <strong>{RECITERS[reciter].fullName}</strong> ({RECITERS[reciter].origin}) —{' '}
              {RECITERS[reciter].bio}
            </div>
          )}

          <div className="options-subrow">
            <span className="options-sublabel">Playback</span>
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
            <div className="ab-loop-wrap" title="Loop a range of verses (A–B) continuously for Hifz">
              <span className="toolbar-label">A–B</span>
              <input
                type="number"
                min={1}
                max={totalVerses || 286}
                className="share-range-input"
                placeholder="From"
                aria-label="A-B loop start ayah"
                value={abLoop?.from || ''}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  onChangeAbLoop({
                    from: val,
                    to: Math.max(val, abLoop?.to || val),
                    active: Boolean(abLoop?.active),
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
                value={abLoop?.to || ''}
                onChange={(e) => {
                  const val = Math.max(1, Number(e.target.value) || 1);
                  onChangeAbLoop({
                    from: Math.min(abLoop?.from || 1, val),
                    to: val,
                    active: Boolean(abLoop?.active),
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
                    const from = Math.max(1, abLoop?.from || 1);
                    const to = Math.max(from, abLoop?.to || Math.min(totalVerses || 7, from + 2));
                    onChangeAbLoop({ from, to, active: true });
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
      </div>

      <div className="options-section">
        <span className="options-heading">Offline, Print &amp; Reset</span>
        <div className="toolbar-group">
          <button
            type="button"
            className={`toggle-btn ${offlineStatus === 'ready' ? 'active' : ''}`}
            disabled={offlineStatus === 'downloading'}
            title="Cache all 114 surahs, Tafsīr, Context, Search, active reciter timings, and Arabic fonts locally (~32 MB). Audio MP3s still require internet."
            onClick={onDownloadOffline}
          >
            <Icon d={offlineStatus === 'ready' ? ICONS.check : ICONS.download} size={14} />
            <span>
              {offlineStatus === 'downloading'
                ? `Caching ${offlineProgress.done}/${offlineProgress.total}...`
                : offlineStatus === 'ready'
                  ? 'Offline Ready (~32 MB cached)'
                  : 'Download All for Offline (~32 MB)'}
            </span>
          </button>
          <label className="select-wrap" title="Choose what to include when printing (Ctrl+P)">
            <Icon d={ICONS.printer} size={14} />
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
            title="Export bookmarks, notes, read progress, and settings as JSON"
            onClick={() => {
              const data = {};
              for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (k && k.startsWith('quran_')) data[k] = localStorage.getItem(k);
              }
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
              const a = document.createElement('a');
              a.href = URL.createObjectURL(blob);
              a.download = `mushaf-ca-backup-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(a.href);
            }}
          >
            <Icon d={ICONS.download} size={14} />
            <span>Export Backup</span>
          </button>
          <label className="toggle-btn" style={{ cursor: 'pointer' }} title="Restore bookmarks, notes, and settings from a JSON backup">
            <span>Import Backup</span>
            <input
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  try {
                    const parsed = JSON.parse(String(reader.result || '{}'));
                    Object.entries(parsed).forEach(([k, v]) => {
                      if (k.startsWith('quran_') && typeof v === 'string') {
                        localStorage.setItem(k, v);
                      }
                    });
                    window.location.reload();
                  } catch {
                    // ignore invalid backup file
                  }
                };
                reader.readAsText(file);
              }}
            />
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
          <button
            type="button"
            className="toggle-btn"
            title="Restore default typography, study toggles, and audio settings"
            onClick={onResetDefaults}
          >
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>
    </section>
  );
}
