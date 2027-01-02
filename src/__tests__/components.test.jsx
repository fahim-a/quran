import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { HelpModal } from '../components/HelpModal';
import { LearnModal } from '../components/LearnModal';
import { MiniPlayer } from '../components/MiniPlayer';
import { OptionsPanel } from '../components/OptionsPanel';
import { RichSelect } from '../components/RichSelect';
import { RiyadPage } from '../components/RiyadPage';
import { SearchModal } from '../components/SearchModal';
import { Sidebar } from '../components/Sidebar';
import { VerseCard } from '../components/VerseCard';

describe('ErrorBoundary', () => {
  it('renders children normally and catches render errors', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Bomb() {
      throw new Error('Boom test');
    }
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByText('Boom test')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reload Page' })).toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});

describe('RichSelect', () => {
  it('supports opening, keyboard arrow navigation, and selection', () => {
    const onChange = vi.fn();
    render(
      <RichSelect
        value="a"
        onChange={onChange}
        ariaLabel="Script"
        options={[
          { id: 'a', label: 'Alpha', sub: 'First' },
          { id: 'b', label: 'Beta', sub: 'Second' },
        ]}
      />
    );
    const trigger = screen.getByRole('button', { name: 'Script' });
    fireEvent.click(trigger);
    const listbox = screen.getByRole('listbox', { name: 'Script' });
    expect(listbox).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('option', { name: /Beta/i }));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});

describe('MiniPlayer', () => {
  it('renders nothing when idle and renders accessible region when playing', () => {
    const { container } = render(
      <MiniPlayer
        playingKey={null}
        audioPaused={false}
        audioBuffering={false}
        reciter="alafasy"
        audioProgress={{ current: 0, duration: 0 }}
        sleepMode="off"
        playbackRate={1}
        repeatMode={1}
      />
    );
    expect(container.firstChild).toBeNull();

    const onStop = vi.fn();
    const onTogglePause = vi.fn();
    render(
      <MiniPlayer
        playingKey="ayah:1:1"
        audioPaused={false}
        audioBuffering={false}
        reciter="alafasy"
        activeAudioWord={{ s: 1, n: 1, pos: 1 }}
        audioProgress={{ current: 1.5, duration: 5 }}
        sleepMode="off"
        playbackRate={1}
        repeatMode={3}
        abLoop={{ from: 1, to: 3, active: true }}
        onTogglePause={onTogglePause}
        onStop={onStop}
        onPrevAyah={vi.fn()}
        onNextAyah={vi.fn()}
        onPreviewReciter={vi.fn()}
        onFocusActive={vi.fn()}
        onRewind10={vi.fn()}
        onSeek={vi.fn()}
        onCycleSpeed={vi.fn()}
        onCycleRepeat={vi.fn()}
        onClearAbLoop={vi.fn()}
      />
    );
    const region = screen.getByRole('region', { name: 'Audio recitation player' });
    expect(region).toBeInTheDocument();
    expect(screen.getByText('1:1')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pause audio playback' }));
    expect(onTogglePause).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Stop audio playback' }));
    expect(onStop).toHaveBeenCalledTimes(1);
  });
});

describe('SearchModal', () => {
  it('shows match count, error state, and jumps on Enter', () => {
    const onClose = vi.fn();
    const onSelectSurah = vi.fn();
    const chapterMap = new Map([[2, { id: 2, name: 'Al-Baqarah', meaning: 'The Cow' }]]);

    render(
      <SearchModal
        open
        onClose={onClose}
        fullQuery="2:255"
        onChangeQuery={vi.fn()}
        directJumpMatch={{ s: 2, n: 255, ch: { name: 'Al-Baqarah', meaning: 'The Cow' } }}
        searchLoading={false}
        searchError=""
        onRandomAyah={vi.fn()}
        fullSearchResults={[{ s: 2, n: 255, ar: 'ٱللَّهُ', tr: 'Allah' }]}
        fullSearchTotal={120}
        chapterMap={chapterMap}
        onSelectSurah={onSelectSurah}
      />
    );
    expect(screen.getByText('Showing top 1 of 120 matches')).toBeInTheDocument();
    const input = screen.getByPlaceholderText(/Search English, Arabic/i);
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onClose).toHaveBeenCalled();
    expect(onSelectSurah).toHaveBeenCalledWith(2, 255);
  });

  it('highlights all occurrences in results and supports ArrowDown + Enter navigation', () => {
    const onClose = vi.fn();
    const onSelectSurah = vi.fn();
    const chapterMap = new Map([
      [1, { id: 1, name: 'Al-Fatihah', meaning: 'The Opener' }],
      [2, { id: 2, name: 'Al-Baqarah', meaning: 'The Cow' }],
    ]);

    const { container } = render(
      <SearchModal
        open
        onClose={onClose}
        fullQuery="mercy"
        onChangeQuery={vi.fn()}
        directJumpMatch={null}
        searchLoading={false}
        searchError=""
        onRandomAyah={vi.fn()}
        fullSearchResults={[
          { s: 1, n: 1, ar: 'بِسْمِ', tr: 'Mercy upon mercy forever' },
          { s: 2, n: 163, ar: 'وَإِلَٰهُكُمْ', tr: 'Most Merciful, full of mercy' },
        ]}
        fullSearchTotal={2}
        chapterMap={chapterMap}
        onSelectSurah={onSelectSurah}
      />
    );

    const marks = container.querySelectorAll('mark');
    expect(marks.length).toBe(3);

    const input = screen.getByPlaceholderText(/Search English, Arabic/i);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelectSurah).toHaveBeenCalledWith(2, 163);
    expect(onClose).toHaveBeenCalled();
  });

  it('displays matched derivative word badge for root: queries', () => {
    const chapterMap = new Map([[1, { id: 1, name: 'Al-Fatihah', meaning: 'The Opener' }]]);
    const { container } = render(
      <SearchModal
        open
        onClose={vi.fn()}
        fullQuery="root:رحم"
        onChangeQuery={vi.fn()}
        directJumpMatch={null}
        searchLoading={false}
        searchError=""
        onRandomAyah={vi.fn()}
        fullSearchResults={[
          { s: 1, n: 1, ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', tr: 'In the name of Allah', matchedWord: 'الرَّحْمَٰنِ' },
        ]}
        fullSearchTotal={1}
        chapterMap={chapterMap}
        onSelectSurah={vi.fn()}
      />
    );
    expect(container.querySelector('.search-root-badge')).toHaveTextContent('الرَّحْمَٰنِ');
  });
});

describe('OptionsPanel', () => {
  it('switches tabs, starts A-B loop, and shows stale offline status', () => {
    const onStartAbLoop = vi.fn();
    const onSelectViewMode = vi.fn();
    render(
      <OptionsPanel
        open
        onClose={vi.fn()}
        wordByWord={false}
        showVerseTrans
        showTashkeel
        showTajweed
        showTranslit
        connectedTranslit
        pageMode={false}
        splitView={false}
        focusMode={false}
        singleVerseMode={false}
        onSelectViewMode={onSelectViewMode}
        autoScrollSpeed="off"
        showWordTrans
        scriptType="uthmani"
        arabicFont="scheherazade"
        arabicRem={2.8}
        arabicLineHeight={2.1}
        translationSource="saheeh"
        tafsirSource="169"
        reciter="alafasy"
        playbackRate={1}
        repeatMode={1}
        recitePauseSec={0}
        abLoop={null}
        onChangeAbLoop={vi.fn()}
        onStartAbLoop={onStartAbLoop}
        totalVerses={7}
        autoAdvance={false}
        sleepMode="off"
        offlineStatus="stale"
        offlineProgress={{ done: 0, total: 0 }}
        printMode="standard"
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Word-by-Word' }));
    expect(onSelectViewMode).toHaveBeenCalledWith('wbw');

    fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
    fireEvent.click(screen.getByRole('button', { name: 'Loop' }));
    expect(onStartAbLoop).toHaveBeenCalledWith(1, 3);

    fireEvent.click(screen.getByRole('tab', { name: 'More' }));
    expect(screen.getByRole('button', { name: /Update Offline/i })).toBeInTheDocument();
  });

  it('allows canceling an in-progress offline download', () => {
    const onDownloadOffline = vi.fn();
    render(
      <OptionsPanel
        open
        onClose={vi.fn()}
        wordByWord={false}
        showVerseTrans
        showTashkeel
        showTajweed
        showTranslit
        connectedTranslit
        pageMode={false}
        splitView={false}
        focusMode={false}
        singleVerseMode={false}
        onSelectViewMode={vi.fn()}
        autoScrollSpeed="off"
        showWordTrans
        scriptType="uthmani"
        arabicFont="scheherazade"
        arabicRem={2.8}
        arabicLineHeight={2.1}
        translationSource="saheeh"
        tafsirSource="169"
        reciter="alafasy"
        playbackRate={1}
        repeatMode={1}
        recitePauseSec={0}
        abLoop={null}
        onChangeAbLoop={vi.fn()}
        onStartAbLoop={vi.fn()}
        totalVerses={7}
        autoAdvance={false}
        sleepMode="off"
        offlineStatus="downloading"
        offlineProgress={{ done: 10, total: 50 }}
        onDownloadOffline={onDownloadOffline}
        printMode="standard"
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: 'More' }));
    const cancelBtn = screen.getByRole('button', { name: /Caching 10\/50 \(Cancel\)/i });
    expect(cancelBtn).not.toBeDisabled();
    fireEvent.click(cancelBtn);
    expect(onDownloadOffline).toHaveBeenCalledTimes(1);
  });

  it('lets A-B loop From and To inputs edit independently and clear without clobbering the opposite field', () => {
    function Harness() {
      const [abLoop, setAbLoop] = React.useState({ from: 5, to: 10, active: false });
      return (
        <OptionsPanel
          open
          onClose={vi.fn()}
          wordByWord={false}
          showVerseTrans
          showTashkeel
          showTajweed
          showTranslit
          connectedTranslit
          pageMode={false}
          splitView={false}
          focusMode={false}
          singleVerseMode={false}
          onSelectViewMode={vi.fn()}
          autoScrollSpeed="off"
          showWordTrans
          scriptType="uthmani"
          arabicFont="scheherazade"
          arabicRem={2.8}
          arabicLineHeight={2.1}
          translationSource="saheeh"
          tafsirSource="169"
          reciter="alafasy"
          playbackRate={1}
          repeatMode={1}
          recitePauseSec={0}
          abLoop={abLoop}
          onChangeAbLoop={setAbLoop}
          onStartAbLoop={(f, t) => setAbLoop({ from: f, to: t, active: true })}
          totalVerses={50}
          autoAdvance={false}
          sleepMode="off"
          offlineStatus="idle"
          offlineProgress={{ done: 0, total: 0 }}
          printMode="standard"
        />
      );
    }

    render(<Harness />);
    fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
    const fromInput = screen.getByRole('spinbutton', { name: 'A-B loop start ayah' });
    const toInput = screen.getByRole('spinbutton', { name: 'A-B loop end ayah' });

    // Clearing To with backspace keeps '' and leaves From = 5 untouched
    fireEvent.change(toInput, { target: { value: '' } });
    expect(toInput).toHaveValue(null);
    expect(fromInput).toHaveValue(5);

    // Typing first digit "1" of "12" into To does NOT overwrite From = 5!
    fireEvent.change(toInput, { target: { value: '1' } });
    expect(fromInput).toHaveValue(5);
    fireEvent.change(toInput, { target: { value: '12' } });
    expect(fromInput).toHaveValue(5);
    expect(toInput).toHaveValue(12);
  });

  it('exercises Reading, Appearance, Audio, and More controls including Backup export/import', () => {
    const onToggleSplitView = vi.fn();
    const onResetDefaults = vi.fn();
    const onChangeScript = vi.fn();
    const onChangeArabicFont = vi.fn();
    const onChangePlaybackRate = vi.fn();
    const origCreateUrl = URL.createObjectURL;
    const origRevokeUrl = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock');
    URL.revokeObjectURL = vi.fn();

    render(
      <OptionsPanel
        open
        onClose={vi.fn()}
        wordByWord={false}
        showVerseTrans
        onToggleVerseTrans={vi.fn()}
        showTashkeel
        onToggleTashkeel={vi.fn()}
        showTajweed
        onToggleTajweed={vi.fn()}
        showTranslit
        onToggleTranslit={vi.fn()}
        connectedTranslit
        onToggleConnectedTranslit={vi.fn()}
        pageMode={false}
        splitView={false}
        onToggleSplitView={onToggleSplitView}
        focusMode={false}
        onToggleFocusMode={vi.fn()}
        singleVerseMode={false}
        onSelectViewMode={vi.fn()}
        autoScrollSpeed="off"
        onChangeAutoScrollSpeed={vi.fn()}
        showWordTrans
        onToggleWordTrans={vi.fn()}
        scriptType="uthmani"
        onChangeScript={onChangeScript}
        arabicFont="scheherazade"
        onChangeArabicFont={onChangeArabicFont}
        arabicRem={2.8}
        onChangeArabicRem={vi.fn()}
        arabicLineHeight={2.1}
        onChangeArabicLineHeight={vi.fn()}
        translationSource="saheeh"
        onChangeTranslationSource={vi.fn()}
        tafsirSource="169"
        onChangeTafsirSource={vi.fn()}
        reciter="alafasy"
        onChangeReciter={vi.fn()}
        playbackRate={1}
        onChangePlaybackRate={onChangePlaybackRate}
        repeatMode={1}
        onCycleRepeat={vi.fn()}
        recitePauseSec={0}
        onChangeRecitePauseSec={vi.fn()}
        abLoop={null}
        onChangeAbLoop={vi.fn()}
        onStartAbLoop={vi.fn()}
        totalVerses={7}
        autoAdvance={false}
        onToggleAutoAdvance={vi.fn()}
        sleepMode="off"
        onChangeSleepMode={vi.fn()}
        offlineStatus="idle"
        offlineProgress={{ done: 0, total: 0 }}
        onDownloadOffline={vi.fn()}
        printMode="standard"
        onChangePrintMode={vi.fn()}
        onResetDefaults={onResetDefaults}
      />
    );

    fireEvent.click(screen.getByRole('tab', { name: 'Appearance' }));
    fireEvent.click(screen.getByRole('button', { name: 'Arabic script style' }));
    fireEvent.click(screen.getByRole('option', { name: /IndoPak/i }));
    expect(onChangeScript).toHaveBeenCalledWith('indopak');
    fireEvent.click(screen.getByRole('button', { name: 'Arabic font family' }));
    fireEvent.click(screen.getByRole('option', { name: /Amiri/i }));
    expect(onChangeArabicFont).toHaveBeenCalledWith('amiri');

    fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Playback speed' }), {
      target: { value: '1.25' },
    });
    expect(onChangePlaybackRate).toHaveBeenCalledWith(1.25);

    fireEvent.click(screen.getByRole('tab', { name: 'More' }));
    fireEvent.click(screen.getByRole('button', { name: /Split View/i }));
    expect(onToggleSplitView).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Export Backup/i }));
    expect(screen.getByText(/Exported/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Reset Defaults/i }));
    expect(onResetDefaults).toHaveBeenCalledTimes(1);

    URL.createObjectURL = origCreateUrl;
    URL.revokeObjectURL = origRevokeUrl;
  });
});

