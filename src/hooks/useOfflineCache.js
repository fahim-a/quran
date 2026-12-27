import { useCallback, useState } from 'react';
import { RECITERS, TRANSLATIONS } from '../constants';
import { getStorage, setStorage } from '../utils/storage';

export function useOfflineCache(reciter, translationSource) {
  const cacheSig = `${reciter}:${translationSource}`;
  const [rawStatus, setRawStatus] = useState(() =>
    getStorage('quran_offline_ready') === '1' ? 'ready' : 'idle'
  );
  const [cachedSig, setCachedSig] = useState(() => getStorage('quran_offline_sig', ''));
  const [offlineProgress, setOfflineProgress] = useState({ done: 0, total: 0 });

  const offlineStatus =
    rawStatus === 'ready' && cachedSig && cachedSig !== cacheSig ? 'stale' : rawStatus;

  const handleDownloadOffline = useCallback(async () => {
    if (rawStatus === 'downloading') return;
    setRawStatus('downloading');

    const urls = [
      './data/chapters.json',
      './data/juzs.json',
      './data/pages.json',
      './data/rubs.json',
      './data/rukus.json',
      './data/roots-index.json',
      './data/search.json',
    ];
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
      const fontLinks = [...document.querySelectorAll('link[href*="fonts.googleapis.com"]')];
      for (const link of fontLinks) {
        if (!link?.href) continue;
        const cssRes = await fetch(link.href);
        if (cssRes.ok) {
          const cssText = await cssRes.text();
          const fontUrls = [...cssText.matchAll(/url\((https:\/\/fonts\.gstatic\.com[^)]+)\)/g)].map(
            (m) => m[1]
          );
          urls.push(...new Set(fontUrls));
        }
      }
    } catch {
      // ignore font pre-fetch errors
    }

    const total = urls.length;
    let done = 0;
    setOfflineProgress({ done: 0, total });

    const CONCURRENCY = 12;
    try {
      for (let i = 0; i < urls.length; i += CONCURRENCY) {
        const batch = urls.slice(i, i + CONCURRENCY);
        await Promise.all(
          batch.map(async (u) => {
            try {
              await fetch(u);
            } catch {
              // continue
            } finally {
              done++;
            }
          })
        );
        setOfflineProgress({ done, total });
      }
      setStorage('quran_offline_ready', '1');
      setStorage('quran_offline_sig', cacheSig);
      setCachedSig(cacheSig);
      setRawStatus('ready');
    } catch {
      setRawStatus('idle');
    }
  }, [rawStatus, reciter, translationSource, cacheSig]);

  return {
    offlineStatus,
    offlineProgress,
    handleDownloadOffline,
  };
}
