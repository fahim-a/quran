import React, { useEffect, useState } from 'react';
import { ICONS, TRANSLATIONS } from '../constants';
import { getRecitationTranslit, renderTajweedHtml } from '../tajweed';
import { getVerseTranslation, stripTashkeel, toArabicDigits } from '../utils/arabic';
import { Icon } from './Icon';

export const VerseCard = React.memo(function VerseCard({
  verse,
  surahId,
  totalVerses,
  rubNum,
  rukuNum,
  isSajdah,
  muqattaat,
  splitView,
  wordByWord,
  showTajweed,
  scriptType,
  activeScriptKey,
  showTashkeel,
  connectedTranslit,
  showTranslit,
  showWordTrans,
  showVerseTrans,
  translationSource,
  altTrText,
  scale,
  activeFontFamily,
  arabicLineHeight,
  isPlayingThisAyah,
  activeWordPos,
  inspectedWordPos,
  activeWordTileIdx,
  isTafsirOpen,
  tafsirSource,
  tafsirText,
  tafsirSize,
  onCycleTafsirSize,
  onStepTafsir,
  noteText,
  isNoteOpen,
  onToggleNote,
  onSaveNote,
  onExportNotes,
  peekWordKey,
  copiedMode,
  isBookmarked,
  isShareOpen,
  onToggleShare,
  onPlayAyah,
  onPlayFromHere,
  onStopAudio,
  onToggleTafsir,
  onSetTafsirSource,
  onCopyAyah,
  onCopyRange,
  onShareNative,
  onDownloadCard,
  onToggleBookmark,
  onInspectInlineWord,
  onSelectWordTile,
}) {
  const [copiedTafsir, setCopiedTafsir] = useState(false);
  const [noteDraft, setNoteDraft] = useState(noteText || '');
  const isPlayingVerse = Boolean(isPlayingThisAyah) || activeWordPos !== null;

  useEffect(() => {
    setNoteDraft(noteText || '');
  }, [noteText, isNoteOpen]);

  const handleCopyVerseAndTafsir = () => {
    const ar = verse.w
      .map((w) => {
        const raw = w[activeScriptKey] || w.a || '';
        return showTashkeel ? raw : stripTashkeel(raw);
      })
      .join(' ');
    const tr = getVerseTranslation(verse, translationSource, altTrText);
    const srcName = tafsirSource === '817' ? 'Tazkirul Quran' : 'Tafsīr Ibn Kathīr';
    const out = `${ar}\n\n"${tr}" — Qur'an ${surahId}:${verse.n}\n\n[${srcName}]\n${tafsirText || ''}\n\nhttps://mushaf.ca/${surahId}:${verse.n}`;
    navigator.clipboard?.writeText(out).then(() => {
      setCopiedTafsir(true);
      setTimeout(() => setCopiedTafsir(false), 1800);
    }).catch(() => {});
  };

  return (
    <article
      id={`ayah-${surahId}-${verse.n}`}
      data-ayah={verse.n}
      data-juz={verse.j}
      data-page={verse.p}
      className={`verse-card ${splitView && !wordByWord ? 'split-view' : ''} ${
        isPlayingVerse ? 'playing-card' : ''
      } ${isShareOpen ? 'share-open' : ''}`}
    >
      <div className="verse-header">
        <div className="verse-meta-left">
          <span className="verse-ref">
            {surahId}:{verse.n} · Juz {verse.j} · p. {verse.p}
          </span>
          {rubNum && (
            <span
              className="rub-badge"
              title={`Reading checkpoint: 1/30th Juz → Hizb ${Math.ceil(rubNum / 4)}, Quarter ${((rubNum - 1) % 4) + 1} of 4`}
            >
              ۞ Hizb {Math.ceil(rubNum / 4)} · {((rubNum - 1) % 4) + 1}/4
            </span>
          )}
          {rukuNum && (
            <span
              className="rub-badge"
              title={`Thematic section (Rukūʿ #${rukuNum}) starts here`}
            >
              ع Rukūʿ {rukuNum}
            </span>
          )}
          {isSajdah && (
            <span
              className="sajdah-badge"
              title="Verse of Prostration (Sajdah) — readers traditionally pause here to bow"
            >
              ۩ Sajdah
            </span>
          )}
          {muqattaat && (
            <span
              className="muqattaat-badge"
              title="Opening Disjoined Letters — recited by letter name; numbers show how many beats to hold each sound"
            >
              Muqaṭṭaʿāt · {muqattaat}
            </span>
          )}
          {noteText && (
            <button
              type="button"
              className="muqattaat-badge note-pill-btn"
              title="View or edit your study note"
              aria-label={`View or edit study note for ayah ${verse.n}`}
              onClick={() => {
                setNoteDraft(noteText || '');
                onToggleNote(verse.n, surahId);
              }}
            >
              Note
            </button>
          )}
        </div>
        <div className="verse-actions">
          <button
            type="button"
            className={`icon-action-btn ${isPlayingThisAyah ? 'active' : ''}`}
            title={
              isPlayingThisAyah
                ? 'Stop recitation'
                : 'Play this ayah with word-synced highlighting'
            }
            aria-label={isPlayingThisAyah ? `Stop ayah ${verse.n}` : `Play ayah ${verse.n}`}
            onClick={() => {
              if (isPlayingThisAyah && onStopAudio) onStopAudio();
              else onPlayAyah(surahId, verse.n);
            }}
          >
            <Icon d={isPlayingThisAyah ? ICONS.stop : ICONS.play} size={13} />
          </button>
          <button
            type="button"
            className={`icon-action-btn ${isTafsirOpen ? 'active' : ''}`}
            title="Read Tafsīr for this ayah"
            aria-label={`Read Tafsīr for ayah ${verse.n}`}
            aria-expanded={isTafsirOpen}
            onClick={() => onToggleTafsir(verse.n, surahId)}
          >
            <Icon d={ICONS.wordTrans} size={14} />
          </button>

          <div className="share-menu-wrap" data-popover="share">
            <button
              type="button"
              className={`icon-action-btn ${copiedMode || isShareOpen ? 'active' : ''}`}
              title="More actions: Play from here, Study note, Copy, Share PNG"
              aria-label={`More actions for ayah ${verse.n}`}
              aria-expanded={isShareOpen}
              onClick={() => onToggleShare(verse.n, surahId)}
            >
              <Icon d={copiedMode ? ICONS.check : ICONS.share} size={14} />
            </button>
            {isShareOpen && (
              <div className="share-popover">
                <button
                  type="button"
                  className="share-popover-item"
                  onClick={() => {
                    if (isPlayingThisAyah && onStopAudio) onStopAudio();
                    else onPlayFromHere(surahId, verse.n);
                    onToggleShare(null);
                  }}
                >
                  <Icon d={isPlayingThisAyah ? ICONS.stop : ICONS.playFrom} size={13} />
                  <span>{isPlayingThisAyah ? 'Stop Continuous Play' : 'Play From Here'}</span>
                </button>
                <button
                  type="button"
                  className="share-popover-item"
                  onClick={() => {
                    setNoteDraft(noteText || '');
                    onToggleNote(verse.n, surahId);
                    onToggleShare(null);
                  }}
                >
                  <Icon d={ICONS.script} size={13} />
                  <span>{noteText ? 'Edit Study Note' : 'Add Study Note'}</span>
                </button>
                <button
                  type="button"
                  className="share-popover-item"
                  onClick={() => {
                    onCopyAyah(verse, false, surahId);
                    onToggleShare(null);
                  }}
                >
                  <Icon d={ICONS.copy} size={13} />
                  <span>Copy Text</span>
                </button>
                <button
                  type="button"
                  className="share-popover-item"
                  onClick={() => {
                    onCopyAyah(verse, true, surahId);
                    onToggleShare(null);
                  }}
                >
                  <Icon d={ICONS.quote} size={13} />
                  <span>Copy Quote + Link</span>
                </button>
                {totalVerses > verse.n && (
                  <form
                    className="share-range-row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const endVal = Number(e.currentTarget.elements.endAyah.value);
                      onCopyRange(verse.n, endVal, surahId);
                      onToggleShare(null);
                    }}
                  >
                    <span className="share-range-label">
                      Range {verse.n}–
                    </span>
                    <input
                      type="number"
                      name="endAyah"
                      min={verse.n + 1}
                      max={totalVerses}
                      defaultValue={Math.min(totalVerses, verse.n + 2)}
                      className="share-range-input"
                      aria-label="End ayah for range copy"
                    />
                    <button type="submit" className="pill-btn">
                      Copy
                    </button>
                  </form>
                )}
                <button
                  type="button"
                  className="share-popover-item"
                  onClick={() => {
                    onShareNative(verse, surahId);
                    onToggleShare(null);
                  }}
                >
                  <Icon d={ICONS.share} size={13} />
                  <span>Share Link...</span>
                </button>
                <button
                  type="button"
                  className="share-popover-item"
                  onClick={() => {
                    onDownloadCard(verse, surahId);
                    onToggleShare(null);
                  }}
                >
                  <Icon d={ICONS.image} size={13} />
                  <span>Download PNG Card</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`icon-action-btn ${isBookmarked ? 'active' : ''}`}
            title={isBookmarked ? 'Remove bookmark' : 'Bookmark this ayah'}
            aria-label={isBookmarked ? `Remove bookmark for ayah ${verse.n}` : `Bookmark ayah ${verse.n}`}
            onClick={() => onToggleBookmark(verse.n, surahId)}
          >
            <Icon d={ICONS.bookmark} size={14} />
          </button>
          <span
            className="verse-ayah-end"
            dir="rtl"
            lang="ar"
            title={`Ayah ${verse.n}`}
            style={{ fontFamily: activeFontFamily }}
          >
            ﴿{toArabicDigits(verse.n)}﴾
          </span>
        </div>
      </div>

      <div className="verse-content-grid">
        <div className="verse-arabic-col">
          {wordByWord ? (
            <div className="words-row" dir="rtl">
              {verse.w.map((word, idx) => {
                const key = `${surahId}-${verse.n}-${idx}`;
                const isActive = activeWordTileIdx === idx;
                const isSpoken = activeWordPos === idx + 1;
                const useTajweed =
                  showTajweed && scriptType === 'uthmani' && showTashkeel && word.tj;
                const rawArabic = word[activeScriptKey] || word.a || '';
                const isPeeking = !showTashkeel && peekWordKey === `${surahId}-${verse.n}-${idx}`;
                const arabicText = showTashkeel || isPeeking ? rawArabic : stripTashkeel(rawArabic);
                const translitInfo = connectedTranslit
                  ? getRecitationTranslit(verse.w, idx)
                  : { text: word.r || '', adjusted: false, note: '' };
                const tooltip = [
                  translitInfo.text,
                  word.t,
                  word.rt ? `Root: ${word.rt.split('').join(' ')}` : '',
                  translitInfo.adjusted ? `(written: ${word.r} · ${translitInfo.note})` : '',
                ]
                  .filter(Boolean)
                  .join(' — ');
                return (
                  <button
                    key={key}
                    type="button"
                    className={`word-tile ${isActive ? 'selected' : ''} ${
                      isSpoken ? 'audio-active' : ''
                    }`}
                    title={tooltip}
                    onClick={() => onSelectWordTile(isActive ? null : key)}
                  >
                    {useTajweed ? (
                      <span
                        className="word-arabic"
                        lang="ar"
                        style={{ fontSize: scale.arabic, fontFamily: activeFontFamily }}
                        dangerouslySetInnerHTML={{ __html: renderTajweedHtml(word.tj) }}
                      />
                    ) : (
                      <span
                        className="word-arabic"
                        lang="ar"
                        style={{ fontSize: scale.arabic, fontFamily: activeFontFamily }}
                      >
                        {arabicText}
                      </span>
                    )}

                    {showTranslit && translitInfo.text && (
                      <span
                        className={`word-translit ${translitInfo.adjusted ? 'adjusted' : ''}`}
                        dir="ltr"
                        style={{ fontSize: scale.translit }}
                      >
                        {translitInfo.text}
                      </span>
                    )}

                    {showWordTrans && word.t && (
                      <span
                        className="word-translation"
                        dir="ltr"
                        style={{ fontSize: scale.trans }}
                      >
                        {word.t}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <p
              className="verse-continuous-arabic"
              dir="rtl"
              lang="ar"
              style={{
                fontSize: scale.arabic,
                fontFamily: activeFontFamily,
                lineHeight: arabicLineHeight,
              }}
            >
              {verse.w.map((word, idx) => {
                const useTajweed =
                  showTajweed && scriptType === 'uthmani' && showTashkeel && word.tj;
                const rawArabic = word[activeScriptKey] || word.a || '';
                const isPeeking = !showTashkeel && peekWordKey === `${surahId}-${verse.n}-${idx}`;
                const arabicText = showTashkeel || isPeeking ? rawArabic : stripTashkeel(rawArabic);
                const isInspected = inspectedWordPos === idx + 1;
                const isSpoken = activeWordPos === idx + 1;
                return (
                  <React.Fragment key={idx}>
                    <span
                      className={`inline-word ${isInspected ? 'inspected' : ''} ${
                        isSpoken ? 'audio-active' : ''
                      }`}
                      role="button"
                      tabIndex={0}
                      title="Click to inspect word transliteration & meaning"
                      onClick={(e) => onInspectInlineWord(verse, idx, e, surahId)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onInspectInlineWord(verse, idx, e, surahId);
                        }
                      }}
                    >
                      {useTajweed ? (
                        <span dangerouslySetInnerHTML={{ __html: renderTajweedHtml(word.tj) }} />
                      ) : (
                        arabicText
                      )}
                    </span>{' '}
                  </React.Fragment>
                );
              })}
            </p>
          )}
        </div>

        <div className="verse-translation-col">
          {!wordByWord && showTranslit && (
            <p className="verse-continuous-translit" dir="ltr">
              {verse.w
                .map((_, idx) =>
                  connectedTranslit
                    ? getRecitationTranslit(verse.w, idx).text
                    : verse.w[idx].r || ''
                )
                .filter(Boolean)
                .join(' ')}
            </p>
          )}

          {showVerseTrans &&
            (((translationSource === 'saheeh' || translationSource === 'both') && verse.tr) ||
              (translationSource !== 'saheeh' && altTrText)) && (
            <div className="verse-full-translation">
              {(translationSource === 'saheeh' || translationSource === 'both') && verse.tr && (
                <p className="tr-line">
                  <span className="verse-num-inline">{verse.n}.</span> {verse.tr}
                  {translationSource === 'both' && <span className="tr-tag">Saheeh Intl</span>}
                </p>
              )}
              {translationSource !== 'saheeh' && altTrText && (
                <p className="tr-line">
                  <span className="verse-num-inline">{verse.n}.</span> {altTrText}
                  {translationSource === 'both' && (
                    <span className="tr-tag">
                      {TRANSLATIONS.find((t) => t.id === 'haleem')?.label || 'Abdel Haleem'}
                    </span>
                  )}
                </p>
              )}
            </div>
          )}

          {isTafsirOpen && (
            <div className="ayah-tafsir-box">
              <div className="ayah-tafsir-header">
                <span className="options-heading">
                  {tafsirSource === '817' ? 'Tazkirul Quran' : 'Tafsīr Ibn Kathīr (Abridged)'} ·{' '}
                  {surahId}:{verse.n}
                </span>
                <div className="toolbar-group">
                  {onStepTafsir && (
                    <>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Previous ayah Tafsīr"
                        aria-label="Previous ayah Tafsīr"
                        disabled={verse.n <= 1}
                        onClick={() => onStepTafsir(verse.n, -1)}
                      >
                        <Icon d={ICONS.prev} size={13} />
                      </button>
                      <button
                        type="button"
                        className="icon-action-btn"
                        title="Next ayah Tafsīr"
                        aria-label="Next ayah Tafsīr"
                        disabled={verse.n >= totalVerses}
                        onClick={() => onStepTafsir(verse.n, 1)}
                      >
                        <Icon d={ICONS.next} size={13} />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    className={`pill-btn ${tafsirSource === '169' ? 'active' : ''}`}
                    onClick={() => onSetTafsirSource('169')}
                  >
                    Ibn Kathīr
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${tafsirSource === '817' ? 'active' : ''}`}
                    onClick={() => onSetTafsirSource('817')}
                  >
                    Tazkirul
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${copiedTafsir ? 'active' : ''}`}
                    title="Copy Arabic, translation, and Tafsīr together"
                    onClick={handleCopyVerseAndTafsir}
                  >
                    <Icon d={copiedTafsir ? ICONS.check : ICONS.copy} size={12} />
                    <span>{copiedTafsir ? 'Copied' : 'Copy'}</span>
                  </button>
                  {onCycleTafsirSize && (
                    <button
                      type="button"
                      className="pill-btn"
                      title="Change Tafsīr text size (S / M / L)"
                      onClick={onCycleTafsirSize}
                    >
                      {tafsirSize === 'lg' ? 'L' : tafsirSize === 'sm' ? 'S' : 'M'}
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-action-btn"
                    title="Close tafsīr"
                    aria-label="Close tafsīr"
                    onClick={() => onToggleTafsir(null)}
                  >
                    <Icon d={ICONS.close} size={14} />
                  </button>
                </div>
              </div>
              <div className={`ayah-tafsir-body tafsir-size-${tafsirSize || 'md'}`}>
                {(tafsirText || 'Loading tafsīr...')
                  .split(/\n\n+/)
                  .map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
              </div>
            </div>
          )}

          {isNoteOpen && (
            <div className="ayah-note-box">
              <div className="ayah-tafsir-header">
                <span className="options-heading">Personal Study Note · {surahId}:{verse.n}</span>
                <div className="toolbar-group">
                  <button
                    type="button"
                    className="pill-btn active"
                    onClick={() => onSaveNote(`${surahId}:${verse.n}`, noteDraft)}
                  >
                    Save
                  </button>
                  {noteText && (
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={() => {
                        setNoteDraft('');
                        onSaveNote(`${surahId}:${verse.n}`, '');
                      }}
                    >
                      Delete
                    </button>
                  )}
                  <button
                    type="button"
                    className="pill-btn"
                    title="Export all saved notes as Markdown"
                    onClick={onExportNotes}
                  >
                    Export .md
                  </button>
                  <button
                    type="button"
                    className="icon-action-btn"
                    title="Close note"
                    aria-label="Close note"
                    onClick={() => onToggleNote(null)}
                  >
                    <Icon d={ICONS.close} size={14} />
                  </button>
                </div>
              </div>
              <textarea
                className="ayah-note-textarea"
                rows={3}
                placeholder="Write a personal reflection or study note (stored locally in your browser)..."
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
});
