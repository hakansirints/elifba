import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { stopCurrentAudio } from '../../utils/audioPlayer.js';
import { stopMediaSegment } from '../utils/mediaSegmentPlayer.js';
import { FATIHA_RANGES, FATIHA_TIMING, fatihaCueAt } from '../data/fatihaTracking.js';
import '../styles/site-fatiha.css';

const duration = FATIHA_RANGES.at(-1)[1];
const idle = { cue: null, time: 0, playing: false, error: false, activeAyah: null };

export function useFatihaRecitation(url, speed) {
  const session = useRef(null);
  const [status, setStatus] = useState(idle);
  const [rate, setRate] = useState(speed);

  function release() {
    const active = session.current;
    if (!active) return;
    session.current = null;
    cancelAnimationFrame(active.frame);
    active.audio.pause();
    active.audio.removeAttribute('src');
    active.audio.load();
  }

  useEffect(() => release, [url]);

  function stop() {
    release();
    setStatus(idle);
  }

  function play(start, ayah = null) {
    stopCurrentAudio();
    stopMediaSegment();
    const single = ayah !== null;
    if (single && session.current?.ayah === ayah) {
      stop();
      return;
    }
    if (!session.current || session.current.ayah !== ayah) {
      release();
      const audio = new Audio(url);
      const item = { audio, ayah, end: single ? FATIHA_RANGES[ayah][1] : duration };
      session.current = item;
      audio.onended = () => { if (session.current === item) stop(); };
      item.fail = () => {
        if (session.current !== item) return;
        release();
        setStatus({ ...idle, error: true });
      };
      audio.onerror = item.fail;
      audio.onpause = () => {
        if (session.current !== item || !item.playing) return;
        if (single) return stop();
        cancelAnimationFrame(item.frame);
        item.playing = false;
        setStatus(prev => ({ ...prev, playing: false }));
      };
      audio.ontimeupdate = () => {
        // requestAnimationFrame is suspended in background tabs.
        if (session.current === item && audio.currentTime >= item.end) stop();
      };
    }
    const item = session.current;
    const { audio } = item;
    if (start != null) audio.currentTime = start;
    audio.playbackRate = single ? speed : rate;
    audio.play().catch(error => {
      if (error.name !== 'AbortError') item.fail();
    });
    cancelAnimationFrame(item.frame);
    const tick = () => {
      if (session.current !== item) return;
      const t = audio.currentTime;
      if (t >= item.end) return stop();
      const cue = fatihaCueAt(t);
      const time = single ? 0 : Math.floor(t * 10) / 10;
      if (item.cue !== cue || item.time !== time || !item.playing) {
        Object.assign(item, { time, cue, playing: true });
        setStatus({ time, cue, playing: true, error: false, activeAyah: ayah });
      }
      item.frame = requestAnimationFrame(tick);
    };
    tick();
  }

  function toggle() {
    const item = session.current;
    if (!item) return play(status.time);
    if (!item.playing) return play();
    item.audio.pause();
  }

  function seek(t) {
    if (t >= duration) return stop();
    if (session.current) session.current.audio.currentTime = t;
    setStatus(prev => ({ ...prev, time: t, cue: fatihaCueAt(t) }));
  }

  function changeRate(value) {
    setRate(value);
    if (session.current) session.current.audio.playbackRate = value;
  }

  return {
    ...status, rate, changeRate, play, stop, seek, toggle,
  };
}

function timeLabel(value) {
  return Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0');
}

