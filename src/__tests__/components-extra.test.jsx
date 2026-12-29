import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { LearnModal } from '../components/LearnModal';
import { MiniPlayer } from '../components/MiniPlayer';
import { MushafFlowView } from '../components/MushafFlowView';
import { OptionsPanel } from '../components/OptionsPanel';
import { RichSelect } from '../components/RichSelect';
import { SearchModal } from '../components/SearchModal';
import { Sidebar } from '../components/Sidebar';
import { SurahInfoCard } from '../components/SurahInfoCard';
import { VerseCard } from '../components/VerseCard';
import { WordLookupBar } from '../components/WordLookupBar';

describe('Wave 1: ErrorBoundary reload & reset actions', () => {
  it('calls window.location.reload on Reload and Reset & Reload', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const reloadMock = vi.fn();
    const origLocation = window.location;
    delete window.location;
    window.location = { ...origLocation, reload: reloadMock };

    function Bomb() {
      throw new Error('');
    }
    localStorage.setItem('quran_tmp_err', '1');
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>
    );
    expect(screen.getByText('An unexpected rendering error occurred.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reload Page' }));
    fireEvent.click(screen.getByRole('button', { name: /Reset Settings/i }));
    expect(reloadMock).toHaveBeenCalledTimes(2);
    expect(localStorage.getItem('quran_tmp_err')).toBeNull();

    window.location = origLocation;
    consoleSpy.mockRestore();
  });
});

