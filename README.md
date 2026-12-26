# Al-Qur'an Al-Kareem — Word-by-Word Study

A static, installable React + Vite web app for reading and studying the Qur'an—either in clean continuous Mushaf text or word-by-word with transliteration and English meaning stacked underneath each word.

**Live:** [mushaf.ca](https://mushaf.ca) (also [quran.fahim.ca](https://quran.fahim.ca))

---

## Features

### Reading & Study Modes
- **Continuous Mushaf & Ayah Modes (Default):** Opens in dark mode with continuous Arabic text (`Uthmani` script, `Scheherazade New` font, `Large` size) and full-verse Saheeh International translation. Toggle **Full Verse** off in **Options** for a pure, unbroken Mushaf flow with inline `﴿١﴾` markers.
- **Word-by-Word Mode:** Toggle **Word-by-Word** in **Options** (or press `w`) to display every word as an RTL card with its transliteration and English meaning stacked underneath.
- **Click-a-Word Lookup (Continuous Mode):** Even when Word-by-Word is off, clicking any Arabic word opens a compact bottom lookup bar showing its Arabic, transliteration, English meaning, and a word-pronunciation play button (`Esc` or `×` to close).

### Tajweed & Recitation Support
- **Tajweed Color-Coding (Default On):** Highlights *Idgham*, *Ghunnah / Iqlab*, *Ikhfa*, *Qalqalah*, *Madd*, and *Wasl / silent letters* on Uthmani script, with a color legend inside **Options**.
- **Connected Recitation Transliteration:** Rule-based adjustments for cross-word *Idgham* / *Iqlab* (`hudan lil'muttaqīna` → `hudal`) and ayah-end *Waqf* pauses (`lil'muttaqīna` → `lil'muttaqīn`), with hover tooltips showing the written form and rule.
- **Per-Ayah & Per-Word Audio:** Click `▶` on any ayah header to stream Mishary Alafasy recitation (`verses.quran.com`), or click `▶` in the word lookup bar for word-by-word pronunciation (`audio.qurancdn.com`).
- ***Sajdah* Badges:** Displays a `۩ Sajdah` indicator on all 15 verses of prostration (*Sajdah al-Tilawah*).

### Navigation, Search & Tools
- **114 Surahs & 30-Juz Tree:** Switch between **Surahs (114)** and an expandable **Juz (30)** tree in the sidebar. Expanding a Juz shows the exact surah segments and ayah ranges inside it and jumps straight to the starting ayah on click.
- **Full-Text Search (`Ctrl+K` / `Cmd+K`):** Search across all 6,236 ayat by English phrase or Arabic text (Tashkeel-insensitive) via a lazy-loaded static index (`public/data/search.json`).
- **Ayah Jump, Bookmarks & Copy:**
  - Jump directly to any ayah number in the current surah from the top bar.
  - Bookmark any ayah (`localStorage`) and return via the **Resume `Surah:Ayah`** pill in the top bar.
  - One-click copy for Arabic text, English translation, and `Surah:Ayah` citation.
- **Mushaf Typography (`Options ▾`):**
  - **Scripts:** `Uthmani`, `IndoPak` (cleaned of proprietary PUA glyphs), `Imlaei`
  - **Fonts:** `Scheherazade New`, `Amiri`, `Noto Naskh Arabic`
  - **Sizes:** `Small`, `Medium`, `Large`
  - **Tashkeel Toggle:** Show or strip Arabic vowel marks/diacritics for reading practice.
  - **Dark / Light Theme** & print-friendly stylesheet (`Ctrl+P`).
- **Installable Offline PWA:** Includes `manifest.webmanifest`, `icon.svg`, and `sw.js` to cache visited surahs and static assets for offline reading.

---

## Keyboard Shortcuts

| Key | Action |
| :--- | :--- |
| `←` / `→` | Previous / Next Surah |
| `Ctrl+K` / `Cmd+K` | Open full-Qur'an search |
| `/` | Open sidebar & focus Surah/Juz filter |
| `w` | Toggle Word-by-Word mode |
| `o` | Toggle Options panel |
| `Esc` | Close search modal, word lookup bar, or mobile sidebar |

---

## Local Development & Build

```bash
npm install
npm run dev
```

Build production bundle into `dist/`:

```bash
npm run build
```

Re-fetch and clean the static JSON dataset from Quran.com v4 API (`chapters.json`, `surahs/1..114.json`):

```bash
node scripts/fetch-quran.mjs
```

---

## Attribution & License

- **Code:** Licensed under the [MIT License](LICENSE).
- **Qur'an Data & Audio:** Arabic scripts, Tajweed markup, word-by-word corpus, audio recitations, and Saheeh International translation are sourced from [Quran.com](https://quran.com). The bundled data under `public/data/` is **not** covered by the MIT license and remains subject to Quran.com / Quran Foundation Developer Terms and third-party translation rights (including Saheeh International, distributed unmodified with attribution).
