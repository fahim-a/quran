import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useBookmarksAndNotes } from '../hooks/useBookmarksAndNotes';
import { useOfflineCache } from '../hooks/useOfflineCache';
import { useQuranAudio } from '../hooks/useQuranAudio';
import { useReaderSettings } from '../hooks/useReaderSettings';

describe('useReaderSettings', () => {
  it('initializes defaults and syncs theme color + overscroll background', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);

    const { result } = renderHook(() => useReaderSettings());
    expect(result.current.theme).toBe('dusk');
    expect(meta.getAttribute('content')).toBe('#1c1814');

    act(() => result.current.setTheme('sepia'));
    expect(meta.getAttribute('content')).toBe('#f4ecd8');
    expect(document.body.style.backgroundColor).toBe('rgb(244, 236, 216)');

    meta.remove();
  });

  it('injects on-demand Google Font stylesheet for Amiri, Noto Naskh, and Nastaliq and persists layer toggles', () => {
    localStorage.clear();
    const { result, unmount } = renderHook(() => useReaderSettings());
    expect(document.getElementById('font-link-amiri')).toBeNull();
    expect(document.getElementById('font-link-noto')).toBeNull();

    act(() => result.current.setArabicFont('amiri'));
    expect(document.getElementById('font-link-amiri')).not.toBeNull();

    act(() => result.current.setArabicFont('noto'));
    expect(document.getElementById('font-link-noto')).not.toBeNull();

    act(() => {
      result.current.setShowVerseTrans(false);
      result.current.setShowTranslit(false);
    });
    unmount();

    const { result: reloaded } = renderHook(() => useReaderSettings());
    expect(reloaded.current.showVerseTrans).toBe(false);
    expect(reloaded.current.showTranslit).toBe(false);
    localStorage.clear();
  });

  it('keeps view modes mutually exclusive and cycles repeat mode cleanly', () => {
    const { result } = renderHook(() => useReaderSettings());

    act(() => result.current.handleSelectViewMode('wbw'));
    expect(result.current.wordByWord).toBe(true);
    expect(result.current.singleVerseMode).toBe(false);
    expect(result.current.pageMode).toBe(false);

    act(() => result.current.handleSelectViewMode('single'));
    expect(result.current.singleVerseMode).toBe(true);
    expect(result.current.pageMode).toBe(false);

    act(() => result.current.handleSelectViewMode('page'));
    expect(result.current.pageMode).toBe(true);
    expect(result.current.singleVerseMode).toBe(false);

    expect(result.current.repeatMode).toBe(1);
    act(() => result.current.cycleRepeatMode());
    expect(result.current.repeatMode).toBe(3);
    act(() => result.current.cycleRepeatMode());
    expect(result.current.repeatMode).toBe(5);
    act(() => result.current.cycleRepeatMode());
    expect(result.current.repeatMode).toBe(0);
    act(() => result.current.cycleRepeatMode());
    expect(result.current.repeatMode).toBe(1);

    act(() => result.current.resetDefaults());
    expect(result.current.theme).toBe('dusk');
    expect(result.current.pageMode).toBe(false);
    expect(result.current.wordByWord).toBe(false);
  });
});

describe('useBookmarksAndNotes', () => {
  it('toggles, renames, and removes bookmarks', () => {
    const chapterMap = new Map([[2, { id: 2, name: 'Al-Baqarah' }]]);
    const { result } = renderHook(() => useBookmarksAndNotes());

    act(() => result.current.toggleBookmark(2, 255, chapterMap));
    expect(result.current.bookmarks).toHaveLength(1);
    expect(result.current.bookmarks[0].label).toBe('Al-Baqarah 2:255');

    act(() => result.current.renameBookmark('2:255', 'Ayat al-Kursi'));
    expect(result.current.bookmarks[0].label).toBe('Ayat al-Kursi');

    act(() => result.current.removeBookmark('2:255'));
    expect(result.current.bookmarks).toHaveLength(0);
  });

  it('saves, trims, deletes study notes and toggles read surahs', () => {
    const { result } = renderHook(() => useBookmarksAndNotes());

    act(() => result.current.handleSaveNote('1:1', '  Opening mercy  '));
    expect(result.current.notesMap['1:1']).toBe('Opening mercy');

    act(() => result.current.handleSaveNote('1:1', '   '));
    expect(result.current.notesMap['1:1']).toBeUndefined();

    act(() => result.current.handleSaveNote('18:10', 'Cave dua'));
    act(() => result.current.deleteNote('18:10'));
    expect(result.current.notesMap['18:10']).toBeUndefined();

    act(() => result.current.toggleSurahRead(1));
    expect(result.current.readSurahs.has(1)).toBe(true);
    act(() => result.current.toggleSurahRead(1));
    expect(result.current.readSurahs.has(1)).toBe(false);
  });
});

describe('useOfflineCache', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('reports error status instead of false ready when network requests fail', async () => {
    localStorage.clear();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Offline'));
    const { result } = renderHook(() => useOfflineCache('alafasy', 'saheeh'));
    expect(result.current.offlineStatus).toBe('idle');

    await act(async () => {
      await result.current.handleDownloadOffline();
    });

    expect(result.current.offlineStatus).toBe('error');
    expect(localStorage.getItem('quran_offline_ready')).toBeNull();
  });

  it('marks ready when all fetches succeed and becomes stale on reciter change', async () => {
    localStorage.clear();
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      type: 'basic',
      text: async () => '',
    });
    const { result, rerender } = renderHook(
      ({ rec, tr }) => useOfflineCache(rec, tr),
      { initialProps: { rec: 'alafasy', tr: 'saheeh' } }
    );

    await act(async () => {
      await result.current.handleDownloadOffline();
    });

    expect(result.current.offlineStatus).toBe('ready');
    rerender({ rec: 'husary', tr: 'saheeh' });
    expect(result.current.offlineStatus).toBe('stale');
  });
});

