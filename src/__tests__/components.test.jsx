import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { HelpModal } from '../components/HelpModal';
import { MiniPlayer } from '../components/MiniPlayer';
import { OptionsPanel } from '../components/OptionsPanel';
import { RichSelect } from '../components/RichSelect';
import { SearchModal } from '../components/SearchModal';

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
});

describe('HelpModal (Live Guide page)', () => {
  it('renders as a full-page subpage-view with Back to Mushaf button', () => {
    const onClose = vi.fn();
    render(<HelpModal open onClose={onClose} activeFontFamily="serif" />);
    expect(screen.getByRole('region', { name: 'User Guide, Tajweed, and Shortcuts' })).toHaveClass('subpage-view');
    fireEvent.click(screen.getByRole('button', { name: /Back to Mushaf/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
