import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

const MOCK_CHAPTERS = [
  {
    id: 1,
    name: 'Al-Fatihah',
    arabic: 'الفاتحة',
    meaning: 'The Opener',
    place: 'makkah',
    versesCount: 2,
    bismillahPre: false,
    revOrder: 5,
  },
  {
    id: 2,
    name: 'Al-Baqarah',
    arabic: 'البقرة',
    meaning: 'The Cow',
    place: 'madinah',
    versesCount: 2,
    bismillahPre: true,
    revOrder: 87,
  },
];

const MOCK_SURAH_1 = {
  id: 1,
  verses: [
    {
      n: 1,
      j: 1,
      p: 1,
      tr: 'In the name of Allāh, the Entirely Merciful, the Especially Merciful.',
      w: [
        { a: 'بِسْمِ', u: 'بِسْمِ', r: "bis'mi", t: 'In the name', rt: 'سمو', tj: 'بِسْمِ' },
        { a: 'ٱللَّهِ', u: 'ٱللَّهِ', r: 'l-lahi', t: 'of Allah', rt: 'اله', tj: '<rule class=ham_wasl>ٱ</rule>للَّهِ' },
      ],
    },
    {
      n: 2,
      j: 1,
      p: 1,
      tr: 'All praise is due to Allāh, Lord of the worlds.',
      w: [
        { a: 'ٱلْحَمْدُ', u: 'ٱلْحَمْدُ', r: 'al-ḥamdu', t: 'All praise', rt: 'حمد', tj: 'ٱلْحَمْدُ' },
      ],
    },
  ],
};

const MOCK_SURAH_2 = {
  id: 2,
  verses: [
    {
      n: 1,
      j: 1,
      p: 2,
      tr: 'Alif, Lam, Meem.',
      w: [{ a: 'الم', u: 'الم', r: 'alif-lam-meem', t: 'Alif Lam Meem', rt: '' }],
    },
    {
      n: 2,
      j: 1,
      p: 2,
      tr: 'This is the Book about which there is no doubt.',
      w: [{ a: 'ذَٰلِكَ', u: 'ذَٰلِكَ', r: 'dhalika', t: 'That', rt: '' }],
    },
  ],
};

