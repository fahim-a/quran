import { useCallback, useEffect, useRef, useState } from 'react';
import { RECITERS } from '../constants';
import { pad3 } from '../utils/arabic';

function resolveAyahTiming(timingData, ayahNum, maxAyah = null) {
  const direct = timingData?.t?.[ayahNum];
  if (direct) return direct;
  if (!timingData?.url || !timingData?.t) return null;
  if (maxAyah && ayahNum > maxAyah) return null;
  const keys = Object.keys(timingData.t)
    .map(Number)
    .filter((k) => Number.isFinite(k))
    .sort((a, b) => a - b);
  if (!keys.length) return null;
  if (!maxAyah && ayahNum > keys[keys.length - 1] + 1) return null;
  let prevTo = null;
  let nextFrom = null;
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (k < ayahNum) prevTo = timingData.t[k][1];
    else if (k > ayahNum) {
      nextFrom = timingData.t[k][0];
      break;
    }
  }
  if (prevTo !== null && nextFrom !== null && nextFrom > prevTo) {
    return [prevTo, nextFrom, []];
  }
  if (prevTo !== null && nextFrom === null) {
    return [prevTo, prevTo + 15000, []];
  }
  return null;
}

export function useQuranAudio({
  surahId,
  setSurahId,
  currentChapter,
  chapterMap,
  versesLength,
  reciter,
  playbackRate,
  repeatMode,
  recitePauseSec,
  autoAdvance,
  abLoop,
}) {
  const [playingKey, setPlayingKey] = useState(null);
  const chapterMapRef = useRef(chapterMap);
  chapterMapRef.current = chapterMap;
  const surahIdRef = useRef(surahId);
  surahIdRef.current = surahId;
  const playFullSurahRef = useRef(null);
  const [audioPaused, setAudioPaused] = useState(false);
  const [audioBuffering, setAudioBuffering] = useState(false);
  const [previewReciter, setPreviewReciter] = useState(null);
  const [activeAudioWord, setActiveAudioWord] = useState(null);
  const [audioProgress, setAudioProgress] = useState({ current: 0, duration: 0 });
  const [sleepMode, setSleepMode] = useState('off');
  const [sleepDeadline, setSleepDeadline] = useState(null);
  const [audioError, setAudioError] = useState('');

  const audioCacheRef = useRef(new Map());
  const audioErrorTimerRef = useRef(null);
  const playSessionRef = useRef(0);
  const ayahBoundsRef = useRef(null);
  const manualSeekRef = useRef(false);
  const mountedReciterRef = useRef(false);
  const audioRef = useRef(null);
  const rafRef = useRef(null);
  const tickFnRef = useRef(null);
  const repeatModeRef = useRef(repeatMode);
  const repeatDoneRef = useRef(0);
  const recitePauseRef = useRef(recitePauseSec);
  const recitePauseTimerRef = useRef(null);
  const pendingSeekSecRef = useRef(null);
  const abLoopRef = useRef(abLoop);
  const playingKeyRef = useRef(playingKey);
  const activeAudioWordRef = useRef(activeAudioWord);
  const playbackRateRef = useRef(playbackRate);
  const autoAdvanceRef = useRef(autoAdvance);
  const sleepModeRef = useRef(sleepMode);
  const sleepDeadlineRef = useRef(sleepDeadline);
  const pendingAutoPlayRef = useRef(null);

  useEffect(() => { abLoopRef.current = abLoop; }, [abLoop]);
  useEffect(() => { playingKeyRef.current = playingKey; }, [playingKey]);
  useEffect(() => { activeAudioWordRef.current = activeAudioWord; }, [activeAudioWord]);
  useEffect(() => { repeatModeRef.current = repeatMode; }, [repeatMode]);
  useEffect(() => { recitePauseRef.current = recitePauseSec; }, [recitePauseSec]);
  useEffect(() => { autoAdvanceRef.current = autoAdvance; }, [autoAdvance]);
  useEffect(() => {
    playbackRateRef.current = playbackRate;
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    sleepModeRef.current = sleepMode;
    if (sleepMode === '15') setSleepDeadline(Date.now() + 15 * 60 * 1000);
    else if (sleepMode === '30') setSleepDeadline(Date.now() + 30 * 60 * 1000);
    else setSleepDeadline(null);
  }, [sleepMode]);

  useEffect(() => { sleepDeadlineRef.current = sleepDeadline; }, [sleepDeadline]);

  const clearAudioError = useCallback(() => {
    if (audioErrorTimerRef.current) {
      clearTimeout(audioErrorTimerRef.current);
      audioErrorTimerRef.current = null;
    }
    setAudioError('');
  }, []);

  const reportAudioError = useCallback((msg) => {
    if (audioErrorTimerRef.current) clearTimeout(audioErrorTimerRef.current);
    setAudioError(msg || 'Audio unavailable — check your connection or try another reciter.');
    audioErrorTimerRef.current = setTimeout(() => {
      setAudioError('');
      audioErrorTimerRef.current = null;
    }, 4500);
  }, []);

  const stopAudio = useCallback(() => {
    playSessionRef.current += 1;
    ayahBoundsRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recitePauseTimerRef.current) {
      clearTimeout(recitePauseTimerRef.current);
      recitePauseTimerRef.current = null;
    }
    pendingSeekSecRef.current = null;
    manualSeekRef.current = false;
    tickFnRef.current = null;
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setPlayingKey(null);
    setAudioPaused(false);
    setAudioBuffering(false);
    setPreviewReciter(null);
    setActiveAudioWord(null);
    setAudioProgress({ current: 0, duration: 0 });
  }, []);

  useEffect(
    () => () => {
      if (audioErrorTimerRef.current) {
        clearTimeout(audioErrorTimerRef.current);
        audioErrorTimerRef.current = null;
      }
      stopAudio();
    },
    [stopAudio]
  );

  useEffect(() => {
    if (sleepMode !== '15' && sleepMode !== '30') return;
    const id = setInterval(() => {
      if (sleepDeadlineRef.current && Date.now() >= sleepDeadlineRef.current) {
        stopAudio();
        setSleepMode('off');
      }
    }, 5000);
    return () => clearInterval(id);
  }, [sleepMode, stopAudio]);

  const attachAudioStatus = useCallback((audio) => {
    audio.onloadstart = () => {
      if (audioRef.current === audio) setAudioBuffering(true);
    };
    audio.onwaiting = () => {
      if (audioRef.current === audio) setAudioBuffering(true);
    };
    audio.oncanplay = () => {
      if (audioRef.current === audio) setAudioBuffering(false);
    };
    audio.onplaying = () => {
      if (audioRef.current === audio) setAudioBuffering(false);
    };
  }, []);

  const togglePauseAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !playingKeyRef.current) return;
    if (recitePauseTimerRef.current) {
      clearTimeout(recitePauseTimerRef.current);
      recitePauseTimerRef.current = null;
      setAudioPaused(true);
      return;
    }
    if (audio.paused) {
      if (pendingSeekSecRef.current !== null) {
        manualSeekRef.current = true;
        audio.currentTime = pendingSeekSecRef.current;
        pendingSeekSecRef.current = null;
      }
      const sessionId = playSessionRef.current;
      audio.playbackRate = playbackRateRef.current;
      audio
        .play()
        .then(() => {
          if (playSessionRef.current !== sessionId) return;
          setAudioPaused(false);
          if (tickFnRef.current) {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            rafRef.current = requestAnimationFrame(tickFnRef.current);
          }
        })
        .catch(() => {
          if (playSessionRef.current === sessionId) stopAudio();
        });
    } else {
      audio.pause();
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      setAudioPaused(true);
    }
  }, [stopAudio]);

  const focusActiveAudio = useCallback(() => {
    let targetS = activeAudioWordRef.current?.s;
    let targetN = activeAudioWordRef.current?.n;
    const curKey = playingKeyRef.current;
    if ((!targetS || !targetN) && curKey) {
      const parts = curKey.split(':');
      if (parts.length >= 3) {
        targetS = Number(parts[1]);
        targetN = Number(parts[2]);
      } else if (parts[0] === 'surah' && parts[1]) {
        targetS = Number(parts[1]);
        targetN = 1;
      }
    }
    if (!targetS) return;
    if (targetS !== surahId) {
      const alreadyMounted = targetN && document.getElementById(`ayah-${targetS}-${targetN}`);
      if (!alreadyMounted) setSurahId(targetS);
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const wordEl = document.querySelector('.audio-active');
        if (wordEl) {
          wordEl.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
          return;
        }
        if (targetN) {
          const ayahEl = document.getElementById(`ayah-${targetS}-${targetN}`);
          if (ayahEl) ayahEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });
  }, [surahId, setSurahId]);

  const playAudio = useCallback((key, url, force = false) => {
    if (!force && playingKeyRef.current === key) {
      stopAudio();
      return;
    }
    stopAudio();
    const sessionId = playSessionRef.current;
    clearAudioError();
    const audio = new Audio(url);
    attachAudioStatus(audio);
    audioRef.current = audio;
    setPlayingKey(key);
    audio.onended = () => {
      if (playSessionRef.current === sessionId) stopAudio();
    };
    audio.onerror = () => {
      if (playSessionRef.current === sessionId) {
        stopAudio();
        reportAudioError();
      }
    };
    audio.play().catch(() => {
      if (playSessionRef.current === sessionId) {
        stopAudio();
        reportAudioError();
      }
    });
  }, [stopAudio, attachAudioStatus, clearAudioError, reportAudioError]);

  const loadAudioTimings = useCallback(async (targetSurah, targetReciter) => {
    const cacheKey = `${targetReciter}:${targetSurah}`;
    let timingData = audioCacheRef.current.get(cacheKey);
    if (!timingData) {
      const folder = RECITERS[targetReciter]?.folder || 'audio';
      const res = await fetch(`./data/${folder}/${targetSurah}.json`);
      if (!res.ok) throw new Error('No timing data');
      timingData = await res.json();
      audioCacheRef.current.set(cacheKey, timingData);
    }
    return timingData;
  }, []);

  const playSyncedAyah = useCallback(async (targetSurah, ayahNum, overrideReciter = null) => {
    const activeRec = overrideReciter || reciter;
    const key = `ayah:${targetSurah}:${ayahNum}`;
    if (!overrideReciter && playingKeyRef.current === key) {
      stopAudio();
      return;
    }
    stopAudio();
    const sessionId = playSessionRef.current;
    clearAudioError();
    repeatDoneRef.current = 0;
    if (overrideReciter && overrideReciter !== reciter) setPreviewReciter(overrideReciter);
    setPlayingKey(key);

    try {
      const timingData = await loadAudioTimings(targetSurah, activeRec);
      if (playSessionRef.current !== sessionId) return;
      const entry = resolveAyahTiming(timingData, ayahNum);
      if (!timingData?.url || !entry) {
        playAudio(key, `https://verses.quran.com/Alafasy/mp3/${pad3(targetSurah)}${pad3(ayahNum)}.mp3`, true);
        return;
      }

      const [fromMs, toMs, segments] = entry;
      const srcKey = `${activeRec}:${targetSurah}`;
      const audio =
        audioRef.current && audioRef.current.dataset?.srcKey === srcKey
          ? audioRef.current
          : new Audio(timingData.url);
      attachAudioStatus(audio);
      audio.dataset.srcKey = srcKey;
      audioRef.current = audio;

      const startSec = fromMs / 1000;
      const ayahDuration = Math.max(0.1, (toMs - fromMs) / 1000);
      ayahBoundsRef.current = { fromSec: startSec, toSec: toMs / 1000 };
      const beginPlayback = () => {
        if (playSessionRef.current !== sessionId) return;
        audio.currentTime = startSec;
        audio.playbackRate = playbackRateRef.current;
        const initPos = segments?.[0]?.[0] || 0;
        setActiveAudioWord({ s: targetSurah, n: ayahNum, pos: initPos });
        audio.play().catch(() => {
          if (playSessionRef.current === sessionId) {
            stopAudio();
            reportAudioError();
          }
        });

        let lastPos = initPos;
        let lastProgUpdate = 0;
        const tick = () => {
          if (playSessionRef.current !== sessionId || audio.paused || audio.ended) return;
          const ms = audio.currentTime * 1000;
          if (Math.abs(ms - lastProgUpdate) > 350 || lastProgUpdate === 0) {
            lastProgUpdate = ms;
            setAudioProgress({
              current: Math.min(ayahDuration, Math.max(0, (ms - fromMs) / 1000)),
              duration: ayahDuration,
            });
          }
          if (ms >= toMs) {
            const targetRepeats = repeatModeRef.current;
            if (targetRepeats === 0 || repeatDoneRef.current + 1 < targetRepeats) {
              repeatDoneRef.current += 1;
              lastPos = -1;
              const gapMs = recitePauseRef.current * 1000;
              if (gapMs > 0) {
                audio.pause();
                pendingSeekSecRef.current = startSec;
                recitePauseTimerRef.current = setTimeout(() => {
                  recitePauseTimerRef.current = null;
                  if (playSessionRef.current !== sessionId || audioRef.current !== audio) return;
                  pendingSeekSecRef.current = null;
                  audio.currentTime = startSec;
                  audio
                    .play()
                    .then(() => {
                      if (playSessionRef.current === sessionId) {
                        rafRef.current = requestAnimationFrame(tick);
                      }
                    })
                    .catch(() => {
                      if (playSessionRef.current === sessionId) stopAudio();
                    });
                }, gapMs);
                return;
              }
              audio.currentTime = startSec;
            } else {
              stopAudio();
              return;
            }
          }
          let foundPos = null;
          for (let i = 0; i < segments.length; i++) {
            const [pos, s, e] = segments[i];
            if (ms >= s && ms < e) {
              foundPos = pos;
              break;
            }
          }
          if (foundPos !== null && foundPos !== lastPos) {
            lastPos = foundPos;
            setActiveAudioWord({ s: targetSurah, n: ayahNum, pos: foundPos });
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        tickFnRef.current = tick;
        rafRef.current = requestAnimationFrame(tick);
      };

      audio.onended = () => {
        if (playSessionRef.current !== sessionId) return;
        const targetRepeats = repeatModeRef.current;
        if (targetRepeats === 0 || repeatDoneRef.current + 1 < targetRepeats) {
          repeatDoneRef.current += 1;
          const restart = () => {
            recitePauseTimerRef.current = null;
            if (playSessionRef.current !== sessionId || audioRef.current !== audio) return;
            pendingSeekSecRef.current = null;
            audio.currentTime = startSec;
            audio
              .play()
              .then(() => {
                if (playSessionRef.current === sessionId && tickFnRef.current) {
                  if (rafRef.current) cancelAnimationFrame(rafRef.current);
                  rafRef.current = requestAnimationFrame(tickFnRef.current);
                }
              })
              .catch(() => {
                if (playSessionRef.current === sessionId) stopAudio();
              });
          };
          const gapMs = recitePauseRef.current * 1000;
          if (gapMs > 0) {
            pendingSeekSecRef.current = startSec;
            recitePauseTimerRef.current = setTimeout(restart, gapMs);
          } else {
            restart();
          }
        } else {
          stopAudio();
        }
      };
      audio.onerror = () => {
        if (playSessionRef.current === sessionId) {
          stopAudio();
          reportAudioError();
        }
      };

      if (audio.readyState >= 1) beginPlayback();
      else {
        audio.addEventListener('loadedmetadata', beginPlayback, { once: true });
        audio.load();
      }
    } catch {
      if (playSessionRef.current !== sessionId) return;
      playAudio(key, `https://verses.quran.com/Alafasy/mp3/${pad3(targetSurah)}${pad3(ayahNum)}.mp3`, true);
    }
  }, [reciter, stopAudio, clearAudioError, reportAudioError, loadAudioTimings, playAudio, attachAudioStatus]);

  const playFullSurah = useCallback(async (targetSurah, startAyah = null, overrideReciter = null, force = false) => {
    const activeRec = overrideReciter || reciter;
    const key = startAyah > 1 ? `surah:${targetSurah}:${startAyah}` : `surah:${targetSurah}`;
    const isSameActiveAyah =
      startAyah == null ||
      !activeAudioWordRef.current ||
      (activeAudioWordRef.current.s === targetSurah && activeAudioWordRef.current.n === startAyah);
    if (!force && !overrideReciter && playingKeyRef.current === key && isSameActiveAyah) {
      stopAudio();
      return;
    }
    stopAudio();
    const sessionId = playSessionRef.current;
    clearAudioError();
    repeatDoneRef.current = 0;
    if (overrideReciter && overrideReciter !== reciter) setPreviewReciter(overrideReciter);
    setPlayingKey(key);

    try {
      const timingData = await loadAudioTimings(targetSurah, activeRec);
      if (playSessionRef.current !== sessionId) return;
      if (!timingData?.url) {
        stopAudio();
        reportAudioError();
        return;
      }

      const entries = Object.entries(timingData.t || {})
        .map(([k, v]) => [Number(k), v])
        .sort((a, b) => a[0] - b[0]);

      const activeAb = abLoopRef.current?.active ? abLoopRef.current : null;
      const effectiveStartAyah =
        startAyah != null
          ? startAyah
          : activeAb
            ? Math.min(Number(activeAb.from) || 1, Number(activeAb.to) || Number(activeAb.from) || 1)
            : 1;
      const startEntry = resolveAyahTiming(timingData, effectiveStartAyah);
      const startSec = effectiveStartAyah > 1 && startEntry ? startEntry[0] / 1000 : 0;

      const srcKey = `${activeRec}:${targetSurah}`;
      const audio =
        audioRef.current && audioRef.current.dataset?.srcKey === srcKey
          ? audioRef.current
          : new Audio(timingData.url);
      attachAudioStatus(audio);
      audio.dataset.srcKey = srcKey;
      audioRef.current = audio;

      const beginPlayback = () => {
        if (playSessionRef.current !== sessionId) return;
        audio.currentTime = startSec;
        audio.playbackRate = playbackRateRef.current;
        audio.play().catch(() => {
          if (playSessionRef.current === sessionId) {
            stopAudio();
            reportAudioError();
          }
        });

        let lastAyah = -1;
        let lastPos = -1;
        let lastProgUpdate = 0;
        const tick = () => {
          if (playSessionRef.current !== sessionId || audio.paused || audio.ended) return;
          const ms = audio.currentTime * 1000;
          const ab = abLoopRef.current;
          const rawAbFrom = Number(ab?.from);
          const rawAbTo = Number(ab?.to);
          const abFrom = Math.min(rawAbFrom, rawAbTo);
          const abTo = Math.max(rawAbFrom, rawAbTo);
          const maxAyah = chapterMapRef.current?.get(targetSurah)?.versesCount || null;
          const liveAbEndMs =
            ab?.active && abTo >= 1 ? resolveAyahTiming(timingData, abTo, maxAyah)?.[1] : null;
          const liveStartEntry =
            ab?.active && abFrom >= 1 ? resolveAyahTiming(timingData, abFrom, maxAyah) : null;
          const liveStartSec = liveStartEntry ? liveStartEntry[0] / 1000 : startSec;
          if (ab?.active && liveAbEndMs && ms >= liveAbEndMs) {
            const gapMs = recitePauseRef.current * 1000;
            lastAyah = -1;
            lastPos = -1;
            if (gapMs > 0) {
              audio.pause();
              pendingSeekSecRef.current = liveStartSec;
              recitePauseTimerRef.current = setTimeout(() => {
                recitePauseTimerRef.current = null;
                if (playSessionRef.current === sessionId && audioRef.current === audio) {
                  pendingSeekSecRef.current = null;
                  audio.currentTime = liveStartSec;
                  audio
                    .play()
                    .then(() => {
                      if (playSessionRef.current === sessionId) {
                        rafRef.current = requestAnimationFrame(tick);
                      }
                    })
                    .catch(() => {
                      if (playSessionRef.current === sessionId) stopAudio();
                    });
                }
              }, gapMs);
              return;
            }
            audio.currentTime = liveStartSec;
            rafRef.current = requestAnimationFrame(tick);
            return;
          }
          if (Math.abs(ms - lastProgUpdate) > 400 || lastProgUpdate === 0) {
            lastProgUpdate = ms;
            setAudioProgress({
              current: audio.currentTime || 0,
              duration: Number.isFinite(audio.duration) ? audio.duration : 0,
            });
          }
          let activeEntry = null;
          for (let i = 0; i < entries.length; i++) {
            const [num, data] = entries[i];
            if (ms >= data[0] && ms < data[1]) {
              activeEntry = [num, data];
              break;
            }
          }
          if (activeEntry) {
            const [ayahNum, [, , segments]] = activeEntry;
            const wasManual = manualSeekRef.current;
            manualSeekRef.current = false;
            if (ayahNum !== lastAyah) {
              const prevAyah = lastAyah;
              lastAyah = ayahNum;
              lastPos = 0;
              setActiveAudioWord({ s: targetSurah, n: ayahNum, pos: 0 });
              requestAnimationFrame(() => {
                const el = document.getElementById(`ayah-${targetSurah}-${ayahNum}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              });
              if (prevAyah !== -1 && !wasManual && recitePauseRef.current > 0) {
                audio.pause();
                recitePauseTimerRef.current = setTimeout(() => {
                  recitePauseTimerRef.current = null;
                  if (playSessionRef.current === sessionId && audioRef.current === audio) {
                    audio
                      .play()
                      .then(() => {
                        if (playSessionRef.current === sessionId) {
                          rafRef.current = requestAnimationFrame(tick);
                        }
                      })
                      .catch(() => {
                      if (playSessionRef.current === sessionId) stopAudio();
                    });
                  }
                }, recitePauseRef.current * 1000);
                return;
              }
            }
            let foundPos = null;
            for (let i = 0; i < segments.length; i++) {
              const [pos, s, e] = segments[i];
              if (ms >= s && ms < e) {
                foundPos = pos;
                break;
              }
            }
            if (foundPos !== null && foundPos !== lastPos) {
              lastPos = foundPos;
              setActiveAudioWord({ s: targetSurah, n: ayahNum, pos: foundPos });
            }
          }
          rafRef.current = requestAnimationFrame(tick);
        };
        tickFnRef.current = tick;
        rafRef.current = requestAnimationFrame(tick);
      };

      audio.onended = () => {
        if (playSessionRef.current !== sessionId) return;
        if (abLoopRef.current?.active) {
          const abFrom =
            Math.min(Number(abLoopRef.current.from) || 1, Number(abLoopRef.current.to) || 1) || 1;
          const abEntry = resolveAyahTiming(timingData, abFrom);
          const restartSec = abEntry ? abEntry[0] / 1000 : 0;
          const restart = () => {
            recitePauseTimerRef.current = null;
            if (playSessionRef.current !== sessionId || audioRef.current !== audio) return;
            pendingSeekSecRef.current = null;
            manualSeekRef.current = true;
            audio.currentTime = restartSec;
            audio
              .play()
              .then(() => {
                if (playSessionRef.current === sessionId && tickFnRef.current) {
                  if (rafRef.current) cancelAnimationFrame(rafRef.current);
                  rafRef.current = requestAnimationFrame(tickFnRef.current);
                }
              })
              .catch(() => {
                if (playSessionRef.current === sessionId) stopAudio();
              });
          };
          const gapMs = recitePauseRef.current * 1000;
          audio.currentTime = restartSec;
          if (gapMs > 0) {
            pendingSeekSecRef.current = restartSec;
            recitePauseTimerRef.current = setTimeout(restart, gapMs);
          } else {
            restart();
          }
          return;
        }
        if (sleepModeRef.current === 'surah') {
          setSleepMode('off');
          stopAudio();
        } else if (autoAdvanceRef.current && targetSurah < 114) {
          const nextSurah = targetSurah + 1;
          if (nextSurah === surahIdRef.current) {
            playFullSurahRef.current?.(nextSurah, 1);
          } else {
            pendingAutoPlayRef.current = nextSurah;
            setSurahId(nextSurah);
          }
        } else {
          stopAudio();
        }
      };
      audio.onerror = () => {
        if (playSessionRef.current === sessionId) {
          stopAudio();
          reportAudioError();
        }
      };

      if (audio.readyState >= 1) beginPlayback();
      else {
        audio.addEventListener('loadedmetadata', beginPlayback, { once: true });
        audio.load();
      }
    } catch {
      if (playSessionRef.current === sessionId) {
        stopAudio();
        reportAudioError();
      }
    }
  }, [reciter, stopAudio, loadAudioTimings, attachAudioStatus, setSurahId, reportAudioError]);
  playFullSurahRef.current = playFullSurah;

  useEffect(() => {
    if (!mountedReciterRef.current) {
      mountedReciterRef.current = true;
      return;
    }
    const curKey = playingKeyRef.current;
    if (curKey && (curKey.startsWith('surah:') || curKey.startsWith('ayah:'))) {
      const parts = curKey.split(':');
      const s = activeAudioWordRef.current?.s || Number(parts[1]) || surahId;
      const n = activeAudioWordRef.current?.n || Number(parts[2]) || 1;
      setPreviewReciter(null);
      if (curKey.startsWith('surah:')) playFullSurah(s, n, reciter);
      else playSyncedAyah(s, n, reciter);
    } else {
      stopAudio();
    }
  }, [reciter]);

  const stepAyahAudio = useCallback((delta) => {
    const curKey = playingKeyRef.current;
    if (!curKey) return;
    let targetS = activeAudioWordRef.current?.s;
    let targetN = activeAudioWordRef.current?.n;
    if ((!targetS || !targetN) && curKey) {
      const parts = curKey.split(':');
      if (parts.length >= 3) {
        targetS = Number(parts[1]);
        targetN = Number(parts[2]);
      } else if (parts[0] === 'surah' && parts[1]) {
        targetS = Number(parts[1]);
        targetN = 1;
      }
    }
    if (!targetS) return;
    const maxAyah = chapterMap.get(targetS)?.versesCount || versesLength || 286;
    const ab = abLoopRef.current?.active ? abLoopRef.current : null;
    const rawAbFrom = Number(ab?.from) || 1;
    const rawAbTo = Number(ab?.to) || rawAbFrom;
    const abFrom = Math.min(rawAbFrom, rawAbTo);
    const abTo = Math.min(maxAyah, Math.max(rawAbFrom, rawAbTo));
    let nextN;
    if (ab && curKey.startsWith('surah:')) {
      const rawNext = (targetN || abFrom) + delta;
      nextN = rawNext > abTo ? abFrom : rawNext < abFrom ? abTo : rawNext;
    } else {
      nextN = Math.max(1, Math.min(maxAyah, (targetN || 1) + delta));
    }
    const activeRec = previewReciter || reciter;
    if (curKey.startsWith('surah:')) {
      const cached = audioCacheRef.current.get(`${activeRec}:${targetS}`);
      const entry = resolveAyahTiming(cached, nextN);
      if (audioRef.current && entry && audioRef.current.dataset?.srcKey === `${activeRec}:${targetS}`) {
        if (recitePauseTimerRef.current) {
          clearTimeout(recitePauseTimerRef.current);
          recitePauseTimerRef.current = null;
        }
        pendingSeekSecRef.current = null;
        manualSeekRef.current = true;
        audioRef.current.currentTime = entry[0] / 1000;
        setActiveAudioWord({ s: targetS, n: nextN, pos: 1 });
        if (audioRef.current.paused) togglePauseAudio();
        return;
      }
      playFullSurah(targetS, nextN, activeRec);
    } else if (curKey.startsWith('ayah:')) {
      playSyncedAyah(targetS, nextN, activeRec);
    }
  }, [chapterMap, versesLength, previewReciter, reciter, togglePauseAudio, playFullSurah, playSyncedAyah]);

  const handlePreviewReciter = useCallback((nextRec) => {
    const curKey = playingKeyRef.current;
    if (!curKey) return;
    let targetS = activeAudioWordRef.current?.s;
    let targetN = activeAudioWordRef.current?.n;
    if ((!targetS || !targetN) && curKey) {
      const parts = curKey.split(':');
      if (parts.length >= 3) {
        targetS = Number(parts[1]);
        targetN = Number(parts[2]);
      } else if (parts[0] === 'surah' && parts[1]) {
        targetS = Number(parts[1]);
        targetN = 1;
      }
    }
    if (!targetS) return;
    setPreviewReciter(nextRec === reciter ? null : nextRec);
    if (curKey.startsWith('surah:')) playFullSurah(targetS, targetN || 1, nextRec);
    else playSyncedAyah(targetS, targetN || 1, nextRec);
  }, [reciter, playFullSurah, playSyncedAyah]);

  const rewind10 = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (recitePauseTimerRef.current) {
      clearTimeout(recitePauseTimerRef.current);
      recitePauseTimerRef.current = null;
      if (audio.paused && playingKeyRef.current) {
        const sessionId = playSessionRef.current;
        setAudioPaused(false);
        audio
          .play()
          .then(() => {
            if (playSessionRef.current === sessionId && tickFnRef.current) {
              if (rafRef.current) cancelAnimationFrame(rafRef.current);
              rafRef.current = requestAnimationFrame(tickFnRef.current);
            }
          })
          .catch(() => {});
      }
    }
    pendingSeekSecRef.current = null;
    manualSeekRef.current = true;
    const bounds = ayahBoundsRef.current;
    if (bounds) {
      const next = Math.max(bounds.fromSec, audio.currentTime - 10);
      audio.currentTime = next;
      setAudioProgress((p) => ({ ...p, current: Math.max(0, next - bounds.fromSec) }));
    } else {
      const next = Math.max(0, audio.currentTime - 10);
      audio.currentTime = next;
      setAudioProgress({
        current: next,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      });
    }
  }, []);

  const seekAudio = useCallback((val) => {
    const audio = audioRef.current;
    if (!audio) return;
    if (recitePauseTimerRef.current) {
      clearTimeout(recitePauseTimerRef.current);
      recitePauseTimerRef.current = null;
      if (audio.paused && playingKeyRef.current) {
        const sessionId = playSessionRef.current;
        setAudioPaused(false);
        audio
          .play()
          .then(() => {
            if (playSessionRef.current === sessionId && tickFnRef.current) {
              if (rafRef.current) cancelAnimationFrame(rafRef.current);
              rafRef.current = requestAnimationFrame(tickFnRef.current);
            }
          })
          .catch(() => {});
      }
    }
    pendingSeekSecRef.current = null;
    manualSeekRef.current = true;
    const bounds = ayahBoundsRef.current;
    if (bounds) {
      const clamped = Math.min(bounds.toSec, Math.max(bounds.fromSec, bounds.fromSec + val));
      audio.currentTime = clamped;
      setAudioProgress((p) => ({ ...p, current: Math.max(0, clamped - bounds.fromSec) }));
    } else {
      const maxDur = Number.isFinite(audio.duration) ? audio.duration : val;
      const clamped = Math.min(maxDur, Math.max(0, val));
      audio.currentTime = clamped;
      setAudioProgress({
        current: clamped,
        duration: Number.isFinite(audio.duration) ? audio.duration : 0,
      });
    }
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return;
    const clearMediaSession = () => {
      try {
        navigator.mediaSession.metadata = null;
        ['play', 'pause', 'stop', 'previoustrack', 'nexttrack'].forEach((action) => {
          navigator.mediaSession.setActionHandler(action, null);
        });
      } catch {
        // ignore unsupported MediaSession handlers
      }
    };
    if (!playingKey) {
      clearMediaSession();
      return;
    }
    const chName = currentChapter?.name || `Surah ${surahId}`;
    const recLabel = RECITERS[previewReciter || reciter]?.label || 'Alafasy';
    const ayahLabel = activeAudioWord ? `${activeAudioWord.s}:${activeAudioWord.n}` : `Surah ${surahId}`;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `${chName} (${ayahLabel})`,
        artist: recLabel,
        album: 'mushaf.ca',
      });
      navigator.mediaSession.setActionHandler('play', () => {
        if (audioRef.current?.paused && !recitePauseTimerRef.current) togglePauseAudio();
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        if (recitePauseTimerRef.current || (audioRef.current && !audioRef.current.paused)) {
          togglePauseAudio();
        }
      });
      navigator.mediaSession.setActionHandler('stop', () => stopAudio());
      navigator.mediaSession.setActionHandler('previoustrack', () => stepAyahAudio(-1));
      navigator.mediaSession.setActionHandler('nexttrack', () => stepAyahAudio(1));
    } catch {
      // ignore unsupported MediaSession handlers
    }
    return clearMediaSession;
  }, [playingKey, surahId, currentChapter, reciter, previewReciter, activeAudioWord, togglePauseAudio, stopAudio, stepAyahAudio]);

  return {
    playingKey,
    audioPaused,
    audioBuffering,
    previewReciter,
    activeAudioWord,
    audioProgress,
    sleepMode,
    setSleepMode,
    audioError,
    clearAudioError,
    pendingAutoPlayRef,
    stopAudio,
    togglePauseAudio,
    focusActiveAudio,
    playAudio,
    playSyncedAyah,
    playFullSurah,
    stepAyahAudio,
    handlePreviewReciter,
    rewind10,
    seekAudio,
  };
}