export function FatihaControls({ player, de }) {
  const { playing, time, play, toggle, rate, changeRate, seek } = player;
  const ayah = Math.max(0, FATIHA_RANGES.findLastIndex(([t]) => t <= time));
  const label = playing ? (de ? 'Pause' : 'Duraklat') : time > 0
    ? (de ? 'Weiter' : 'Devam et') : (de ? 'Sure hören' : 'Sureyi dinle');
  const rates = [...new Set([0.5, 0.75, 1, 1.25, rate])].sort((a,b) => a - b);
  return (
    <div className="fatiha-controls" aria-live="off">
      <div className="spr-full-label">{de ? 'Arabischer Text' : 'Arapça Metin'}</div>
      <button type="button" aria-label={de ? 'Vorheriger Vers' : 'Önceki ayet'}
        onClick={() => play(FATIHA_RANGES[Math.max(0, ayah - 1)][0])}>
        <SkipBack size={16} />
      </button>
      <button type="button" className="fatiha-play" onClick={toggle}>
        {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
        {label}
      </button>
      <button type="button" aria-label={de ? 'Nächster Vers' : 'Sonraki ayet'}
        disabled={ayah === FATIHA_RANGES.length - 1} onClick={() => play(FATIHA_RANGES[ayah + 1][0])}>
        <SkipForward size={16} />
      </button>
      <div className="fatiha-timeline">
        <span>{timeLabel(time)}</span>
        <input type="range" min="0" max={duration} step="0.01" value={time}
          aria-label={de ? 'Abspielposition' : 'Okuma konumu'} aria-valuetext={timeLabel(time)}
          onChange={event => seek(Number(event.target.value))} />
        <span>{timeLabel(duration)}</span>
      </div>
      <select value={rate} aria-label={de ? 'Geschwindigkeit' : 'Dinleme hızı'}
        onChange={event => changeRate(Number(event.target.value))}>
        {rates.map(value => <option value={value} key={value}>{String(value).replace('.', ',')}×</option>)}
      </select>
    </div>
  );
}

// Keep the entire Arabic word in one text node so its letters stay connected.
function TrackedWord({ text, letter, onPlay }) {
  const ref = useRef(null);
  const active = letter != null;
  useLayoutEffect(() => {
    if (!active) return;
    const el = ref.current;
    const chars = [...text.matchAll(/\P{M}\p{M}*/gu)];
    const measure = () => {
      const range = document.createRange();
      const box = el.getBoundingClientRect();
      const centers = chars.map(match => {
        range.setStart(el.firstChild, match.index);
        range.setEnd(el.firstChild, match.index + match[0].length);
        const rect = range.getBoundingClientRect();
        return (rect.left + rect.right) / 2 - box.left;
      });
      // Some fonts return a single rectangle for all letters of a ligature.
      let first = letter, last = letter;
      while (first > 0 && centers[first - 1] <= centers[letter] + 0.5) first--;
      while (last + 1 < centers.length && centers[last + 1] >= centers[letter] - 0.5) last++;
      let x = centers[letter];
      if (last > first) {
        const right = centers[first - 1] ?? box.width;
        const left = centers[last + 1] ?? 0;
        x = right - (right - left) * (letter - first + 1) / (last - first + 2);
      }
      el.style.setProperty('--letter-x', Math.max(0, Math.min(box.width, x)) + 'px');
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [active, letter, text]);

  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    const stage = el.closest('.sr-stage').getBoundingClientRect();
    const box = el.closest('.spr-full-box');
    const bar = box?.querySelector('.fatiha-controls');
    const nav = document.querySelector('.sdi-wrap');
    const rect = el.getBoundingClientRect();
    const bottom = Math.min(innerHeight, stage.bottom, nav?.getBoundingClientRect().top || innerHeight);
    if (rect.top < Math.max(0, stage.top, bar?.getBoundingClientRect().bottom ?? 0)
        || rect.bottom + 22 > bottom) {
      // On phones, keep the whole Arabic panel in view when it fits.
      const target = box && box.offsetHeight + 80 < bottom - Math.max(0, stage.top) ? box : el;
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }, [active, letter]);

  const className = 'fatiha-word' + (active ? ' is-current' : '');
  return onPlay
    ? <button type="button" ref={ref} className={className} onClick={onPlay}>{text}</button>
    : <span ref={ref} className={className}>{text}</span>;
}

export function FatihaWords({ ayah, cue, play }) {
  const index = ayah.n - 1;
  const words = ayah.ar.split(' ');
  return words.map((text, word) => (
    <React.Fragment key={word}>
      <span className="fatiha-unit">
        <TrackedWord text={text}
          letter={cue?.ayah === index && cue.word === word ? cue.letter : null}
          onPlay={play && (() => play(FATIHA_TIMING[index][word][0][0]))} />
        {play && word === words.length - 1 && <span className="spr-rosette" aria-hidden="true">❁</span>}
      </span>{' '}
    </React.Fragment>
  ));
}
