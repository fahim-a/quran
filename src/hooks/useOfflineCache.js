import { useCallback, useEffect, useRef, useState } from 'react';
import { RECITERS, TRANSLATIONS } from '../constants';
import { getStorage, setStorage } from '../utils/storage';
import { ON_DEMAND_FONT_URLS } from './useReaderSettings';

export function useOfflineCache(reciter, translationSource) {
  const cacheSig = `${reciter}:${translationSource}:v4`;
  const [rawStatus, setRawStatus] = useState(() =>
    getStorage('quran_offline_ready') === '1' ? 'ready' : 'idle'
  );
  const [cachedSig, setCachedSig] = useState(() => getStorage('quran_offline_sig', ''));
  const [offlineProgress, setOfflineProgress] = useState({ done: 0, total: 0 });
  const abortRef = useRef(null);

  useEffect(() => () => {
    abortRef.current?.abort();
  }, []);

  const offlineStatus =
    rawStatus === 'ready' && cachedSig && cachedSig !== cacheSig ? 'stale' : rawStatus;

  const handleDownloadOffline = useCallback(async () => {
    if (rawStatus === 'downloading' || abortRef.current) {
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      setRawStatus(getStorage('quran_offline_ready') === '1' ? 'ready' : 'idle');
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setOfflineProgress({ done: 0, total: 0 });
    setRawStatus('downloading');

    const urls = [
      './data/chapters.json',
      './data/juzs.json',
      './data/pages.json',
      './data/rubs.json',
      './data/rukus.json',
      './data/roots-index.json',
      './data/search.json',
      './data/riyad/index.json',
      './data/riyad/search.json',
    ];
    for (let b = 0; b <= 19; b++) {
      urls.push(`./data/riyad/${b}.json`, `./data/riyad/explain/${b}.json`);
    }
    const reciterFolder = RECITERS[reciter]?.folder || 'audio';
    const trFolder = TRANSLATIONS.find((t) => t.id === translationSource)?.folder || 'tr85';
    for (let id = 1; id <= 114; id++) {
      urls.push(
        `./data/surahs/${id}.json`,
        `./data/tafsir/${id}.json`,
        `./data/tafsir-817/${id}.json`,
        `./data/info/${id}.json`,
        `./data/${trFolder}/${id}.json`,
        `./data/${reciterFolder}/${id}.json`
      );
    }

    try {
      const domFontUrls = [...document.querySelectorAll('link[href*="fonts.googleapis.com"]')]
        .map((l) => l?.href)
        .filter(Boolean);
      const allFontCssUrls = [...new Set([...domFontUrls, ...Object.values(ON_DEMAND_FONT_URLS)])];
      for (const cssHref of allFontCssUrls) {
        if (controller.signal.aborted) continue;
        const cssRes = await fetch(cssHref, { signal: controller.signal });
        if (cssRes.ok) {
          const cssText = await cssRes.text();
          const fontUrls = [...cssText.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map(
            (m) => m[1].replace(/^['"]|['"]$/g, '')
          );
          urls.push(...new Set(fontUrls));
        }
      }
    } catch {
      // ignore font pre-fetch errors
    }

    if (controller.signal.aborted) return;

    const uniqueUrls = [...new Set(urls)];
    const total = uniqueUrls.length;
    let done = 0;
    let failed = 0;
    setOfflineProgress({ done: 0, total });

    const CONCURRENCY = 12;
    try {
      for (let i = 0; i < uniqueUrls.length; i += CONCURRENCY) {
        if (controller.signal.aborted) return;
        const batch = uniqueUrls.slice(i, i + CONCURRENCY);
        await Promise.all(
          batch.map(async (u) => {
            try {
              const res = await fetch(u, { signal: controller.signal });
              if (!res.ok && res.type !== 'opaque') {
                failed += 1;
              }
            } catch (err) {
              if (err?.name !== 'AbortError') {
                failed += 1;
              }
            } finally {
              done++;
            }
          })
        );
        if (!controller.signal.aborted) {
          setOfflineProgress({ done, total });
        }
      }
      if (controller.signal.aborted) return;
      abortRef.current = null;
      if (failed > 0) {
        setRawStatus('error');
        return;
      }
      setStorage('quran_offline_ready', '1');
      setStorage('quran_offline_sig', cacheSig);
      setCachedSig(cacheSig);
      setRawStatus('ready');
    } catch {
      if (!controller.signal.aborted) {
        setRawStatus('error');
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, [rawStatus, reciter, translationSource, cacheSig]);

  return {
    offlineStatus,
    offlineProgress,
    handleDownloadOffline,
  };
}