describe('HelpModal (Live Guide page)', () => {
  it('renders as a full-page subpage-view with Back to Mushaf button', () => {
    const onClose = vi.fn();
    render(<HelpModal open onClose={onClose} activeFontFamily="serif" />);
    expect(screen.getByRole('region', { name: 'User Guide, Tajweed, and Shortcuts' })).toHaveClass('subpage-view');
    fireEvent.click(screen.getByRole('button', { name: /Back to Mushaf/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('switches across Tajweed, Features, Reciters, and Shortcuts tabs and loads meta.json date', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ lastUpdated: '2026-12-27T10:00:00Z' }),
    }));
    render(<HelpModal open onClose={vi.fn()} onOpenLearn={vi.fn()} activeFontFamily="serif" />);
    fireEvent.click(screen.getByRole('tab', { name: /Features & How-To/i }));
    expect(screen.getByText(/Riyad-us-Saliheen/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Reciters/i }));
    expect(screen.getByText(/Alafasy/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Shortcuts & About/i }));
    expect(await screen.findByText(/2026-12-27/)).toBeInTheDocument();
    globalThis.fetch = origFetch;
  });
});

describe('VerseCard', () => {
  it('passes surahId from Note pill and saves study notes + cycles Tafsir size', () => {
    const onToggleNote = vi.fn();
    const onSaveNote = vi.fn();
    const onCycleTafsirSize = vi.fn();
    const verse = {
      n: 1,
      j: 30,
      p: 604,
      tr: 'Say, I seek refuge in the Lord of daybreak',
      w: [{ a: 'قُلْ', u: 'قُلْ', r: 'qul', t: 'Say' }],
    };

    render(
      <VerseCard
        verse={verse}
        surahId={113}
        totalVerses={5}
        isSajdah
        noteText="Morning protection"
        isNoteOpen
        isTafsirOpen
        tafsirSource="169"
        tafsirText="Commentary text"
        tafsirSize="md"
        onCycleTafsirSize={onCycleTafsirSize}
        onToggleNote={onToggleNote}
        onSaveNote={onSaveNote}
        onExportNotes={vi.fn()}
        scriptType="uthmani"
        activeScriptKey="u"
        showTashkeel
        showVerseTrans
        translationSource="saheeh"
        scale={{ arabic: '2.4rem', translit: '0.9rem', trans: '0.85rem' }}
        activeFontFamily="serif"
        arabicLineHeight={2.1}
        activeWordPos={null}
        onPlayAyah={vi.fn()}
        onPlayFromHere={vi.fn()}
        onToggleTafsir={vi.fn()}
        onSetTafsirSource={vi.fn()}
        onCopyAyah={vi.fn()}
        onCopyRange={vi.fn()}
        onShareNative={vi.fn()}
        onDownloadCard={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleShare={vi.fn()}
        onInspectInlineWord={vi.fn()}
        onSelectWordTile={vi.fn()}
      />
    );

    expect(screen.getByText(/Sajdah/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /View or edit study note for ayah 1/i }));
    expect(onToggleNote).toHaveBeenCalledWith(1, 113);

    fireEvent.click(screen.getByRole('button', { name: 'M' }));
    expect(onCycleTafsirSize).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onSaveNote).toHaveBeenCalledWith('113:1', 'Morning protection');
  });

  it('renders Word-by-Word tiles and More/Share actions cleanly', () => {
    const onSelectWordTile = vi.fn();
    const onCopyAyah = vi.fn();
    const onPlayFromHere = vi.fn();
    const verse = {
      n: 2,
      j: 30,
      p: 604,
      tr: 'From the evil of that which He created',
      w: [
        { a: 'مِن', u: 'مِن', r: 'min', t: 'From', rt: 'منن' },
        { a: 'شَرِّ', u: 'شَرِّ', r: 'sharri', t: 'evil', rt: 'شرر' },
      ],
    };

    render(
      <VerseCard
        verse={verse}
        surahId={113}
        totalVerses={5}
        wordByWord
        showWordTrans
        isShareOpen
        scriptType="uthmani"
        activeScriptKey="u"
        showTashkeel
        showVerseTrans
        translationSource="saheeh"
        scale={{ arabic: '2.4rem', translit: '0.9rem', trans: '0.85rem' }}
        activeFontFamily="serif"
        arabicLineHeight={2.1}
        activeWordPos={1}
        onPlayAyah={vi.fn()}
        onPlayFromHere={onPlayFromHere}
        onToggleTafsir={vi.fn()}
        onSetTafsirSource={vi.fn()}
        onCopyAyah={onCopyAyah}
        onCopyRange={vi.fn()}
        onShareNative={vi.fn()}
        onDownloadCard={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleShare={vi.fn()}
        onInspectInlineWord={vi.fn()}
        onSelectWordTile={onSelectWordTile}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /^مِن/ }));
    expect(onSelectWordTile).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Play From Here/i }));
    expect(onPlayFromHere).toHaveBeenCalledWith(113, 2);

    fireEvent.click(screen.getByRole('button', { name: /Copy Text/i }));
    expect(onCopyAyah).toHaveBeenCalledWith(verse, false, 113);
    expect(document.getElementById('ayah-113-2')?.className).toContain('share-open');
  });
});

