export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname;

  // Skip static assets, data files, and service worker
  if (
    path.startsWith('/assets/') ||
    path.startsWith('/data/') ||
    path.includes('.')
  ) {
    return context.next();
  }

  let surahNum = Number(url.searchParams.get('s'));
  let ayahNum = Number(url.searchParams.get('a'));

  if (!Number.isInteger(surahNum) || surahNum < 1 || surahNum > 114) {
    const m = path.match(/^\/(\d{1,3})(?:[:/](\d{1,3}))?\/?$/);
    if (m) {
      surahNum = Number(m[1]);
      ayahNum = m[2] ? Number(m[2]) : 0;
    }
  }

  if (!Number.isInteger(surahNum) || surahNum < 1 || surahNum > 114) {
    return context.next();
  }

  // Redirect depth-2 or trailing-slash paths (/18/5, /18/, /18:5/) to depth-1 canonical form
  // so relative ./assets/ and ./data/ URLs always resolve from root.
  const canonicalPath =
    Number.isInteger(ayahNum) && ayahNum >= 1 ? `/${surahNum}:${ayahNum}` : `/${surahNum}`;
  if (path !== '/' && path !== canonicalPath && path.slice(1).includes('/')) {
    return Response.redirect(new URL(`${canonicalPath}${url.search}`, url.origin).toString(), 301);
  }

  // Serve root shell (/) instead of /index.html to avoid Cloudflare Pages 308 Pretty URLs redirect
  const assetUrl = new URL('/', url.origin);
  const res = await context.env.ASSETS.fetch(new Request(assetUrl, context.request));
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return res;
  }

  let ch = null;
  try {
    const chRes = await context.env.ASSETS.fetch(new URL('/data/chapters.json', url.origin));
    if (chRes.ok) {
      const chapters = await chRes.json();
      ch = chapters.find((c) => c.id === surahNum) || null;
    }
  } catch {
    // fall back to default meta
  }

  if (!ch) return res;

  const validAyah =
    Number.isInteger(ayahNum) && ayahNum >= 1 && ayahNum <= ch.versesCount ? ayahNum : 0;
  const validCanonicalPath = validAyah >= 1 ? `/${ch.id}:${validAyah}` : `/${ch.id}`;
  const ayahSuffix = validAyah >= 1 ? `:${validAyah}` : '';
  const title = `Surah ${ch.id}${ayahSuffix}: ${ch.name} (${ch.arabic}) — mushaf.ca`;
  const desc = `${ch.name} — ${ch.meaning} · ${ch.place} · ${ch.versesCount} Ayat. Read, listen, and study with word-synced recitation, translations, and Tafsīr on mushaf.ca.`;

  return new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(title);
      },
    })
    .on('meta[property="og:url"]', {
      element(el) {
        el.setAttribute('content', new URL(validCanonicalPath, url.origin).toString());
      },
    })
    .on('meta[property="og:title"]', {
      element(el) {
        el.setAttribute('content', title);
      },
    })
    .on('meta[name="twitter:title"]', {
      element(el) {
        el.setAttribute('content', title);
      },
    })
    .on('meta[property="og:description"]', {
      element(el) {
        el.setAttribute('content', desc);
      },
    })
    .on('meta[name="description"]', {
      element(el) {
        el.setAttribute('content', desc);
      },
    })
    .on('meta[name="twitter:description"]', {
      element(el) {
        el.setAttribute('content', desc);
      },
    })
    .transform(res);
}
