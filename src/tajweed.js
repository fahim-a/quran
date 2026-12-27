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

function applySunLetterAssimilation(word, text) {
  const tj = String(word?.tj || '');
  if (!/laam_shamsiyah/i.test(tj)) return { text, note: '' };

  const m = text.match(/^(a?l)-(.+)$/i);
  if (!m) return { text, note: '' };

  const prefix = m[1];
  const rest = m[2];
  const sunMatch = rest.match(/^(dh|th|sh|[tdrzsṣḍṭẓln])/i);
  if (!sunMatch) return { text, note: '' };

  const gem = sunMatch[1].toLowerCase();
  const newPrefix = prefix.length === 2 ? `${prefix[0]}${gem}` : gem;
  return {
    text: `${newPrefix}-${rest}`,
    note: `Lām Shamsiyyah (l assimilates into ${gem})`,
  };
}

/**
 * Computes connected/recitation transliteration for a word in context:
 * - Sun-letter (Lām Shamsiyyah) assimilation (l-dhik'ra -> dh-dhik'ra)
 * - Cross-word Idgham (n + ل/ر/م/و/ي) and Iqlab (n + ب)
 * - Ayah-end Waqf (dropping final short vowel, ة -> ah, tanween fathah -> ā)
 */
export function getRecitationTranslit(words, index) {
  const word = words[index];
  const base = word?.r || '';
  if (!base) return { text: '', adjusted: false, note: '' };

  const notes = [];
  let current = base;

  // 0. Sun-letter (Lām Shamsiyyah) assimilation
  const sun = applySunLetterAssimilation(word, current);
  if (sun.text !== current) {
    current = sun.text;
    notes.push(sun.note);
  }

  const isLast = index === words.length - 1;
  const nextWord = !isLast ? words[index + 1] : null;

  // 1. Cross-word Idgham / Iqlab when word ends in 'n' from noon sakinah or tanween
  if (nextWord && /n$/i.test(current) && endsWithTanweenOrNoonSakinah(word)) {
    const nextChar = firstArabicLetter(nextWord);
    if (nextChar === 'ل') {
      current = `${current.slice(0, -1)}l`;
      notes.push('Idgham bila Ghunnah (n merges into ل)');
    } else if (nextChar === 'ر') {
      current = `${current.slice(0, -1)}r`;
      notes.push('Idgham bila Ghunnah (n merges into ر)');
    } else if (nextChar === 'ب') {
      current = `${current.slice(0, -1)}m`;
      notes.push('Iqlab (n becomes m before ب)');
    } else if (nextChar === 'م') {
      current = `${current.slice(0, -1)}m`;
      notes.push('Idgham bi Ghunnah (n merges into م)');
    } else if (nextChar === 'و') {
      current = `${current.slice(0, -1)}w`;
      notes.push('Idgham bi Ghunnah (n merges into و)');
    } else if (nextChar === 'ي') {
      current = `${current.slice(0, -1)}y`;
      notes.push('Idgham bi Ghunnah (n merges into ي)');
    }
  }

  // 2. Ayah-end Waqf (pausing on the final word)
  if (isLast) {
    const ar = String(word?.m || word?.u || word?.a || '').trim();

    if (/ة[\u064B-\u065F\u06D6-\u06ED]*$/.test(ar) && /at[aui]n?$/i.test(current)) {
      current = current.replace(/at[aui]n?$/i, 'ah');
      notes.push('Waqf (pausing on ة → -ah)');
    } else if (/\u064B[\u0627\u0649]?[\u06D6-\u06ED]*$/.test(ar) && /an$/i.test(current)) {
      current = `${current.slice(0, -2)}ā`;
      notes.push('Waqf (Madd al-ʿIwaḍ: -an → -ā)');
    } else if (current.length >= 3 && /[^aeiouāīū][aiu]$/i.test(current)) {
      current = current.slice(0, -1);
      notes.push('Waqf (final short vowel dropped on pause)');
    }
  }

  return {
    text: current,
    adjusted: current !== base,
    note: notes.join(' · '),
  };
}

/**
 * Converts Quran.com's <rule class=...>...</rule> markup into sanitized
 * <span class="tj-...">...</span> HTML (escaping any unexpected text).
 */
const TAJWEED_HTML_CACHE = new Map();

export function renderTajweedHtml(rawMarkup) {
  const s = String(rawMarkup || '');
  const cached = TAJWEED_HTML_CACHE.get(s);
  if (cached !== undefined) return cached;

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

  const out = parts.join('');
  TAJWEED_HTML_CACHE.set(s, out);
  return out;
}

export const TAJWEED_LEGEND = [
  { cls: 'tj-idgham_wo_ghunnah', label: 'Idgham (merge)' },
  { cls: 'tj-ghunnah', label: 'Ghunnah / Iqlab (nasal)' },
  { cls: 'tj-ikhafa', label: 'Ikhfa (hidden)' },
  { cls: 'tj-qalaqah', label: 'Qalqalah (echo)' },
  { cls: 'tj-madda_normal', label: 'Madd (elongate)' },
  { cls: 'tj-ham_wasl', label: 'Silent / Wasl' },
];
