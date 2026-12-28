import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { SCRIPTS } from '../constants';
import { downloadAyahCard } from '../utils/shareCard';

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
    id: 5,
    name: "Al-Ma'idah",
    arabic: 'المائدة',
    meaning: 'The Table Spread',
    place: 'madinah',
    versesCount: 2,
    bismillahPre: true,
    revOrder: 112,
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

describe('shareCard utility', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders multi-paragraph translations onto canvas and triggers PNG download', async () => {
    const fillTexts = [];
    const fakeCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: '',
      direction: 'ltr',
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      measureText: (txt) => ({ width: txt.length * 10 }),
      fillText: (txt) => fillTexts.push(txt),
    };

    const origCreate = document.createElement.bind(document);
    let clickedDownload = '';
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => fakeCtx,
          toDataURL: () => 'data:image/png;base64,fake',
        };
      }
      if (tag === 'a') {
        const a = origCreate('a');
        a.click = () => {
          clickedDownload = a.download;
        };
        return a;
      }
      return origCreate(tag);
    });

    await downloadAyahCard({
      verse: MOCK_SURAH_1.verses[0],
      surahId: 1,
      chName: 'Al-Fatihah',
      activeScript: SCRIPTS.uthmani,
      showTashkeel: true,
      theme: 'dusk',
      translationText: 'Saheeh paragraph.\n\n[Abdel Haleem] Haleem paragraph.',
      activeFontFamily: "'Scheherazade New', serif",
    });

    expect(clickedDownload).toBe('mushaf-1-1.png');
    expect(fillTexts.some((t) => t.includes('Saheeh paragraph.'))).toBe(true);
    expect(fillTexts.some((t) => t.includes('[Abdel Haleem] Haleem paragraph.'))).toBe(true);
  });
});

describe('App integration flows', () => {
  beforeEach(() => {
    localStorage.clear();
    window.location.hash = '#1';
    window.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('chapters.json')) {
        return { ok: true, json: async () => MOCK_CHAPTERS };
      }
      if (url.includes('surahs/1.json')) {
        return { ok: true, json: async () => MOCK_SURAH_1 };
      }
      if (url.includes('surahs/5.json')) {
        return { ok: true, json: async () => ({ id: 5, verses: MOCK_SURAH_1.verses }) };
      }
      if (url.includes('search.json')) {
        return {
          ok: true,
          json: async () => [
            [1, 1, 'In the name of Allāh, the Entirely Merciful.', 'بسم الله الرحمن الرحيم'],
            [3, 159, 'So rely upon Allāh; indeed, Allāh loves those who rely.', 'فتوكل على الله'],
          ],
        };
      }
      if (url.includes('info/1.json')) {
        return {
          ok: true,
          json: async () => ({ short: 'The Opening chapter.', text: 'Revealed in Makkah.', source: 'Quran.com' }),
        };
      }
      if (url.includes('tafsir/1.json')) {
        return { ok: true, json: async () => ({ 1: 'Ibn Kathir commentary on 1:1' }) };
      }
      if (url.includes('juzs.json') || url.includes('pages.json')) {
        return { ok: true, json: async () => [] };
      }
      return { ok: true, json: async () => ({}) };
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it('loads surah, keeps Options open on RichSelect selection, inspects words, and switches to Pure Mushaf Flow', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument();
    });

    // Open Options and pick a RichSelect item — OptionsPanel must stay open!
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    expect(screen.getByRole('region', { name: 'Display controls' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'English translation' }));
    fireEvent.click(screen.getByRole('option', { name: /Abdel Haleem/i }));
    expect(screen.getByRole('region', { name: 'Display controls' })).toBeInTheDocument();

    // Toggle off Translation and Pronunciation while Options is open -> switches to memoized MushafFlowView
    fireEvent.click(screen.getByRole('button', { name: /^Translation$/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Pronunciation$/i }));
    expect(document.querySelector('.mushaf-flow-card')).not.toBeNull();

    // Filter sidebar for apostrophe surah "maidah" -> matches Al-Ma'idah!
    const sidebarInput = screen.getByRole('searchbox', { name: 'Search navigation' });
    fireEvent.change(sidebarInput, { target: { value: 'maidah' } });
    expect(screen.getByText("Al-Ma'idah")).toBeInTheDocument();

    // Inspect an inline Arabic word -> opens WordLookupBar
    const words = document.querySelectorAll('.inline-word');
    expect(words.length).toBeGreaterThan(0);
    fireEvent.click(words[0]);
    expect(screen.getByRole('status')).toHaveTextContent('In the name');

    // Open Historical Context
    fireEvent.click(screen.getByRole('button', { name: /Context/i }));
    await waitFor(() => {
      expect(screen.getByText('The Opening chapter.')).toBeInTheDocument();
    });
  });

  it('finds Allāh verses when searching plain ASCII "Allah" or clicking Trust (Tawakkul)', async () => {
    render(<App />);
    await waitFor(() => {
      expect(screen.getByText(/In the name of Allāh/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /^Search$/i }));
    const searchInput = await screen.findByPlaceholderText(/Search English, Arabic/i);

    // Click built-in "Trust (Tawakkul)" topic chip ("rely upon Allah") -> matches "rely upon Allāh"!
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Trust (Tawakkul)' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Trust (Tawakkul)' }));

    await waitFor(() => {
      expect(screen.getByText('1 match')).toBeInTheDocument();
    });

    // Type plain ASCII "allah" -> matches both Allāh verses and highlights <mark>Allāh</mark>
    fireEvent.change(searchInput, { target: { value: 'allah' } });
    await waitFor(() => {
      expect(screen.getByText('2 matches')).toBeInTheDocument();
    });
    const marks = document.querySelectorAll('.search-modal mark.search-hit');
    expect(marks.length).toBeGreaterThanOrEqual(2);
    expect(marks[0].textContent).toBe('Allāh');

    // Multi-word non-contiguous context search matches & highlights both tokens
    fireEvent.change(searchInput, { target: { value: 'rely loves' } });
    await waitFor(() => {
      expect(screen.getByText('1 match')).toBeInTheDocument();
    });
    const multiMarks = [...document.querySelectorAll('.search-modal mark.search-hit')].map((m) =>
      m.textContent.toLowerCase()
    );
    expect(multiMarks).toContain('rely');
    expect(multiMarks).toContain('loves');
  });

  it('preserves #riyad URL hash on initial load without overwriting it to #1', async () => {
    window.location.hash = '#riyad';
    render(<App />);
    await waitFor(() => {
      expect(document.title).toBe('Riyad-us-Saliheen — mushaf.ca');
    });
    expect(window.location.hash).toBe('#riyad');
  });
});