describe('Sidebar & LearnModal', () => {
  it('switches navigation tabs and selects a surah in Sidebar', () => {
    const onChangeNavMode = vi.fn();
    const onSelectSurah = vi.fn();
    const ch1 = { id: 1, name: 'Al-Fatihah', meaning: 'The Opener', versesCount: 7, arabic: 'الفاتحة', revOrder: 5 };
    render(
      <Sidebar
        sidebarOpen
        onClose={vi.fn()}
        readCount={1}
        navMode="surahs"
        onChangeNavMode={onChangeNavMode}
        surahSort="revelation"
        onChangeSurahSort={vi.fn()}
        search=""
        onChangeSearch={vi.fn()}
        filteredChapters={[ch1]}
        filteredJuzs={[]}
        filteredPages={[]}
        chapterMap={new Map([[1, ch1]])}
        surahId={1}
        readSurahs={new Set([1])}
        expandedJuz={new Set([1])}
        onToggleJuzExpand={vi.fn()}
        onSelectSurah={onSelectSurah}
      />
    );

    expect(screen.getByText(/Rev #5/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Juz' }));
    expect(onChangeNavMode).toHaveBeenCalledWith('juz');
    fireEvent.click(screen.getByRole('button', { name: /Al-Fatihah/i }));
    expect(onSelectSurah).toHaveBeenCalledWith(1);
  });

  it('minimizes to a rail and expands back in Sidebar', () => {
    const onToggleMinimized = vi.fn();
    const onClose = vi.fn();
    const ch1 = { id: 1, name: 'Al-Fatihah', meaning: 'The Opener', versesCount: 7, arabic: 'الفاتحة', revOrder: 5 };
    const { rerender } = render(
      <Sidebar
        sidebarOpen
        onClose={onClose}
        minimized={false}
        onToggleMinimized={onToggleMinimized}
        readCount={0}
        navMode="surahs"
        onChangeNavMode={vi.fn()}
        surahSort="mushaf"
        onChangeSurahSort={vi.fn()}
        search=""
        onChangeSearch={vi.fn()}
        filteredChapters={[ch1]}
        filteredJuzs={[]}
        filteredPages={[]}
        chapterMap={new Map([[1, ch1]])}
        surahId={1}
        readSurahs={new Set()}
        expandedJuz={new Set()}
        onToggleJuzExpand={vi.fn()}
        onSelectSurah={vi.fn()}
      />
    );

    const aside = screen.getByLabelText('Surah navigation');
    expect(aside).not.toHaveClass('minimized');

    fireEvent.click(screen.getByRole('button', { name: 'Minimize sidebar' }));
    expect(onToggleMinimized).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Close sidebar' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <Sidebar
        sidebarOpen
        onClose={vi.fn()}
        minimized
        onToggleMinimized={onToggleMinimized}
        readCount={0}
        navMode="surahs"
        onChangeNavMode={vi.fn()}
        surahSort="mushaf"
        onChangeSurahSort={vi.fn()}
        search=""
        onChangeSearch={vi.fn()}
        filteredChapters={[ch1]}
        filteredJuzs={[]}
        filteredPages={[]}
        chapterMap={new Map([[1, ch1]])}
        surahId={1}
        readSurahs={new Set()}
        expandedJuz={new Set()}
        onToggleJuzExpand={vi.fn()}
        onSelectSurah={vi.fn()}
      />
    );

    expect(aside).toHaveClass('minimized');
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Minimize sidebar' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(onToggleMinimized).toHaveBeenCalledTimes(2);
  });

  it('supports Letter Quiz and Sun vs. Moon Letter Sorter in LearnModal', () => {
    render(<LearnModal open onClose={vi.fn()} activeFontFamily="serif" />);
    expect(screen.getByRole('region', { name: 'Learn to Read Arabic' })).toHaveClass('subpage-view');

    fireEvent.click(screen.getByRole('button', { name: 'Letter Quiz' }));
    expect(screen.getByRole('button', { name: /Next Letter/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /4\. Tajweed & Rules/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sun Letter \(Silent ل\)/i }));
    expect(screen.getByText(/Score:/i)).toBeInTheDocument();
  });

  it('exercises Juz/Pages/Passages tabs in Sidebar and 4-Form Cheat Sheet + Sandbox in LearnModal', () => {
    const ch1 = { id: 1, name: 'Al-Fatihah', meaning: 'The Opener', versesCount: 7, arabic: 'الفاتحة', revOrder: 5 };
    const onSelectSurah = vi.fn();
    const onGoToPage = vi.fn();
    const { rerender } = render(
      <Sidebar
        sidebarOpen
        onClose={vi.fn()}
        readCount={0}
        navMode="juz"
        onChangeNavMode={vi.fn()}
        surahSort="mushaf"
        onChangeSurahSort={vi.fn()}
        search=""
        onChangeSearch={vi.fn()}
        filteredChapters={[ch1]}
        filteredJuzs={[{ id: 1, ranges: [{ s: 1, from: 1, to: 7 }] }]}
        filteredPages={[{ id: 1, firstSurah: ch1, ranges: [{ s: 1, from: 1, to: 7 }] }]}
        chapterMap={new Map([[1, ch1]])}
        surahId={1}
        readSurahs={new Set()}
        expandedJuz={new Set([1])}
        onToggleJuzExpand={vi.fn()}
        onSelectSurah={onSelectSurah}
        onGoToPage={onGoToPage}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /1\. Al-Fatihah/i }));
    expect(onSelectSurah).toHaveBeenCalledWith(1, 1);

    rerender(
      <Sidebar
        sidebarOpen
        onClose={vi.fn()}
        readCount={0}
        navMode="pages"
        onChangeNavMode={vi.fn()}
        surahSort="mushaf"
        onChangeSurahSort={vi.fn()}
        search=""
        onChangeSearch={vi.fn()}
        filteredChapters={[ch1]}
        filteredJuzs={[]}
        filteredPages={[{ id: 1, firstSurah: ch1, ranges: [{ s: 1, from: 1, to: 7 }] }]}
        chapterMap={new Map([[1, ch1]])}
        surahId={1}
        readSurahs={new Set()}
        expandedJuz={new Set()}
        onToggleJuzExpand={vi.fn()}
        onSelectSurah={onSelectSurah}
        onGoToPage={onGoToPage}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Page 1/i }));
    expect(onSelectSurah).toHaveBeenCalledWith(1, 1, 1);

    render(<LearnModal open onClose={vi.fn()} activeFontFamily="serif" />);
    fireEvent.click(screen.getByRole('tab', { name: /2\. Vowels & Tashkeel/i }));
    fireEvent.click(screen.getByRole('tab', { name: /3\. Read Real Words/i }));
    expect(screen.getByRole('button', { name: /Audio Quiz/i })).toBeInTheDocument();
  });
});

