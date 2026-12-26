# Al-Qur'an Al-Kareem — Word-by-Word Study

A static, zero-backend React + Vite web app for studying the Qur'an word-by-word with Arabic script, transliteration, and English translation stacked directly underneath each word.

**Live:** [quran.fahim.ca](https://quran.fahim.ca)

## Features

- **Full Qur'an (100% Static):** All **114 surahs**, **6,236 ayat**, and **77,429 words** bundled as per-surah static JSON files under `public/data/surahs/`.
- **Stacked Word Cards (RTL):** Arabic word, transliteration, and word-by-word English meaning aligned right-to-left, plus full-verse Saheeh International translation underneath.
- **Connected Recitation Mode:** Optional rule-based transliteration adjustments for cross-word *Idgham* / *Iqlab* and ayah-end *Waqf* pauses (e.g., `hudan lil'muttaqīna` → `hudal lil'muttaqīn`).
- **Tajweed Color-Coding:** Color-highlighted Tajweed rules (*Idgham*, *Ghunnah*, *Ikhfa*, *Qalqalah*, *Madd*, *Wasl*/silent letters) on Uthmani script with an inline legend.
- **Mushaf & Study Controls:**
  - Switch scripts: **IndoPak**, **Uthmani**, or **Imlaei**
  - Switch Arabic fonts: **Scheherazade New**, **Amiri**, or **Noto Naskh Arabic**
  - Toggle **Transliteration**, **Word Meaning**, **Full Verse**, and **Tashkeel** (vowel marks) independently
  - **Dark / Light** theme, **Small / Medium / Large** text sizing, searchable 114-surah sidebar, and **Ayah Jump**
  - Print-friendly stylesheet (`Ctrl+P` strips navigation and controls)

## Local Development

```bash
npm install
npm run dev
```

To build the static production bundle into `dist/`:

```bash
npm run build
```

To re-fetch and clean the static JSON dataset from the Quran.com API:

```bash
node scripts/fetch-quran.mjs
```

## Attribution

Arabic scripts (Uthmani, IndoPak, Imlaei), Tajweed markup, word-by-word corpus, and Saheeh International translation are sourced from [Quran.com](https://quran.com).

## License

Source code in this repository is licensed under the [MIT License](LICENSE).

The bundled Qur'an text, word-by-word data, and translations under `public/data/` are not covered by the MIT license—they remain subject to [Quran.com / Quran Foundation](https://quran.com) terms and the respective rights of third-party translation authors (including Saheeh International, which is distributed unmodified with attribution).
