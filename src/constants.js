export const SCRIPTS = {
  uthmani: {
    label: 'Uthmani',
    key: 'u',
    sub: 'Madani Mushaf · Tajweed-ready',
    tooltip: 'Standard Madani Uthmani orthography (supports Tajweed color-coding).',
    bismillah: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ',
  },
  indopak: {
    label: 'IndoPak',
    key: 'i',
    sub: 'South Asian Nastaʿlīq script',
    tooltip: '15-line South Asian IndoPak script; auto-selects Noto Nastaliq Urdu.',
    bismillah: 'بِسۡمِ اللهِ الرَّحۡمٰنِ الرَّحِيۡمِ',
  },
  imlaei: {
    label: 'Imlaei',
    key: 'm',
    sub: 'Modern standard Arabic',
    tooltip: 'Clean modern Arabic spelling without archaic Uthmani letter forms.',
    bismillah: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
  },
};

export const ARABIC_FONTS = {
  amiri: {
    label: 'Amiri',
    family: "'Amiri', serif",
    sub: 'Classic Cairo Naskh',
    tooltip: 'Traditional Naskh typeface modeled after the Bulaq/Cairo print.',
  },
  scheherazade: {
    label: 'Scheherazade',
    family: "'Scheherazade New', serif",
    sub: 'Crisp wide-spaced Naskh',
    tooltip: 'Highly legible Naskh font with generous Tashkeel clarity (default).',
  },
  noto: {
    label: 'Noto Naskh',
    family: "'Noto Naskh Arabic', serif",
    sub: 'Clean geometric Naskh',
    tooltip: 'Balanced, modern Google Noto Naskh Arabic typeface.',
  },
  nastaliq: {
    label: 'Nastaliq (IndoPak)',
    family: "'Noto Nastaliq Urdu', 'Scheherazade New', serif",
    sub: 'Slanted South Asian calligraphy',
    tooltip: 'Traditional slanted Nastaʿlīq script used in IndoPak Mushafs.',
  },
};

export const TRANSLATIONS = [
  {
    id: 'saheeh',
    folder: null,
    label: 'Saheeh Intl',
    sub: 'Clear, literal modern English',
    tooltip: 'Saheeh International — widely used, faithful modern English rendering.',
  },
  {
    id: 'haleem',
    folder: 'tr85',
    label: 'Abdel Haleem',
    sub: 'Idiomatic Oxford translation',
    tooltip: 'M.A.S. Abdel Haleem — smooth, contemporary Oxford World’s Classics style.',
  },
  {
    id: 'both',
    folder: 'tr85',
    label: 'Both (Saheeh + Haleem)',
    sub: 'Side-by-side comparison',
    tooltip: 'Display Saheeh International and Abdel Haleem together on each verse.',
  },
  {
    id: 'tr149',
    folder: 'tr149',
    label: 'Fadel Soliman (Bridges)',
    sub: 'Modern · Arabic grammar-aware',
    tooltip: 'Bridges’ Translation by Fadel Soliman — clear modern English attentive to Arabic shifts.',
  },
  {
    id: 'tr84',
    folder: 'tr84',
    label: 'Mufti Taqi Usmani',
    sub: 'Contemporary classical scholar',
    tooltip: 'Mufti Taqi Usmani — accurate, lucid modern English grounded in traditional scholarship.',
  },
  {
    id: 'tr22',
    folder: 'tr22',
    label: 'Abdullah Yusuf Ali',
    sub: 'Classic poetic English (1934)',
    tooltip: 'Abdullah Yusuf Ali — renowned literary and poetic 20th-century translation.',
  },
  {
    id: 'tr19',
    folder: 'tr19',
    label: 'M. Pickthall',
    sub: 'Classic literary English (1930)',
    tooltip: 'Mohammed Marmaduke Pickthall — The Meaning of the Glorious Koran (1930).',
  },
  {
    id: 'tr203',
    folder: 'tr203',
    label: 'Al-Hilali & Khan',
    sub: 'Traditional · Explanatory notes',
    tooltip: 'The Noble Qur’an by Al-Hilali & Khan — traditional rendering with inline clarifications.',
  },
  {
    id: 'tr95',
    folder: 'tr95',
    label: 'A. Maududi (Tafhim)',
    sub: 'Interpretive fluent English',
    tooltip: 'Sayyid Abul Ala Maududi — Tafhīm al-Qur’ān English translation.',
  },
];

