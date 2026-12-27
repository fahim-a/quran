# Al-Qur'an Al-Kareem — Mushaf & Word-by-Word Study

A fast, static, offline-capable React + Vite web app for reading, listening to, and studying the Qur'an—featuring continuous Mushaf text, connected transliteration, word-by-word breakdown, Tajweed color-coding, word-synced audio across 12 reciters, dual Tafsīrs, and Hifz memorization tools.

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
- **Themes (Dark, Dark Sepia, Sepia, Light):** Switch between **Dark**, **Dark Sepia**, **Sepia** (warm low-glare paper), and **Light** from the palette dropdown in the top bar.
- **Tabbed Options Panel (`Options ▾`):** Organized into 4 compact tabs (**Reading · Appearance · Audio · More**) with a **Minimize ▲** button and a mutually exclusive **View** picker (**Continuous**, **Word-by-Word**, **Single Verse**, **Page (604)**).
- **Continuous Mode (Default):** Opens in dark mode with `Uthmani` script, `Scheherazade New` font, **Tajweed** color-coding, a full-verse **Connected Transliteration** line, and **Saheeh International** translation. All verses in a surah render automatically with CSS `content-visibility: auto` for smooth scrolling.
- **Pure Mushaf Flow:** Toggle **Transliteration** and **Full Verse** off in **Options ▾ → Reading** for an unbroken Mushaf page with inline `﴿١﴾` markers.
- **Word-by-Word Mode:** Select **Word-by-Word** in **Options ▾ → Reading** (or press `w`) to display every word as an RTL card with its transliteration and English meaning stacked underneath—tapping any word card also plays its single-word recitation.
- **Split-Screen View:** Toggle **Split View** in **Options ▾ → Reading** to read Arabic and English translation side-by-side in two columns.
- **Single-Verse Zen Mode (`z`):** Center one verse at a time with `Prev Ayah / Next Ayah` navigation (synced with `←` / `→` keys, mobile left/right touch swipe, and audio playback).
- **Focus / Distraction-Free Mode (`f`):** Hide navigation and chrome for uninterrupted reading, with a floating **Exit Focus** pill (plus top-bar `▲` & Options minimize controls, and auto-close on outside click).
- **Scroll-Place Preservation & Tashkeel Peek:** Switching between Continuous, Word-by-Word, Split View, and Tashkeel keeps your currently visible ayah anchored in view; when Tashkeel is hidden, tapping any word temporarily reveals its vowel marks inline.
- **Anchored Word Lookup & Arabic Root Explorer:** Clicking any Arabic word opens an anchored popup showing its Arabic, transliteration, English meaning, clickable **3-letter Arabic root** (opens cross-Qur'an root matches via `public/data/roots-index.json`), and single-word pronunciation audio (`Esc` or `×` to close).
- **8 English Translations:** Switch between **Saheeh International**, **M.A.S. Abdel Haleem** (or **Both** side-by-side), **Fadel Soliman (Bridges)**, **Mufti Taqi Usmani**, **Abdullah Yusuf Ali**, **M. Pickthall**, **Al-Hilali & Khan**, and **A. Maududi** in **Options ▾ → Reading**.

### Context, Tafsīr & Structural Markers
- **Dual Per-Ayah Tafsīr (Offline-Bundled, On-Demand):** Click the book icon on any ayah header to read **Tafsīr Ibn Kathīr (Abridged)** or **Tazkirul Quran** across all `6,236` ayat (`public/data/tafsir/` and `public/data/tafsir-817/`), with `‹ / ›` Prev/Next ayah stepping, `S / M / L` text sizing, 1-click **Copy Verse + Tafsīr**, and automatic resolution for grouped ayah passages.
- **Per-Ayah Local Study Notes:** Open **Add/Edit Study Note** from any verse's **More / Share** menu to save personal reflections in `localStorage` (verses with a saved note display a clickable **Note** pill in the verse header), browse/jump/delete all saved notes from the top-bar **Notes (N)** menu, and export everything cleanly as Markdown (`.md`).
- **Surah Historical Context & Stats:** Click **Context ▾** under any Surah title for a concise summary, expandable historical background (`public/data/info/`), and Surah stats (ayat count, word count, Juz span, and chronological revelation order).
- **Arabic Roots:** `50,268` triliteral Arabic roots (sourced from `quran-morphology.txt`) shown in word-card tooltips and the anchored inline word popup.
- ***Sajdah*, *Rub el-Hizb* & *Rukūʿ* Markers:** Displays `۩ Sajdah` badges on all 15 verses of prostration, `۞ Hizb X · 1/4–4/4` quarter-juz markers (`public/data/rubs.json`), and `ع Rukūʿ` thematic section markers (`public/data/rukus.json`) with **Next Section ›** jump navigation.
- **Full-Page Live Guide (`#guide` / `?`) & Learn Arabic (`#learn`):** Dedicated hash-routed full-page views with a sticky **Back to Mushaf** header and browser Back/Forward support—featuring the Tajweed Color Guide, plain-English glossary, 12 reciter bios, plus **Learn Arabic** (28-letter spotlight & **Letter Quiz**, expandable 4-Form Cheat Sheet with the 6 non-connectors filter, Build-a-Word Sandbox, Tashkeel guide, 28 real Qur'anic words with reciter audio & **Audio Quiz**, Interactive Tajweed Color Spotter, and **Sun vs. Moon Letter Sorter** with full 14/14 reference).

### Audio Recitation & Hifz (Memorization)
- **12 Reciters with Word-Synced Highlighting:** Switch between **Mishary Alafasy**, **Al-Husary** (*Murattal* & *Muʿallim*), **Al-Minshawi** (*Murattal* & *Mujawwad*), **Abdul Basit** (*Murattal* & *Mujawwad*), **As-Sudais**, **Saʿūd ash-Shuraym**, **Abu Bakr al-Shatri**, **Hani ar-Rifai**, and **Mohamed al-Tablawi** (`public/data/audio*/`) in **Options ▾ → Audio**. Highlights each word in real time as it is recited.
- **Floating Mini-Player, Live A–B Loop & Repeat Pause:** Responsive bottom dock while playing with **Pause / Resume**, **Focus** (returns to the Mushaf if on `#learn`/`#guide` and scrolls the currently recited word into view), **-10s** rewind, **seek scrubber**, **elapsed/total time**, **speed (`0.75x`, `1x`, `1.25x`, `1.5x`)**, **Repeat (`1×`, `3×`, `5×`, `∞`)**, live **A–B Verse Range Loop** (clicking **Loop** starts playback immediately and updates live mid-playback), **Repeat-After-Reciter Pause (`2s / 4s / 6s`)** (configured in **Options ▾ → Audio**), seamless mid-ayah reciter switching, **Stop**, and a dismissible toast if an audio stream fails to load.
- **Play From Here & Auto-Next:** Start continuous recitation from any ayah via **Play From Here** in any verse's **More / Share** menu and optionally auto-advance to the next surah when **Play Full Surah** finishes.
- **Sleep Timer:** Automatically stop playback after `15 min`, `30 min`, or `End of Surah`.

### Navigation, Bookmarks, Sharing & Offline PWA
- **114 Surahs, 30-Juz Tree & Pages:** Browse by **Surahs (114)** or an expandable **Juz (30)** tree in the sidebar (`public/data/juzs.json`, `public/data/pages.json`).
- **Curated Bookmarks, Inline Rename & Reading Tracker:** Save multiple bookmarks with inline renaming (`✎`), track completed surahs (`Mark Read` / `X/114 read`), and get a Friday **Surah Al-Kahf** reminder pill.
- **Export / Import Backup (JSON):** Save or restore all bookmarks, study notes, read surahs, and reading preferences (with JSON validation & status feedback) from **Options ▾ → More**.
- **Auto-Resume, Live `Juz · Page` Pill & Inline Ayah Jump:** Scroll-synced `Juz X · Page Y / 604` header updates live as you read, saves your last viewed ayah for auto-resume on reload, and provides an inline `Ayah 1–N` quick-jump in surahs with >10 verses.
- **Full-Text Search, Transliteration Jumps & Deep-Links (`Ctrl+K` / `Cmd+K`):** Search across all `6,236` ayat by English phrase or Arabic text (Tashkeel-insensitive) via `public/data/search.json` (with total match count and `Enter`-to-jump), jump directly with `S:A` (e.g. `2:255`), transliterations (`kursi`, `fatiha`, `kahf`, `yasin`, `mulk`, `ikhlas`), **15 Sajdah Verses**, **Stories of the Prophets**, **Qur'anic Du'as**, or **Random Ayah**. URL hashes (`#S:A`) and `?s=S&a=A` links stay synced on navigation.
- **Share & More Menu (Play From Here, Study Notes, Copy & PNG Card):** Each verse header features 4 clean icons (**Play**, **Tafsīr**, **More / Share**, **Bookmark**). Click **More / Share** to start **Play From Here**, **Add/Edit Study Note**, copy text/quote/range, share, or download a styled **PNG quote card**—all using your active translation and Arabic font across all 4 themes (Dark, Dark Sepia, Sepia, Light).
- **Mushaf Typography (`Options ▾ → Appearance`):**
  - **Scripts:** `Uthmani`, `IndoPak` (auto-selects `Noto Nastaliq Urdu` and strips proprietary PUA glyphs), `Imlaei`
  - **Fonts:** `Scheherazade New` (default), plus on-demand loading for `Amiri`, `Noto Naskh Arabic`, and `Noto Nastaliq Urdu`
  - **Smooth Sliders & Reset:** Percentage-based Arabic **Size** and **Spacing** sliders (`100%` default), plus a **Reset Defaults** button in **Options ▾ → More**.
  - **Tashkeel & Connected Recitation Toggles:** Strip vowel marks for reading practice, or toggle cross-word *Idgham* / *Iqlab* and ayah-end *Waqf* transliteration adjustments (`hudan lil'muttaqīna` → `hudal lil'muttaqīn`).
- **Top Reading Progress Bar & Offline PWA (`~32 MB`):** Ref-driven top reading progress bar, `manifest.webmanifest`, scalable SVG `MushafLogo` & `icon.svg`, and `sw.js` split into auto-stamped `STATIC_CACHE` (updated automatically on Vite build) + persistent `DATA_CACHE` (`quran-data-v1`). Click **Offline (~32 MB)** in **Options ▾ → More** to cache all surahs, Tafsīr, `rukus.json`, `roots-index.json`, search, active reciter timing JSONs, and Google Fonts `.woff2` files locally (automatically shows **Update Offline** if you switch reciter or translation). *(Audio MP3s stream on demand from QuranicAudio when online.)*

---

## Keyboard Shortcuts (Desktop)

| Key | Action |
| :--- | :--- |
| `←` / `→` | Previous / Next Surah (or Prev / Next Ayah in Single Verse mode) |
| `Ctrl+K` / `Cmd+K` | Open full-Qur'an search |
| `/` | Open sidebar & focus Surah/Juz filter |
| `Space` | Pause / Resume mini-player audio |
| `w` | Toggle Word-by-Word mode |
| `o` | Toggle Options panel |
| `f` | Toggle Focus (distraction-free) mode |
| `z` | Toggle Single-Verse Zen Card mode |
| `?` | Open Live Guide (`#guide`) & Tajweed reference |
| `Esc` | Close Search, popovers, word lookup, mobile sidebar, or return to Mushaf |

---

## Local Development & Data Scripts

```bash
npm install
npm run dev
npm test
npm run test:coverage
npm run build
npm run deploy
```

Data refresh script under `scripts/` (tracks per-dataset sync timestamps in `public/data/meta.json`; last full data sync: **2026-12-26**):

```bash
node scripts/sync-data.mjs --all           # Refresh all datasets
node scripts/sync-data.mjs --reciters      # Refresh audio timing segments only
node scripts/sync-data.mjs --tafsir        # Refresh Ibn Kathir & Tazkirul Quran
node scripts/sync-data.mjs --translations  # Refresh all extra English translations
```

Available flags: `--quran`, `--roots`, `--translations` (`--tr85`), `--tafsir`, `--info`, `--rubs`, `--reciters`, `--all`.

---

## Attribution & License

- **Code:** Licensed under the [MIT License](LICENSE).
- **Qur'an Data & Audio:** Arabic scripts, Tajweed markup, word-by-word corpus, audio recitations (`download.quranicaudio.com`), Tafsīr Ibn Kathīr & Tazkirul Quran, historical context, and translations are sourced from [Quran.com](https://quran.com) (with triliteral roots from [`mustafa0x/quran-morphology`](https://github.com/mustafa0x/quran-morphology)). Bundled data under `public/data/` is **not** covered by the MIT license and remains subject to Quran.com / Quran Foundation Developer Terms and third-party translation rights.
