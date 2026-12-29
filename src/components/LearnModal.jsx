import React, { useEffect, useRef, useState } from 'react';
import { ICONS } from '../constants';
import { Icon } from './Icon';
import { MushafLogo } from './MushafLogo';

const ARABIC_LETTERS = [
  { ch: 'ا', name: 'Alif', sound: 'a / ā', noJoin: true, forms: ['ا', 'ا', 'ـا', 'ـا'] },
  { ch: 'ب', name: 'Bā', sound: 'b', forms: ['ب', 'بـ', 'ـبـ', 'ـب'] },
  { ch: 'ت', name: 'Tā', sound: 't', forms: ['ت', 'تـ', 'ـتـ', 'ـت'] },
  { ch: 'ث', name: 'Thā', sound: 'th (think)', forms: ['ث', 'ثـ', 'ـثـ', 'ـث'] },
  { ch: 'ج', name: 'Jīm', sound: 'j', forms: ['ج', 'جـ', 'ـجـ', 'ـج'] },
  { ch: 'ح', name: 'Ḥā', sound: 'deep h', forms: ['ح', 'حـ', 'ـحـ', 'ـح'] },
  { ch: 'خ', name: 'Khā', sound: 'kh (Bach)', heavy: true, forms: ['خ', 'خـ', 'ـخـ', 'ـخ'] },
  { ch: 'د', name: 'Dāl', sound: 'd', noJoin: true, forms: ['د', 'د', 'ـد', 'ـد'] },
  { ch: 'ذ', name: 'Dhāl', sound: 'th (this)', noJoin: true, forms: ['ذ', 'ذ', 'ـذ', 'ـذ'] },
  { ch: 'ر', name: 'Rā', sound: 'rolled r', noJoin: true, forms: ['ر', 'ر', 'ـر', 'ـر'] },
  { ch: 'ز', name: 'Zāy', sound: 'z', noJoin: true, forms: ['ز', 'ز', 'ـز', 'ـز'] },
  { ch: 'س', name: 'Sīn', sound: 's', forms: ['س', 'سـ', 'ـسـ', 'ـس'] },
  { ch: 'ش', name: 'Shīn', sound: 'sh', forms: ['ش', 'شـ', 'ـشـ', 'ـش'] },
  { ch: 'ص', name: 'Ṣād', sound: 'heavy s', heavy: true, forms: ['ص', 'صـ', 'ـصـ', 'ـص'] },
  { ch: 'ض', name: 'Ḍād', sound: 'heavy d', heavy: true, forms: ['ض', 'ضـ', 'ـضـ', 'ـض'] },
  { ch: 'ط', name: 'Ṭā', sound: 'heavy t', heavy: true, forms: ['ط', 'طـ', 'ـطـ', 'ـط'] },
  { ch: 'ظ', name: 'Ẓā', sound: 'heavy th', heavy: true, forms: ['ظ', 'ظـ', 'ـظـ', 'ـظ'] },
  { ch: 'ع', name: 'ʿAyn', sound: 'throat a', forms: ['ع', 'عـ', 'ـعـ', 'ـع'] },
  { ch: 'غ', name: 'Ghayn', sound: 'gh (French r)', heavy: true, forms: ['غ', 'غـ', 'ـغـ', 'ـغ'] },
  { ch: 'ف', name: 'Fā', sound: 'f', forms: ['ف', 'فـ', 'ـفـ', 'ـف'] },
  { ch: 'ق', name: 'Qāf', sound: 'deep k', heavy: true, forms: ['ق', 'قـ', 'ـقـ', 'ـق'] },
  { ch: 'ك', name: 'Kāf', sound: 'k', forms: ['ك', 'كـ', 'ـكـ', 'ـك'] },
  { ch: 'ل', name: 'Lām', sound: 'l', forms: ['ل', 'لـ', 'ـلـ', 'ـل'] },
  { ch: 'م', name: 'Mīm', sound: 'm', forms: ['م', 'مـ', 'ـمـ', 'ـم'] },
  { ch: 'ن', name: 'Nūn', sound: 'n', forms: ['ن', 'نـ', 'ـنـ', 'ـن'] },
  { ch: 'ه', name: 'Hā', sound: 'h', forms: ['ه', 'هـ', 'ـهـ', 'ـه'] },
  { ch: 'و', name: 'Wāw', sound: 'w / ū', noJoin: true, forms: ['و', 'و', 'ـو', 'ـو'] },
  { ch: 'ي', name: 'Yā', sound: 'y / ī', forms: ['ي', 'يـ', 'ـيـ', 'ـي'] },
];

const TASHKEEL_CARDS = [
  {
    name: 'Fathah',
    mark: 'بَ',
    sound: '"ba" (short "a" as in cup)',
    desc: 'A small diagonal dash above the letter. Open your mouth slightly.',
  },
  {
    name: 'Kasrah',
    mark: 'بِ',
    sound: '"bi" (short "i" as in sit)',
    desc: 'A small diagonal dash below the letter. Smile slightly as you say it.',
  },
  {
    name: 'Dammah',
    mark: 'بُ',
    sound: '"bu" (short "u" as in put)',
    desc: 'A tiny loop (like a small و) above the letter. Round your lips.',
  },
  {
    name: 'Sukūn',
    mark: 'أَبْ',
    sound: '"ab" (stop / no vowel)',
    desc: 'A small circle above the letter. It joins the letter to the one before it with no vowel.',
  },
  {
    name: 'Shaddah',
    mark: 'رَبَّ',
    sound: '"rab-ba" (double / hold)',
    desc: 'Looks like a tiny "w" above the letter. Press and hold the letter twice as long. (Tip: when paired with Kasrah, the dash often sits right under the Shaddah — رَبِّ — instead of below the letter.)',
  },
  {
    name: 'Tanwīn',
    mark: 'بً · بٍ · بٌ',
    sound: '"ban · bin · bun"',
    desc: 'Double Fathah, Kasrah, or Dammah at the end of a word — adds an "-n" sound.',
  },
  {
    name: 'Long Vowels (Madd)',
    mark: 'بَا · بُو · بِي',
    sound: '"bā · bū · bī" (2 counts)',
    desc: 'Alif after Fathah, Wāw after Dammah, or Yā after Kasrah stretches the vowel for 2 beats.',
  },
];