describe('RiyadPage', () => {
  it('renders full-page subpage-view, loads Book 0 hadiths, filters by chapter, and saves bookmarks', async () => {
    localStorage.clear();
    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('riyad/index.json')) {
        return {
          ok: true,
          json: async () => ({
            title: 'Riyad as-Salihin',
            total: 1896,
            books: [
              {
                id: 0,
                ar: 'كتاب المقدمات',
                en: 'The Book of Miscellany',
                count: 2,
                from: 1,
                to: 2,
                chapters: [
                  { title: 'Sincerity and Intentions', from: 1, count: 1 },
                  { title: 'Repentance', from: 2, count: 1 },
                ],
              },
            ],
          }),
        };
      }
      if (String(url).includes('riyad/0.json')) {
        return {
          ok: true,
          json: async () => [
            {
              n: 1,
              c: 0,
              ch: 'Sincerity and Intentions',
              ar: 'إنما الأعمال بالنيات',
              nar: "'Umar bin Al-Khattab reported:",
              en: 'The deeds are considered by the intentions.',
            },
            {
              n: 2,
              c: 0,
              ch: 'Repentance',
              ar: 'إني لأستغفر الله',
              nar: 'Abu Hurairah reported:',
              en: 'I seek the forgiveness of Allah.',
            },
          ],
        };
      }
      if (String(url).includes('riyad/explain/0.json')) {
        return {
          ok: true,
          json: async () => ({
            1: {
              exp: 'Scholarly explanation about sincerity of intention.',
              hints: ['Intention determines the reward of every deed.'],
              grade: 'Authentic',
              ref: 'Al-Bukhari and Muslim',
            },
          }),
        };
      }
      return { ok: true, json: async () => ({}) };
    });

    const onClose = vi.fn();
    render(<RiyadPage open onClose={onClose} activeFontFamily="serif" />);
    expect(screen.getByRole('region', { name: 'Riyad-us-Saliheen Hadith Collection' })).toHaveClass('subpage-view');
    expect(await screen.findByText(/The deeds are considered by the intentions/i)).toBeInTheDocument();

    const explainBtn = await screen.findByRole('button', { name: /Toggle explanation for hadith 1/i });
    expect(explainBtn.querySelector('path')).not.toBeNull();
    fireEvent.click(explainBtn);
    expect(screen.getByText(/Scholarly explanation about sincerity of intention/i)).toBeInTheDocument();
    expect(screen.getByText(/Intention determines the reward of every deed/i)).toBeInTheDocument();
    expect(screen.getByText('HadeethEnc.com')).toBeInTheDocument();

    // Pressing Escape closes the open Explain drawer without closing RiyadPage
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(/Scholarly explanation about sincerity of intention/i)).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();

    // Size toggle cycles S / M / L
    const sizeBtn = screen.getByRole('button', { name: 'Change Riyad text size' });
    expect(sizeBtn).toHaveTextContent('Size: M');
    fireEvent.click(sizeBtn);
    expect(sizeBtn).toHaveTextContent('Size: L');
    fireEvent.click(sizeBtn);
    expect(sizeBtn).toHaveTextContent('Size: S');

    const chapterSelect = screen.getByRole('combobox', { name: 'Filter by chapter' });
    fireEvent.change(chapterSelect, { target: { value: 'Repentance' } });
    expect(screen.queryByText(/The deeds are considered by the intentions/i)).not.toBeInTheDocument();
    expect(screen.getByText(/I seek the forgiveness of Allah/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Save hadith 2/i }));
    expect(screen.getByRole('button', { name: /Saved \(1\)/i })).toBeInTheDocument();

    // Typing #2 + Enter jumps to #riyad:2
    const searchInput = screen.getByRole('searchbox', { name: 'Search Riyad-us-Saliheen hadiths' });
    fireEvent.change(searchInput, { target: { value: '#2' } });
    fireEvent.submit(searchInput.closest('form'));
    expect(window.location.hash).toBe('#riyad:2');
    window.location.hash = '';

    fireEvent.click(screen.getByRole('button', { name: /Back to Mushaf/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    globalThis.fetch = origFetch;
    localStorage.clear();
  });

  it('supports topic chips, multi-word context search across all 1,896 hadiths, and book/chapter matching', async () => {
    localStorage.clear();
    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('riyad/index.json')) {
        return {
          ok: true,
          json: async () => ({
            title: 'Riyad as-Salihin',
            total: 1896,
            books: [
              {
                id: 0,
                ar: 'كتاب المقدمات',
                en: 'The Book of Miscellany',
                count: 1,
                from: 1,
                to: 679,
                chapters: [
                  { title: 'Sincerity and Intentions', from: 1, count: 1 },
                  { title: 'Repentance', from: 2, count: 1 },
                ],
              },
              {
                id: 8,
                ar: 'كتاب الفضائل',
                en: 'The Book of Virtues',
                count: 1,
                from: 991,
                to: 1267,
                chapters: [{ title: 'Excellence of Good Deeds', from: 991, count: 1 }],
              },
            ],
          }),
        };
      }
      if (String(url).includes('riyad/0.json')) {
        return {
          ok: true,
          json: async () => [
            { n: 1, c: 0, ch: 'Sincerity and Intentions', ar: 'إنما الأعمال بالنيات', nar: "'Umar:", en: 'The deeds are considered by the intentions.' },
            { n: 2, c: 0, ch: 'Repentance', ar: 'إني لأستغفر الله', nar: 'Abu Hurairah:', en: 'I seek the forgiveness of Allah.' },
          ],
        };
      }
      if (String(url).includes('riyad/search.json')) {
        return {
          ok: true,
          json: async () => ({
            chapters: ['Sincerity and Intentions', 'Excellence of Good Deeds'],
            rows: [
              [1, 0, 0, "'Umar:", 'The deeds are considered by the intentions.', 'إنما الأعمال بالنيات'],
              [1050, 8, 1, 'Abu Dharr:', 'Your smiling at your brother is an act of charity.', 'تبسمك في وجه أخيك صدقة'],
            ],
          }),
        };
      }
      return { ok: true, json: async () => [] };
    });

    const { container } = render(<RiyadPage open onClose={vi.fn()} activeFontFamily="serif" />);
    expect(await screen.findByText(/The deeds are considered by the intentions/i)).toBeInTheDocument();

    // Multi-word context search across all 1,896 hadiths automatically (compact { chapters, rows })
    const searchBox = screen.getByRole('searchbox', { name: 'Search Riyad-us-Saliheen hadiths' });
    fireEvent.change(searchBox, { target: { value: 'smiling charity' } });
    expect(await screen.findByText(/1 matching hadith across all 20 books/i)).toBeInTheDocument();
    expect(container.querySelectorAll('mark.search-hit').length).toBe(2);

    // Arabic search highlights matched Arabic span
    fireEvent.change(searchBox, { target: { value: 'تبسمك' } });
    expect(await screen.findByText(/1 matching hadith across all 20 books/i)).toBeInTheDocument();
    expect(container.querySelector('.riyad-arabic mark.search-hit')?.textContent).toBe('تبسمك');

    // Book title and chapter title matching
    fireEvent.change(searchBox, { target: { value: 'virtues' } });
    expect(await screen.findByText('Matching Books')).toBeInTheDocument();

    fireEvent.change(searchBox, { target: { value: 'good deeds' } });
    expect(await screen.findByText('Matching Chapters / Topics')).toBeInTheDocument();

    // Clicking Topics expands topic chips, then clicking one fills and runs global search
    fireEvent.click(screen.getByRole('button', { name: /Topics/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Charity & Giving' }));
    expect(searchBox).toHaveValue('charity');

    // Respect activeChapter when searching in "This Book Only" mode
    fireEvent.change(searchBox, { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'All 1,896 Hadiths' }));
    expect(screen.getByRole('button', { name: 'This Book Only' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by chapter' }), {
      target: { value: 'Sincerity and Intentions' },
    });
    fireEvent.change(searchBox, { target: { value: 'forgiveness' } });
    expect(screen.getByText(/No matching hadiths found/i)).toBeInTheDocument();

    globalThis.fetch = origFetch;
    localStorage.clear();
  });

  it('deep-links #riyad:2 to Book 0 and scrolls hadith #2 into view', async () => {
    localStorage.clear();
    window.location.hash = '#riyad:2';
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;
    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('riyad/index.json')) {
        return {
          ok: true,
          json: async () => ({
            title: 'Riyad as-Salihin',
            total: 1896,
            books: [
              { id: 0, ar: 'كتاب المقدمات', en: 'The Book of Miscellany', count: 2, from: 1, to: 679, chapters: [] },
              { id: 1, ar: 'كتاب الأدب', en: 'The Book of Good Manners', count: 1, from: 680, to: 726, chapters: [] },
            ],
          }),
        };
      }
      if (String(url).includes('riyad/0.json')) {
        return {
          ok: true,
          json: async () => [
            { n: 1, c: 0, ch: 'Sincerity', ar: 'إنما الأعمال بالنيات', nar: "'Umar:", en: 'Intentions.' },
            { n: 2, c: 0, ch: 'Repentance', ar: 'إني لأستغفر الله', nar: 'Abu Hurairah:', en: 'Repentance.' },
          ],
        };
      }
      if (String(url).includes('riyad/1.json')) {
        return {
          ok: true,
          json: async () => [
            { n: 680, c: 1, ch: 'Modesty', ar: 'إن الحياء من الإيمان', nar: "Ibn 'Umar:", en: 'Modesty.' },
          ],
        };
      }
      return { ok: true, json: async () => [] };
    });

    render(<RiyadPage open onClose={vi.fn()} activeFontFamily="serif" />);
    expect(await screen.findByText('Hadith #2')).toBeInTheDocument();
    await waitFor(() => {
      expect(scrollSpy).toHaveBeenCalled();
    });

    fireEvent.change(screen.getByRole('combobox', { name: 'Select Riyad-us-Saliheen book' }), {
      target: { value: '1' },
    });
    expect(await screen.findByText('Hadith #680')).toBeInTheDocument();
    expect(window.location.hash).toBe('#riyad');

    window.location.hash = '';
    globalThis.fetch = origFetch;
    localStorage.clear();
  });

  it('splits long single-block English hadiths into multiple readable paragraphs', async () => {
    localStorage.clear();
    const longEn =
      'One day the Prophet (ﷺ) sat with his Companions and reminded them to be steadfast in faith and kind to neighbors. ' +
      'He explained that sincerity in every small action elevates a believer far above outward appearances. ' +
      'Then a man stood up and asked which deeds are most beloved to Allah in times of ease and hardship. ' +
      'The Messenger of Allah (ﷺ) answered that consistent good deeds, truthful speech, and patience with family bring lasting peace. ' +
      'Another narration adds that whoever conceals the faults of a fellow believer will have their own faults concealed on the Day of Resurrection.';

    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (url) => {
      if (String(url).includes('riyad/index.json')) {
        return {
          ok: true,
          json: async () => ({
            title: 'Riyad as-Salihin',
            total: 1,
            books: [{ id: 0, ar: 'كتاب المقدمات', en: 'The Book of Miscellany', count: 1, from: 1, to: 1, chapters: [] }],
          }),
        };
      }
      if (String(url).includes('riyad/0.json')) {
        return {
          ok: true,
          json: async () => [{ n: 1, c: 0, ch: 'Sincerity', ar: '', nar: 'Abu Hurairah:', en: longEn }],
        };
      }
      return { ok: true, json: async () => ({}) };
    });

    const { container } = render(<RiyadPage open onClose={vi.fn()} activeFontFamily="serif" />);
    expect(await screen.findByText(/One day the Prophet/i)).toBeInTheDocument();
    const paragraphs = container.querySelectorAll('.verse-full-translation p.tr-line');
    expect(paragraphs.length).toBeGreaterThanOrEqual(2);
    expect([...paragraphs].map((p) => p.textContent).join(' ')).toContain('concealed on the Day of Resurrection');

    globalThis.fetch = origFetch;
    localStorage.clear();
  });
});