describe('useQuranAudio', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('plays synced ayah, seeks within ayah bounds, and stops cleanly', async () => {
    let createdAudio = null;
    class FakeAudio {
      constructor(src) {
        this.src = src;
        this.dataset = {};
        this.readyState = 4;
        this.currentTime = 0;
        this.duration = 40;
        this.paused = true;
        this.ended = false;
        this.playbackRate = 1;
        createdAudio = this;
      }
      play() {
        this.paused = false;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
      load() {}
      addEventListener() {}
    }
    vi.stubGlobal('Audio', FakeAudio);
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        url: 'https://example.com/001.mp3',
        t: { 2: [5000, 12000, [[1, 5000, 8000], [2, 8000, 12000]]] },
      }),
    });

    const chapterMap = new Map([[1, { id: 1, name: 'Al-Fatihah', versesCount: 7 }]]);
    const { result } = renderHook(() =>
      useQuranAudio({
        surahId: 1,
        setSurahId: vi.fn(),
        currentChapter: chapterMap.get(1),
        chapterMap,
        versesLength: 7,
        reciter: 'alafasy',
        playbackRate: 1,
        repeatMode: 1,
        recitePauseSec: 0,
        autoAdvance: false,
        abLoop: null,
      })
    );

    await act(async () => {
      await result.current.playSyncedAyah(1, 2);
    });

    expect(result.current.playingKey).toBe('ayah:1:2');
    expect(createdAudio.currentTime).toBe(5);

    act(() => result.current.seekAudio(4));
    expect(createdAudio.currentTime).toBe(9);

    act(() => result.current.rewind10());
    expect(createdAudio.currentTime).toBe(5);

    act(() => result.current.stopAudio());
    expect(result.current.playingKey).toBeNull();
  });

  it('tracks activeAudioWord for empty-segment reciters (Al-Tablawi) and interpolates missing verse timestamps', async () => {
    let createdAudio = null;
    class FakeAudio {
      constructor(src) {
        this.src = src;
        this.dataset = {};
        this.readyState = 4;
        this.currentTime = 0;
        this.duration = 900;
        this.paused = true;
        this.ended = false;
        this.playbackRate = 1;
        createdAudio = this;
      }
      play() {
        this.paused = false;
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
      load() {}
      addEventListener() {}
    }
    vi.stubGlobal('Audio', FakeAudio);
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        url: 'https://example.com/minshawi-32.mp3',
        t: {
          23: [10000, 18000, []],
          // 24 intentionally omitted (like 32:24 in audio-minshawi-mujawwad)
          25: [27000, 35000, []],
        },
      }),
    });

    const chapterMap = new Map([[32, { id: 32, name: 'As-Sajdah', versesCount: 30 }]]);
    const { result } = renderHook(() =>
      useQuranAudio({
        surahId: 32,
        setSurahId: vi.fn(),
        currentChapter: chapterMap.get(32),
        chapterMap,
        versesLength: 30,
        reciter: 'tablawi',
        playbackRate: 1,
        repeatMode: 1,
        recitePauseSec: 0,
        autoAdvance: false,
        abLoop: null,
      })
    );

    // Empty segments on 32:23 still sets activeAudioWord to { s: 32, n: 23, pos: 0 }
    await act(async () => {
      await result.current.playSyncedAyah(32, 23);
    });
    expect(result.current.activeAudioWord).toEqual({ s: 32, n: 23, pos: 0 });

    // Missing 32:24 interpolates [18000, 27000] in chapter MP3 instead of falling back to Alafasy
    await act(async () => {
      await result.current.playSyncedAyah(32, 24);
    });
    expect(createdAudio.src).toBe('https://example.com/minshawi-32.mp3');
    expect(createdAudio.currentTime).toBe(18);
    expect(result.current.activeAudioWord).toEqual({ s: 32, n: 24, pos: 0 });

    // Full-surah seekAudio & rewind10 immediately update audioProgress.current
    await act(async () => {
      await result.current.playFullSurah(32, 23);
    });
    act(() => result.current.seekAudio(25));
    expect(result.current.audioProgress.current).toBe(25);
    act(() => result.current.rewind10());
    expect(result.current.audioProgress.current).toBe(15);

    // Pause / Resume via togglePauseAudio, stepAyahAudio, handlePreviewReciter
    act(() => result.current.togglePauseAudio());
    expect(result.current.audioPaused).toBe(true);
    await act(async () => {
      await result.current.togglePauseAudio();
    });
    expect(result.current.audioPaused).toBe(false);

    act(() => result.current.stepAyahAudio(1));
    expect(result.current.activeAudioWord).toEqual({ s: 32, n: 24, pos: 1 });

    await act(async () => {
      await result.current.handlePreviewReciter('husary');
    });
    expect(result.current.previewReciter).toBe('husary');

    // Alafasy MP3 fallback when timing fetch rejects
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network down'));
    await act(async () => {
      await result.current.playSyncedAyah(1, 2, 'husary');
    });
    expect(createdAudio.src).toContain('Alafasy/mp3/001002.mp3');
  });
});