const SHORT_WORDS = [
  { word: 'بِسْمِ', translit: 'bismi', meaning: 'In the name of', parts: ['بِ', 'سْ', 'مِ'], wbw: '001_001_001' },
  { word: 'ٱلْحَمْدُ', translit: 'al-ḥamdu', meaning: 'All praise', parts: ['ٱلْ', 'حَ', 'مْ', 'دُ'], wbw: '001_002_001' },
  { word: 'رَبِّ', translit: 'rabbi', meaning: 'Lord', parts: ['رَ', 'بِّ'], wbw: '001_002_003' },
  { word: 'مَـٰلِكِ', translit: 'māliki', meaning: '(The) Master', parts: ['مَـٰ', 'لِ', 'كِ'], wbw: '001_004_001' },
  { word: 'يَوْمِ', translit: 'yawmi', meaning: '(of the) Day', parts: ['يَ', 'وْ', 'مِ'], wbw: '001_004_002' },
  { word: 'هُدًى', translit: 'hudan', meaning: 'Guidance', parts: ['هُ', 'دًى'], wbw: '002_002_006' },
  { word: 'ٱلْأَرْضِ', translit: 'al-arḍi', meaning: 'the earth', parts: ['ٱلْ', 'أَ', 'رْ', 'ضِ'], wbw: '002_011_007' },
  { word: 'نَارًا', translit: 'nāran', meaning: 'a fire', parts: ['نَا', 'رًا'], wbw: '002_017_005' },
  { word: 'مَآءً', translit: 'māʾan', meaning: 'water', parts: ['مَآ', 'ءً'], wbw: '002_022_011' },
  { word: 'ٱلسَّمَآءِ', translit: 'as-samāʾi', meaning: 'the heaven', parts: ['ٱلسَّ', 'مَآ', 'ءِ'], wbw: '002_029_012' },
  { word: 'عِلْمَ', translit: 'ʿilma', meaning: 'knowledge', parts: ['عِ', 'لْ', 'مَ'], wbw: '002_032_004' },
  { word: 'ٱلْجَنَّةَ', translit: 'al-jannata', meaning: 'Paradise', parts: ['ٱلْ', 'جَ', 'نَّ', 'ةَ'], wbw: '002_035_006' },
  { word: 'بِٱلصَّبْرِ', translit: 'biṣ-ṣabri', meaning: 'with patience', parts: ['بِٱل', 'صَّ', 'بْ', 'رِ'], wbw: '002_045_002' },
  { word: 'نَفْسٌ', translit: 'nafsun', meaning: 'a soul', parts: ['نَ', 'فْ', 'سٌ'], wbw: '002_048_005' },
  { word: 'قُلْ', translit: 'qul', meaning: 'Say', parts: ['قُ', 'لْ'], wbw: '002_080_008' },
  { word: 'حَقَّ', translit: 'ḥaqqa', meaning: 'Truth', parts: ['حَ', 'قَّ'], wbw: '002_121_005' },
  { word: 'ٱلَّيْلِ', translit: 'al-layli', meaning: 'the night', parts: ['ٱلَّ', 'يْ', 'لِ'], wbw: '002_164_007' },
  { word: 'ٱلرِّيَـٰحِ', translit: 'ar-riyāḥi', meaning: 'the winds', parts: ['ٱلرِّ', 'يَـٰ', 'حِ'], wbw: '002_164_035' },
  { word: 'ٱلْفَجْرِ', translit: 'al-fajri', meaning: 'the dawn', parts: ['ٱلْ', 'فَ', 'جْ', 'رِ'], wbw: '002_187_042' },
  { word: 'ذِكْرًا', translit: 'dhikran', meaning: 'remembrance', parts: ['ذِ', 'كْ', 'رًا'], wbw: '002_200_010' },
  { word: 'بِٱلشَّمْسِ', translit: 'bish-shamsi', meaning: 'the sun', parts: ['بِٱل', 'شَّ', 'مْ', 'سِ'], wbw: '002_258_029' },
  { word: 'رَحْمَةِ', translit: 'raḥmati', meaning: 'Mercy', parts: ['رَ', 'حْ', 'مَ', 'ةِ'], wbw: '003_107_006' },
  { word: 'نُورٌ', translit: 'nūrun', meaning: 'Light', parts: ['نُو', 'رٌ'], wbw: '005_015_021' },
  { word: 'ٱلْقَمَرَ', translit: 'al-qamara', meaning: 'the moon', parts: ['ٱلْ', 'قَ', 'مَ', 'رَ'], wbw: '006_077_003' },
  { word: 'ٱلْجِبَالَ', translit: 'al-jibāla', meaning: 'the mountains', parts: ['ٱلْ', 'جِ', 'بَا', 'لَ'], wbw: '007_074_016' },
  { word: 'كِتَابٌ', translit: 'kitābun', meaning: 'Book', parts: ['كِ', 'تَا', 'بٌ'], wbw: '013_038_021' },
  { word: 'سَلَـٰمٌ', translit: 'salāmun', meaning: 'Peace', parts: ['سَ', 'لَـٰ', 'مٌ'], wbw: '036_058_001' },
  { word: 'أَحَدٌ', translit: 'aḥadun', meaning: 'the One', parts: ['أَ', 'حَ', 'دٌ'], wbw: '112_001_004' },
];

