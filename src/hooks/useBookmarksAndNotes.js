import { useCallback, useEffect, useState } from 'react';
import { getJsonStorage, setJsonStorage } from '../utils/storage';

function loadInitialBookmarks() {
  const list = getJsonStorage('quran_bookmarks', null);
  if (Array.isArray(list)) return list;
  const legacy = getJsonStorage('quran_bookmark', null);
  if (legacy?.s && legacy?.n) {
    return [{ id: `${legacy.s}:${legacy.n}`, s: legacy.s, n: legacy.n, label: `Ayah ${legacy.s}:${legacy.n}` }];
  }
  return [];
}

export function useBookmarksAndNotes() {
  const [bookmarks, setBookmarks] = useState(loadInitialBookmarks);
  const [readSurahs, setReadSurahs] = useState(() => {
    const raw = getJsonStorage('quran_read_surahs', []);
    return new Set(Array.isArray(raw) ? raw : []);
  });
  const [notesMap, setNotesMap] = useState(() => {
    const raw = getJsonStorage('quran_notes', {});
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  });
  const [openNoteAyah, setOpenNoteAyah] = useState(null);

  useEffect(() => {
    setJsonStorage('quran_bookmarks', bookmarks);
  }, [bookmarks]);

  useEffect(() => {
    setJsonStorage('quran_read_surahs', [...readSurahs]);
  }, [readSurahs]);

  useEffect(() => {
    setJsonStorage('quran_notes', notesMap);
  }, [notesMap]);

  const toggleBookmark = useCallback((surahId, ayahNum, chapterMap) => {
    const id = `${surahId}:${ayahNum}`;
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === id)) {
        return prev.filter((b) => b.id !== id);
      }
      const chName = chapterMap.get(surahId)?.name || `Surah ${surahId}`;
      return [{ id, s: surahId, n: ayahNum, label: `${chName} ${surahId}:${ayahNum}` }, ...prev];
    });
  }, []);

  const removeBookmark = useCallback((id) => {
    setBookmarks((prev) => prev.filter((x) => x.id !== id));
  }, []);

  const renameBookmark = useCallback((id, nextLabel) => {
    const trimmed = String(nextLabel || '').trim();
    if (!trimmed) return;
    setBookmarks((prev) => prev.map((x) => (x.id === id ? { ...x, label: trimmed } : x)));
  }, []);

  const deleteNote = useCallback((key) => {
    setNotesMap((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const toggleSurahRead = useCallback((id) => {
    setReadSurahs((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleSaveNote = useCallback((key, text) => {
    setNotesMap((prev) => {
      const next = { ...prev };
      const trimmed = (text || '').trim();
      if (trimmed) next[key] = trimmed;
      else delete next[key];
      return next;
    });
    setOpenNoteAyah(null);
  }, []);

  const handleExportNotes = useCallback(() => {
    const entries = Object.entries(notesMap);
    if (!entries.length) return;
    const md = entries.map(([ref, txt]) => `### Qur'an ${ref}\n${txt}\n`).join('\n');
    const blob = new Blob([`# mushaf.ca Study Notes\n\n${md}`], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mushaf-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [notesMap]);

  return {
    bookmarks,
    setBookmarks,
    readSurahs,
    setReadSurahs,
    notesMap,
    setNotesMap,
    openNoteAyah,
    setOpenNoteAyah,
    toggleBookmark,
    removeBookmark,
    renameBookmark,
    deleteNote,
    toggleSurahRead,
    handleSaveNote,
    handleExportNotes,
  };
}