export const TAFSIRS = [
  {
    id: '169',
    label: 'Ibn Kathīr',
    sub: 'Classic 14th-c. narration-based',
    tooltip: 'Tafsīr Ibn Kathīr (Abridged) — classic Qur’an, Hadith, and Companion commentary.',
  },
  {
    id: '817',
    label: 'Tazkirul Quran',
    sub: 'Modern thematic reflection',
    tooltip: 'Maulana Wahiduddin Khan — concise, contemporary thematic commentary.',
  },
];

export const RECITERS = {
  alafasy: {
    label: 'Alafasy',
    folder: 'audio',
    fullName: 'Sheikh Mishary Rashid Alafasy',
    origin: 'Kuwait · b. 1976',
    style: 'Contemporary Murattal',
    bio: 'Kuwaiti Imam and Qāriʾ celebrated for his clear, melodic voice and mastery of the ten canonical Qirāʾāt.',
  },
  husary: {
    label: 'Al-Husary',
    folder: 'audio-husary',
    fullName: 'Sheikh Mahmoud Khalil Al-Husary',
    origin: 'Egypt · 1917–1980',
    style: 'Classic Egyptian Murattal',
    bio: 'First reciter to record the complete Qur’an in measured Murattal style; widely regarded as the gold standard for Tajweed precision.',
  },
  'husary-muallim': {
    label: 'Al-Husary (Muʿallim)',
    folder: 'audio-husary-muallim',
    fullName: 'Sheikh Mahmoud Khalil Al-Husary — Muʿallim',
    origin: 'Egypt · 1917–1980',
    style: 'Teaching / Learning Edition',
    bio: 'Special pedagogical recording paced slowly with natural pauses so students and children can repeat and memorize accurately.',
  },
  minshawi: {
    label: 'Al-Minshawi',
    folder: 'audio-minshawi',
    fullName: 'Sheikh Muhammad Siddiq Al-Minshawi',
    origin: 'Egypt · 1920–1969',
    style: 'Classic Egyptian Murattal',
    bio: 'Known as "The Weeping Voice" (Al-Ṣawt al-Bākī), revered for his deeply moving and reflective recitation.',
  },
  'minshawi-mujawwad': {
    label: 'Al-Minshawi (Mujawwad)',
    folder: 'audio-minshawi-mujawwad',
    fullName: 'Sheikh Muhammad Siddiq Al-Minshawi — Mujawwad',
    origin: 'Egypt · 1920–1969',
    style: 'Classic Egyptian Mujawwad',
    bio: 'Expressive, slower melodic recitation showcasing classical Egyptian maqāmāt and emotional depth.',
  },
  abdulbasit: {
    label: 'Abdul Basit',
    folder: 'audio-abdulbasit',
    fullName: 'Sheikh Abdul Basit ’Abd us-Samad',
    origin: 'Egypt · 1927–1988',
    style: 'Classic Egyptian Murattal',
    bio: 'Renowned across the Muslim world for his commanding vocal range, breath control, and clarity.',
  },
  'abdulbasit-mujawwad': {
    label: 'Abdul Basit (Mujawwad)',
    folder: 'audio-abdulbasit-mujawwad',
    fullName: 'Sheikh Abdul Basit ’Abd us-Samad — Mujawwad',
    origin: 'Egypt · 1927–1988',
    style: 'Classic Egyptian · Golden Throat',
    bio: 'Iconic soaring Mujawwad rendition highlighting his legendary breath control and melodic phrasing.',
  },
  sudais: {
    label: 'As-Sudais',
    folder: 'audio-sudais',
    fullName: 'Sheikh Abdul Rahman Al-Sudais',
    origin: 'Saudi Arabia · b. 1960s',
    style: 'Hijazi / Haramain',
    bio: 'Chief Imam of Masjid al-Haram in Makkah, recognized worldwide for his distinct, resonant Haramain delivery.',
  },
  shuraym: {
    label: 'Ash-Shuraym',
    folder: 'audio-shuraym',
    fullName: 'Sheikh Saʿūd ibn Ibrāhīm ash-Shuraym',
    origin: 'Saudi Arabia · b. 1964',
    style: 'Hijazi / Haramain',
    bio: 'Longtime Imam of Masjid al-Haram in Makkah, known for crisp, brisk, authoritative Tarāwīḥ recitation.',
  },
  shatri: {
    label: 'Abu Bakr al-Shatri',
    folder: 'audio-shatri',
    fullName: 'Sheikh Abu Bakr al-Shatri',
    origin: 'Saudi Arabia · b. 1970',
    style: 'Contemporary Saudi',
    bio: 'Beloved contemporary Qāriʾ from Jeddah admired for his warm, steady, and rhythmic voice.',
  },
  rifai: {
    label: 'Hani ar-Rifai',
    folder: 'audio-rifai',
    fullName: 'Sheikh Hani ar-Rifai',
    origin: 'Saudi Arabia · b. 1974',
    style: 'Contemporary · Reflective',
    bio: 'Saudi reciter widely appreciated for his soft, gentle, and deeply emotional tone.',
  },
  tablawi: {
    label: 'Al-Tablawi',
    folder: 'audio-tablawi',
    fullName: 'Sheikh Mohamed Mahmoud al-Tablawi',
    origin: 'Egypt · 1934–2020',
    style: 'Classic Egyptian',
    bio: 'One of the last great golden-era Egyptian Qurrāʾ alongside Al-Husary, Al-Minshawi, and Abdul Basit.',
  },
};