const SUN_MOON_SORTER_ITEMS = [
  { word: 'الشَّمْسُ', letter: 'ش', sun: true, reading: 'ash-shamsu', meaning: 'the sun' },
  { word: 'الْقَمَرُ', letter: 'ق', sun: false, reading: 'al-qamaru', meaning: 'the moon' },
  { word: 'النَّاسُ', letter: 'ن', sun: true, reading: 'an-nāsu', meaning: 'mankind' },
  { word: 'الْحَمْدُ', letter: 'ح', sun: false, reading: 'al-ḥamdu', meaning: 'all praise' },
  { word: 'الصِّرَاطَ', letter: 'ص', sun: true, reading: 'aṣ-ṣirāṭa', meaning: 'the path' },
  { word: 'الْكِتَابُ', letter: 'ك', sun: false, reading: 'al-kitābu', meaning: 'the Book' },
  { word: 'الدِّينِ', letter: 'د', sun: true, reading: 'ad-dīni', meaning: 'the religion / judgment' },
  { word: 'الْفَجْرِ', letter: 'ف', sun: false, reading: 'al-fajri', meaning: 'the dawn' },
  { word: 'الرَّحْمَـٰنِ', letter: 'ر', sun: true, reading: 'ar-raḥmāni', meaning: 'the Most Merciful' },
  { word: 'الْمُلْكُ', letter: 'م', sun: false, reading: 'al-mulku', meaning: 'the dominion' },
  { word: 'التَّوَّابُ', letter: 'ت', sun: true, reading: 'at-tawwābu', meaning: 'the Acceptor of Repentance' },
  { word: 'الْعَالَمِينَ', letter: 'ع', sun: false, reading: 'al-ʿālamīna', meaning: 'the worlds' },
];

const SANDBOX_MARKS = [
  ['Fathah', '\u064E'],
  ['Kasrah', '\u0650'],
  ['Dammah', '\u064F'],
  ['Sukūn', '\u0652'],
  ['Shaddah', '\u0651'],
  ['Tanwīn', '\u064B'],
];

const SPOTTER_VERSES = [
  {
    ref: '112:1 · Al-Ikhlāṣ',
    reading: 'qul huwallāhu aḥad(ə)',
    tokens: [
      { text: 'قُلْ هُوَ ' },
      {
        text: 'ٱ',
        cls: 'tj-ham_wasl',
        rule: 'Silent Connecting Alif (Hamzat al-Waṣl)',
        tip: 'Greyed out because you are reading straight from "huwa" — skip the ٱ and join directly into "llāhu".',
      },
      { text: 'للَّهُ أَحَ' },
      {
        text: 'دٌ',
        cls: 'tj-qalaqah',
        rule: 'Qalqalah (Echo Bounce)',
        tip: 'When stopping at the end of the verse on ق ط ب ج د, give "d" a light, crisp echo bounce: aḥad(ə).',
      },
    ],
  },
  {
    ref: '114:1 · An-Nās',
    reading: 'qul aʿūdhu birabbin-nās',
    tokens: [
      { text: 'قُلْ أَعُوذُ بِرَبِّ ' },
      {
        text: 'ٱ',
        cls: 'tj-ham_wasl',
        rule: 'Silent Connecting Alif (Hamzat al-Waṣl)',
        tip: 'Skipped mid-phrase — link "birabbi" straight into the next sounded letter.',
      },
      {
        text: 'ل',
        cls: 'tj-laam_shamsiyah',
        rule: 'Silent Lām Shamsiyyah (Sun Letter)',
        tip: 'Before Sun letter ن, the ل in "al-" is silent and doubles the ن instead.',
      },
      {
        text: 'نَّ',
        cls: 'tj-ghunnah',
        rule: 'Ghunnah (Nose Hum · 2 counts)',
        tip: 'نّ or مّ with a Shaddah is held gently in the nose for 2 beats: birabbin-nās.',
      },
      { text: 'اسِ' },
    ],
  },
  {
    ref: '1:7 · Al-Fātiḥah',
    reading: 'walāḍ-ḍāāāllīn',
    tokens: [
      { text: 'وَلَا ' },
      {
        text: 'ٱ',
        cls: 'tj-ham_wasl',
        rule: 'Silent Connecting Alif (Hamzat al-Waṣl)',
        tip: 'Skipped when joining smoothly from "walā".',
      },
      {
        text: 'ل',
        cls: 'tj-laam_shamsiyah',
        rule: 'Silent Lām Shamsiyyah (Sun Letter)',
        tip: 'ض is a Sun letter, so the ل is silent and merges into ض.',
      },
      {
        text: 'ضَّآ',
        cls: 'tj-madda_necessary',
        rule: 'Madd Lāzim (Long Stretch · 6 counts)',
        tip: 'The wavy ~ mark followed by a Shaddah (لِّ) stretches the vowel for a full 6 counts.',
      },
      { text: 'لِّينَ' },
    ],
  },
];

