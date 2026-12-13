import { stopCurrentAudio } from '../../utils/audioPlayer.js';

let activeAudio = null;
let activeCleanup = null;

export function stopMediaSegment() {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.src = '';
    } catch {
      // Ignore media teardown errors
    }
    activeAudio = null;
  }
}

/**
 * Plays ONLY the audio track of a media file (.mp4 or .mp3) between startSec and endSec,
 * without opening any video element or bottom audio bar.
 */
export function playMediaSegment(url, { startSec = 0, endSec = null, speed = 1, onEnd } = {}) {
  stopCurrentAudio();
  stopMediaSegment();

  if (!url || typeof Audio === 'undefined') {
    onEnd?.();
    return;
  }

  const audio = new Audio(url);
  audio.preload = 'auto';
  audio.playbackRate = Number.isFinite(speed) && speed > 0 ? speed : 1;
  activeAudio = audio;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    stopMediaSegment();
    onEnd?.();
  };

  const onTimeUpdate = () => {
    if (Number.isFinite(endSec) && audio.currentTime >= endSec - 0.05) {
      finish();
    }
  };

  const onLoaded = () => {
    if (startSec > 0 && Number.isFinite(audio.duration)) {
      audio.currentTime = Math.min(startSec, Math.max(0, audio.duration - 0.1));
    }
    audio.playbackRate = Number.isFinite(speed) && speed > 0 ? speed : 1;
    audio.play().catch(finish);
  };

  audio.addEventListener('timeupdate', onTimeUpdate);
  audio.addEventListener('ended', finish);
  audio.addEventListener('error', finish);
  audio.addEventListener('loadedmetadata', onLoaded, { once: true });

  activeCleanup = () => {
    audio.removeEventListener('timeupdate', onTimeUpdate);
    audio.removeEventListener('ended', finish);
    audio.removeEventListener('error', finish);
    audio.removeEventListener('loadedmetadata', onLoaded);
  };

  if (audio.readyState >= 1) {
    onLoaded();
  } else {
    audio.load();
  }
}
