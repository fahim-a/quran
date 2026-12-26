# Al-Qur'an Al-Kareem — Mushaf & Word-by-Word Study

A static, offline-capable React + Vite web app for reading and studying the Qur'an—featuring continuous Mushaf text, connected transliteration, word-by-word breakdown, Tajweed color-coding, word-synced audio, and per-ayah Tafsīr.

**Live:** [mushaf.ca](https://mushaf.ca)

---

## Features

### Reading & Study Modes
- **Continuous Mode (Default):** Opens in dark mode with `Uthmani` script, `Scheherazade New` font, `Large` size, **Tajweed** color-coding, a full-verse **Connected Transliteration** line, and **Saheeh International** translation.
- **Pure Mushaf Flow:** Toggle **Transliteration** and **Full Verse** off in **Options ▾** for an unbroken Mushaf page with inline `﴿١﴾` markers.
- **Word-by-Word Mode:** Toggle **Word-by-Word** in **Options ▾** (or press `w`) to display every word as an RTL card with its transliteration and English meaning stacked underneath.
- **Click-a-Word Lookup (Continuous Mode):** Clicking any Arabic word in continuous mode opens a compact bottom lookup bar showing its Arabic, transliteration, English meaning, **3-letter Arabic root**, and a single-word audio button (`Esc` or `×` to close).
- **Second Translation:** Switch between **Saheeh International**, **M.A.S. Abdel Haleem**, or **Both** side-by-side in **Options ▾**.

### Context, Tafsīr & Roots
- **Per-Ayah Tafsīr (Offline-Bundled):** Click the book icon on any ayah header to read **Tafsīr Ibn Kathīr (Abridged)** for all `6,236` ayat (`public/data/tafsir/1..114.json`).
- **Surah Historical Context:** Click **Context ▾** under any Surah title for a concise summary and expandable full historical background (`public/data/info/1..114.json`).
- **Arabic Roots:** `50,268` triliteral Arabic roots (sourced from `quran-morphology.txt`) shown in word-card tooltips and the inline word lookup bar.
- ***Sajdah* Badges:** Displays a `۩ Sajdah` indicator on all 15 verses of prostration (*Sajdah al-Tilawah*).

### Audio Recitation & Hifz (Memorization)
- **Word-Synced Highlighting:** Click `▶` on any ayah header or **Play Full Surah** under the Surah title to highlight each word in real time as it is recited (auto-expanding long surahs and scrolling each active ayah into view).
- **Dual Reciters:** Switch between **Mishary Alafasy** and **Mahmoud Khalil Al-Husary** (`public/data/audio/` and `public/data/audio-husary/`).
- **Hifz Controls:** Adjust playback speed (`0.75x`, `1x`, `1.25x`) and toggle **Loop Ayah** in **Options ▾**.

### Navigation, Search & Offline PWA
- **114 Surahs & 30-Juz Tree:** Switch between **Surahs (114)** and an expandable **Juz (30)** tree in the sidebar (`public/data/juzs.json`). Expanding a Juz shows the exact surah segments and ayah ranges inside it and jumps straight to the starting ayah on click.
- **Reading Progress Tracker:** Mark completed surahs with **Mark Read** (`✓` badges and `X/114 read` counter saved in `localStorage`).
- **Full-Text Search (`Ctrl+K` / `Cmd+K`):** Search across all `6,236` ayat by English phrase or Arabic text (Tashkeel-insensitive) via `public/data/search.json`.
- **Ayah Jump, Bookmarks & Copy:** Jump to any ayah in the current surah, bookmark your spot (**Resume `Surah:Ayah`** pill in the sticky top bar), or copy Arabic + translation with one click.
- **Mushaf Typography (`Options ▾`):**
  - **Scripts:** `Uthmani`, `IndoPak` (cleaned of proprietary PUA glyphs), `Imlaei`
  - **Fonts:** `Scheherazade New`, `Amiri`, `Noto Naskh Arabic`
  - **Sizes:** `Small`, `Medium`, `Large`
  - **Tashkeel & Connected Recitation Toggles:** Strip vowel marks for reading practice, or toggle cross-word *Idgham* / *Iqlab* and ayah-end *Waqf* transliteration adjustments (`hudan lil'muttaqīna` → `hudal lil'muttaqīn`).
- **Offline PWA (~33 MB):** Includes `manifest.webmanifest`, `icon.svg`, and `sw.js` (`quran-static-v2`), plus a one-click **Download All for Offline (~33 MB)** button in **Options ▾** to cache all `690` JSON files and Google Fonts `.woff2` files locally. *(Audio MP3s stream on demand when online.)*

---

## Keyboard Shortcuts (Desktop)

| Key | Action |
| :--- | :--- |
| `←` / `→` | Previous / Next Surah |
| `Ctrl+K` / `Cmd+K` | Open full-Qur'an search |
| `/` | Open sidebar & focus Surah/Juz filter |
| `w` | Toggle Word-by-Word mode |
| `o` | Toggle Options panel |
| `Esc` | Close search modal, word lookup bar, or mobile sidebar |

---

## Local Development & Data Scripts

```bash
npm install
npm run dev
npm run build
```

Data refresh scripts under `scripts/`:
- `node scripts/fetch-quran.mjs` — Surah metadata, all 4 Arabic scripts, word-by-word data, and Saheeh International translation
- `node scripts/fetch-extras.mjs` — Arabic roots (`quran-morphology.txt`), Al-Husary audio timestamps, and M.A.S. Abdel Haleem translation
- `node scripts/fetch-audio-timings.mjs` — Mishary Alafasy word-level audio timestamps
- `node scripts/fetch-info.mjs` — Surah historical context (`chapter_info`)
- `node scripts/fetch-tafsir.mjs` — Per-ayah Tafsīr Ibn Kathīr (Abridged)

---

## Attribution & License

- **Code:** Licensed under the [MIT License](LICENSE).
- **Qur'an Data & Audio:** Arabic scripts, Tajweed markup, word-by-word corpus, audio recitations, Tafsīr Ibn Kathīr, historical context, and translations are sourced from [Quran.com](https://quran.com) (with triliteral roots from [`mustafa0x/quran-morphology`](https://github.com/mustafa0x/quran-morphology)). Bundled data under `public/data/` is **not** covered by the MIT license and remains subject to Quran.com / Quran Foundation Developer Terms and third-party translation rights.