export const ICONS = {
  translit: ['M5 8l6 6', 'M4 14l6-6 2-3', 'M2 5h12', 'M7 2h1', 'M22 22l-5-10-5 10', 'M14 18h6'],
  wordTrans: ['M4 19.5A2.5 2.5 0 0 1 6.5 17H20', 'M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z'],
  hadith: ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'],
  fullVerse: ['M3 6h18', 'M3 12h15', 'M3 18h12'],
  tashkeel: ['M12 3v3', 'M18.36 5.64l-2.12 2.12', 'M5.64 5.64l2.12 2.12', 'M6 15a6 6 0 0 0 12 0'],
  palette: [
    'M12 2a10 10 0 0 0 0 20 2 2 0 0 0 2-2v-.5a2 2 0 0 1 2-2h.5a5.5 5.5 0 0 0 5.5-5.5C22 6.48 17.52 2 12 2z',
    'M7.5 10.5h.01',
    'M10.5 7.5h.01',
    'M14.5 7.5h.01',
    'M17.5 10.5h.01',
  ],
  script: ['M12 20h9', 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z'],
  font: ['M4 7V4h16v3', 'M9 20h6', 'M12 4v16'],
  size: ['M3 7V5h10v2', 'M8 5v14', 'M15 11V9h6v2', 'M18 9v10'],
  tajweed: ['M12 2a10 10 0 1 0 10 10', 'M12 12l7-7', 'M12 6v6h6'],
  connected: ['M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71', 'M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71'],
  sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
  bookmark: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
  copy: ['M9 9h13v13H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
  share: ['M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8', 'M16 6l-4-4-4 4', 'M12 2v13'],
  quote: [
    'M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z',
    'M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z',
  ],
  check: 'M20 6L9 17l-5-5',
  arrowUp: ['M12 19V5', 'M5 12l7-7 7 7'],
  close: ['M18 6L6 18', 'M6 6l12 12'],
  play: 'M6 4l14 8-14 8z',
  pause: ['M6 4h4v16H6z', 'M14 4h4v16h-4z'],
  focus: ['M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z', 'M12 6v2', 'M12 16v2', 'M6 12h2', 'M16 12h2'],
  playFrom: ['M13 19l9-7-9-7v14z', 'M2 19l9-7-9-7v14z'],
  stop: 'M6 6h12v12H6z',
  repeat: ['M17 1l4 4-4 4', 'M3 11V9a4 4 0 0 1 4-4h14', 'M7 23l-4-4 4-4', 'M21 13v2a4 4 0 0 1-4 4H3'],
  volume: ['M11 5L6 9H2v6h4l5 4V5z', 'M15.54 8.46a5 5 0 0 1 0 7.07'],
  search: ['M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M21 21l-4.35-4.35'],
  info: ['M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z', 'M12 16v-4', 'M12 8h.01'],
  download: ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'],
  image: ['M3 3h18v18H3z', 'M8.5 8.5a1.5 1.5 0 1 0 0 .01', 'M21 15l-5-5L5 21'],
  dice: ['M4 4h16v16H4z', 'M9 9h.01', 'M15 9h.01', 'M9 15h.01', 'M15 15h.01'],
  help: ['M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z', 'M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3', 'M12 17h.01'],
  columns: ['M3 3h18v18H3z', 'M12 3v18'],
  eye: ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  prev: 'M15 18l-6-6 6-6',
  next: 'M9 18l6-6-6-6',
  skipPrev: ['M19 20L9 12l10-8v16z', 'M5 19V5'],
  skipNext: ['M5 4l10 8-10 8V4z', 'M19 5v14'],
  printer: ['M6 9V2h12v7', 'M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2', 'M6 14h12v8H6z'],
};

export const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export const SAJDAH_AYAHS = new Set([
  '7:206', '13:15', '16:50', '17:109', '19:58', '22:18', '22:77',
  '25:60', '27:26', '32:15', '38:24', '41:38', '53:62', '84:21', '96:19',
]);

export const QUICK_JUMPS = [
  { label: 'Al-Fatihah 1:1', s: 1, n: 1 },
  { label: 'Ayat al-Kursi 2:255', s: 2, n: 255 },
  { label: 'Al-Kahf 18', s: 18, n: 1 },
  { label: 'Yasin 36', s: 36, n: 1 },
  { label: 'Ar-Rahman 55', s: 55, n: 1 },
  { label: 'Al-Mulk 67', s: 67, n: 1 },
];

export const TOPICS = [
  { label: 'Patience', query: 'patient' },
  { label: 'Gratitude', query: 'grateful' },
  { label: 'Mercy', query: 'merciful' },
  { label: 'Forgiveness', query: 'forgiving' },
  { label: 'Prayer', query: 'prayer' },
  { label: 'Charity', query: 'spend' },
  { label: 'Knowledge', query: 'knowledge' },
  { label: 'Trust (Tawakkul)', query: 'rely upon Allah' },
];

export const QURAN_DUAS = [
  { label: 'Good in both worlds (2:201)', s: 2, n: 201 },
  { label: 'Do not burden us (2:286)', s: 2, n: 286 },
  { label: 'Steadfast hearts (3:8)', s: 3, n: 8 },
  { label: 'Forgive our sins (3:193)', s: 3, n: 193 },
  { label: "Adam's repentance (7:23)", s: 7, n: 23 },
  { label: 'Establish prayer (14:40)', s: 14, n: 40 },
  { label: 'Increase knowledge (20:114)', s: 20, n: 114 },
  { label: "Yunus's du'a (21:87)", s: 21, n: 87 },
  { label: 'Comfort of our eyes (25:74)', s: 25, n: 74 },
  { label: 'Forgive believers (59:10)', s: 59, n: 10 },
];

export const SUNNAH_SURAHS = [
  { label: 'Al-Kahf (18)', s: 18, n: 1 },
  { label: 'Al-Mulk (67)', s: 67, n: 1 },
  { label: 'Al-Ikhlas (112)', s: 112, n: 1 },
  { label: 'Al-Falaq (113)', s: 113, n: 1 },
  { label: 'An-Nas (114)', s: 114, n: 1 },
];

export const CURATED_DAILY = [
  [1, 5], [2, 152], [2, 186], [2, 255], [2, 286], [3, 139],
  [13, 28], [14, 7], [16, 97], [24, 35], [29, 69], [39, 53],
  [40, 60], [49, 13], [55, 13], [65, 3], [93, 5], [94, 5], [103, 1], [112, 1],
];

export const FAMOUS_PASSAGES = [
  { title: 'Al-Fatihah', subtitle: 'The Opening · 1:1–7', s: 1, n: 1 },
  { title: 'Ayat al-Kursi', subtitle: 'Verse of the Throne · 2:255', s: 2, n: 255 },
  { title: 'Amanar-Rasulu', subtitle: 'Last 2 Ayat of Al-Baqarah · 2:285–286', s: 2, n: 285 },
  { title: 'Light Verse (An-Nur)', subtitle: 'Allah is the Light · 24:35', s: 24, n: 35 },
  { title: 'Surah Al-Kahf', subtitle: 'Friday Sunnah · 18:1–110', s: 18, n: 1 },
  { title: 'Surah Yasin', subtitle: 'Heart of the Qur’an · 36:1–83', s: 36, n: 1 },
  { title: 'Surah Ar-Rahman', subtitle: 'The Most Merciful · 55:1–78', s: 55, n: 1 },
  { title: 'Surah Al-Waqiah', subtitle: 'The Inevitable · 56:1–96', s: 56, n: 1 },
  { title: 'Surah Al-Mulk', subtitle: 'Nightly Sunnah · 67:1–30', s: 67, n: 1 },
  { title: "Surah Al-A'la", subtitle: 'The Most High · 87:1–19', s: 87, n: 1 },
  { title: 'Al-Ikhlas', subtitle: 'One-third of the Qur’an · 112:1–4', s: 112, n: 1 },
  { title: "Al-Mu'awwidhat", subtitle: 'Surah Al-Falaq & An-Nas · 113–114', s: 113, n: 1 },
];

export const MUQATTAAT = {
  '2:1': 'Alif · Lām (6) · Mīm (6)',
  '3:1': 'Alif · Lām (6) · Mīm (6)',
  '7:1': 'Alif · Lām (6) · Mīm (6) · Ṣād (6)',
  '10:1': 'Alif · Lām (6) · Rā (2)',
  '11:1': 'Alif · Lām (6) · Rā (2)',
  '12:1': 'Alif · Lām (6) · Rā (2)',
  '13:1': 'Alif · Lām (6) · Mīm (6) · Rā (2)',
  '14:1': 'Alif · Lām (6) · Rā (2)',
  '15:1': 'Alif · Lām (6) · Rā (2)',
  '19:1': 'Kāf (6) · Hā (2) · Yā (2) · ʿAyn (4/6) · Ṣād (6)',
  '20:1': 'Ṭā (2) · Hā (2)',
  '26:1': 'Ṭā (2) · Sīn (6) · Mīm (6)',
  '27:1': 'Ṭā (2) · Sīn (6)',
  '28:1': 'Ṭā (2) · Sīn (6) · Mīm (6)',
  '29:1': 'Alif · Lām (6) · Mīm (6)',
  '30:1': 'Alif · Lām (6) · Mīm (6)',
  '31:1': 'Alif · Lām (6) · Mīm (6)',
  '32:1': 'Alif · Lām (6) · Mīm (6)',
  '36:1': 'Yā (2) · Sīn (6)',
  '38:1': 'Ṣād (6)',
  '40:1': 'Ḥā (2) · Mīm (6)',
  '41:1': 'Ḥā (2) · Mīm (6)',
  '42:1': 'Ḥā (2) · Mīm (6)',
  '42:2': 'ʿAyn (4/6) · Sīn (6) · Qāf (6)',
  '43:1': 'Ḥā (2) · Mīm (6)',
  '44:1': 'Ḥā (2) · Mīm (6)',
  '45:1': 'Ḥā (2) · Mīm (6)',
  '46:1': 'Ḥā (2) · Mīm (6)',
  '50:1': 'Qāf (6)',
  '68:1': 'Nūn (6)',
};

export const TRANSLIT_JUMPS = [
  { keys: ['kursi', 'ayatul kursi', 'ayat al kursi', 'throne'], s: 2, n: 255 },
  { keys: ['fatiha', 'fatihah', 'opener'], s: 1, n: 1 },
  { keys: ['baqarah', 'baqara', 'cow'], s: 2, n: 1 },
  { keys: ['imran', 'ali imran'], s: 3, n: 1 },
  { keys: ['kahf', 'cave'], s: 18, n: 1 },
  { keys: ['yasin', 'yaseen'], s: 36, n: 1 },
  { keys: ['rahman', 'ar-rahman'], s: 55, n: 1 },
  { keys: ['waqiah', 'waqia'], s: 56, n: 1 },
  { keys: ['mulk', 'sovereignty'], s: 67, n: 1 },
  { keys: ['naba'], s: 78, n: 1 },
  { keys: ['duha', 'dhuha'], s: 93, n: 1 },
  { keys: ['qadr', 'power', 'decree'], s: 97, n: 1 },
  { keys: ['asr', 'time'], s: 103, n: 1 },
  { keys: ['kawthar', 'kauthar'], s: 108, n: 1 },
  { keys: ['ikhlas', 'sincerity'], s: 112, n: 1 },
  { keys: ['falaq', 'daybreak'], s: 113, n: 1 },
  { keys: ['nas', 'mankind'], s: 114, n: 1 },
];

export const SAJDAH_LIST = Array.from(SAJDAH_AYAHS).map((ref) => {
  const [s, n] = ref.split(':').map(Number);
  return { ref, s, n };
});

export const PROPHETS_INDEX = [
  { label: 'Ādam (2:30)', sub: 'Creation & stewardship', s: 2, n: 30 },
  { label: 'Nūḥ (71:1)', sub: 'Perseverance & calling his people', s: 71, n: 1 },
  { label: 'Ibrāhīm (2:124)', sub: 'Building the Kaʿbah & legacy', s: 2, n: 124 },
  { label: 'Yūsuf (12:4)', sub: 'Patience through trials ("Best of Stories")', s: 12, n: 4 },
  { label: 'Mūsā (20:9)', sub: 'The burning bush at Ṭuwā', s: 20, n: 9 },
  { label: 'Maryam (19:16)', sub: 'Miraculous birth of ʿĪsā', s: 19, n: 16 },
  { label: 'ʿĪsā (3:45)', sub: 'Glad tidings & message', s: 3, n: 45 },
  { label: 'Muḥammad ﷺ (48:27)', sub: 'Mercy to the worlds', s: 48, n: 27 },
];

export const SURAH_ALIASES = {
  1: ['Umm al-Kitab', 'Al-Hamd', 'As-Sab al-Mathani', 'The Opening'],
  17: ['Bani Israel', 'Children of Israel'],
  35: ['Al-Malaikah', 'The Angels'],
  40: ['Al-Mumin', 'The Believer'],
  41: ['Ha Mim as-Sajdah', 'Ha Mim Sajdah'],
  47: ['Al-Qital'],
  111: ['Al-Lahab', 'Abi Lahab', 'Tabbat', 'The Flame'],
  112: ['At-Tawhid', 'Qul Huwa Allahu Ahad', 'Unity'],
};
