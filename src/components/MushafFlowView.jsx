import React from 'react';
import { renderTajweedHtml } from '../tajweed';
import { stripTashkeel, toArabicDigits } from '../utils/arabic';

const MushafFlowAyah = React.memo(function MushafFlowAyah({
  verse,
  surahId,
  headerArabic,
  bismillahText,
  activeScriptKey,
  activeFontFamily,
  showTashkeel,
  useTajweed,
  peekWordIdx,
  inspectedWordPos,
  activeWordPos,
  rubNum,
  rukuNum,
  isSajdah,
  onInspectInlineWord,
}) {
  return (
    <>
      {headerArabic && (
        <span className="page-surah-divider" style={{ display: 'block' }}>
          <span className="arabic-title" style={{ display: 'block' }}>
            سُورَةُ {headerArabic}
          </span>
          {bismillahText && (
            <span
              className="bismillah-banner"
              style={{ display: 'block', fontFamily: activeFontFamily }}
            >
              {bismillahText}
            </span>
          )}
        </span>
      )}
      <span
        id={`ayah-${surahId}-${verse.n}`}
        data-ayah={verse.n}
        data-juz={verse.j}
        data-page={verse.p}
      >
        {rubNum && (
          <span className="mushaf-ayah-marker" title={`Rub al-Hizb ${rubNum}`}>
            ۞{' '}
          </span>
        )}
        {verse.w.map((word, idx) => {
          const rawArabic = word[activeScriptKey] || word.a || '';
          const isPeeking = !showTashkeel && peekWordIdx === idx;
          const arabicText =
            showTashkeel || isPeeking ? rawArabic : stripTashkeel(rawArabic);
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
                {useTajweed && word.tj ? (
                  <span
                    dangerouslySetInnerHTML={{
                      __html: renderTajweedHtml(word.tj),
                    }}
                  />
                ) : (
                  arabicText
                )}
              </span>{' '}
            </React.Fragment>
          );
        })}
        {isSajdah && (
          <span className="mushaf-ayah-marker" title="Ayah of Prostration (Sajdah at-Tilawah)">
            ۩{' '}
          </span>
        )}
        {rukuNum && (
          <span className="mushaf-ayah-marker" title={`Ruku ${rukuNum}`}>
            ع{' '}
          </span>
        )}
        <span className="mushaf-ayah-marker" title={`Ayah ${surahId}:${verse.n}`}>
          ﴿{toArabicDigits(verse.n)}﴾
        </span>{' '}
      </span>
    </>
  );
});

export function MushafFlowView({
  displayedVerses,
  surahId,
  chapterMap,
  activeScript,
  activeFontFamily,
  arabicFontSize,
  arabicLineHeight,
  showTashkeel,
  showTajweed,
  scriptType,
  peekWordKey,
  inspectedWord,
  activeAudioWord,
  rubsMap = {},
  rukusMap = {},
  sajdahAyahs = null,
  onInspectInlineWord,
  onTouchStart,
  onTouchEnd,
}) {
  const useTajweed = showTajweed && scriptType === 'uthmani' && showTashkeel;
  const bismillahRendered = showTashkeel
    ? activeScript.bismillah
    : stripTashkeel(activeScript.bismillah);

  return (
    <main
      id="main-content"
      className="mushaf-flow-card"
      dir="rtl"
      lang="ar"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <p
        className="mushaf-flow-text"
        style={{
          fontSize: arabicFontSize,
          fontFamily: activeFontFamily,
          lineHeight: arabicLineHeight,
        }}
      >
        {displayedVerses.map((verse) => {
          const vSurahId = verse._s || surahId;
          const vCh = verse._showHeader ? chapterMap.get(vSurahId) : null;
          const prefix = `${vSurahId}-${verse.n}-`;
          const peekWordIdx =
            peekWordKey && peekWordKey.startsWith(prefix)
              ? Number(peekWordKey.slice(prefix.length))
              : null;
          const inspectedWordPos =
            inspectedWord?.surah === vSurahId && inspectedWord?.ayah === verse.n
              ? inspectedWord.wordPos
              : null;
          const activeWordPos =
            activeAudioWord?.s === vSurahId && activeAudioWord?.n === verse.n
              ? activeAudioWord.pos
              : null;

          const refKey = `${vSurahId}:${verse.n}`;
          return (
            <MushafFlowAyah
              key={refKey}
              verse={verse}
              surahId={vSurahId}
              headerArabic={vCh?.arabic || null}
              bismillahText={vCh?.bismillahPre ? bismillahRendered : null}
              activeScriptKey={activeScript.key}
              activeFontFamily={activeFontFamily}
              showTashkeel={showTashkeel}
              useTajweed={useTajweed}
              peekWordIdx={peekWordIdx}
              inspectedWordPos={inspectedWordPos}
              activeWordPos={activeWordPos}
              rubNum={rubsMap[refKey] || null}
              rukuNum={rukusMap[refKey] || null}
              isSajdah={Boolean(sajdahAyahs?.has(refKey))}
              onInspectInlineWord={onInspectInlineWord}
            />
          );
        })}
      </p>
    </main>
  );
}
