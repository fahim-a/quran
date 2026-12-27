import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useBookmarksAndNotes } from '../hooks/useBookmarksAndNotes';
import { useReaderSettings } from '../hooks/useReaderSettings';

describe('useReaderSettings', () => {
  it('initializes defaults and syncs theme color + overscroll background', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);

    const { result } = renderHook(() => useReaderSettings());
    expect(result.current.theme).toBe('dark');
    expect(meta.getAttribute('content')).toBe('#111315');

    act(() => result.current.setTheme('dusk'));
    expect(meta.getAttribute('content')).toBe('#1c1814');
    expect(document.body.style.backgroundColor).toBe('rgb(28, 24, 20)');

    meta.remove();
  });

  it('injects on-demand Google Font stylesheet when selecting Amiri or Nastaliq', () => {
    const { result } = renderHook(() => useReaderSettings());
    expect(document.getElementById('font-link-amiri')).toBeNull();

    act(() => result.current.setArabicFont('amiri'));
    expect(document.getElementById('font-link-amiri')).not.toBeNull();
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
    expect(result.current.theme).toBe('dark');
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
