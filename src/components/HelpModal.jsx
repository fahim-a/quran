import React from 'react';
import { ICONS } from '../constants';
import { Icon } from './Icon';

export function HelpModal({ open, onClose, activeFontFamily }) {
  if (!open) return null;

  return (
    <div className="search-modal-backdrop" onClick={onClose}>
      <div
        className="search-modal help-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Tajweed Guide and Shortcuts"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="search-modal-header">
          <Icon d={ICONS.help} size={16} />
          <strong style={{ flex: 1 }}>Tajweed Guide &amp; Reader Tips</strong>
          <button
            type="button"
            className="icon-action-btn"
            title="Close (Esc)"
            onClick={onClose}
          >
            <Icon d={ICONS.close} size={15} />
          </button>
        </div>
        <div className="help-modal-body">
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
          <div className="help-block">
            <h3>Reader Tips</h3>
            <ul>
              <li>
                Click any Arabic word in Continuous mode for an anchored popup with its root,
                meaning, and pronunciation audio.
              </li>
              <li>
                Use <strong>Options ▾ → Download All for Offline (~33 MB)</strong> to cache all
                surahs, Tafsīr, search, and fonts.
              </li>
              <li>
                Shortcuts: <code>←/→</code> surah · <code>Ctrl+K</code> search ·{' '}
                <code>/</code> filter · <code>Space</code> pause/resume ·{' '}
                <code>w</code> word-by-word · <code>o</code> options ·{' '}
                <code>f</code> focus · <code>?</code> guide.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
