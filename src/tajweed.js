const LEADING_AR_MARKS_RE = /^[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]+/;

function firstArabicLetter(word) {
  const ar = String(word?.m || word?.u || word?.a || '').trim();
  const cleaned = ar.replace(LEADING_AR_MARKS_RE, '');
  return cleaned[0] || '';
}

function endsWithTanweenOrNoonSakinah(word) {
  const ar = String(word?.m || word?.u || word?.a || '').trim();
  if (!ar) return false;
  // Ends with tanween (fathatan, dammatan, kasratan) optionally followed by alif/alif maqsura/pause marks
  if (/[\u064B\u064C\u064D][\u0627\u0649\u06D6-\u06ED]*$/.test(ar)) return true;
  // Ends with noon + sukun (U+0652 or U+06E1) or bare noon assimilating
  if (/ن[\u0652\u06E1]?[\u06D6-\u06ED]*$/.test(ar)) return true;
  return false;
}

/**
 * Computes connected/recitation transliteration for a word in context:
 * - Cross-word Idgham (n + ل/ر/م/و/ي) and Iqlab (n + ب)
 * - Ayah-end Waqf (dropping final short vowel, ة -> ah, tanween fathah -> ā)
 */
export function getRecitationTranslit(words, index) {
  const word = words[index];
  const base = word?.r || '';
  if (!base) return { text: '', adjusted: false, note: '' };

  const isLast = index === words.length - 1;
  const nextWord = !isLast ? words[index + 1] : null;

  // 1. Cross-word Idgham / Iqlab when word ends in 'n' from noon sakinah or tanween
  if (nextWord && /n$/i.test(base) && endsWithTanweenOrNoonSakinah(word)) {
    const nextChar = firstArabicLetter(nextWord);
    if (nextChar === 'ل') {
      return {
        text: `${base.slice(0, -1)}l`,
        adjusted: true,
        note: 'Idgham bila Ghunnah (n merges into ل)',
      };
    }
    if (nextChar === 'ر') {
      return {
        text: `${base.slice(0, -1)}r`,
        adjusted: true,
        note: 'Idgham bila Ghunnah (n merges into ر)',
      };
    }
    if (nextChar === 'ب') {
      return {
        text: `${base.slice(0, -1)}m`,
        adjusted: true,
        note: 'Iqlab (n becomes m before ب)',
      };
    }
    if (nextChar === 'م') {
      return {
        text: `${base.slice(0, -1)}m`,
        adjusted: true,
        note: 'Idgham bi Ghunnah (n merges into م)',
      };
    }
    if (nextChar === 'و') {
      return {
        text: `${base.slice(0, -1)}w`,
        adjusted: true,
        note: 'Idgham bi Ghunnah (n merges into و)',
      };
    }
    if (nextChar === 'ي') {
      return {
        text: `${base.slice(0, -1)}y`,
        adjusted: true,
        note: 'Idgham bi Ghunnah (n merges into ي)',
      };
    }
  }

  // 2. Ayah-end Waqf (pausing on the final word)
  if (isLast) {
    const ar = String(word?.m || word?.u || word?.a || '').trim();

    // Taa marbutah at end -> -ah
    if (/ة[\u064B-\u065F\u06D6-\u06ED]*$/.test(ar) && /at[aui]n?$/i.test(base)) {
      return {
        text: base.replace(/at[aui]n?$/i, 'ah'),
        adjusted: true,
        note: 'Waqf (pausing on ة → -ah)',
      };
    }

    // Tanween fathah at end -> long -ā (e.g., hudan -> hudā)
    if (/\u064B[\u0627\u0649]?[\u06D6-\u06ED]*$/.test(ar) && /an$/i.test(base)) {
      return {
        text: `${base.slice(0, -2)}ā`,
        adjusted: true,
        note: 'Waqf (Madd al-ʿIwaḍ: -an → -ā)',
      };
    }

    // Drop trailing short vowel (ASCII a, i, u) after a consonant when pausing
    if (base.length >= 3 && /[^aeiouāīū][aiu]$/i.test(base)) {
      return {
        text: base.slice(0, -1),
        adjusted: true,
        note: 'Waqf (final short vowel dropped on pause)',
      };
    }
  }

  return { text: base, adjusted: false, note: '' };
}

/**
 * Converts Quran.com's <rule class=...>...</rule> markup into sanitized
 * <span class="tj-...">...</span> HTML (escaping any unexpected text).
 */
export function renderTajweedHtml(rawMarkup) {
  const s = String(rawMarkup || '');
  // Match <rule class=...> and </rule>, escaping everything else
  const parts = [];
  const tokenRe = /<rule\s+class=["']?([a-z0-9_-]+)["']?\s*>|<\/rule>/gi;
  let lastIdx = 0;
  let match;

  const esc = (txt) =>
    txt.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  while ((match = tokenRe.exec(s)) !== null) {
    if (match.index > lastIdx) {
      parts.push(esc(s.slice(lastIdx, match.index)));
    }
    if (match[1]) {
      parts.push(`<span class="tj-${match[1]}">`);
    } else {
      parts.push('</span>');
    }
    lastIdx = tokenRe.lastIndex;
  }

  if (lastIdx < s.length) {
    parts.push(esc(s.slice(lastIdx)));
  }

  return parts.join('');
}

export const TAJWEED_LEGEND = [
  { cls: 'tj-idgham_wo_ghunnah', label: 'Idgham (merge)' },
  { cls: 'tj-ghunnah', label: 'Ghunnah / Iqlab (nasal)' },
  { cls: 'tj-ikhafa', label: 'Ikhfa (hidden)' },
  { cls: 'tj-qalaqah', label: 'Qalqalah (echo)' },
  { cls: 'tj-madda_normal', label: 'Madd (elongate)' },
  { cls: 'tj-ham_wasl', label: 'Silent / Wasl' },
];
