import React, { useEffect, useState } from 'react';
import { ICONS, RECITERS } from '../constants';
import { Icon } from './Icon';
import { MushafLogo } from './MushafLogo';

export function HelpModal({ open, onClose, onOpenLearn, activeFontFamily }) {
  const [tab, setTab] = useState('tajweed');
  const [lastSynced, setLastSynced] = useState(null);

  useEffect(() => {
    if (!open || lastSynced) return;
    fetch('./data/meta.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((meta) => {
        if (meta?.lastUpdated) {
          setLastSynced(meta.lastUpdated.slice(0, 10));
        }
      })
      .catch(() => {});
  }, [open, lastSynced]);

  if (!open) return null;

  return (
    <section className="subpage-view" aria-label="User Guide, Tajweed, and Shortcuts">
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
          <span className="help-modal-subtitle">Live Guide</span>
        </div>
        {onOpenLearn && (
          <button
            type="button"
            className="pill-btn"
            onClick={onOpenLearn}
          >
            Learn Arabic
          </button>
        )}
      </div>

      <div className="subpage-card">
        <div className="help-tabs" role="tablist" aria-label="Guide sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'tajweed'}
            className={`pill-btn ${tab === 'tajweed' ? 'active' : ''}`}
            onClick={() => setTab('tajweed')}
          >
            Tajweed Guide
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'features'}
            className={`pill-btn ${tab === 'features' ? 'active' : ''}`}
            onClick={() => setTab('features')}
          >
            Features &amp; How-To
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'reciters'}
            className={`pill-btn ${tab === 'reciters' ? 'active' : ''}`}
            onClick={() => setTab('reciters')}
          >
            Reciters
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'shortcuts'}
            className={`pill-btn ${tab === 'shortcuts' ? 'active' : ''}`}
            onClick={() => setTab('shortcuts')}
          >
            Shortcuts &amp; About
          </button>
        </div>

        <div className="help-modal-body">
          {tab === 'tajweed' && (
            <div className="help-block">
              <h3>Tajweed Color Guide (Uthmani)</h3>
              <ul className="tajweed-guide-list">
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-idgham_wo_ghunnah">Green — Idgham (Merge):</strong>{' '}
                    Nun sakinah or tanwīn merges into the following letter (<code>ي ر م ل و ن</code>).
                    Without ghunnah on <code>ل / ر</code>; with a 2-beat nasal hum on <code>ي ن م و</code>.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">
                      <strong>2:2</strong> · <code>hudan</code> + <code>lil...</code> → <em>hudal-lil-muttaqīn</em> (tanwīn merges into ل)
                    </span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      هُ<span className="tj-idgham_wo_ghunnah">دًى لِّ</span>لْمُتَّقِينَ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-ghunnah">Orange — Ghunnah / Iqlab:</strong>{' '}
                    Hold a 2-beat nasal hum on doubled <code>نّ / مّ</code>, or shift <code>n → m</code> when
                    followed by <code>ب</code> (Iqlab).
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">
                      <strong>114:1</strong> · <em>birabbin-nās</em> (2-beat nasal on نّ) ·{' '}
                      <strong>Iqlab:</strong> <code>min baʿdi</code> → <em>mim-baʿdi</em>
                    </span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      بِرَبِّ ال<span className="tj-ghunnah">نَّ</span>اسِ ·{' '}
                      مِ<span className="tj-iqlab">نۢ بَ</span>عْدِ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-ikhafa">Emerald — Ikhfa (Concealed Nasal):</strong>{' '}
                    Hide the <code>n</code> halfway before 15 letters (e.g. <code>ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك</code>)
                    with a soft 2-beat nasal sound.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">
                      <strong>113:2</strong> · <em>min-sharri</em> (tongue hovers near ش without touching ن)
                    </span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      مِ<span className="tj-ikhafa">ن شَ</span>رِّ مَا خَلَقَ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-qalaqah">Blue — Qalqalah (Echo Bounce):</strong>{' '}
                    Crisp echoing release on <code>ق ط ب ج د</code> whenever they carry sukūn or when pausing at an ayah end.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">
                      <strong>112:1</strong> · <em>qul huwallāhu aḥad(ə)</em> (crisp bounce on د when stopping)
                    </span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      قُلْ هُوَ اللَّهُ أَحَ<span className="tj-qalaqah">دٌ</span>
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-madda_normal">Purple / Red — Madd (Elongation):</strong>{' '}
                    Stretch vowel sounds for <strong>2</strong> counts (natural), <strong>4–5</strong> counts (before hamzah),
                    or <strong>6</strong> counts (necessary, before shaddah/sukūn).
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">
                      <strong>1:7</strong> · <em>walāḍ-ḍāāāllīn</em> (stretch 6 counts before لِّ)
                    </span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      وَلَا ال<span className="tj-madda_necessary">ضَّآ</span>لِّينَ
                    </span>
                  </div>
                </li>
                <li className="tajweed-guide-item">
                  <div>
                    <strong className="tj-ham_wasl">Muted — Wasl / Silent:</strong>{' '}
                    Connecting alif (<code>ٱ</code>) or silent letters are skipped when reading continuously across words.
                  </div>
                  <div className="tajweed-guide-example">
                    <span className="tajweed-cue">
                      <strong>1:1</strong> · <em>bismillāhi</em> (ٱ is silent between مِ and لَّ)
                    </span>
                    <span className="tajweed-arabic" dir="rtl" style={{ fontFamily: activeFontFamily }}>
                      بِسْمِ <span className="tj-ham_wasl">ٱ</span>للَّهِ
                    </span>
                  </div>
                </li>
              </ul>
            </div>
          )}

          {tab === 'features' && (
            <>
              <div className="help-block">
                <h3>Quick Plain-English Glossary (New to Arabic Terms?)</h3>
                <ul>
                  <li>
                    <strong>Mushaf:</strong> A physical or page-laid copy of the Qur&apos;an (literally &ldquo;a bound collection of pages&rdquo;).
                  </li>
                  <li>
                    <strong>Surah &amp; Ayah:</strong> A <strong>Surah</strong> is a chapter (114 total); an <strong>Ayah</strong> is a single verse (6,236 total).
                  </li>
                  <li>
                    <strong>Juz, Hizb &amp; Rubʿ:</strong> Reading checkpoints for finishing the Qur&apos;an in 30 days — 30 <strong>Juz</strong> parts, each split into 2 <strong>Hizb</strong> halves and 4 <strong>Rubʿ</strong> quarters (<code>1/4–4/4</code>).
                  </li>
                  <li>
                    <strong>Tashkeel:</strong> The tiny vowel marks above and below Arabic letters (like <code>َ ِ ُ ْ</code>) that tell you which vowel sound to read.
                  </li>
                  <li>
                    <strong>Tajweed:</strong> Color-coded pronunciation rules for reciting smoothly and clearly (where to stretch a sound, pause, or hum).
                  </li>
                  <li>
                    <strong>Tafsīr:</strong> Verse-by-verse explanation and historical context written by scholars (&ldquo;what does this verse mean and why was it revealed?&rdquo;).
                  </li>
                  <li>
                    <strong>Sajdah (۩):</strong> The 15 special verses where readers traditionally bow in prostration.
                  </li>
                  <li>
                    <strong>Hifz:</strong> Memorizing the Qur&apos;an (why the audio player has Repeat &amp; Speed controls).
                  </li>
                  <li>
                    <strong>Muʿallim · Murattal · Mujawwad:</strong> Recitation paces — <strong>Muʿallim</strong> (slow teacher pace for learning), <strong>Murattal</strong> (steady everyday reading), and <strong>Mujawwad</strong> (slow, melodic classical style).
                  </li>
                </ul>
              </div>

              <div className="help-block">
                <h3>Reading &amp; Typography</h3>
                <ul>
                  <li>
                    <strong>Themes:</strong> Switch between <strong>Dark</strong>, <strong>Dark Sepia</strong>, <strong>Sepia</strong> (warm low-glare paper), and <strong>Light</strong> from the palette dropdown in the top bar.
                  </li>
                  <li>
                    <strong>Reading Modes (Options ▾):</strong> Organized into 4 compact tabs (<strong>Reading · Appearance · Audio · More</strong>) with a <strong>Minimize ▲</strong> button. Pick a mutually exclusive <strong>View</strong> — <strong>Continuous</strong> (or toggle off Translation &amp; Pronunciation for <strong>Pure Mushaf Flow</strong>), <strong>Word-by-Word</strong> (<code>w</code>), <strong>Single Verse</strong> (<code>z</code>, supports cross-surah mobile swipe &amp; <code>←/→</code> keys), or <strong>Page (604)</strong> (renders full Madani pages including multi-surah shared pages with inline surah dividers) — plus <strong>Split View</strong>, <strong>Focus</strong> (<code>f</code>, with a floating <strong>Exit Focus</strong> pill), and hands-free <strong>Auto-Scroll</strong> (<code>Slow / Medium</code> with a floating stop pill).
                  </li>
                  <li>
                    <strong>Scripts, Fonts &amp; Sizing (Options ▾ → Appearance):</strong> Switch between <strong>Uthmani</strong>, <strong>IndoPak</strong> (auto-selects <em>Noto Nastaliq Urdu</em>), and <strong>Imlaei</strong>, choose from 4 Arabic fonts, and adjust <strong>Size</strong> and <strong>Spacing</strong> sliders. Toggle <strong>Tajweed</strong> and <strong>Vowel Marks (Tashkeel)</strong> (with tap-to-peek vowel reveal when hidden) under <strong>Options ▾ → Reading</strong>.
                  </li>
                  <li>
                    <strong>Connected Transliteration:</strong> Adjusts transliteration for cross-word <em>Idgham/Iqlab</em> and ayah-end <em>Waqf</em> pauses (e.g. <code>hudan lil...</code> → <code>hudal-lil...</code>).
                  </li>
                </ul>
              </div>

              <div className="help-block">
                <h3>Word Lookup, Tafsīr &amp; Context</h3>
                <ul>
                  <li>
                    <strong>Click Any Word &amp; Root Explorer:</strong> In Continuous mode, click any Arabic word for an anchored popup with its transliteration, English meaning, and <strong>3-letter Arabic root</strong> (click the root to search other verses sharing it). In Word-by-Word mode, tapping a word card plays its pronunciation directly.
                  </li>
                  <li>
                    <strong>8 Translations &amp; Dual Tafsīr:</strong> Choose from <strong>Saheeh International</strong>, <strong>M.A.S. Abdel Haleem</strong> (or both side-by-side), <strong>Fadel Soliman (Bridges)</strong>, <strong>Mufti Taqi Usmani</strong>, <strong>Yusuf Ali</strong>, <strong>Pickthall</strong>, <strong>Al-Hilali &amp; Khan</strong>, or <strong>Maududi</strong>, plus <strong>Ibn Kathīr</strong> or <strong>Tazkirul Quran</strong> Tafsīr (with <code>‹ / ›</code> Prev/Next ayah stepping, <code>S / M / L</code> text sizing, and 1-click <strong>Copy Verse + Tafsīr</strong>).
                  </li>
                  <li>
                    <strong>Surah Context, Notes &amp; Markers:</strong> Click <strong>Context ▾</strong> for historical background and stats, or open the <strong>More / Share</strong> menu on any verse to add local <strong>Study Notes</strong> (saved notes show a clickable <strong>Note</strong> pill in the verse header, and can be browsed, jumped to, or exported as <code>.md</code> from the top-bar <strong>Notes</strong> menu). <code>۩ Sajdah</code>, <code>۞ Hizb · 1/4–4/4</code>, and <code>ع Rukūʿ</code> badges mark prostration verses, quarter-juz, and thematic section breaks (with <strong>Next Section ›</strong> jump).
                  </li>
                  <li>
                    <strong>Riyad-us-Saliheen (<code>#riyad</code>):</strong> Full-page reader for Imam An-Nawawī&apos;s <strong>1,896 hadiths</strong> across <strong>20 books</strong> and <strong>366 chapters</strong>—with topic chips, chapter filtering, Arabic + English context search (<code>Ctrl+K</code> / <code>/</code>), pre-bundled <strong>HadeethEnc.com</strong> scholarly explanations &amp; key lessons (<code>1,362</code> hadiths), auto-scroll loading, bookmarks, and deep links (<code>#riyad:596</code>).
                  </li>
                </ul>
              </div>

              <div className="help-block">
                <h3>Audio Recitation &amp; Hifz</h3>
                <ul>
                  <li>
                    <strong>12 Reciters with Word Sync:</strong> Choose from <strong>Alafasy</strong>, <strong>Al-Husary</strong> (Standard &amp; <em>Muʿallim</em>), <strong>Al-Minshawi</strong> (Murattal &amp; Mujawwad), <strong>Abdul Basit</strong> (Murattal &amp; Mujawwad), <strong>As-Sudais</strong>, <strong>Ash-Shuraym</strong>, <strong>Abu Bakr al-Shatri</strong>, <strong>Hani ar-Rifai</strong>, or <strong>Al-Tablawi</strong> in <strong>Options ▾ → Audio</strong>.
                  </li>
                  <li>
                    <strong>Floating Mini-Player, Live A–B Loop &amp; Repeat Pause:</strong> Pause/Resume (<code>Space</code>), step <strong>Prev / Next Ayah</strong> (<code>|&lt;</code> / <code>&gt;|</code>), jump back to the currently recited word with <strong>Focus</strong>, rewind <strong>-10s</strong>, scrub the timeline (for both full surahs and single ayahs), cycle speed (<code>0.75x / 1x / 1.25x / 1.5x</code>), cycle ayah <strong>Repeat</strong> (<code>1× / 3× / 5× / ∞</code>), loop a multi-verse <strong>A–B</strong> range (starts immediately on <strong>Loop</strong> and updates live mid-playback), add a <strong>Repeat-After-Reciter Pause</strong> (<code>2s / 4s / 6s</code>), start <strong>Play From Here</strong> from any verse&apos;s <strong>More / Share</strong> menu, switch reciters seamlessly mid-ayah, or set a <strong>Sleep</strong> timer.
                  </li>
                </ul>
              </div>

              <div className="help-block">
                <h3>Navigation, Sharing &amp; Offline</h3>
                <ul>
                  <li>
                    <strong>4-Tab Sidebar, Auto-Resume &amp; Deep-Links (<code>Ctrl+K</code>):</strong> Browse by <strong>Surahs</strong> (Mushaf 1–114 or chronological <strong>Revelation Order</strong>), <strong>Juz (30)</strong>, <strong>Pages (604)</strong>, or <strong>Famous Passages</strong>. The sidebar <strong>Minimize</strong> button (desktop) collapses it to a slim rail — <strong>Expand</strong> restores it. Live <code>Juz · Page</code> updates as you scroll and auto-resumes your last read verse on reload. Press <code>Ctrl+K</code> to search all 6,236 ayat in plain English (<code>Allah</code>, <code>Quran</code>), Arabic, or <code>root:...</code> (with highlighted matches and <code>↑ / ↓ + Enter</code> result navigation), or jump straight to <code>2:255</code>, any surah/verse name (<code>baqarah 255</code>, <code>maidah</code>, <code>yasin</code>), Du&apos;as, 15 Sajdah verses, or <strong>Stories of the Prophets</strong>.
                  </li>
                  <li>
                    <strong>Learn Arabic &amp; Live Guide Pages (<code>#learn</code> · <code>#guide</code>):</strong> Open <strong>Learn Arabic</strong> in the header for a dedicated full-page experience with the 28-letter spotlight &amp; <strong>Letter Quiz</strong>, 4-Form Connecting Letters Cheat Sheet, Build-a-Word Sandbox, Tashkeel guide, 28 real Qur&apos;anic words with reciter audio &amp; <strong>Audio Quiz</strong>, Interactive Tajweed Color Spotter, and <strong>Sun vs. Moon Letter Sorter</strong>.
                  </li>
                  <li>
                    <strong>Share &amp; Bookmarks:</strong> Save and inline-rename (<code>✎</code>) multiple bookmarks in the top bar and mark completed surahs with <strong>Mark Read</strong>. Each verse header has 4 clean icons (<strong>Play</strong>, <strong>Tafsīr</strong>, <strong>More / Share</strong>, <strong>Bookmark</strong>) — open <strong>More / Share</strong> for <strong>Play From Here</strong>, <strong>Add/Edit Study Note</strong>, copying text/quote links, or downloading themed PNG quote cards (using your active translation &amp; Arabic font across all 4 themes).
                  </li>
                  <li>
                    <strong>Offline Mode &amp; JSON Backup:</strong> Click <strong>Options ▾ → More → Offline (~32 MB)</strong> (cancelable anytime) to cache all 114 surahs, Tafsīrs, Rukūʿs, Roots, search, timings, and all 4 Arabic fonts locally (shows <strong>Update Offline</strong> when you switch reciter or translation), or use <strong>Export / Import Backup</strong> to save and restore your bookmarks, notes, and settings across devices.
                  </li>
                </ul>
              </div>
            </>
          )}

          {tab === 'reciters' && (
            <div className="help-block">
              <h3>Featured Qur&apos;an Reciters (Qurrāʾ · 12)</h3>
              <ul className="tajweed-guide-list">
                {Object.entries(RECITERS).map(([id, r]) => (
                  <li key={id} className="tajweed-guide-item">
                    <div>
                      <strong>{r.fullName}</strong>{' '}
                      <span className="tajweed-cue">
                        · {r.origin} · {r.style}
                      </span>
                      <div className="tajweed-cue" style={{ marginTop: '0.25rem' }}>
                        {r.bio}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === 'shortcuts' && (
            <>
              <div className="help-block">
                <h3>Keyboard Shortcuts (Desktop)</h3>
                <ul>
                  <li><code>←</code> / <code>→</code> — Previous / Next Surah (or Prev / Next Ayah in Single Verse mode)</li>
                  <li><code>Ctrl+K</code> / <code>Cmd+K</code> — Open full-Qur&apos;an search (<code>↑</code> / <code>↓</code> + <code>Enter</code> to navigate results, or type <code>2:255</code> / <code>baqarah 255</code>)</li>
                  <li><code>/</code> — Open sidebar &amp; focus Surah / Juz / Page filter</li>
                  <li><code>Space</code> — Pause / Resume audio mini-player</li>
                  <li><code>w</code> — Toggle Word-by-Word mode</li>
                  <li><code>o</code> — Toggle Options panel</li>
                  <li><code>f</code> — Toggle Focus (distraction-free) mode</li>
                  <li><code>z</code> — Toggle Single-Verse Zen Card mode</li>
                  <li><code>?</code> — Open / close this Live Guide</li>
                  <li><code>Esc</code> — Close Search, menus, word lookup, mobile sidebar, or return to Mushaf</li>
                </ul>
              </div>

              <div className="help-block">
                <h3>About &amp; Attribution</h3>
                <ul>
                  <li>
                    <strong>Data Sources:</strong> Arabic scripts, Tajweed markup, word-by-word corpus, translations, Tafsīrs, and audio streams are sourced from{' '}
                    <a href="https://quran.com" target="_blank" rel="noopener noreferrer">Quran.com</a> / QuranicAudio, with triliteral roots from{' '}
                    <a href="https://github.com/mustafa0x/quran-morphology" target="_blank" rel="noopener noreferrer">quran-morphology</a>.
                  </li>
                  <li>
                    <strong>Last Data Sync:</strong> {lastSynced || '2026-12-27'}
                  </li>
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