describe('Wave 1: RichSelect keyboard & outside click', () => {
  it('handles Home, End, Escape, Tab, and outside mousedown', () => {
    const onChange = vi.fn();
    render(
      <div>
        <span data-testid="outside">Outside</span>
        <RichSelect
          value="a"
          onChange={onChange}
          ariaLabel="Font"
          options={[
            { id: 'a', label: 'Alpha', sub: 'First' },
            { id: 'b', label: 'Beta', sub: 'Second' },
            { id: 'c', label: 'Gamma', sub: 'Third' },
          ]}
        />
      </div>
    );
    const trigger = screen.getByRole('button', { name: 'Font' });
    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'End' });
    expect(document.activeElement).toHaveTextContent('Gamma');
    fireEvent.keyDown(document, { key: 'Home' });
    expect(document.activeElement).toHaveTextContent('Alpha');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent.mouseDown(screen.getByTestId('outside'));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

describe('Wave 1: MiniPlayer full controls', () => {
  it('renders buffering, scrubber, repeat, abLoop, sleep timer, and triggers callbacks', () => {
    const handlers = {
      onClearAbLoop: vi.fn(),
      onTogglePause: vi.fn(),
      onPrevAyah: vi.fn(),
      onNextAyah: vi.fn(),
      onPreviewReciter: vi.fn(),
      onFocusActive: vi.fn(),
      onRewind10: vi.fn(),
      onSeek: vi.fn(),
      onCycleSpeed: vi.fn(),
      onCycleRepeat: vi.fn(),
      onStop: vi.fn(),
    };
    const { rerender } = render(
      <MiniPlayer
        playingKey="ayah:1:1"
        audioPaused={false}
        audioBuffering
        reciter="alafasy"
        activeAudioWord={{ s: 1, n: 1 }}
        audioProgress={{ current: 12, duration: 45 }}
        sleepMode="surah"
        playbackRate={1.25}
        repeatMode={0}
        abLoop={{ active: true, from: 1, to: 4 }}
        {...handlers}
      />
    );
    expect(screen.getByText('1:1')).toBeInTheDocument();
    expect(screen.getByText('⏱End')).toBeInTheDocument();
    expect(screen.getByText('0:12/0:45')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Previous ayah' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next ayah' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Preview reciter' }), {
      target: { value: 'husary' },
    });
    fireEvent.click(screen.getByRole('button', { name: '-10s' }));
    fireEvent.change(screen.getByRole('slider', { name: 'Seek audio position' }), {
      target: { value: '20' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Focus current recited word' }));
    fireEvent.click(screen.getByRole('button', { name: 'Playback speed 1.25x' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ayah repeat infinite' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear A-B loop 1 to 4' }));
    fireEvent.click(screen.getByRole('button', { name: 'Stop audio playback' }));

    expect(handlers.onPrevAyah).toHaveBeenCalled();
    expect(handlers.onNextAyah).toHaveBeenCalled();
    expect(handlers.onPreviewReciter).toHaveBeenCalledWith('husary');
    expect(handlers.onRewind10).toHaveBeenCalled();
    expect(handlers.onSeek).toHaveBeenCalledWith(20);
    expect(handlers.onFocusActive).toHaveBeenCalled();
    expect(handlers.onCycleSpeed).toHaveBeenCalled();
    expect(handlers.onCycleRepeat).toHaveBeenCalled();
    expect(handlers.onClearAbLoop).toHaveBeenCalled();
    expect(handlers.onStop).toHaveBeenCalled();

    rerender(
      <MiniPlayer
        playingKey="word:1-1-1"
        audioPaused
        audioBuffering={false}
        reciter="alafasy"
        activeAudioWord={null}
        audioProgress={{ current: 0, duration: 0 }}
        sleepMode="15"
        playbackRate={1}
        repeatMode={3}
        abLoop={null}
        {...handlers}
      />
    );
    expect(screen.getByText('1-1-1 (Paused)')).toBeInTheDocument();
    expect(screen.getByText('⏱15m')).toBeInTheDocument();
  });
});

describe('Wave 1: SurahInfoCard', () => {
  it('renders stats, toggles full background, and closes', () => {
    const onToggleExpanded = vi.fn();
    const onClose = vi.fn();
    const { container, rerender } = render(
      <SurahInfoCard
        surahInfo={null}
        verses={[]}
        surahWordCount={0}
        currentChapter={{ revOrder: 5 }}
        infoExpanded={false}
        onToggleExpanded={onToggleExpanded}
        onClose={onClose}
      />
    );
    expect(container.firstChild).toBeNull();

    rerender(
      <SurahInfoCard
        surahInfo={{ short: 'Opening chapter', text: 'Para 1\n\nPara 2', source: 'Ibn Kathir' }}
        verses={[{ j: 1 }, { j: 2 }]}
        surahWordCount={29}
        currentChapter={{ revOrder: 5 }}
        infoExpanded
        onToggleExpanded={onToggleExpanded}
        onClose={onClose}
      />
    );
    expect(screen.getByText('· Juz 1–2')).toBeInTheDocument();
    expect(screen.getByText('Para 2')).toBeInTheDocument();
    expect(screen.getByText('Source: Ibn Kathir')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Show summary only' }));
    expect(onToggleExpanded).toHaveBeenCalled();
    fireEvent.click(screen.getByTitle('Close historical context'));
    expect(onClose).toHaveBeenCalled();
  });
});

describe('Wave 1: WordLookupBar', () => {
  it('plays word audio, opens root, closes, and handles scroll/resize sync', async () => {
    const onPlayAudio = vi.fn();
    const onOpenRoot = vi.fn();
    const onClose = vi.fn();

    const inspectedEl = document.createElement('span');
    inspectedEl.className = 'inline-word inspected';
    inspectedEl.getBoundingClientRect = () => ({ left: 100, width: 40, top: 200, bottom: 220 });
    document.body.appendChild(inspectedEl);

    const origRaf = window.requestAnimationFrame;
    window.requestAnimationFrame = (cb) => setTimeout(cb, 0);

    const { rerender } = render(
      <WordLookupBar
        inspectedWord={{
          key: '1-1-1',
          ref: '1:1',
          surah: 1,
          ayah: 1,
          wordPos: 1,
          arabic: 'بِسْمِ',
          translit: 'bismi',
          written: 'bismi',
          meaning: 'In the name',
          root: 'س م و',
          rawRoot: 'سمو',
          pos: { left: 120, top: 190, above: true },
        }}
        playingKey=""
        activeFontFamily="serif"
        onPlayAudio={onPlayAudio}
        onOpenRoot={onOpenRoot}
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Play word pronunciation' }));
    expect(onPlayAudio).toHaveBeenCalledWith(
      'word:1-1-1',
      'https://audio.qurancdn.com/wbw/001_001_001.mp3'
    );
    fireEvent.click(screen.getByTitle(/Explore other verses/i));
    expect(onOpenRoot).toHaveBeenCalledWith('سمو');

    fireEvent.scroll(window);
    await new Promise((r) => setTimeout(r, 10));
    expect(onClose).not.toHaveBeenCalled();

    inspectedEl.getBoundingClientRect = () => ({ left: 100, width: 40, top: 10, bottom: 20 });
    fireEvent.resize(window);
    await new Promise((r) => setTimeout(r, 10));
    expect(onClose).toHaveBeenCalled();

    rerender(
      <WordLookupBar
        inspectedWord={null}
        playingKey=""
        activeFontFamily="serif"
        onPlayAudio={onPlayAudio}
        onOpenRoot={onOpenRoot}
        onClose={onClose}
      />
    );

    document.body.removeChild(inspectedEl);
    window.requestAnimationFrame = origRaf;
  });
});

describe('Wave 1: MushafFlowView', () => {
  it('renders headers, tajweed/stripped words, and handles click/keyboard inspection', () => {
    const onInspectInlineWord = vi.fn();
    const chapterMap = new Map([
      [1, { id: 1, arabic: 'الفاتحة', bismillahPre: true }],
    ]);
    const verses = [
      {
        n: 1,
        j: 1,
        p: 1,
        _s: 1,
        _showHeader: true,
        w: [
          { u: 'بِسْمِ', tj: '<rule class=ham_wasl>بِسْمِ</rule>' },
          { u: 'ٱللَّهِ' },
        ],
      },
    ];
    const { rerender } = render(
      <MushafFlowView
        displayedVerses={verses}
        surahId={1}
        chapterMap={chapterMap}
        activeScript={{ key: 'u', bismillah: 'بِسْمِ ٱللَّهِ' }}
        activeFontFamily="serif"
        arabicFontSize="28px"
        arabicLineHeight={2}
        showTashkeel
        showTajweed
        scriptType="uthmani"
        peekWordKey={null}
        inspectedWord={{ surah: 1, ayah: 1, wordPos: 1 }}
        activeAudioWord={{ s: 1, n: 1, pos: 2 }}
        onInspectInlineWord={onInspectInlineWord}
      />
    );
    const wordButtons = screen.getAllByRole('button');
    fireEvent.click(wordButtons[0]);
    fireEvent.keyDown(wordButtons[1], { key: 'Enter' });
    fireEvent.keyDown(wordButtons[1], { key: ' ' });
    expect(onInspectInlineWord).toHaveBeenCalledTimes(3);

    rerender(
      <MushafFlowView
        displayedVerses={verses}
        surahId={1}
        chapterMap={chapterMap}
        activeScript={{ key: 'u', bismillah: 'بِسْمِ ٱللَّهِ' }}
        activeFontFamily="serif"
        arabicFontSize="28px"
        arabicLineHeight={2}
        showTashkeel={false}
        showTajweed={false}
        scriptType="imlaei"
        peekWordKey="1-1-0"
        inspectedWord={null}
        activeAudioWord={null}
        onInspectInlineWord={onInspectInlineWord}
      />
    );
    expect(screen.getByText('بِسْمِ')).toBeInTheDocument();
  });
});

describe('Wave 1: SearchModal quick-jumps & results', () => {
  it('renders famous surahs, sajdah, prophets quick-jumps and search results', () => {
    const onClose = vi.fn();
    const onSelectSurah = vi.fn();
    const chapterMap = new Map([[1, { id: 1, name: 'Al-Fatihah' }]]);

    const { rerender } = render(
      <SearchModal
        open
        onClose={onClose}
        fullQuery=""
        setFullQuery={vi.fn()}
        directJumpMatch={null}
        searchLoading={false}
        searchError={null}
        fullSearchResults={[]}
        fullSearchTotal={0}
        searchScope="all"
        setSearchScope={vi.fn()}
        searchScopeSurahName="Al-Fatihah"
        searchMode="all"
        chapterMap={chapterMap}
        onSelectSurah={onSelectSurah}
        onQuickLookup={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Al-Kahf (18)' }));
    expect(onSelectSurah).toHaveBeenCalledWith(18, 1);

    fireEvent.click(screen.getByRole('button', { name: /۩ 32:15/i }));
    expect(onSelectSurah).toHaveBeenCalledWith(32, 15);

    fireEvent.click(screen.getByRole('button', { name: /Mūsā \(20:9\)/i }));
    expect(onSelectSurah).toHaveBeenCalled();

    rerender(
      <SearchModal
        open
        onClose={onClose}
        fullQuery="mercy"
        setFullQuery={vi.fn()}
        directJumpMatch={null}
        searchLoading={false}
        searchError={null}
        fullSearchResults={[
          { s: 1, n: 1, ar: 'بِسْمِ اللَّهِ', tr: 'In the name of Allah', matchedWord: 'اللَّهِ' },
        ]}
        fullSearchTotal={25}
        searchScope="all"
        setSearchScope={vi.fn()}
        searchScopeSurahName="Al-Fatihah"
        searchMode="all"
        chapterMap={chapterMap}
        onSelectSurah={onSelectSurah}
        onQuickLookup={vi.fn()}
      />
    );
    expect(screen.getByText('Showing top 1 of 25 matches')).toBeInTheDocument();
    fireEvent.click(screen.getByText(/1:1 · Al-Fatihah/i));
    expect(onSelectSurah).toHaveBeenCalledWith(1, 1);
  });
});

describe('Wave 2: OptionsPanel full tabs & backup import', () => {
  const baseOptionsProps = {
    open: true,
    onClose: vi.fn(),
    optTab: 'appearance',
    setOptTab: vi.fn(),
    scriptType: 'uthmani',
    onChangeScriptType: vi.fn(),
    arabicFont: 'amiri',
    onChangeArabicFont: vi.fn(),
    arabicRem: 1.8,
    onChangeArabicRem: vi.fn(),
    arabicLineHeight: 2.1,
    onChangeArabicLineHeight: vi.fn(),
    showTajweed: true,
    showTashkeel: true,
    reciter: 'alafasy',
    onChangeReciter: vi.fn(),
    playbackRate: 1,
    onChangePlaybackRate: vi.fn(),
    repeatMode: 1,
    onCycleRepeat: vi.fn(),
    recitePauseSec: 0,
    onChangeRecitePauseSec: vi.fn(),
    abLoop: { from: 1, to: 3, active: false },
    onChangeAbLoop: vi.fn(),
    onStartAbLoop: vi.fn(),
    totalVerses: 7,
    autoAdvance: false,
    onToggleAutoAdvance: vi.fn(),
    sleepMode: 'off',
    onChangeSleepMode: vi.fn(),
    splitView: false,
    wordByWord: false,
    singleVerseMode: false,
    onToggleSplitView: vi.fn(),
    focusMode: false,
    onToggleFocusMode: vi.fn(),
    connectedTranslit: false,
    onToggleConnectedTranslit: vi.fn(),
    autoScrollSpeed: 'off',
    onChangeAutoScrollSpeed: vi.fn(),
    offlineStatus: 'idle',
    offlineProgress: { done: 0, total: 10 },
    onDownloadOffline: vi.fn(),
    printMode: 'standard',
    onChangePrintMode: vi.fn(),
    onResetDefaults: vi.fn(),
  };

  it('handles appearance sliders, audio controls, and more/import backup flows', async () => {
    render(<OptionsPanel {...baseOptionsProps} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Appearance' }));
    expect(screen.getByLabelText('Tajweed color legend')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Arabic font size'), { target: { value: '2.2' } });
    fireEvent.change(screen.getByLabelText('Arabic line spacing'), { target: { value: '2.4' } });
    expect(baseOptionsProps.onChangeArabicRem).toHaveBeenCalledWith(2.2);
    expect(baseOptionsProps.onChangeArabicLineHeight).toHaveBeenCalledWith(2.4);

    fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
    fireEvent.change(screen.getByLabelText('Repeat-after-reciter pause'), { target: { value: '4' } });
    expect(baseOptionsProps.onChangeRecitePauseSec).toHaveBeenCalledWith(4);
    fireEvent.change(screen.getByLabelText('A-B loop start ayah'), { target: { value: '2' } });
    expect(baseOptionsProps.onChangeAbLoop).toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Loop' }));
    expect(baseOptionsProps.onStartAbLoop).toHaveBeenCalledWith(1, 3);
    fireEvent.click(screen.getByRole('button', { name: 'Auto-Next' }));
    expect(baseOptionsProps.onToggleAutoAdvance).toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Sleep timer'), { target: { value: '15' } });
    expect(baseOptionsProps.onChangeSleepMode).toHaveBeenCalledWith('15');

    fireEvent.click(screen.getByRole('tab', { name: 'More' }));
    fireEvent.click(screen.getByRole('button', { name: /Focus Mode/i }));
    fireEvent.click(screen.getByRole('button', { name: /Connected/i }));
    fireEvent.change(screen.getByLabelText('Silent auto-scroll speed'), { target: { value: 'slow' } });
    fireEvent.change(screen.getByLabelText('Print layout preset'), { target: { value: 'compact' } });
    expect(baseOptionsProps.onToggleFocusMode).toHaveBeenCalled();
    expect(baseOptionsProps.onToggleConnectedTranslit).toHaveBeenCalled();
    expect(baseOptionsProps.onChangeAutoScrollSpeed).toHaveBeenCalledWith('slow');
    expect(baseOptionsProps.onChangePrintMode).toHaveBeenCalledWith('compact');

    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    fireEvent.click(screen.getByTitle(/Print current surah/i));
    expect(printSpy).toHaveBeenCalled();
    printSpy.mockRestore();

    const reloadMock = vi.fn();
    const origLocation = window.location;
    delete window.location;
    window.location = { ...origLocation, reload: reloadMock };

    const input = screen.getByLabelText('Import backup JSON file');
    const badFile = new File(['not-json'], 'bad.json', { type: 'application/json' });
    fireEvent.change(input, { target: { files: [badFile] } });
    await waitFor(() => expect(screen.getByText('Invalid JSON backup file.')).toBeInTheDocument());

    const emptyFile = new File(['{"other":"1"}'], 'empty.json', { type: 'application/json' });
    fireEvent.change(input, { target: { files: [emptyFile] } });
    await waitFor(() =>
      expect(screen.getByText('No valid mushaf.ca settings found in file.')).toBeInTheDocument()
    );

    const goodFile = new File(['{"quran_theme":"dark"}'], 'good.json', { type: 'application/json' });
    fireEvent.change(input, { target: { files: [goodFile] } });
    await waitFor(() => expect(screen.getByText(/Restored 1 entries/i)).toBeInTheDocument());

    window.location = origLocation;
  });
});

describe('Wave 2: Sidebar passages tab', () => {
  it('filters and jumps to passages, sajdah verses, and prophets', () => {
    const onSelectSurah = vi.fn();
    const chapters = [
      { id: 1, name: 'Al-Fatihah', arabic: 'الفاتحة', count: 7, meaning: 'The Opening' },
      { id: 32, name: 'As-Sajdah', arabic: 'السجدة', count: 30, meaning: 'The Prostration' },
    ];
    const chapterMap = new Map(chapters.map((c) => [c.id, c]));
    render(
      <Sidebar
        open
        onClose={vi.fn()}
        navMode="passages"
        setNavMode={vi.fn()}
        search=""
        setSearch={vi.fn()}
        surahId={1}
        chapters={chapters}
        filteredChapters={chapters}
        chapterMap={chapterMap}
        readSet={new Set([1])}
        bookmarks={[]}
        notes={{}}
        activeJuz={1}
        activePage={1}
        onSelectSurah={onSelectSurah}
        onSelectJuz={vi.fn()}
        onSelectPage={vi.fn()}
      />
    );
    fireEvent.click(screen.getByTitle(/Jump to Sajdah verse 32:15/i));
    expect(onSelectSurah).toHaveBeenCalledWith(32, 15);
    fireEvent.click(screen.getByTitle(/Jump to Mūsā/i));
    expect(onSelectSurah).toHaveBeenCalled();
  });
});

describe('Wave 2: VerseCard tafsir, notes, and share range', () => {
  it('handles tafsir navigation/copy/size, note save/delete/export, and range copy', async () => {
    const onToggleTafsir = vi.fn();
    const onStepTafsir = vi.fn();
    const onSetTafsirSource = vi.fn();
    const onCycleTafsirSize = vi.fn();
    const onToggleNote = vi.fn();
    const onSaveNote = vi.fn();
    const onExportNotes = vi.fn();
    const onCopyRange = vi.fn();
    const onCopyAyah = vi.fn();
    const onToggleShare = vi.fn();

    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    const verse = {
      n: 2,
      j: 1,
      p: 1,
      tr: 'Praise be to Allah',
      w: [{ u: 'ٱلْحَمْدُ', tr: 'Praise', t: 'al-hamdu', root: 'حمد' }],
    };

    const { rerender } = render(
      <VerseCard
        verse={verse}
        surahId={1}
        chName="Al-Fatihah"
        totalVerses={7}
        activeScript={{ key: 'u' }}
        activeFontFamily="serif"
        scale={{ arabic: '28px', translit: '0.85rem', meaning: '0.8rem' }}
        arabicFontSize="28px"
        arabicLineHeight={2}
        showTashkeel
        showTajweed={false}
        scriptType="uthmani"
        wordByWord
        showWordTrans
        showVerseTrans
        translationSource="both"
        altTrText="All praise is for Allah"
        connectedTranslit={false}
        hifzMode={false}
        focusMode={false}
        isFocusedAyah={false}
        isBookmarked={false}
        noteText="My note"
        tafsirText={'Para 1\n\nPara 2'}
        tafsirSource="169"
        tafsirSize="md"
        isTafsirOpen
        isNoteOpen={false}
        isShareOpen={false}
        isPlayingThisAyah={false}
        isCopied={false}
        copiedMode={null}
        activeAudioWord={null}
        inspectedWord={null}
        peekWordKey={null}
        onInspectWord={vi.fn()}
        onPlayAyah={vi.fn()}
        onPlayFromHere={vi.fn()}
        onStopAudio={vi.fn()}
        onToggleTafsir={onToggleTafsir}
        onStepTafsir={onStepTafsir}
        onSetTafsirSource={onSetTafsirSource}
        onCycleTafsirSize={onCycleTafsirSize}
        onToggleBookmark={vi.fn()}
        onToggleNote={onToggleNote}
        onSaveNote={onSaveNote}
        onExportNotes={onExportNotes}
        onToggleShare={onToggleShare}
        onCopyAyah={onCopyAyah}
        onCopyRange={onCopyRange}
        onDownloadCard={vi.fn()}
      />
    );

    expect(screen.getByText('Saheeh Intl')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Previous ayah Tafsīr' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next ayah Tafsīr' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tazkirul' }));
    fireEvent.click(screen.getByTitle(/Change Tafsīr text size/i));
    fireEvent.click(screen.getByTitle(/Copy Arabic, translation, and Tafsīr/i));
    expect(onStepTafsir).toHaveBeenCalledWith(2, -1);
    expect(onStepTafsir).toHaveBeenCalledWith(2, 1);
    expect(onSetTafsirSource).toHaveBeenCalledWith('817');
    expect(onCycleTafsirSize).toHaveBeenCalled();

    rerender(
      <VerseCard
        verse={verse}
        surahId={1}
        chName="Al-Fatihah"
        totalVerses={7}
        activeScript={{ key: 'u' }}
        activeFontFamily="serif"
        scale={{ arabic: '28px', translit: '0.85rem', meaning: '0.8rem' }}
        arabicFontSize="28px"
        arabicLineHeight={2}
        showTashkeel
        showTajweed={false}
        scriptType="uthmani"
        wordByWord
        showWordTrans
        showVerseTrans
        translationSource="saheeh"
        altTrText={null}
        connectedTranslit={false}
        hifzMode={false}
        focusMode={false}
        isFocusedAyah={false}
        isBookmarked={false}
        noteText="My note"
        tafsirText={null}
        tafsirSource="169"
        tafsirSize="md"
        isTafsirOpen={false}
        isNoteOpen
        isShareOpen
        isPlayingThisAyah={false}
        isCopied={false}
        copiedMode={null}
        activeAudioWord={null}
        inspectedWord={null}
        peekWordKey={null}
        onInspectWord={vi.fn()}
        onPlayAyah={vi.fn()}
        onPlayFromHere={vi.fn()}
        onStopAudio={vi.fn()}
        onToggleTafsir={onToggleTafsir}
        onStepTafsir={onStepTafsir}
        onSetTafsirSource={onSetTafsirSource}
        onCycleTafsirSize={onCycleTafsirSize}
        onToggleBookmark={vi.fn()}
        onToggleNote={onToggleNote}
        onSaveNote={onSaveNote}
        onExportNotes={onExportNotes}
        onToggleShare={onToggleShare}
        onCopyAyah={onCopyAyah}
        onCopyRange={onCopyRange}
        onDownloadCard={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    fireEvent.click(screen.getByRole('button', { name: 'Export .md' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close note' }));
    expect(onSaveNote).toHaveBeenCalledTimes(2);
    expect(onExportNotes).toHaveBeenCalled();
    expect(onToggleNote).toHaveBeenCalledWith(null);

    fireEvent.click(screen.getByRole('button', { name: 'Copy Quote + Link' }));
    expect(onCopyAyah).toHaveBeenCalledWith(verse, true, 1);
  });
});

describe('Wave 2: LearnModal Audio Quiz & Sun/Moon Sorter', () => {
  it('runs the word audio quiz and sun/moon sorter', () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
    render(<LearnModal open onClose={vi.fn()} activeFontFamily="serif" />);
    fireEvent.click(screen.getByRole('tab', { name: /3\. Read Real Words/i }));
    fireEvent.click(screen.getByRole('button', { name: /Audio Quiz/i }));
    expect(screen.getByRole('button', { name: /Hear Word Again/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '6 Choices' }));
    fireEvent.click(screen.getByRole('button', { name: /Next Word/i }));

    fireEvent.click(screen.getByRole('tab', { name: /4\. Tajweed & Rules/i }));
    fireEvent.click(screen.getByRole('button', { name: /Sun Letter/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next Word/i }));
    expect(screen.getByText(/Sun vs\. Moon Letter Sorter/i)).toBeInTheDocument();
    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });
});

describe('Wave 5: LearnModal alphabet/vowels/words, SearchModal keyboard/states, and VerseCard hifz', () => {
  it('clicks alphabet letters, vowel cards, and word cards in LearnModal', () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});

    render(<LearnModal open onClose={vi.fn()} activeFontFamily="serif" />);
    // Tab 1: Alphabet letter button
    const letterBtns = document.querySelectorAll('.learn-letter-card');
    if (letterBtns.length > 0) fireEvent.click(letterBtns[0]);

    // Tab 2: Vowels
    fireEvent.click(screen.getByRole('tab', { name: /2\. Vowels & Tashkeel/i }));
    const vowelBtns = document.querySelectorAll('.learn-vowel-card');
    if (vowelBtns.length > 0) fireEvent.click(vowelBtns[0]);

    // Tab 3: Short words (non-quiz)
    fireEvent.click(screen.getByRole('tab', { name: /3\. Read Real Words/i }));
    const wordBtns = document.querySelectorAll('.learn-word-card');
    if (wordBtns.length > 0) fireEvent.click(wordBtns[0]);

    // Tab 4: Tajweed spotter tokens
    fireEvent.click(screen.getByRole('tab', { name: /4\. Tajweed & Rules/i }));
    const ruleBtns = document.querySelectorAll('.tajweed-spotter-verse button, .tajweed-rule-chip');
    if (ruleBtns.length > 0) fireEvent.click(ruleBtns[0]);

    playSpy.mockRestore();
    pauseSpy.mockRestore();
  });

  it('handles SearchModal loading, error, directJumpMatch, and Arrow/Enter keyboard navigation', () => {
    const onClose = vi.fn();
    const onSelectSurah = vi.fn();
    const onRandomAyah = vi.fn();
    const chapterMap = new Map([[2, { id: 2, name: 'Al-Baqarah' }]]);

    const { rerender } = render(
      <SearchModal
        open
        onClose={onClose}
        fullQuery="2:255"
        onChangeQuery={vi.fn()}
        directJumpMatch={{ s: 2, n: 255, ch: { id: 2, name: 'Al-Baqarah', meaning: 'The Cow' } }}
        searchLoading
        searchError={null}
        fullSearchResults={[]}
        fullSearchTotal={0}
        chapterMap={chapterMap}
        onSelectSurah={onSelectSurah}
        onRandomAyah={onRandomAyah}
      />
    );
    expect(screen.getByText(/Loading/i)).toBeInTheDocument();

    rerender(
      <SearchModal
        open
        onClose={onClose}
        fullQuery="mercy"
        onChangeQuery={vi.fn()}
        directJumpMatch={null}
        searchLoading={false}
        searchError="Search failed"
        fullSearchResults={[
          { s: 2, n: 255, ar: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ', tr: 'Allah - there is no deity except Him' },
        ]}
        fullSearchTotal={1}
        chapterMap={chapterMap}
        onSelectSurah={onSelectSurah}
        onRandomAyah={onRandomAyah}
      />
    );
    expect(screen.getByText('Search failed')).toBeInTheDocument();
    const input = screen.getByPlaceholderText(/Search English, Arabic/i);
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'ArrowUp' });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onSelectSurah).toHaveBeenCalledWith(2, 255);
  });

  it('renders VerseCard in hifzMode and continuous mode with tashkeel peek & range copy', () => {
    const onCopyRange = vi.fn();
    const onToggleShare = vi.fn();
    const verse = {
      n: 1,
      j: 1,
      p: 1,
      tr: 'In the name of Allah',
      w: [{ u: 'بِسْمِ', r: 'bismi', t: 'In the name' }],
    };
    render(
      <VerseCard
        verse={verse}
        surahId={1}
        chName="Al-Fatihah"
        totalVerses={7}
        activeScript={{ key: 'u' }}
        activeFontFamily="serif"
        scale={{ arabic: '28px', translit: '0.85rem', meaning: '0.8rem' }}
        arabicFontSize="28px"
        arabicLineHeight={2}
        showTashkeel={false}
        showTajweed={false}
        scriptType="uthmani"
        wordByWord={false}
        showWordTrans={false}
        showVerseTrans
        translationSource="saheeh"
        altTrText={null}
        connectedTranslit={false}
        hifzMode
        focusMode={false}
        isFocusedAyah={false}
        isBookmarked={false}
        noteText=""
        tafsirText={null}
        tafsirSource="169"
        tafsirSize="md"
        isTafsirOpen={false}
        isNoteOpen={false}
        isShareOpen
        isPlayingThisAyah={false}
        isCopied={false}
        copiedMode={null}
        activeAudioWord={null}
        inspectedWord={null}
        peekWordKey="1-1-0"
        onInspectWord={vi.fn()}
        onPlayAyah={vi.fn()}
        onPlayFromHere={vi.fn()}
        onStopAudio={vi.fn()}
        onToggleTafsir={vi.fn()}
        onStepTafsir={vi.fn()}
        onSetTafsirSource={vi.fn()}
        onCycleTafsirSize={vi.fn()}
        onToggleBookmark={vi.fn()}
        onToggleNote={vi.fn()}
        onSaveNote={vi.fn()}
        onExportNotes={vi.fn()}
        onToggleShare={onToggleShare}
        onCopyAyah={vi.fn()}
        onCopyRange={onCopyRange}
        onDownloadCard={vi.fn()}
      />
    );
    const rangeForm = document.querySelector('.share-range-row');
    if (rangeForm) fireEvent.submit(rangeForm);
    expect(onCopyRange).toHaveBeenCalled();
  });
});