export function LearnModal({ open, onClose, onOpenGuide, activeFontFamily }) {
  const [tab, setTab] = useState('letters');
  const [selectedIdx, setSelectedIdx] = useState(1);
  const [sandboxText, setSandboxText] = useState('فَهِيم');
  const [showFormsSheet, setShowFormsSheet] = useState(false);
  const [formsFilter, setFormsFilter] = useState('all');
  const [spotVerseIdx, setSpotVerseIdx] = useState(0);
  const [spotTokenIdx, setSpotTokenIdx] = useState(3);
  const [wordQuizMode, setWordQuizMode] = useState(false);
  const [quizSize, setQuizSize] = useState(4);
  const [quizTarget, setQuizTarget] = useState(null);
  const [quizChoices, setQuizChoices] = useState([]);
  const [quizPicked, setQuizPicked] = useState(null);
  const [quizStats, setQuizStats] = useState({ right: 0, total: 0, streak: 0 });
  const [letterQuizMode, setLetterQuizMode] = useState(false);
  const [letterTarget, setLetterTarget] = useState(null);
  const [letterChoices, setLetterChoices] = useState([]);
  const [letterPicked, setLetterPicked] = useState(null);
  const [letterStats, setLetterStats] = useState({ right: 0, total: 0, streak: 0 });
  const [sorterIdx, setSorterIdx] = useState(0);
  const [sorterPicked, setSorterPicked] = useState(null);
  const [sorterStats, setSorterStats] = useState({ right: 0, total: 0 });
  const [playingWbw, setPlayingWbw] = useState(null);
  const [audioError, setAudioError] = useState('');
  const audioRef = useRef(null);
  const audioErrTimerRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setAudioError('');
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
        setPlayingWbw(null);
      }
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (audioErrTimerRef.current) clearTimeout(audioErrTimerRef.current);
    };
  }, [open]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
      setPlayingWbw(null);
    }
  }, [tab]);

  if (!open) return null;

  const activeLetter = ARABIC_LETTERS[selectedIdx] || ARABIC_LETTERS[0];

  const playWordAudio = (wbwCode) => {
    if (!wbwCode) return;
    setAudioError('');
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    const audio = new Audio(`https://audio.qurancdn.com/wbw/${wbwCode}.mp3`);
    audioRef.current = audio;
    const showErr = (err) => {
      if (audioRef.current !== audio || err?.name === 'AbortError') return;
      setPlayingWbw((cur) => (cur === wbwCode ? null : cur));
      if (audioErrTimerRef.current) clearTimeout(audioErrTimerRef.current);
      setAudioError('Word audio unavailable offline.');
      audioErrTimerRef.current = setTimeout(() => setAudioError(''), 3500);
    };
    setPlayingWbw(wbwCode);
    audio.onended = () => {
      if (audioRef.current === audio) setPlayingWbw((cur) => (cur === wbwCode ? null : cur));
    };
    audio.onerror = showErr;
    audio.play().catch(showErr);
  };

  const shuffleArray = (arr) => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const startWordQuiz = (autoPlay = true, nextSize = quizSize, keepCurrentTarget = false) => {
    let target = keepCurrentTarget && quizTarget ? quizTarget : null;
    if (!target) {
      const candidates = SHORT_WORDS.filter((w) => !quizTarget || w.wbw !== quizTarget.wbw);
      target = candidates[Math.floor(Math.random() * candidates.length)];
    }
    const distractors = shuffleArray(SHORT_WORDS.filter((w) => w.wbw !== target.wbw)).slice(
      0,
      Math.max(3, nextSize - 1)
    );
    const choices = shuffleArray([target, ...distractors]);
    setQuizTarget(target);
    setQuizChoices(choices);
    setQuizPicked(null);
    if (autoPlay) playWordAudio(target.wbw);
  };

  const startLetterQuiz = () => {
    const candidates = ARABIC_LETTERS.filter((l) => !letterTarget || l.ch !== letterTarget.ch);
    const target = candidates[Math.floor(Math.random() * candidates.length)];
    const distractors = shuffleArray(ARABIC_LETTERS.filter((l) => l.ch !== target.ch)).slice(0, 3);
    setLetterTarget(target);
    setLetterChoices(shuffleArray([target, ...distractors]));
    setLetterPicked(null);
  };

  return (
    <section className="subpage-view learn-page" aria-label="Learn to Read Arabic">
      <div className="subpage-header">
        <button
          type="button"
          className="toggle-btn"
          title="Back to Mushaf (Esc)"
          onClick={onClose}
        >
          <Icon d={ICONS.prev} size={14} />
          <span>Back to Mushaf</span>
        </button>
        <div className="subpage-brand">
          <MushafLogo height={24} />
          <span className="help-modal-subtitle">Learn Arabic</span>
        </div>
        {onOpenGuide && (
          <button
            type="button"
            className="pill-btn"
            onClick={onOpenGuide}
          >
            Live Guide
          </button>
        )}
      </div>

      <div className="subpage-card">
        {audioError && (
          <div className="backup-msg error" role="alert" style={{ margin: '0.5rem 1rem 0' }}>
            {audioError}
          </div>
        )}

        <div className="help-tabs" role="tablist" aria-label="Learning sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'letters'}
            className={`pill-btn ${tab === 'letters' ? 'active' : ''}`}
            onClick={() => setTab('letters')}
          >
            1. The 28 Letters
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tashkeel'}
            className={`pill-btn ${tab === 'tashkeel' ? 'active' : ''}`}
            onClick={() => setTab('tashkeel')}
          >
            2. Vowels &amp; Tashkeel
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'words'}
            className={`pill-btn ${tab === 'words' ? 'active' : ''}`}
            onClick={() => setTab('words')}
          >
            3. Read Real Words
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tajweed'}
            className={`pill-btn ${tab === 'tajweed' ? 'active' : ''}`}
            onClick={() => setTab('tajweed')}
          >
            4. Tajweed &amp; Rules
          </button>
        </div>

        <div className="help-modal-body">
          {tab === 'letters' && (
            <div className="help-block">
              <div className="learn-words-top">
                <p className="learn-intro" style={{ margin: 0 }}>
                  {letterQuizMode
                    ? 'Look at the Arabic letter below and tap its matching name.'
                    : 'Arabic is read from right to left. Tap any letter to see its sound, shapes, and Tashkeel.'}
                </p>
                <div className="quick-jump-chips">
                  <button
                    type="button"
                    className={`pill-btn ${!letterQuizMode ? 'active' : ''}`}
                    onClick={() => setLetterQuizMode(false)}
                  >
                    Browse Letters
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${letterQuizMode ? 'active' : ''}`}
                    onClick={() => {
                      setLetterQuizMode(true);
                      if (!letterTarget) startLetterQuiz();
                    }}
                  >
                    Letter Quiz
                  </button>
                </div>
              </div>

              {letterQuizMode && letterTarget ? (
                <div className="learn-quiz-box">
                  <div className="learn-quiz-actions">
                    <span
                      className="learn-big-letter"
                      dir="rtl"
                      lang="ar"
                      style={{ fontFamily: activeFontFamily }}
                    >
                      {letterTarget.ch}
                    </span>
                    <button type="button" className="pill-btn" onClick={startLetterQuiz}>
                      Next Letter →
                    </button>
                    {letterStats.total > 0 && (
                      <span className="tajweed-cue">
                        Score: <strong>{letterStats.right}/{letterStats.total}</strong> · Streak:{' '}
                        <strong>{letterStats.streak}</strong>
                      </span>
                    )}
                  </div>
                  <div className="learn-words-grid">
                    {letterChoices.map((opt) => {
                      const isCorrect = opt.ch === letterTarget.ch;
                      const isPicked = letterPicked === opt.ch;
                      const cls =
                        letterPicked !== null
                          ? isCorrect
                            ? 'quiz-correct'
                            : isPicked
                              ? 'quiz-wrong'
                              : ''
                          : '';
                      return (
                        <button
                          key={opt.ch}
                          type="button"
                          className={`learn-word-card ${cls}`}
                          onClick={() => {
                            if (letterPicked !== null) return;
                            setLetterPicked(opt.ch);
                            setLetterStats((s) => ({
                              right: s.right + (isCorrect ? 1 : 0),
                              total: s.total + 1,
                              streak: isCorrect ? s.streak + 1 : 0,
                            }));
                          }}
                        >
                          <span className="learn-word-tr">{opt.name}</span>
                          <span className="learn-word-en">Sound: {opt.sound}</span>
                        </button>
                      );
                    })}
                  </div>
                  {letterPicked !== null && (
                    <div className="learn-quiz-feedback">
                      {letterPicked === letterTarget.ch ? (
                        <strong>
                          Nice! {letterTarget.ch} is {letterTarget.name} ({letterTarget.sound})
                          {letterTarget.heavy ? ' — Heavy letter' : ''}.
                        </strong>
                      ) : (
                        <span>
                          Not quite — <strong>{letterTarget.ch}</strong> is{' '}
                          <strong>{letterTarget.name}</strong> ({letterTarget.sound}).
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ) : (
              <>
              <div className="learn-spotlight">
                <div className="learn-spotlight-main">
                  <span
                    className="learn-big-letter"
                    dir="rtl"
                    lang="ar"
                    style={{ fontFamily: activeFontFamily }}
                  >
                    {activeLetter.ch}
                  </span>
                  <div style={{ flex: 1 }}>
                    <div className="learn-letter-title">
                      {activeLetter.name}{' '}
                      <span className="learn-sound">({activeLetter.sound})</span>
                      {activeLetter.heavy && <span className="learn-heavy-tag">Heavy (Tafkhīm)</span>}
                    </div>
                    <div className="learn-letter-note">
                      {activeLetter.noJoin
                        ? 'Does not connect to the letter after it (breaks the word).'
                        : 'Connects smoothly to letters before and after it.'}
                    </div>
                  </div>
                </div>

                <div className="learn-forms-row" dir="rtl">
                  {['Alone', 'Start', 'Middle', 'End'].map((pos, idx) => (
                    <div key={pos} className="learn-form-chip">
                      <span className="learn-form-ar" style={{ fontFamily: activeFontFamily }}>
                        {activeLetter.forms[idx]}
                      </span>
                      <span className="learn-form-lbl" dir="ltr">
                        {pos}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="learn-tashkeel-preview" dir="rtl">
                  {[
                    ['Fathah', `${activeLetter.ch}\u064E`],
                    ['Kasrah', `${activeLetter.ch}\u0650`],
                    ['Dammah', `${activeLetter.ch}\u064F`],
                    ['Sukūn', `${activeLetter.ch}\u0652`],
                    ['Shaddah', `${activeLetter.ch}\u0651\u064E`],
                    ['Tanwīn', `${activeLetter.ch}\u064B`],
                  ].map(([lbl, sample]) => (
                    <div key={lbl} className="learn-form-chip" title={lbl}>
                      <span className="learn-form-ar" style={{ fontFamily: activeFontFamily }}>
                        {sample}
                      </span>
                      <span className="learn-form-lbl" dir="ltr">
                        {lbl}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="learn-alpha-grid" dir="rtl">
                {ARABIC_LETTERS.map((item, idx) => (
                  <button
                    key={item.ch}
                    type="button"
                    className={`learn-alpha-tile ${idx === selectedIdx ? 'active' : ''}`}
                    onClick={() => setSelectedIdx(idx)}
                  >
                    {item.heavy && <span className="learn-heavy-dot" title="Heavy letter" />}
                    <span className="learn-alpha-ar" style={{ fontFamily: activeFontFamily }}>
                      {item.ch}
                    </span>
                    <span className="learn-alpha-name" dir="ltr">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>

              <div className="learn-sandbox">
                <div className="learn-sandbox-header">
                  <strong>Build a Word Sandbox</strong>
                  <div className="toolbar-group">
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={() => setSandboxText((t) => t.slice(0, -1))}
                    >
                      ⌫ Back
                    </button>
                    <button type="button" className="pill-btn" onClick={() => setSandboxText('')}>
                      Clear
                    </button>
                  </div>
                </div>
                <div
                  className="learn-sandbox-display"
                  dir="rtl"
                  lang="ar"
                  style={{ fontFamily: activeFontFamily }}
                >
                  {sandboxText || 'Tap letters below...'}
                </div>
                <div className="learn-sandbox-controls">
                  <div className="quick-jump-chips">
                    <button
                      type="button"
                      className="pill-btn active"
                      onClick={() => setSandboxText((t) => t + activeLetter.ch)}
                    >
                      + Add {activeLetter.name} ({activeLetter.ch})
                    </button>
                    {SANDBOX_MARKS.map(([lbl, mark]) => (
                      <button
                        key={lbl}
                        type="button"
                        className="pill-btn"
                        onClick={() => setSandboxText((t) => (t ? t + mark : t))}
                      >
                        + {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="learn-cheat-wrap">
                <div className="learn-cheat-header">
                  <div>
                    <strong>Connecting Letters Cheat Sheet (4 Forms)</strong>
                    <span className="learn-cheat-sub">
                      6 letters never connect after themselves: ا د ذ ر ز و
                    </span>
                  </div>
                  <button
                    type="button"
                    className={`pill-btn ${showFormsSheet ? 'active' : ''}`}
                    onClick={() => setShowFormsSheet((v) => !v)}
                  >
                    {showFormsSheet ? 'Hide 28-Letter Table' : 'Show 28-Letter Table'}
                  </button>
                </div>

                {showFormsSheet && (
                  <>
                    <div className="quick-jump-chips" style={{ marginBottom: '0.5rem' }}>
                      <button
                        type="button"
                        className={`pill-btn ${formsFilter === 'all' ? 'active' : ''}`}
                        onClick={() => setFormsFilter('all')}
                      >
                        All 28 Letters
                      </button>
                      <button
                        type="button"
                        className={`pill-btn ${formsFilter === 'nonjoin' ? 'active' : ''}`}
                        onClick={() => setFormsFilter('nonjoin')}
                      >
                        6 Non-Connectors Only (Breaks After)
                      </button>
                    </div>
                    <div className="learn-forms-table-wrap">
                      <table className="learn-forms-table">
                        <thead>
                          <tr>
                            <th>Letter</th>
                            <th>Alone</th>
                            <th>Start</th>
                            <th>Middle</th>
                            <th>End</th>
                          </tr>
                        </thead>
                        <tbody>
                          {ARABIC_LETTERS.map((item, idx) => ({ item, idx }))
                            .filter(({ item }) => formsFilter === 'all' || item.noJoin)
                            .map(({ item, idx }) => (
                              <tr
                                key={item.ch}
                                tabIndex={0}
                                className={`${idx === selectedIdx ? 'active' : ''} ${
                                  item.noJoin ? 'nonjoin' : ''
                                }`}
                                onClick={() => setSelectedIdx(idx)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    setSelectedIdx(idx);
                                  }
                                }}
                                title={`Select ${item.name} in spotlight`}
                              >
                                <td>
                                  <strong>{item.name}</strong>
                                  {item.noJoin && (
                                    <span className="learn-nojoin-badge">Breaks after</span>
                                  )}
                                </td>
                                {item.forms.map((form, fIdx) => (
                                  <td
                                    key={fIdx}
                                    className="learn-table-ar"
                                    dir="rtl"
                                    style={{ fontFamily: activeFontFamily }}
                                  >
                                    {form}
                                  </td>
                                ))}
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
              </>
              )}
            </div>
          )}

          {tab === 'tashkeel' && (
            <div className="help-block">
              <p className="learn-intro">
                In the Qur&apos;an, small marks above and below the letters — called{' '}
                <strong>Tashkeel</strong> — tell you which vowel sound to make and where to pause
                or hold a letter.
              </p>
              <div className="tajweed-guide-list">
                {TASHKEEL_CARDS.map((card) => (
                  <div key={card.name} className="tajweed-guide-item">
                    <div className="tajweed-guide-example" style={{ borderTop: 'none', paddingTop: 0 }}>
                      <div>
                        <strong>{card.name}</strong> ·{' '}
                        <span className="tajweed-cue">{card.sound}</span>
                        <div className="tajweed-cue" style={{ marginTop: '0.2rem' }}>
                          {card.desc}
                        </div>
                      </div>
                      <span
                        className="tajweed-arabic"
                        dir="rtl"
                        style={{ fontFamily: activeFontFamily }}
                      >
                        {card.mark}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'words' && (
            <div className="help-block">
              <div className="learn-words-top">
                <p className="learn-intro" style={{ margin: 0 }}>
                  {wordQuizMode
                    ? 'Listen to the Qur’anic word and tap the matching Arabic card.'
                    : 'Practice blending individual letters and Tashkeel into real, familiar Qur’anic words. Tap any word to hear it.'}
                </p>
                <div className="quick-jump-chips">
                  <button
                    type="button"
                    className={`pill-btn ${!wordQuizMode ? 'active' : ''}`}
                    onClick={() => setWordQuizMode(false)}
                  >
                    Practice Cards
                  </button>
                  <button
                    type="button"
                    className={`pill-btn ${wordQuizMode ? 'active' : ''}`}
                    onClick={() => {
                      setWordQuizMode(true);
                      startWordQuiz(true);
                    }}
                  >
                    Audio Quiz
                  </button>
                </div>
              </div>

              {wordQuizMode && quizTarget ? (
                <div className="learn-quiz-box">
                  <div className="learn-quiz-actions">
                    <button
                      type="button"
                      className="pill-btn active"
                      onClick={() => playWordAudio(quizTarget.wbw)}
                    >
                      <Icon d={ICONS.volume} size={14} />
                      <span>Hear Word Again</span>
                    </button>
                    <button
                      type="button"
                      className="pill-btn"
                      onClick={() => startWordQuiz(true)}
                    >
                      Next Word →
                    </button>
                    {[4, 6, 8].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        className={`pill-btn ${quizSize === cnt ? 'active' : ''}`}
                        title={`Show ${cnt} word choices`}
                        onClick={() => {
                          setQuizSize(cnt);
                          if (quizTarget && quizPicked === null) {
                            startWordQuiz(false, cnt, true);
                          } else {
                            startWordQuiz(true, cnt, false);
                          }
                        }}
                      >
                        {cnt} Choices
                      </button>
                    ))}
                    {quizStats.total > 0 && (
                      <span className="tajweed-cue" style={{ marginLeft: '0.25rem' }}>
                        Score: <strong>{quizStats.right}/{quizStats.total}</strong> · Streak:{' '}
                        <strong>{quizStats.streak}</strong>
                      </span>
                    )}
                  </div>
                  <div className="learn-words-grid">
                    {quizChoices.map((item) => {
                      const isCorrect = item.wbw === quizTarget.wbw;
                      const isPicked = quizPicked === item.wbw;
                      const cls =
                        quizPicked !== null
                          ? isCorrect
                            ? 'quiz-correct'
                            : isPicked
                              ? 'quiz-wrong'
                              : ''
                          : '';
                      return (
                        <button
                          key={item.wbw}
                          type="button"
                          className={`learn-word-card ${cls}`}
                          onClick={() => {
                            if (quizPicked !== null) return;
                            setQuizPicked(item.wbw);
                            setQuizStats((s) => ({
                              right: s.right + (isCorrect ? 1 : 0),
                              total: s.total + 1,
                              streak: isCorrect ? s.streak + 1 : 0,
                            }));
                          }}
                        >
                          <span
                            className="learn-word-ar"
                            dir="rtl"
                            lang="ar"
                            style={{ fontFamily: activeFontFamily }}
                          >
                            {item.word}
                          </span>
                          {quizPicked !== null && (
                            <>
                              <span className="learn-word-tr">{item.translit}</span>
                              <span className="learn-word-en">{item.meaning}</span>
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {quizPicked !== null && (
                    <div className="learn-quiz-feedback">
                      {quizPicked === quizTarget.wbw ? (
                        <strong>
                          Great! That is {quizTarget.word} ({quizTarget.translit}) —{' '}
                          {quizTarget.meaning}.
                        </strong>
                      ) : (
                        <span>
                          Not quite — the word was <strong>{quizTarget.word}</strong> (
                          {quizTarget.translit} · {quizTarget.meaning}).
                        </span>
                      )}
                    </div>
                  )}
                </div>
              ) : (
              <div className="learn-words-grid">
                {SHORT_WORDS.map((item) => (
                  <button
                    key={item.word}
                    type="button"
                    className={`learn-word-card ${playingWbw === item.wbw ? 'active' : ''}`}
                    title={`Hear ${item.translit}`}
                    onClick={() => playWordAudio(item.wbw)}
                  >
                    <span
                      className="learn-word-ar"
                      dir="rtl"
                      lang="ar"
                      style={{ fontFamily: activeFontFamily }}
                    >
                      {item.word}
                    </span>
                    <div className="learn-word-parts" dir="rtl">
                      {item.parts.map((pt, i) => (
                        <span key={i} className="learn-part-pill" style={{ fontFamily: activeFontFamily }}>
                          {pt}
                        </span>
                      ))}
                    </div>
                    <span className="learn-word-tr">
                      <Icon d={ICONS.volume} size={12} /> {item.translit}
                    </span>
                    <span className="learn-word-en">{item.meaning}</span>
                  </button>
                ))}
              </div>
              )}
            </div>
          )}

          {tab === 'tajweed' && (() => {
            const spotVerse = SPOTTER_VERSES[spotVerseIdx] || SPOTTER_VERSES[0];
            const activeRuleToken =
              spotVerse.tokens[spotTokenIdx] && spotVerse.tokens[spotTokenIdx].rule
                ? spotVerse.tokens[spotTokenIdx]
                : spotVerse.tokens.find((t) => t.rule);

            return (
            <div className="help-block">
              <div className="tajweed-spotter">
                <div className="tajweed-spotter-top">
                  <strong>Interactive Tajweed Color Spotter</strong>
                  <div className="quick-jump-chips">
                    {SPOTTER_VERSES.map((sv, idx) => (
                      <button
                        key={sv.ref}
                        type="button"
                        className={`pill-btn ${idx === spotVerseIdx ? 'active' : ''}`}
                        onClick={() => {
                          setSpotVerseIdx(idx);
                          const firstRuleIdx = sv.tokens.findIndex((t) => t.rule);
                          setSpotTokenIdx(firstRuleIdx >= 0 ? firstRuleIdx : 0);
                        }}
                      >
                        {sv.ref}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="learn-intro" style={{ marginBottom: '0.45rem' }}>
                  Tap any colored letter below to see why it is highlighted:
                </p>
                <div
                  className="tajweed-spotter-verse"
                  dir="rtl"
                  lang="ar"
                  style={{ fontFamily: activeFontFamily }}
                >
                  {spotVerse.tokens.map((tok, i) =>
                    tok.rule ? (
                      <button
                        key={i}
                        type="button"
                        className={`tajweed-spot-token ${tok.cls || ''} ${
                          i === spotTokenIdx ? 'active' : ''
                        }`}
                        onClick={() => setSpotTokenIdx(i)}
                      >
                        {tok.text}
                      </button>
                    ) : (
                      <span key={i}>{tok.text}</span>
                    )
                  )}
                </div>
                <div className="tajweed-spotter-reading">{spotVerse.reading}</div>
                {activeRuleToken && (
                  <div className="tajweed-spotter-tip">
                    <strong className={activeRuleToken.cls}>{activeRuleToken.rule}</strong>
                    <p>{activeRuleToken.tip}</p>
                  </div>
                )}
              </div>

              {(() => {
                const item = SUN_MOON_SORTER_ITEMS[sorterIdx % SUN_MOON_SORTER_ITEMS.length];
                const isCorrect = sorterPicked !== null && sorterPicked === item.sun;
                return (
                  <div className="tajweed-spotter">
                    <div className="tajweed-spotter-top">
                      <strong>Sun vs. Moon Letter Sorter</strong>
                      <div className="quick-jump-chips">
                        {sorterStats.total > 0 && (
                          <span className="tajweed-cue">
                            Score: <strong>{sorterStats.right}/{sorterStats.total}</strong>
                          </span>
                        )}
                        <button
                          type="button"
                          className="pill-btn"
                          onClick={() => {
                            setSorterIdx((i) => (i + 1) % SUN_MOON_SORTER_ITEMS.length);
                            setSorterPicked(null);
                          }}
                        >
                          Next Word →
                        </button>
                      </div>
                    </div>
                    <p className="learn-intro" style={{ marginBottom: '0.45rem' }}>
                      Look at the letter right after <code>الـ</code> ({item.letter}) — is the{' '}
                      <code>ل</code> silent (Sun) or pronounced (Moon)?
                    </p>
                    <div
                      className="tajweed-spotter-verse"
                      dir="rtl"
                      lang="ar"
                      style={{ fontFamily: activeFontFamily }}
                    >
                      {item.word}
                    </div>
                    <div className="learn-quiz-actions" style={{ marginTop: '0.6rem' }}>
                      <button
                        type="button"
                        className={`pill-btn ${
                          sorterPicked !== null && item.sun
                            ? 'quiz-correct-pill'
                            : sorterPicked === true && !item.sun
                              ? 'quiz-wrong-pill'
                              : ''
                        }`}
                        onClick={() => {
                          if (sorterPicked !== null) return;
                          setSorterPicked(true);
                          setSorterStats((s) => ({
                            right: s.right + (item.sun ? 1 : 0),
                            total: s.total + 1,
                          }));
                        }}
                      >
                        Sun Letter (Silent ل)
                      </button>
                      <button
                        type="button"
                        className={`pill-btn ${
                          sorterPicked !== null && !item.sun
                            ? 'quiz-correct-pill'
                            : sorterPicked === false && item.sun
                              ? 'quiz-wrong-pill'
                              : ''
                        }`}
                        onClick={() => {
                          if (sorterPicked !== null) return;
                          setSorterPicked(false);
                          setSorterStats((s) => ({
                            right: s.right + (!item.sun ? 1 : 0),
                            total: s.total + 1,
                          }));
                        }}
                      >
                        Moon Letter (Clear ل)
                      </button>
                    </div>
                    {sorterPicked !== null && (
                      <div className="learn-quiz-feedback" style={{ marginTop: '0.55rem' }}>
                        {isCorrect ? <strong>Correct! </strong> : <strong>Not quite — </strong>}
                        <strong>{item.word}</strong> (<em>{item.reading}</em> — {item.meaning}):{' '}
                        <code>{item.letter}</code> is a{' '}
                        <strong>{item.sun ? 'Sun' : 'Moon'}</strong> letter (
                        {item.sun ? 'ل blends silently into ' + item.letter : 'ل has a Sukūn and is pronounced clearly'}
                        ).
                      </div>
                    )}
                  </div>
                );
              })()}

              <p className="learn-intro">
                Key <strong>Tajweed</strong> and reading rules to keep in mind as you start reading
                real verses:
              </p>
              <ul className="tajweed-guide-list">
                <li className="tajweed-guide-item">
                  <div>
                    <strong>Sun vs. Moon Letters (الـ):</strong> Named after the words{' '}
                    <em>ash-shamsu</em> (the sun) and <em>al-qamaru</em> (the moon), the 28 letters
                    split evenly into two groups after <code>الـ</code> (&ldquo;the&rdquo;):
                    <div className="tajweed-cue" style={{ marginTop: '0.3rem' }}>
                      <strong>14 Sun Letters</strong> (<code>ت ث د ذ ر ز س ش ص ض ط ظ ل ن</code>):{' '}
                      <code>ل</code> is silent and the next letter gets a Shaddah (<code>ّ</code>).
                    </div>
                    <div className="tajweed-cue" style={{ marginTop: '0.2rem' }}>
                      <strong>14 Moon Letters</strong> (<code>ا ب ج ح خ ع غ ف ق ك م ه و ي</code>):{' '}
                      <code>ل</code> has a Sukūn (<code>الْـ</code>) and is pronounced clearly.
                    </div>
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">
                      <strong>Sun:</strong> ash-shamsu · <strong>Moon:</strong> al-qamaru
                    </span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      الشَّمْسُ · الْقَمَرُ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong>Heavy Letters (Tafkhīm):</strong> The 7 letters{' '}
                    <code>خ ص ض غ ط ق ظ</code> are always pronounced with the back of the tongue
                    raised (a deep, rounded sound).
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">1:6 · ṣirāṭa (heavy ṣ and ṭ)</span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      الصِّرَاطَ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-qalaqah">Qalqalah (Echo Bounce):</strong> When{' '}
                    <code>ق ط ب ج د</code> has a Sukūn (or you stop on it at the end of a verse),
                    give it a light, crisp bounce.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">112:1 · aḥad(ə)</span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      قُلْ هُوَ اللَّهُ أَحَ<span className="tj-qalaqah">دٌ</span>
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-ghunnah">Ghunnah (Nose Hum):</strong> Whenever{' '}
                    <code>نّ</code> or <code>مّ</code> has a Shaddah, hum softly through your nose
                    for 2 counts.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">114:1 · birabbin-nās</span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      بِرَبِّ ال<span className="tj-ghunnah">نَّ</span>اسِ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-idgham_wo_ghunnah">Idgham (Blending Words):</strong> An
                    &ldquo;n&rdquo; sound at the end of a word blends right into{' '}
                    <code>ي ر م ل و ن</code> at the start of the next word.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">2:2 · hudan + lil → hudal-lil</span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      هُ<span className="tj-idgham_wo_ghunnah">دًى لِّ</span>لْمُتَّقِينَ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-madda_normal">Madd (Stretching):</strong> When you see a
                    wavy mark (<code>~</code>) over a vowel, stretch it for 4–6 counts.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">1:7 · walāḍ-ḍāāāllīn (6 counts)</span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      وَلَا ال<span className="tj-madda_necessary">ضَّآ</span>لِّينَ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-ham_wasl">Silent Connecting Alif (ٱ):</strong> If you are
                    already mid-sentence, skip right over <code>ٱ</code> without pronouncing it.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">1:1 · bismillāhi (skip ٱ)</span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      بِسْمِ <span className="tj-ham_wasl">ٱ</span>للَّهِ
                    </span>
                  </div>
                </li>
              </ul>
            </div>
            );
          })()}
        </div>
      </div>
    </section>
  );
}
