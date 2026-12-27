import React, { useState } from 'react';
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
  { ch: 'خ', name: 'Khā', sound: 'kh (Bach)', forms: ['خ', 'خـ', 'ـخـ', 'ـخ'] },
  { ch: 'د', name: 'Dāl', sound: 'd', noJoin: true, forms: ['د', 'د', 'ـد', 'ـد'] },
  { ch: 'ذ', name: 'Dhāl', sound: 'th (this)', noJoin: true, forms: ['ذ', 'ذ', 'ـذ', 'ـذ'] },
  { ch: 'ر', name: 'Rā', sound: 'rolled r', noJoin: true, forms: ['ر', 'ر', 'ـر', 'ـر'] },
  { ch: 'ز', name: 'Zāy', sound: 'z', noJoin: true, forms: ['ز', 'ز', 'ـز', 'ـز'] },
  { ch: 'س', name: 'Sīn', sound: 's', forms: ['س', 'سـ', 'ـسـ', 'ـس'] },
  { ch: 'ش', name: 'Shīn', sound: 'sh', forms: ['ش', 'شـ', 'ـشـ', 'ـش'] },
  { ch: 'ص', name: 'Ṣād', sound: 'heavy s', forms: ['ص', 'صـ', 'ـصـ', 'ـص'] },
  { ch: 'ض', name: 'Ḍād', sound: 'heavy d', forms: ['ض', 'ضـ', 'ـضـ', 'ـض'] },
  { ch: 'ط', name: 'Ṭā', sound: 'heavy t', forms: ['ط', 'طـ', 'ـطـ', 'ـط'] },
  { ch: 'ظ', name: 'Ẓā', sound: 'heavy th', forms: ['ظ', 'ظـ', 'ـظـ', 'ـظ'] },
  { ch: 'ع', name: 'ʿAyn', sound: 'throat a', forms: ['ع', 'عـ', 'ـعـ', 'ـع'] },
  { ch: 'غ', name: 'Ghayn', sound: 'gh (French r)', forms: ['غ', 'غـ', 'ـغـ', 'ـغ'] },
  { ch: 'ف', name: 'Fā', sound: 'f', forms: ['ف', 'فـ', 'ـفـ', 'ـف'] },
  { ch: 'ق', name: 'Qāf', sound: 'deep k', forms: ['ق', 'قـ', 'ـقـ', 'ـق'] },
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

export function LearnModal({ open, onClose, activeFontFamily }) {
  const [tab, setTab] = useState('letters');
  const [selectedIdx, setSelectedIdx] = useState(1); // default to Bā so forms/tashkeel look rich

  if (!open) return null;

  const activeLetter = ARABIC_LETTERS[selectedIdx] || ARABIC_LETTERS[0];

  return (
    <div className="search-modal-backdrop" onClick={onClose}>
      <div
        className="search-modal help-modal learn-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Learn to Read Arabic"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-modal-header">
          <MushafLogo height={24} />
          <span className="modal-brand-sub">How to Read Arabic</span>
          <button type="button" className="icon-action-btn" title="Close (Esc)" onClick={onClose}>
            <Icon d={ICONS.close} size={15} />
          </button>
        </div>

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
            aria-selected={tab === 'tajweed'}
            className={`pill-btn ${tab === 'tajweed' ? 'active' : ''}`}
            onClick={() => setTab('tajweed')}
          >
            3. Tajweed Scenarios
          </button>
        </div>

        <div className="help-modal-body">
          {tab === 'letters' && (
            <div className="help-block">
              <p className="learn-intro">
                Arabic is read from <strong>right to left</strong>. Tap any letter below to see its
                sound, how it connects in words, and how it looks with vowel marks (Tashkeel).
              </p>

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
                  <div>
                    <div className="learn-letter-title">
                      {activeLetter.name} <span className="learn-sound">({activeLetter.sound})</span>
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
                    <div key={lbl} className="learn-form-chip">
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
                    <span className="learn-alpha-ar" style={{ fontFamily: activeFontFamily }}>
                      {item.ch}
                    </span>
                    <span className="learn-alpha-name" dir="ltr">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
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

          {tab === 'tajweed' && (
            <div className="help-block">
              <p className="learn-intro">
                Once you know the letters and Tashkeel, these 5 common <strong>Tajweed</strong>{' '}
                rules will help your recitation sound smooth and accurate:
              </p>
              <ul className="tajweed-guide-list">
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-qalaqah">1. Qalqalah (Echo Bounce):</strong> When{' '}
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
                    <strong className="tj-ghunnah">2. Ghunnah (Nose Hum):</strong> Whenever{' '}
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
                    <strong className="tj-idgham_wo_ghunnah">3. Idgham (Blending Words):</strong>{' '}
                    An &ldquo;n&rdquo; sound at the end of a word blends right into{' '}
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
                    <strong className="tj-madda_normal">4. Madd (Stretching):</strong> When you see
                    a wavy mark (<code>~</code>) over a vowel, stretch it for 4–6 counts.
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
                    <strong className="tj-ham_wasl">5. Silent Connecting Alif (ٱ):</strong> If you
                    are already mid-sentence, skip right over <code>ٱ</code> without pronouncing it.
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
          )}
        </div>
      </div>
    </div>
  );
}
