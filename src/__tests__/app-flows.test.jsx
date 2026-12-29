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
      if (url.includes('info/')) {
        return { ok: true, json: async () => ({ short: 'Short info', text: 'Full info' }) };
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
      if (url.includes('rukus.json')) {
        return { ok: true, json: async () => ({ '1:2': 2 }) };
      }
      if (url.includes('roots-index.json')) {
        return {
          ok: true,
          json: async () => ({ سمو: [[1, 1, 'بِسْمِ']] }),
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

  it('exercises multi-surah Page (604) mode, IntersectionObserver, Juz expand, and page nav', async () => {
    let ioCallback = null;
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb) {
          ioCallback = cb;
        }
        observe() {}
        disconnect() {}
      }
    );

    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes('pages.json')) {
        return {
          ok: true,
          json: async () => [
            {
              id: 1,
              j: 1,
              ranges: [
                { s: 1, from: 2, to: 2 },
                { s: 2, from: 1, to: 1 },
              ],
            },
            { id: 2, j: 1, ranges: [{ s: 2, from: 2, to: 2 }] },
          ],
        };
      }
      return origFetch(input, init);
    });

    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    if (ioCallback) {
      ioCallback([
        {
          isIntersecting: true,
          boundingClientRect: { top: 10 },
          target: { dataset: { ayah: '2', juz: '1', page: '1' } },
        },
      ]);
    }

    // Switch to Page (604) -> triggers pageExtraMap fetch for Surah 2
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('button', { name: /Page \(604\)/i }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Page \(604\)/i })).toHaveClass('active')
    );

    // Page 2 -> Page 1 bottom nav
    fireEvent.click(screen.getByRole('button', { name: /Page 2 →/i }));
    await waitFor(() => expect(screen.getByText(/This is the Book/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /← Page 1/i }));

    // Juz tab expand
    fireEvent.click(screen.getByRole('tab', { name: 'Juz' }));
    const expandBtn = document.querySelector('.juz-expand-btn');
    if (expandBtn) fireEvent.click(expandBtn);
  });

  it('exercises Copy Range, PNG Download, A-B Loop, Single-Verse swipe/arrows, and Escape chain', async () => {
    const clickSpy = vi.fn();
    const origCreate = document.createElement.bind(document);
    const createSpy = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ({
            fillStyle: '',
            strokeStyle: '',
            lineWidth: 0,
            font: '',
            textAlign: '',
            direction: 'ltr',
            fillRect: vi.fn(),
            strokeRect: vi.fn(),
            fillText: vi.fn(),
            measureText: () => ({ width: 50 }),
          }),
          toDataURL: () => 'data:image/png;base64,abc',
        };
      }
      if (tag === 'a') {
        const a = origCreate('a');
        a.click = clickSpy;
        return a;
      }
      return origCreate(tag);
    });

    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Share popover: Copy Range + Download Card + Escape
    fireEvent.click(screen.getByRole('button', { name: /More actions for ayah 1/i }));
    const rangeForm = document.querySelector('.share-range-row');
    if (rangeForm) fireEvent.submit(rangeForm);
    expect(navigator.clipboard.writeText).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: /More actions for ayah 1/i }));
    const pngBtn = screen.queryByRole('button', { name: /Download PNG Card/i });
    if (pngBtn) fireEvent.click(pngBtn);
    fireEvent.keyDown(window, { key: 'Escape' });

    // Single Verse swipe & cross-surah ArrowRight / ArrowLeft
    fireEvent.keyDown(window, { key: 'z' });
    const main = document.getElementById('main-content');
    if (main) {
      fireEvent.touchStart(main, { touches: [{ clientX: 200, clientY: 100 }] });
      fireEvent.touchEnd(main, { changedTouches: [{ clientX: 50, clientY: 100 }] });
    }
    fireEvent.keyDown(window, { key: 'ArrowRight' });
    await waitFor(() => expect(screen.getByText(/Alif, Lam, Meem/i)).toBeInTheDocument());
    fireEvent.keyDown(window, { key: 'ArrowLeft' });
    await waitFor(() => expect(screen.getByText(/All praise is due/i)).toBeInTheDocument());

    createSpy.mockRestore();
  });

  it('handles surah fetch error and audioError toast dismissal', async () => {
    class FailAudio {
      constructor() {
        this.paused = true;
        this.dataset = {};
      }
      play() {
        return Promise.reject(new Error('Audio blocked'));
      }
      pause() {}
      load() {}
      addEventListener() {}
    }
    vi.stubGlobal('Audio', FailAudio);

    let failSurah = true;
    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes('surahs/1.json') && failSurah) {
        return { ok: false, status: 500 };
      }
      return origFetch(input, init);
    });

    render(<App />);
    await waitFor(() => expect(screen.getByText(/Failed to load/i)).toBeInTheDocument());

    failSurah = false;
    fireEvent.click(screen.getByRole('button', { name: /Al-Baqarah/i }));
    await waitFor(() => expect(screen.getByText(/Alif, Lam, Meem/i)).toBeInTheDocument());

    // Trigger audio error toast and dismiss it
    fireEvent.click(screen.getByRole('button', { name: /Play ayah 1/i }));
    const dismissBtn = await screen.findByRole('button', { name: /Dismiss audio error/i });
    fireEvent.click(dismissBtn);
  });

  it('exercises directJumpMatch variants, root search results, header Bookmarks/Notes popovers & Options toggles', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Bookmark & Note -> open header Bookmarks popover & rename/cancel/delete, Notes popover
    fireEvent.click(screen.getByRole('button', { name: /Bookmark ayah 1/i }));
    const bmHeaderBtn = screen.queryByTitle(/View saved bookmarks/i);
    if (bmHeaderBtn) {
      fireEvent.click(bmHeaderBtn);
      const renameBtn = document.querySelector('.bookmark-edit-btn');
      if (renameBtn) {
        fireEvent.click(renameBtn);
        const inp = document.querySelector('.bookmark-rename-input');
        if (inp) {
          fireEvent.change(inp, { target: { value: 'My Fatiha' } });
          fireEvent.keyDown(inp, { key: 'Escape' });
        }
      }
      fireEvent.click(bmHeaderBtn);
    }

    // SearchModal directJumpMatch variants: "1:2", "2", "Al-Baqarah 1", "kursi", "Opener", "root:سمو"
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const searchInput = await screen.findByPlaceholderText(/Search English, Arabic/i);
    for (const q of ['1:2', '2', 'Al-Baqarah 1', 'kursi', 'Opener', 'root:سمو']) {
      fireEvent.change(searchInput, { target: { value: q } });
    }
    await waitFor(() => expect(screen.getByText(/1 match/i)).toBeInTheDocument());
    fireEvent.keyDown(window, { key: 'Escape' });

    // Options toggles: Tajweed, Vowel Marks, Word Meaning, Hifz, Connected
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    for (const label of ['Tajweed', 'Vowel Marks', 'Connected']) {
      const btn = screen.queryByRole('button', { name: new RegExp(`^${label}$`, 'i') });
      if (btn) fireEvent.click(btn);
    }
  });

  it('exercises Ruku jump, Bookmark rename/delete, Notes popover, WBW tile click, and Escape chain', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Word-by-Word tile click -> handleSelectWordTile
    fireEvent.keyDown(window, { key: 'w' });
    const wbwTile = document.querySelector('.word-card');
    if (wbwTile) fireEvent.click(wbwTile);
    fireEvent.keyDown(window, { key: 'w' });

    // Next Ruku button if present
    const rukuBtn = screen.queryByRole('button', { name: /Next Ruku|Ruku/i });
    if (rukuBtn) fireEvent.click(rukuBtn);

    // Bookmark -> open header Bookmarks popover -> rename Enter -> delete
    fireEvent.click(screen.getByRole('button', { name: /Bookmark ayah 1/i }));
    const bmHeaderBtn = screen.queryByTitle(/View saved bookmarks/i);
    if (bmHeaderBtn) {
      fireEvent.click(bmHeaderBtn);
      const renameBtn = document.querySelector('.bookmark-edit-btn');
      if (renameBtn) {
        fireEvent.click(renameBtn);
        const inp = document.querySelector('.bookmark-rename-input');
        if (inp) {
          fireEvent.change(inp, { target: { value: 'Renamed Fatiha' } });
          fireEvent.submit(inp.closest('form'));
        }
      }
      const delBtn = document.querySelector('.bookmark-del-btn');
      if (delBtn) fireEvent.click(delBtn);
      fireEvent.keyDown(window, { key: 'Escape' });
    }

    // Escape chain: Options -> Auto-Scroll -> Subpage (#learn) -> Mobile sidebar
    fireEvent.keyDown(window, { key: 'o' });
    fireEvent.keyDown(window, { key: 'Escape' });
    window.location.hash = '#learn';
    fireEvent(window, new HashChangeEvent('hashchange'));
    await waitFor(() => expect(document.title).toBe('Learn Arabic — mushaf.ca'));
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(document.title).not.toBe('Learn Arabic — mushaf.ca'));

    const origWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 700 });
    fireEvent.keyDown(window, { key: 'Escape' });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: origWidth });
  });

  it('exercises MiniPlayer seek/rewind/repeat/abLoop/focus and header Notes popover in App', async () => {
    class FullAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 2;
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
    vi.stubGlobal('Audio', FullAudio);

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

    // Open Options -> Audio -> start A-B Loop -> MiniPlayer controls
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
    fireEvent.click(screen.getByRole('button', { name: 'Loop' }));
    await waitFor(() =>
      expect(screen.getByRole('region', { name: 'Audio recitation player' })).toBeInTheDocument()
    );
    fireEvent.click(screen.getByRole('button', { name: 'Focus current recited word' }));
    fireEvent.click(screen.getByRole('button', { name: /Clear A-B loop/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Stop audio playback' }));

    // Add note -> open header Notes popover
    fireEvent.click(screen.getByRole('button', { name: /More actions for ayah 1/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add Study Note/i }));
    fireEvent.change(screen.getByPlaceholderText(/Write a personal reflection/i), {
      target: { value: 'App note 1' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    const notesHeaderBtn = screen.queryByTitle(/View study notes/i);
    if (notesHeaderBtn) {
      fireEvent.click(notesHeaderBtn);
      fireEvent.keyDown(window, { key: 'Escape' });
    }
  });

  it('exercises MiniPlayer seek/-10s/repeat/speed/reciter, Ruku Next Section, and Friday pill in App', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    vi.setSystemTime(new Date('2026-01-02T12:00:00')); // Friday

    class ScrubAudio {
      constructor(src) {
        this.src = src;
        this.currentTime = 12;
        this.duration = 60;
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
    vi.stubGlobal('Audio', ScrubAudio);

    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes('audio')) {
        return {
          ok: true,
          json: async () => ({
            url: 'https://example.com/1.mp3',
            t: { 1: [1000, 30000, [[1, 1000, 15000]]], 2: [30000, 60000, []] },
          }),
        };
      }
      return origFetch(input, init);
    });

    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Friday Al-Kahf pill & Next Section (Ruku)
    const fridayBtn = screen.queryByRole('button', { name: /Friday · Al-Kahf 18/i });
    expect(fridayBtn).toBeInTheDocument();
    const rukuBtn = screen.queryByRole('button', { name: /Next Section/i });
    if (rukuBtn) fireEvent.click(rukuBtn);

    // Play Ayah -> MiniPlayer -10s, Seek, Repeat, Speed, Preview reciter, Stop
    fireEvent.click(screen.getByRole('button', { name: /Play ayah 1/i }));
    await waitFor(() =>
      expect(screen.getByRole('region', { name: 'Audio recitation player' })).toBeInTheDocument()
    );
    fireEvent.click(screen.getByRole('button', { name: /Playback speed/i }));
    fireEvent.click(screen.getByRole('button', { name: /Ayah repeat/i }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Preview reciter' }), {
      target: { value: 'husary' },
    });
    await new Promise((r) => setTimeout(r, 30));
    const rewindBtn = screen.queryByRole('button', { name: '-10s' });
    if (rewindBtn) fireEvent.click(rewindBtn);
    const seekSlider = screen.queryByRole('slider', { name: 'Seek audio position' });
    if (seekSlider) fireEvent.change(seekSlider, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Stop audio playback' }));

    vi.useRealTimers();
  });

  it('exercises Quick Ayah Jump (>10 ayat), Page alt-translation fetch, and Focus-from-subpage', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes('chapters.json')) {
        return {
          ok: true,
          json: async () => [
            { ...MOCK_CHAPTERS[0], versesCount: 15 },
            { ...MOCK_CHAPTERS[1], versesCount: 15 },
          ],
        };
      }
      if (url.includes('pages.json')) {
        return {
          ok: true,
          json: async () => [
            {
              id: 1,
              j: 1,
              ranges: [
                { s: 1, from: 1, to: 2 },
                { s: 2, from: 1, to: 2 },
              ],
            },
          ],
        };
      }
      if (url.includes('audio')) {
        return {
          ok: true,
          json: async () => ({
            url: 'https://example.com/1.mp3',
            t: { 1: [1000, 4000, [[1, 1000, 3000]]] },
          }),
        };
      }
      return origFetch(input, init);
    });

    class SubAudio {
      constructor() {
        this.currentTime = 1;
        this.duration = 20;
        this.paused = true;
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
    vi.stubGlobal('Audio', SubAudio);

    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Quick ayah jump form (versesCount > 10)
    const jumpInput = screen.getByLabelText('Jump to ayah number');
    fireEvent.change(jumpInput, { target: { value: '2' } });
    fireEvent.submit(jumpInput.closest('form'));

    // Switch translation to Abdel Haleem + Page (604) -> triggers pageExtraMap altTr fetch
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('button', { name: 'English translation' }));
    fireEvent.click(screen.getByRole('option', { name: /Abdel Haleem/i }));
    fireEvent.click(screen.getByRole('button', { name: /Page \(604\)/i }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /Page \(604\)/i })).toHaveClass('active')
    );

    // Play Surah, switch to #learn, then click Focus in MiniPlayer -> switches back to Mushaf
    fireEvent.click(screen.getByTitle(/Play full surah/i));
    await waitFor(() =>
      expect(screen.getByRole('region', { name: 'Audio recitation player' })).toBeInTheDocument()
    );
    window.location.hash = '#learn';
    fireEvent(window, new HashChangeEvent('hashchange'));
    await waitFor(() => expect(document.title).toBe('Learn Arabic — mushaf.ca'));
    fireEvent.click(screen.getByRole('button', { name: 'Focus current recited word' }));
    await waitFor(() => expect(document.title).not.toBe('Learn Arabic — mushaf.ca'));
  });

  it('exercises inline word peek (showTashkeel=false), Single-Verse swipe right, Search Escape in input, and Search fetch error', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes('search.json')) {
        return { ok: false, status: 500 };
      }
      return origFetch(input, init);
    });

    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    // Toggle Vowel Marks off + Connected on -> click inline word -> triggers peek + connected translit
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Vowel Marks$/i }));
    fireEvent.click(screen.getByRole('tab', { name: 'More' }));
    fireEvent.click(screen.getByRole('button', { name: /^Connected$/i }));
    const inlineWord = document.querySelector('.inline-word');
    if (inlineWord) fireEvent.click(inlineWord);
    fireEvent.keyDown(window, { key: 'Escape' });

    // Single Verse swipe right (prev ayah / prev surah)
    fireEvent.keyDown(window, { key: 'z' });
    const main = document.getElementById('main-content');
    if (main) {
      fireEvent.touchStart(main, { touches: [{ clientX: 50, clientY: 100 }] });
      fireEvent.touchEnd(main, { changedTouches: [{ clientX: 200, clientY: 100 }] });
    }
    fireEvent.keyDown(window, { key: 'z' });

    // SearchModal fetch error + Escape inside input
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const searchInput = await screen.findByPlaceholderText(/Search English, Arabic/i);
    searchInput.focus();
    fireEvent.keyDown(searchInput, { key: 'Escape' });
  });

  it('handles chapters.json fetch failure cleanly', async () => {
    globalThis.fetch = vi.fn(async () => ({ ok: false, status: 500 }));
    render(<App />);
    await waitFor(() => expect(screen.getByText(/Failed to load/i)).toBeInTheDocument());
  });

  it('exercises Options Appearance/Audio/More callbacks and autoScroll rAF loop in App', async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());

    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('tab', { name: 'Appearance' }));
    fireEvent.change(screen.getByLabelText('Arabic font size'), { target: { value: '2.4' } });
    fireEvent.change(screen.getByLabelText('Arabic line spacing'), { target: { value: '2.5' } });
    fireEvent.click(screen.getByRole('button', { name: /Arabic script/i }));
    fireEvent.click(screen.getByRole('option', { name: /IndoPak/i }));
    fireEvent.click(screen.getByRole('button', { name: /Arabic font/i }));
    fireEvent.click(screen.getByRole('option', { name: /Noto/i }));

    fireEvent.click(screen.getByRole('tab', { name: 'Audio' }));
    fireEvent.change(screen.getByLabelText('Playback speed'), { target: { value: '1.25' } });
    fireEvent.change(screen.getByLabelText('Repeat-after-reciter pause'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Sleep timer'), { target: { value: '30' } });
    fireEvent.click(screen.getByRole('button', { name: /Repeat:/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Auto-Next' }));

    fireEvent.click(screen.getByRole('tab', { name: 'More' }));
    fireEvent.change(screen.getByLabelText('Silent auto-scroll speed'), { target: { value: 'medium' } });
    fireEvent.change(screen.getByLabelText('Print layout preset'), { target: { value: 'arabic' } });
    await new Promise((r) => setTimeout(r, 40));
    const autoBtn = screen.queryByRole('button', { name: /Auto-Scroll \(medium\)/i });
    if (autoBtn) fireEvent.click(autoBtn);

    // Offline download trigger in App
    const offlineBtn = screen.queryByRole('button', { name: /Offline/i });
    if (offlineBtn) fireEvent.click(offlineBtn);

    // Auto-scroll with tall document so rAF step executes
    window.scrollBy = vi.fn();
    fireEvent.change(screen.getByLabelText('Silent auto-scroll speed'), { target: { value: 'slow' } });
    await new Promise((r) => setTimeout(r, 40));
    const stopAutoBtn = screen.queryByRole('button', { name: /Auto-Scroll \(slow\)/i });
    if (stopAutoBtn) fireEvent.click(stopAutoBtn);
  });

  it('covers MiniPlayer -10s & Seek callbacks in App with rAF progress tick', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes('audio')) {
        return {
          ok: true,
          json: async () => ({
            url: 'https://example.com/1.mp3',
            t: { 1: [1000, 30000, [[1, 1000, 15000]]] },
          }),
        };
      }
      return origFetch(input, init);
    });
    class TickAudio {
      constructor() {
        this.currentTime = 15;
        this.duration = 60;
        this.paused = true;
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
    vi.stubGlobal('Audio', TickAudio);

    render(<App />);
    await waitFor(() => expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Play ayah 1/i }));
    await waitFor(() => expect(screen.getByRole('button', { name: '-10s' })).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: '-10s' }));
    fireEvent.change(screen.getByRole('slider', { name: 'Seek audio position' }), {
      target: { value: '8' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Pause audio playback' }));
    fireEvent.click(screen.getByRole('button', { name: 'Resume audio playback' }));
    fireEvent.click(screen.getByRole('button', { name: 'Previous ayah' }));
    fireEvent.click(screen.getByRole('button', { name: 'Stop audio playback' }));

    // WordLookupBar Play & Close buttons
    const inlineW = document.querySelector('.inline-word');
    if (inlineW) {
      fireEvent.click(inlineW);
      const playW = await screen.findByRole('button', { name: 'Play word pronunciation' });
      fireEvent.click(playW);
      fireEvent.click(screen.getByRole('button', { name: 'Close word lookup' }));
    }

    // SearchModal Close button
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const closeSearchBtn = await screen.findByRole('button', { name: 'Close search' });
    fireEvent.click(closeSearchBtn);

    // Single Verse cross-surah Prev/Next Ayah buttons & Show All
    fireEvent.keyDown(window, { key: 'z' });
    fireEvent.click(screen.getByRole('button', { name: 'Next Ayah' }));
    fireEvent.click(screen.getByRole('button', { name: 'Next Ayah' }));
    await waitFor(() => expect(screen.getByText(/Alif, Lam, Meem/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Prev Ayah' }));
    await waitFor(() => expect(screen.getByText(/All praise is due/i)).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Show All' }));

    // Context expand & close
    fireEvent.click(screen.getByRole('button', { name: /Context/i }));
    const expandInfoBtn = await screen.findByRole('button', { name: /Read full background/i });
    fireEvent.click(expandInfoBtn);
    fireEvent.click(screen.getByTitle('Close historical context'));

    // Options Word-by-Word -> Word Meaning & Hifz toggles in App
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('button', { name: /Word-by-Word/i }));
    const wmBtn = screen.queryByRole('button', { name: /Word Meaning/i });
    if (wmBtn) fireEvent.click(wmBtn);
    const hifzBtn = screen.queryByRole('button', { name: /Hifz/i });
    if (hifzBtn) fireEvent.click(hifzBtn);

    // SearchModal Topic chip + Random Ayah
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const randBtn = await screen.findByRole('button', { name: /Random Ayah|Surprise Me/i });
    fireEvent.click(randBtn);

    // Friday Al-Kahf pill click at the end
    const fBtn = screen.queryByRole('button', { name: /Friday · Al-Kahf 18/i });
    if (fBtn) fireEvent.click(fBtn);
  });
});
