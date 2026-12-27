# Al-Qur'an Al-Kareem — Mushaf & Word-by-Word Study

A fast, static, offline-capable React + Vite web app for reading, listening to, and studying the Qur'an—featuring continuous Mushaf text, connected transliteration, word-by-word breakdown, Tajweed color-coding, word-synced audio across 5 reciters, dual Tafsīrs, and Hifz memorization tools.

**Live:** [mushaf.ca](https://mushaf.ca)

---

## Screenshots

| Continuous Mushaf, Tajweed & Options | Word-by-Word Breakdown |
| :---: | :---: |
| ![Mushaf Continuous, Tajweed & Options View](docs/screenshots/mushaf-overview.png) | ![Word-by-Word Study View](docs/screenshots/word-by-word.png) |

| Tafsīr & Anchored Word Lookup | Sepia Theme & Audio Mini-Player |
| :---: | :---: |
| ![Per-Ayah Tafsir & Word Lookup](docs/screenshots/tafsir-and-lookup.png) | ![Sepia Theme & Floating Mini-Player](docs/screenshots/audio-and-sepia.png) |

| Full-Qur'an Search (`Ctrl+K`) | Tajweed Color Guide (`?`) |
| :---: | :---: |
| ![Full-Quran Search Modal](docs/screenshots/search-modal.png) | ![Tajweed Color Guide Modal](docs/screenshots/tajweed-guide.png) |

---

## Features

### Reading & Study Modes
- **Themes (Dark, Sepia, Light):** Switch between **Dark**, **Sepia** (warm low-glare paper), and **Light** from the palette dropdown in the top bar.
- **Continuous Mode (Default):** Opens in dark mode with `Uthmani` script, `Scheherazade New` font, **Tajweed** color-coding, a full-verse **Connected Transliteration** line, and **Saheeh International** translation. All verses in a surah render automatically with CSS `content-visibility: auto` for smooth scrolling.
- **Pure Mushaf Flow:** Toggle **Transliteration** and **Full Verse** off in **Options ▾** for an unbroken Mushaf page with inline `﴿١﴾` markers.
- **Word-by-Word Mode:** Toggle **Word-by-Word** in **Options ▾** (or press `w`) to display every word as an RTL card with its transliteration and English meaning stacked underneath.
- **Split-Screen View:** Toggle **Split View** in **Options ▾** to read Arabic and English translation side-by-side in two columns.
- **Focus / Distraction-Free Mode:** Press `f` (or toggle **Focus** in the top bar) to hide navigation and chrome for uninterrupted reading.
- **Anchored Word Lookup (Continuous Mode):** Clicking any Arabic word opens an anchored popup showing its Arabic, transliteration, English meaning, **3-letter Arabic root**, and single-word pronunciation audio (`Esc` or `×` to close).
- **Dual Translations:** Switch between **Saheeh International**, **M.A.S. Abdel Haleem**, or **Both** side-by-side in **Options ▾ → Translation & Tafsīr**.

### Context, Tafsīr & Structural Markers
- **Dual Per-Ayah Tafsīr (Offline-Bundled, On-Demand):** Click the book icon on any ayah header to read **Tafsīr Ibn Kathīr (Abridged)** or **Tazkirul Quran** across all `6,236` ayat (`public/data/tafsir/` and `public/data/tafsir-817/`), with automatic resolution for grouped ayah passages.
- **Surah Historical Context & Stats:** Click **Context ▾** under any Surah title for a concise summary, expandable historical background (`public/data/info/`), and Surah stats (ayat count, word count, Juz span, and chronological revelation order).
- **Arabic Roots:** `50,268` triliteral Arabic roots (sourced from `quran-morphology.txt`) shown in word-card tooltips and the anchored inline word popup.
- ***Sajdah* & *Rub el-Hizb* Markers:** Displays `۩ Sajdah` badges on all 15 verses of prostration and `۞` *Rub el-Hizb* quarter-juz markers (`public/data/rubs.json`).
- **Tajweed Color Guide (`?`):** Built-in guide with large Arabic Qur'anic examples and pronunciation cues for Idgham, Ghunnah/Iqlab, Ikhfa, Qalqalah, Madd, and Hamzat al-Wasl.

### Audio Recitation & Hifz (Memorization)
- **5 Reciters with Word-Synced Highlighting:** Switch between **Mishary Alafasy**, **Mahmoud Khalil Al-Husary**, **Muhammad Siddiq Al-Minshawi**, **Abdul Basit**, and **Abdur-Rahman As-Sudais** (`public/data/audio*/`). Highlights each word in real time as it is recited.
- **Floating Mini-Player:** Always-accessible bottom bar while playing with **Pause / Resume**, **Focus** (scrolls the currently recited word back into view), **-10s** rewind, **seek scrubber**, **elapsed/total time**, **speed (`0.75x`, `1x`, `1.25x`)**, **Loop Ayah**, and **Stop**.
- **Play From Here & Auto-Next:** Start continuous recitation from any ayah (`⟫` button on any verse) and optionally auto-advance to the next surah when **Play Full Surah** finishes.
- **Sleep Timer:** Automatically stop playback after `15 min`, `30 min`, or `End of Surah`.

### Navigation, Bookmarks, Sharing & Offline PWA
- **114 Surahs, 30-Juz Tree & Pages:** Browse by **Surahs (114)** or an expandable **Juz (30)** tree in the sidebar (`public/data/juzs.json`, `public/data/pages.json`).
- **Curated Bookmarks & Reading Tracker:** Save multiple named bookmarks (plus a quick **Resume `Surah:Ayah`** pill), track completed surahs (`Mark Read` / `X/114 read`), and get a Friday **Surah Al-Kahf** reminder pill.
- **Full-Text Search & Direct Jump (`Ctrl+K` / `Cmd+K`):** Search across all `6,236` ayat by English phrase or Arabic text (Tashkeel-insensitive) via `public/data/search.json`, or jump directly with `S:A` (e.g. `2:255`) or **Daily / Random Ayah**.
- **Share Menu (Copy, Quote & PNG Card):** Click the Share icon on any ayah header to copy Arabic + translation, copy a formatted quote with a `mushaf.ca/#S:N` link, or download a styled **PNG quote card**.
- **Mushaf Typography (`Options ▾`):**
  - **Scripts:** `Uthmani`, `IndoPak` (auto-selects `Noto Nastaliq Urdu` and strips proprietary PUA glyphs), `Imlaei`
  - **Fonts:** `Scheherazade New`, `Amiri`, `Noto Naskh Arabic`, `Noto Nastaliq Urdu`
  - **Smooth Sliders & Reset:** Percentage-based Arabic **Size** and **Spacing** sliders (`100%` default), plus a **Reset Defaults** button.
  - **Tashkeel & Connected Recitation Toggles:** Strip vowel marks for reading practice, or toggle cross-word *Idgham* / *Iqlab* and ayah-end *Waqf* transliteration adjustments (`hudan lil'muttaqīna` → `hudal lil'muttaqīn`).
- **Top Reading Progress Bar & Offline PWA (`~32 MB`):** Ref-driven top reading progress bar, `manifest.webmanifest`, scalable SVG `MushafLogo` & `icon.svg`, and `sw.js` split into `STATIC_CACHE` (`quran-static-v22`) + persistent `DATA_CACHE` (`quran-data-v1`). Click **Download All for Offline (~32 MB)** in **Options ▾** to cache all text, Tafsīr, search, active reciter timing JSONs, and Google Fonts `.woff2` files locally. *(Audio MP3s stream on demand from QuranicAudio when online.)*

---

## Keyboard Shortcuts (Desktop)

| Key | Action |
| :--- | :--- |
| `←` / `→` | Previous / Next Surah |
| `Ctrl+K` / `Cmd+K` | Open full-Qur'an search |
| `/` | Open sidebar & focus Surah/Juz filter |
| `Space` | Pause / Resume mini-player audio |
| `w` | Toggle Word-by-Word mode |
| `o` | Toggle Options panel |
| `f` | Toggle Focus (distraction-free) mode |
| `?` | Open Tajweed Color Guide & Reader Tips |
| `Esc` | Close modals, word lookup popup, or mobile sidebar |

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
- `node scripts/fetch-more-reciters-and-rubs.mjs` — Al-Minshawi & Abdul Basit timings + *Rub el-Hizb* (`۞`) markers
- `node scripts/fetch-sudais.mjs` — Abdur-Rahman As-Sudais word-level audio timestamps
- `node scripts/fetch-info.mjs` — Surah historical context (`chapter_info`)
- `node scripts/fetch-tafsir.mjs` — Per-ayah Tafsīr Ibn Kathīr (Abridged)
- `node scripts/fetch-tazkirul-and-revelation.mjs` — Per-ayah Tafsīr Tazkirul Quran (`817`) + chronological revelation order

---

## Attribution & License

- **Code:** Licensed under the [MIT License](LICENSE).
- **Qur'an Data & Audio:** Arabic scripts, Tajweed markup, word-by-word corpus, audio recitations (`download.quranicaudio.com`), Tafsīr Ibn Kathīr & Tazkirul Quran, historical context, and translations are sourced from [Quran.com](https://quran.com) (with triliteral roots from [`mustafa0x/quran-morphology`](https://github.com/mustafa0x/quran-morphology)). Bundled data under `public/data/` is **not** covered by the MIT license and remains subject to Quran.com / Quran Foundation Developer Terms and third-party translation rights.
