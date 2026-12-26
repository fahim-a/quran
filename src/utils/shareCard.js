import { stripTashkeel } from './arabic';

export function downloadAyahCard({ verse, surahId, chName, activeScript, showTashkeel }) {
  const arabicLine = verse.w
    .map((w) => {
      const raw = w[activeScript.key] || w.a || '';
      return showTashkeel ? raw : stripTashkeel(raw);
    })
    .join(' ');
  const trText = verse.tr || '';

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 675;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#111315';
  ctx.fillRect(0, 0, 1200, 675);
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 1144, 619);

  ctx.fillStyle = '#f59e0b';
  ctx.font = '600 22px "IBM Plex Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`QUR'AN · ${chName.toUpperCase()} ${surahId}:${verse.n}`, 600, 86);

  const wrapLines = (text, maxWidth, font) => {
    ctx.font = font;
    const words = text.split(' ');
    const lines = [];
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
    return lines;
  };

  const arFont = '700 44px "Scheherazade New", "Amiri", serif';
  const arLines = wrapLines(arabicLine, 1020, arFont).slice(0, 4);
  ctx.fillStyle = '#f3f4f6';
  ctx.font = arFont;
  ctx.direction = 'rtl';
  let y = 175;
  for (const line of arLines) {
    ctx.fillText(line, 600, y);
    y += 68;
  }

  ctx.direction = 'ltr';
  const enFont = '400 26px "Newsreader", Georgia, serif';
  const enLines = wrapLines(trText, 980, enFont).slice(0, 4);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = enFont;
  y += 28;
  for (const line of enLines) {
    ctx.fillText(line, 600, y);
    y += 38;
  }

  ctx.fillStyle = '#6b7280';
  ctx.font = '500 18px "IBM Plex Sans", sans-serif';
  ctx.fillText('mushaf.ca', 600, 616);

  const link = document.createElement('a');
  link.download = `mushaf-${surahId}-${verse.n}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