describe('App.jsx comprehensive flows (Wave 4)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#1:1';
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    Object.assign(navigator, {
      clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
    });

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('chapters.json')) return { ok: true, json: async () => MOCK_CHAPTERS };
      if (url.includes('surahs/1.json')) return { ok: true, json: async () => MOCK_SURAH_1 };
      if (url.includes('surahs/2.json')) return { ok: true, json: async () => MOCK_SURAH_2 };
      if (url.includes('juzs.json')) {
        return {
          ok: true,
          json: async () => [{ id: 1, s: 1, e: 2, ranges: [{ s: 1, from: 1, to: 2 }] }],
        };
      }
      if (url.includes('pages.json')) {
        return {
          ok: true,
          json: async () => [
            { id: 1, j: 1, ranges: [{ s: 1, from: 1, to: 2 }] },
            { id: 2, j: 1, ranges: [{ s: 2, from: 1, to: 2 }] },
          ],
        };
      }
      if (url.includes('tafsir/')) {
        return { ok: true, json: async () => ({ 1: 'Tafsir 1', 2: 'Tafsir 2' }) };
      }
      if (url.includes('translations/')) {
        return { ok: true, json: async () => ({ 1: 'Alt Tr 1', 2: 'Alt Tr 2' }) };
      }
      if (url.includes('search.json')) {
        return {
          ok: true,
          json: async () => [[1, 1, 'In the name of Allāh', 'بسم الله']],
        };
      }
      if (url.includes('roots.json')) {
        return {
          ok: true,
          json: async () => ({ سمو: [[1, 1]] }),
        };
      }
      if (url.includes('riyad/books.json')) {
        return {
          ok: true,
          json: async () => [
            { id: 1, en: 'Book of Miscellany', ar: 'كتاب المقدمات', count: 1, range: '1-1' },
          ],
        };
      }
      if (url.includes('riyad/book-1.json')) {
        return {
          ok: true,
          json: async () => [
            {
              n: 1,
              c: 1,
              ch: 'Intentions',
              en: 'Deeds are by intentions.',
              ar: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ',
            },
          ],
        };
      }
      return { ok: true, json: async () => ({}) };
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('handles hash routing (#2:2, #learn, #guide, #riyad) and hashchange events', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    window.location.hash = '#2:2';
    fireEvent(window, new HashChangeEvent('hashchange'));
    await waitFor(() => expect(screen.getByText(/This is the Book/i)).toBeInTheDocument());

    window.location.hash = '#learn';
    fireEvent(window, new HashChangeEvent('hashchange'));
    await waitFor(() => expect(screen.getByRole('tab', { name: /2\. Vowels & Tashkeel/i })).toBeInTheDocument());

    window.location.hash = '#guide';
    fireEvent(window, new HashChangeEvent('hashchange'));
    await waitFor(() => expect(screen.getByRole('tab', { name: /Shortcuts/i })).toBeInTheDocument());

    window.location.hash = '#riyad';
    fireEvent(window, new HashChangeEvent('hashchange'));
    await waitFor(() => expect(document.title).toBe('Riyad-us-Saliheen — mushaf.ca'));

    fireEvent.click(await screen.findByRole('button', { name: /Back to Mushaf/i }));
    await waitFor(() => expect(document.title).not.toBe('Riyad-us-Saliheen — mushaf.ca'));
  });

  it('exercises view modes (Single Verse, Page, Split, Focus), theme select, and Mark Read', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Change theme
    fireEvent.change(screen.getByLabelText('Color theme'), { target: { value: 'light' } });
    expect(document.querySelector('.app-shell.theme-light')).not.toBeNull();

    // Mark Read
    fireEvent.click(screen.getByRole('button', { name: /Mark Read/i }));
    expect(screen.getByRole('button', { name: /^Read$/i })).toBeInTheDocument();

    // Open Options and switch to Single Verse, then Page, then Continuous + Split/Focus
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('button', { name: /Single Verse/i }));
    expect(screen.getByText(/Ayah 1 of 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Next Ayah/i }));
    expect(screen.getByText(/Ayah 2 of 2/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Prev Ayah/i }));

    if (!screen.queryByRole('button', { name: /Page \(604\)/i })) {
      fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    }
    fireEvent.click(screen.getByRole('button', { name: /Page \(604\)/i }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Page \(604\)/i })).toHaveClass('active')
    );

    if (!screen.queryByRole('button', { name: /^Continuous$/i })) {
      fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    }
    fireEvent.click(screen.getByRole('button', { name: /^Continuous$/i }));
    fireEvent.click(screen.getByRole('tab', { name: 'More' }));
    fireEvent.click(screen.getByRole('button', { name: /Split View/i }));
    fireEvent.click(screen.getByRole('button', { name: /Focus Mode/i }));
    fireEvent.click(screen.getByRole('button', { name: /Reset Defaults/i }));
  });

  it('exercises verse actions (Bookmark, Tafsir, Note, Copy, Root explore) & modals (Help, Learn)', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Bookmark ayah 1
    fireEvent.click(screen.getByRole('button', { name: /Bookmark ayah 1/i }));

    // Open Tafsir for ayah 1 & step to ayah 2
    fireEvent.click(screen.getByRole('button', { name: /Read Tafsīr for ayah 1/i }));
    await waitFor(() => expect(screen.getByText('Tafsir 1')).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Next ayah Tafsīr/i }));
    await waitFor(() => expect(screen.getByText('Tafsir 2')).toBeInTheDocument());

    // Open More Actions -> Add Study Note -> Save -> Copy Text
    fireEvent.click(screen.getByRole('button', { name: /More actions for ayah 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add Study Note/i }));
    const noteBox = screen.getByPlaceholderText(/Write a personal reflection/i);
    fireEvent.change(noteBox, { target: { value: 'Bismillah note' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    fireEvent.click(screen.getByRole('button', { name: /More actions for ayah 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Copy Text/i }));
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    // Open word lookup -> Explore root -> opens SearchModal with root query
    fireEvent.click(screen.getByText('بِسْمِ'));
    const rootBtn = await screen.findByTitle(/Explore other verses sharing this 3-letter Arabic root/i);
    fireEvent.click(rootBtn);
    await waitFor(() => expect(screen.getByPlaceholderText(/Search English, Arabic/i)).toBeInTheDocument());
    fireEvent.keyDown(window, { key: 'Escape' });

    // Open LearnModal & HelpModal
    fireEvent.click(screen.getByRole('button', { name: /Learn Arabic/i }));
    await waitFor(() => expect(screen.getByRole('tab', { name: /2\. Vowels & Tashkeel/i })).toBeInTheDocument());
    fireEvent.click(await screen.findByRole('button', { name: /Back to Mushaf/i }));

    fireEvent.click(screen.getByRole('button', { name: 'Guide & shortcuts' }));
    await waitFor(() => expect(screen.getByRole('tab', { name: /Shortcuts/i })).toBeInTheDocument());
    fireEvent.click(await screen.findByRole('button', { name: /Back to Mushaf/i }));
  });

  it('exercises keyboard shortcuts (/, w, f, ArrowRight, ArrowLeft, Escape)', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    fireEvent.keyDown(window, { key: '/' });
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole('searchbox', { name: 'Search navigation' }))
    );

    fireEvent.keyDown(window, { key: 'w' });
    fireEvent.keyDown(window, { key: 'f' });
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => expect(screen.getByText(/Alif, Lam, Meem/i)).toBeInTheDocument());
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());
  });

  it('exercises Ctrl+K search, Random Ayah, bottom nav, Focus/Auto-Scroll pills, and Back-to-Top', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Ctrl+K -> SearchModal -> Random Ayah
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    await waitFor(() => expect(screen.getByPlaceholderText(/Search English, Arabic/i)).toBeInTheDocument());
    const randBtn = screen.queryByRole('button', { name: /Surprise Me|Random/i });
    if (randBtn) fireEvent.click(randBtn);
    fireEvent.keyDown(window, { key: 'Escape' });

    // Bottom Next Surah / Previous Surah
    fireEvent.click(screen.getByRole('button', { name: /Next Surah/i }));
    await waitFor(() => expect(screen.getByText(/Alif, Lam, Meem/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Previous Surah/i }));
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Focus Mode + Exit Focus pill
    fireEvent.keyDown(window, { key: 'f' });
    fireEvent.click(await screen.findByRole('button', { name: /Exit Focus/i }));

    // Auto-Scroll pill
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('tab', { name: 'More' }));
    fireEvent.change(screen.getByLabelText('Silent auto-scroll speed'), { target: { value: 'slow' } });
    fireEvent.click(await screen.findByRole('button', { name: /Auto-Scroll \(slow\)/i }));

    // Scroll back to top button
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 800 });
    fireEvent.scroll(window);
    const topBtn = await screen.findByRole('button', { name: /Scroll back to top/i });
    fireEvent.click(topBtn);
    expect(window.scrollTo).toHaveBeenCalled();
  });

  it('exercises Sidebar Juz/Pages/Bookmarks/Notes tabs, sort toggle, and mobile close', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Bookmark ayah 1 & add note
    fireEvent.click(screen.getByRole('button', { name: /Bookmark ayah 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /More actions for ayah 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add Study Note/i }));
    fireEvent.change(screen.getByPlaceholderText(/Write a personal reflection/i), {
      target: { value: 'Study note 1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    // Switch Sidebar tabs: Juz -> Pages -> Bookmarks -> Notes -> Surahs
    fireEvent.click(screen.getByRole('tab', { name: 'Juz' }));
    const juzBtn = screen.queryByRole('button', { name: /Juz 1/i });
    if (juzBtn) fireEvent.click(juzBtn);

    fireEvent.click(screen.getByRole('tab', { name: 'Pages' }));
    const pageBtn = screen.queryByRole('button', { name: /Page 2/i });
    if (pageBtn) fireEvent.click(pageBtn);

    fireEvent.click(screen.getByRole('tab', { name: /Passages/i }));
    expect(screen.getByText(/Well-known chapters/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Surahs' }));
    const revBtn = screen.queryByRole('button', { name: /Revelation/i });
    if (revBtn) fireEvent.click(revBtn);
    fireEvent.click(screen.getByRole('button', { name: 'Minimize sidebar' }));
  });

  it('exercises Play Surah + MiniPlayer, Share Range/Quote/PNG, and remaining keyboard shortcuts', async () => {
    class MockAppAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 1;
        this.duration = 20;
        this.paused = true;
        this.playbackRate = 1;
        this.readyState = 1;
        this.dataset = {};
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
    vi.stubGlobal('Audio', MockAppAudio);

    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes('audio')) {
        return {
          ok: true,
          json: async () => ({
            url: 'https://example.com/1.mp3',
            t: { 1: [1000, 4000, [[1, 1000, 3000]]], 2: [4000, 8000, []] },
          }),
        };
      }
      return origFetch(input, init);
    });

    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Play Surah -> MiniPlayer controls
    fireEvent.click(screen.getByTitle(/Play full surah with word-synced highlighting/i));
    await waitFor(() =>
      expect(screen.getByRole('region', { name: 'Audio recitation player' })).toBeInTheDocument()
    );
    fireEvent.click(screen.getByRole('button', { name: /Playback speed/i }));
    fireEvent.click(screen.getByRole('button', { name: /Next ayah/i }));
    fireEvent.click(screen.getByRole('button', { name: /Stop audio playback/i }));

    // Share popover: Copy Quote + Link, Copy Range
    fireEvent.click(screen.getByRole('button', { name: /More actions for ayah 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Copy Quote \+ Link/i }));
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    // Keyboard shortcuts: o (options), z (single verse), r (mark read), ? (guide)
    fireEvent.keyDown(window, { key: 'o' });
    expect(screen.getByRole('region', { name: 'Display controls' })).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'z' });
    expect(screen.getByText(/Ayah 1 of 2/i)).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'z' });
    fireEvent.keyDown(window, { key: 'r' });
    fireEvent.keyDown(window, { key: '?' });
    await waitFor(() => expect(screen.getByRole('tab', { name: /Shortcuts/i })).toBeInTheDocument());
  });
});
