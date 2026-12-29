import { stripTashkeel } from './arabic';

const CARD_THEMES = {
  dark: {
    bg: '#111315',
    border: 'rgba(245, 158, 11, 0.35)',
    accent: '#f59e0b',
    arabic: '#f3f4f6',
    english: '#cbd5e1',
    footer: '#6b7280',
  },
  sepia: {
    bg: '#f4ecd8',
    border: 'rgba(154, 72, 13, 0.35)',
    accent: '#9a480d',
    arabic: '#3b2f22',
    english: '#5c4b3a',
    footer: '#786754',
  },
  dusk: {
    bg: '#1c1814',
    border: 'rgba(245, 158, 11, 0.35)',
    accent: '#f59e0b',
    arabic: '#e9decb',
    english: '#c9bba4',
    footer: '#a89984',
  },
  light: {
    bg: '#faf9f6',
    border: 'rgba(180, 83, 9, 0.35)',
    accent: '#b45309',
    arabic: '#1c1917',
    english: '#44403c',
    footer: '#6b645b',
  },
};

export async function downloadAyahCard({
  verse,
  surahId,
  chName,
  activeScript,
  showTashkeel,
  theme = 'dark',
  translationText = null,
  activeFontFamily = null,
}) {
  const palette = CARD_THEMES[theme] || CARD_THEMES.dark;
  const arabicLine = verse.w
    .map((w) => {
      const raw = w[activeScript.key] || w.a || '';
      return showTashkeel ? raw : stripTashkeel(raw);
    })
    .join(' ');
  const trText = translationText ?? verse.tr ?? '';

  if (typeof document !== 'undefined' && document.fonts) {
    try {
      if (typeof document.fonts.load === 'function') {
        await Promise.all([
          document.fonts.load(
            `700 44px ${activeFontFamily || '"Scheherazade New", "Amiri", serif'}`,
            arabicLine || '\u0628\u0650\u0633\u0652\u0645\u0650'
          ),
          document.fonts.load('400 26px "Newsreader", Georgia, serif', trText || 'Quran'),
          document.fonts.load('600 22px "IBM Plex Sans", sans-serif', "QUR'AN"),
        ]);
      }
      if (document.fonts.ready) await document.fonts.ready;
    } catch {
      // ignore font-loading errors
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, 1200, 675);
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 1144, 619);

  ctx.fillStyle = palette.accent;
  ctx.font = '600 22px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`QUR'AN · ${chName.toUpperCase()} ${surahId}:${verse.n}`, 600, 86);

  const wrapLines = (text, maxWidth, font) => {
    ctx.font = font;
    const paragraphs = String(text || '')
      .split(/\n+/)
      .map((p) => p.trim())
      .filter(Boolean);
    const lines = [];
    for (const para of paragraphs) {
      const words = para.split(/\s+/);
      let cur = '';
      for (const word of words) {
        const test = cur ? `${cur} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && cur) {
          lines.push(cur);
          cur = word;
        } else {
          cur = test;
        }
      }
      if (cur) lines.push(cur);
    }
    return lines;
  };

  const arFont = `700 44px ${activeFontFamily || '"Scheherazade New", "Amiri", serif'}`;
  const arAll = wrapLines(arabicLine, 1020, arFont);
  const arLines = arAll.slice(0, 4);
  if (arAll.length > 4) arLines[3] = `${arLines[3].replace(/\s+\S*$/, '')} …`;
  ctx.fillStyle = palette.arabic;
  ctx.font = arFont;
  ctx.direction = 'rtl';
  let y = 175;
  for (const line of arLines) {
    ctx.fillText(line, 600, y);
    y += 68;
  }

  ctx.direction = 'ltr';
  const enFont = '400 26px "Newsreader", Georgia, serif';
  const enAll = wrapLines(trText, 980, enFont);
  const enLines = enAll.slice(0, 4);
  if (enAll.length > 4) enLines[3] = `${enLines[3].replace(/\s+\S*$/, '')}…`;
  ctx.fillStyle = palette.english;
  ctx.font = enFont;
  y += 28;
  for (const line of enLines) {
    ctx.fillText(line, 600, y);
    y += 38;
  }

  ctx.fillStyle = palette.footer;
  ctx.font = '500 18px "IBM Plex Sans", sans-serif';
  ctx.fillText('mushaf.ca', 600, 616);

  const link = document.createElement('a');
  link.download = `mushaf-${surahId}-${verse.n}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
