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
  it('safely filters corrupted bookmark, note, and readSurahs storage values', () => {
    localStorage.setItem(
      'quran_bookmarks',
      JSON.stringify([null, { bad: true }, { id: '1:1', s: 1, n: 1, label: '' }])
    );
    localStorage.setItem('quran_notes', JSON.stringify({ '1:1': 123, '1:2': 'Valid note', '1:3': '' }));
    localStorage.setItem('quran_read_surahs', JSON.stringify([0, 1, 115, 'bad', 114]));

    const { result } = renderHook(() => useBookmarksAndNotes());
    expect(result.current.bookmarks).toEqual([{ id: '1:1', s: 1, n: 1, label: 'Ayah 1:1' }]);
    expect(result.current.notesMap).toEqual({ '1:2': 'Valid note' });
    expect([...result.current.readSurahs]).toEqual([1, 114]);
    localStorage.clear();
  });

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

describe('Wave 3: useBookmarksAndNotes & useReaderSettings edge branches', () => {
  it('migrates legacy quran_bookmark and exports notes to markdown', () => {
    localStorage.clear();
    localStorage.setItem('quran_bookmark', JSON.stringify({ s: 2, n: 255 }));
    const { result } = renderHook(() => useBookmarksAndNotes());
    expect(result.current.bookmarks).toEqual([
      { id: '2:255', s: 2, n: 255, label: 'Ayah 2:255' },
    ]);

    act(() => result.current.renameBookmark('2:255', '   '));
    expect(result.current.bookmarks[0].label).toBe('Ayah 2:255');

    // Empty notes export is a no-op
    act(() => result.current.handleExportNotes());

    const clickSpy = vi.fn();
    const origCreate = document.createElement.bind(document);
    const createSpy = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'a') return { href: '', download: '', click: clickSpy };
      return origCreate(tag);
    });
    const origCreateObj = URL.createObjectURL;
    const origRevokeObj = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:notes');
    URL.revokeObjectURL = vi.fn();

    act(() => result.current.handleSaveNote('2:255', 'Ayat al-Kursi'));
    act(() => result.current.handleExportNotes());
    expect(clickSpy).toHaveBeenCalled();

    createSpy.mockRestore();
    URL.createObjectURL = origCreateObj;
    URL.revokeObjectURL = origRevokeObj;
  });

  it('switches all 4 view modes via handleSelectViewMode', () => {
    const { result } = renderHook(() => useReaderSettings());
    act(() => result.current.handleSelectViewMode('wbw'));
    expect(result.current.wordByWord).toBe(true);
    act(() => result.current.handleSelectViewMode('single'));
    expect(result.current.singleVerseMode).toBe(true);
    act(() => result.current.handleSelectViewMode('page'));
    expect(result.current.pageMode).toBe(true);
    act(() => result.current.handleSelectViewMode('continuous'));
    expect(result.current.wordByWord).toBe(false);
    expect(result.current.singleVerseMode).toBe(false);
    expect(result.current.pageMode).toBe(false);
  });
});

describe('Wave 3: useOfflineCache error & abort branches', () => {
  it('handles failed fetches and cancellation during offline download', async () => {
    localStorage.clear();
    localStorage.setItem('quran_offline_ready', '1');
    localStorage.setItem('quran_offline_sig', 'old-sig');
    const { result } = renderHook(() =>
      useOfflineCache({ reciter: 'alafasy', translationSource: 'saheeh' })
    );
    expect(result.current.offlineStatus).toBe('stale');

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({ ok: false, status: 500 });
    await act(async () => {
      await result.current.handleDownloadOffline();
    });
    expect(result.current.offlineStatus).toBe('error');

    let resolveFetch;
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise((res) => {
          resolveFetch = res;
        })
    );
    act(() => {
      result.current.handleDownloadOffline();
    });
    expect(result.current.offlineStatus).toBe('downloading');
    act(() => {
      result.current.handleDownloadOffline();
    });
    expect(result.current.offlineStatus).toBe('stale');
    if (resolveFetch) resolveFetch({ ok: true, text: async () => '' });
  });
});

describe('Wave 3: useQuranAudio ticks, repeat, abLoop, sleep, focus & mediaSession', () => {
  it('exercises word-sync ticks, ayah bounds seek/rewind, repeat, abLoop, and mediaSession', async () => {
    vi.useFakeTimers();
    let createdAudios = [];
    class RichAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 1.5;
        this.duration = 20;
        this.paused = true;
        this.playbackRate = 1;
        this.readyState = 1;
        this.dataset = {};
        createdAudios.push(this);
      }
      play() {
        this.paused = false;
        this.onplaying?.();
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
      load() {}
      addEventListener() {}
    }
    vi.stubGlobal('Audio', RichAudio);
    const actionHandlers = {};
    vi.stubGlobal('MediaMetadata', function MediaMetadata(meta) {
      return meta;
    });
    Object.defineProperty(navigator, 'mediaSession', {
      configurable: true,
      value: {
        metadata: null,
        setActionHandler: (name, fn) => {
          actionHandlers[name] = fn;
        },
      },
    });

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        url: 'https://example.com/alafasy-1.mp3',
        t: {
          1: [1000, 4000, [[1, 1000, 2000], [2, 2000, 4000]]],
          2: [4000, 8000, [[1, 4000, 6000]]],
        },
      }),
    });

    const rafCallbacks = [];
    const origRaf = window.requestAnimationFrame;
    window.requestAnimationFrame = (cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    };

    const setSurahId = vi.fn();
    const chapterMap = new Map([[1, { id: 1, name: 'Al-Fatihah', versesCount: 7 }]]);
    const { result } = renderHook(() =>
      useQuranAudio({
        surahId: 1,
        setSurahId,
        currentChapter: chapterMap.get(1),
        chapterMap,
        versesLength: 7,
        reciter: 'alafasy',
        playbackRate: 1,
        repeatMode: 2,
        recitePauseSec: 2,
        autoAdvance: false,
        abLoop: { active: true, from: 1, to: 2 },
      })
    );

    await act(async () => {
      await result.current.playSyncedAyah(1, 1);
    });
    const a1 = createdAudios[createdAudios.length - 1];
    expect(result.current.playingKey).toBe('ayah:1:1');

    // Trigger raf tick -> highlights word 1, then advance past end -> recitePauseSec pause
    act(() => {
      const cb = rafCallbacks.shift();
      if (cb) cb();
    });
    expect(result.current.activeAudioWord).toEqual({ s: 1, n: 1, pos: 1 });

    // Seek & rewind within ayah bounds
    act(() => result.current.seekAudio(1.2));
    expect(a1.currentTime).toBeCloseTo(2.2, 1);
    act(() => result.current.rewind10());
    expect(a1.currentTime).toBe(1);

    // Focus active audio & mediaSession handlers
    act(() => result.current.focusActiveAudio());
    act(() => actionHandlers.pause?.());
    act(() => actionHandlers.play?.());
    act(() => actionHandlers.previoustrack?.());
    act(() => actionHandlers.nexttrack?.());
    act(() => actionHandlers.stop?.());
    expect(result.current.playingKey).toBeNull();

    // Full surah with abLoop + sleepMode='surah'
    await act(async () => {
      await result.current.playFullSurah(1, 1);
    });
    const a2 = createdAudios[createdAudios.length - 1];
    act(() => {
      a2.currentTime = 1.5;
      const cb = rafCallbacks.shift();
      if (cb) cb();
    });
    await act(async () => {
      a2.onended?.();
    });
    expect(a2.currentTime).toBe(1);

    act(() => result.current.stopAudio());
    window.requestAnimationFrame = origRaf;
    vi.useRealTimers();
  });

  it('covers playAudio errors/toggle, loadedmetadata, recitePause timers, sleepMode, autoAdvance, and reciter change', async () => {
    vi.useFakeTimers();
    const createdAudios = [];
    class EventAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 0;
        this.duration = 25;
        this.paused = true;
        this.playbackRate = 1;
        this.readyState = 0;
        this.dataset = {};
        this._listeners = {};
        createdAudios.push(this);
      }
      play() {
        this.paused = false;
        this.oncanplay?.();
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
      load() {
        this.onloadstart?.();
      }
      addEventListener(evt, fn) {
        this._listeners[evt] = fn;
      }
      emit(evt) {
        this._listeners[evt]?.();
      }
    }
    vi.stubGlobal('Audio', EventAudio);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        url: 'https://example.com/alafasy-1.mp3',
        t: {
          1: [1000, 3000, [[1, 1000, 2000]]],
          2: [3000, 6000, [[1, 3000, 5000]]],
        },
      }),
    });

    const rafCallbacks = [];
    const origRaf = window.requestAnimationFrame;
    window.requestAnimationFrame = (cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    };

    const setSurahId = vi.fn();
    const chapterMap = new Map([[1, { id: 1, name: 'Al-Fatihah', versesCount: 7 }]]);
    const { result, rerender } = renderHook(
      (props) =>
        useQuranAudio({
          surahId: 1,
          setSurahId,
          currentChapter: chapterMap.get(1),
          chapterMap,
          versesLength: 7,
          reciter: props.reciter,
          playbackRate: 1,
          repeatMode: props.repeatMode,
          recitePauseSec: props.recitePauseSec,
          autoAdvance: props.autoAdvance,
          abLoop: props.abLoop,
        }),
      {
        initialProps: {
          reciter: 'alafasy',
          repeatMode: 2,
          recitePauseSec: 2,
          autoAdvance: true,
          abLoop: { active: true, from: 1, to: 2 },
        },
      }
    );

    // 1. playAudio toggle-stop, onended, onerror + clearAudioError
    act(() => result.current.playAudio('word:1-1-1', 'https://example.com/w.mp3'));
    const wAudio = createdAudios[createdAudios.length - 1];
    act(() => wAudio.onerror?.());
    expect(result.current.audioError).toMatch(/Audio unavailable/i);
    act(() => result.current.clearAudioError());
    expect(result.current.audioError).toBe('');

    act(() => result.current.playAudio('word:1-1-2', 'https://example.com/w2.mp3'));
    act(() => result.current.playAudio('word:1-1-2', 'https://example.com/w2.mp3'));
    expect(result.current.playingKey).toBeNull();

    // 2. playSyncedAyah with readyState=0 -> loadedmetadata -> tick past toMs -> recitePause timer -> final stop
    await act(async () => {
      await result.current.playSyncedAyah(1, 1);
    });
    const sAudio = createdAudios[createdAudios.length - 1];
    await act(async () => {
      sAudio.emit('loadedmetadata');
    });
    expect(sAudio.currentTime).toBe(1);

    // Tick past toMs (3000ms) -> repeat 1 with 2s pause
    await act(async () => {
      sAudio.currentTime = 3.5;
      const cb = rafCallbacks.shift();
      if (cb) cb();
    });
    await act(async () => {
      vi.advanceTimersByTime(2100);
    });
    // Tick past toMs again -> repeat 2 reaches repeatMode(2), stops
    await act(async () => {
      sAudio.currentTime = 3.5;
      const cb = rafCallbacks.shift();
      if (cb) cb();
    });
    expect(result.current.playingKey).toBeNull();

    // 3. playFullSurah with loadedmetadata, abLoop wrap + sleepMode='surah', autoAdvance
    await act(async () => {
      await result.current.playFullSurah(1, 1);
    });
    const fAudio = createdAudios[createdAudios.length - 1];
    await act(async () => {
      fAudio.emit('loadedmetadata');
    });
    // Tick at 3.5s (ayah 2) -> triggers ayah-change recitePauseSec pause, then advance timer
    await act(async () => {
      fAudio.currentTime = 3.5;
      const cb = rafCallbacks.shift();
      if (cb) cb();
    });
    await act(async () => {
      vi.advanceTimersByTime(2100);
    });
    // Tick at 6.5s (past abLoop end 6000ms) -> triggers abLoop pause & reset
    await act(async () => {
      fAudio.currentTime = 6.5;
      const cb = rafCallbacks.shift();
      if (cb) cb();
    });
    await act(async () => {
      vi.advanceTimersByTime(2100);
    });

    // sleepMode='15' timer expiry
    act(() => result.current.setSleepMode('15'));
    act(() => {
      vi.advanceTimersByTime(15 * 60 * 1000 + 6000);
    });
    expect(result.current.sleepMode).toBe('off');

    // Reciter change while playing + autoAdvance onended
    rerender({
      reciter: 'husary',
      repeatMode: 1,
      recitePauseSec: 0,
      autoAdvance: true,
      abLoop: null,
    });
    await act(async () => {
      await result.current.playFullSurah(1, 1);
    });
    const fAudio2 = createdAudios[createdAudios.length - 1];
    await act(async () => {
      fAudio2.emit('loadedmetadata');
      fAudio2.onended?.();
    });
    expect(setSurahId).toHaveBeenCalledWith(2);

    window.requestAnimationFrame = origRaf;
    vi.useRealTimers();
  });

  it('covers playFullSurah missing url/fetch error, stepAyahAudio abLoop wrap, and cross-surah focusActiveAudio', async () => {
    vi.useFakeTimers();
    const created = [];
    class SimpleAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 0;
        this.duration = 20;
        this.paused = true;
        this.playbackRate = 1;
        this.readyState = 1;
        this.dataset = {};
        created.push(this);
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
    vi.stubGlobal('Audio', SimpleAudio);

    const setSurahId = vi.fn();
    const chapterMap = new Map([
      [1, { id: 1, name: 'Al-Fatihah', versesCount: 7 }],
      [2, { id: 2, name: 'Al-Baqarah', versesCount: 286 }],
    ]);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ url: '', t: {} }),
    });
    const { result } = renderHook(() =>
      useQuranAudio({
        surahId: 2,
        setSurahId,
        currentChapter: chapterMap.get(2),
        chapterMap,
        versesLength: 286,
        reciter: 'alafasy',
        playbackRate: 1,
        repeatMode: 2,
        recitePauseSec: 2,
        autoAdvance: false,
        abLoop: { active: true, from: 1, to: 2 },
      })
    );

    // playFullSurah with empty url -> audioError
    await act(async () => {
      await result.current.playFullSurah(2, 1);
    });
    expect(result.current.audioError).toMatch(/Audio unavailable/i);

    // Valid fetch for surah 1
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        url: 'https://example.com/1.mp3',
        t: { 1: [1000, 3000, []], 2: [3000, 6000, []] },
      }),
    });

    await act(async () => {
      await result.current.playFullSurah(1, 1);
    });
    // abLoop wrap: -1 from 1 -> 2, +1 from 2 -> 1
    act(() => result.current.stepAyahAudio(-1));
    expect(result.current.activeAudioWord?.n).toBe(2);
    act(() => result.current.stepAyahAudio(1));
    expect(result.current.activeAudioWord?.n).toBe(1);

    // focusActiveAudio when targetS (1) !== surahId (2)
    const activeEl = document.createElement('span');
    activeEl.className = 'audio-active';
    activeEl.scrollIntoView = vi.fn();
    document.body.appendChild(activeEl);
    act(() => result.current.focusActiveAudio());
    expect(setSurahId).toHaveBeenCalledWith(1);
    document.body.removeChild(activeEl);

    // playSyncedAyah onended repeat + onerror
    await act(async () => {
      await result.current.playSyncedAyah(1, 1);
    });
    const sa = created[created.length - 1];
    await act(async () => {
      sa.onended?.();
      vi.advanceTimersByTime(2100);
    });
    act(() => sa.onerror?.());
    expect(result.current.audioError).toMatch(/Audio unavailable/i);

    // togglePauseAudio during active recitePauseTimerRef & focusActiveAudio with #ayah- element
    await act(async () => {
      await result.current.playSyncedAyah(1, 1);
    });
    const sa2 = created[created.length - 1];
    await act(async () => {
      sa2.onended?.();
    });
    act(() => result.current.togglePauseAudio());
    expect(result.current.audioPaused).toBe(true);

    const ayahEl = document.createElement('div');
    ayahEl.id = 'ayah-1-1';
    ayahEl.scrollIntoView = vi.fn();
    document.body.appendChild(ayahEl);
    act(() => result.current.focusActiveAudio());
    act(() => vi.advanceTimersByTime(50));
    expect(ayahEl.scrollIntoView).toHaveBeenCalled();
    document.body.removeChild(ayahEl);

    // stepAyahAudio on ayah: mode & playFullSurah rewind10/seekAudio without bounds
    await act(async () => {
      await result.current.playSyncedAyah(1, 2);
    });
    await act(async () => {
      await result.current.stepAyahAudio(-1);
    });
    expect(result.current.playingKey).toBe('ayah:1:1');

    await act(async () => {
      await result.current.playFullSurah(1, 1);
    });
    const fa = created[created.length - 1];
    fa.currentTime = 15;
    act(() => result.current.rewind10());
    expect(fa.currentTime).toBe(5);
    act(() => result.current.seekAudio(12));
    expect(fa.currentTime).toBe(12);

    // handlePreviewReciter when activeAudioWord is null (parses playingKey) & playAudio rewind10/seekAudio
    act(() => result.current.playAudio('ayah:1:2', 'https://example.com/a.mp3'));
    const pa = created[created.length - 1];
    pa.currentTime = 18;
    act(() => result.current.rewind10());
    expect(pa.currentTime).toBe(8);
    act(() => result.current.seekAudio(14));
    expect(pa.currentTime).toBe(14);
    await act(async () => {
      await result.current.handlePreviewReciter('husary');
    });
    expect(result.current.previewReciter).toBe('husary');

    // handlePreviewReciter on surah:1 with activeAudioWord === null & seekAudio with NaN duration
    act(() => result.current.playAudio('surah:1', 'https://example.com/s1.mp3'));
    const ps = created[created.length - 1];
    ps.duration = Number.NaN;
    act(() => result.current.seekAudio(5));
    await act(async () => {
      await result.current.handlePreviewReciter('husary');
    });

    vi.useRealTimers();
  });
});
