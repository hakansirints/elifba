import { useActivitySession } from './ActivitySession.jsx';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { LETTERS, SHAPE_GROUPS, letterName, shuffle } from '../../data/alphabetData.js';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import { Finish, Glyph } from './ActivityPrimitives.jsx';
import '../styles/squirrel-game.css';

const TOTAL_ROUNDS = 15;
const STATS_STORAGE_KEY = 'elifba_squirrel_stats_v1';

export const SPEED_MODES = [
  { id: 'easy', ms: 6500, emoji: '🐢', tr: 'Kolay', de: 'Leicht' },
  { id: 'medium', ms: 4500, emoji: '⚡', tr: 'Orta', de: 'Mittel' },
  { id: 'fast', ms: 3000, emoji: '🚀', tr: 'Hızlı', de: 'Schnell' },
];

export const CRITTERS = [
  { id: 'squirrel', emoji: '🐿️', tr: 'Sincap', de: 'Eichhörnchen', unlockAt: 0 },
  { id: 'beaver', emoji: '🦫', tr: 'Kunduz', de: 'Biber', unlockAt: 0 },
  { id: 'rabbit', emoji: '🐰', tr: 'Tavşan', de: 'Hase', unlockAt: 10 },
  { id: 'fox', emoji: '🦊', tr: 'Tilki', de: 'Fuchs', unlockAt: 25 },
];

const CONFETTI_BURST = [
  { x: -46, y: -42, color: '#f5a623' },
  { x: 46, y: -44, color: '#10b981' },
  { x: -58, y: -8, color: '#38bdf8' },
  { x: 58, y: -10, color: '#f26457' },
  { x: -24, y: -56, color: '#a855f7' },
  { x: 24, y: -56, color: '#fde047' },
  { x: -34, y: 18, color: '#14b8a6' },
  { x: 34, y: 18, color: '#ec4899' },
];

export function loadStats() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { totalCaught: 0, bestScore: 0, bestStreak: 0 };
    }
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return { totalCaught: 0, bestScore: 0, bestStreak: 0 };
    const parsed = JSON.parse(raw);
    return {
      totalCaught: Math.max(0, Number(parsed?.totalCaught) || 0),
      bestScore: Math.max(0, Number(parsed?.bestScore) || 0),
      bestStreak: Math.max(0, Number(parsed?.bestStreak) || 0),
    };
  } catch {
    return { totalCaught: 0, bestScore: 0, bestStreak: 0 };
  }
}

function saveStats(stats) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota / private mode errors
  }
}

/**
 * Progressive pedagogical round builder:
 * - Rounds 1..5: Visually distinct letters from different shape groups (builds confidence)
 * - Rounds 6..10: Mixes 1-2 sibling letters from the same shape group
 * - Rounds 11..15 (Master): Prioritizes sibling letters (ب/ت/ث, ج/ح/خ, etc.) for dot mastery
 */
function createSmartRound(roundNum = 1, excludeTargetId = null, isBonus = false) {
  const isMaster = roundNum >= 11;
  const isMid = roundNum >= 6 && roundNum <= 10;

  let targetPool = LETTERS.filter(l => l.id !== excludeTargetId);
  if (isMaster) {
    const withSiblings = targetPool.filter(l =>
      SHAPE_GROUPS.some(g => g.ids.length > 1 && g.ids.includes(l.id))
    );
    if (withSiblings.length > 0) targetPool = withSiblings;
  }

  const target = targetPool[Math.floor(Math.random() * targetPool.length)];
  const group = SHAPE_GROUPS.find(g => g.ids.includes(target.id));
  const siblingIds = group ? group.ids.filter(id => id !== target.id) : [];
  const siblings = shuffle(LETTERS.filter(l => siblingIds.includes(l.id)));
  const nonSiblings = shuffle(LETTERS.filter(l => l.id !== target.id && !siblingIds.includes(l.id)));

  let distractors = [];
  if (isMaster) {
    distractors = [...siblings.slice(0, 3), ...nonSiblings].slice(0, 4);
  } else if (isMid) {
    distractors = [...siblings.slice(0, 1), ...nonSiblings].slice(0, 4);
  } else {
    distractors = nonSiblings.slice(0, 4);
  }

  const slots = shuffle([target, ...distractors]);
  return { target, slots, isBonus };
}

function GoldenCrown() {
  return (
    <g className="critter-crown-group">
      <path
        d="M68 24 L74 8 L83 18 L90 5 L97 18 L106 8 L112 24 Z"
        fill="#FDE047"
        stroke="#B45309"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <rect x="68" y="23" width="44" height="6" rx="3" fill="#F5A623" stroke="#B45309" strokeWidth="1.8" />
      <circle cx="90" cy="14" r="2.6" fill="#EF4444" />
      <circle cx="77" cy="18" r="2" fill="#10B981" />
      <circle cx="103" cy="18" r="2" fill="#38BDF8" />
    </g>
  );
}

function CritterSVG({ critter = 'squirrel', happy = false, blushing = false, crowned = false }) {
  const renderEyes = () => {
    if (happy) {
      return (
        <>
          <path d="M64 64 Q71 56 78 64" stroke="#231815" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M102 64 Q109 56 116 64" stroke="#231815" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        </>
      );
    }
    if (blushing) {
      return (
        <>
          <path d="M65 59 L76 66 M76 59 L65 66" stroke="#5C2B10" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M104 59 L115 66 M115 59 L104 66" stroke="#5C2B10" strokeWidth="2.8" strokeLinecap="round" />
        </>
      );
    }
    return (
      <>
        <circle cx="71" cy="62" r="6.8" fill="#231815" />
        <circle cx="73.2" cy="59.8" r="2.2" fill="#FFFFFF" />
        <circle cx="109" cy="62" r="6.8" fill="#231815" />
        <circle cx="111.2" cy="59.8" r="2.2" fill="#FFFFFF" />
      </>
    );
  };

  if (critter === 'beaver') {
    return (
      <svg className="critter-svg" viewBox="0 0 180 124" aria-hidden="true">
        <ellipse cx="146" cy="86" rx="22" ry="30" transform="rotate(18 146 86)" fill="#6D4C3D" stroke="#462E24" strokeWidth="2.5" />
        <path d="M138 74 L156 88 M136 86 L154 100 M148 66 L138 94" stroke="#52372B" strokeWidth="1.5" opacity="0.65" />
        <circle cx="56" cy="42" r="14" fill="#8D5B3C" stroke="#53321E" strokeWidth="2.5" />
        <circle cx="56" cy="43" r="7" fill="#E8C2A2" />
        <circle cx="124" cy="42" r="14" fill="#8D5B3C" stroke="#53321E" strokeWidth="2.5" />
        <circle cx="124" cy="43" r="7" fill="#E8C2A2" />
        <ellipse cx="90" cy="66" rx="46" ry="38" fill="#9A6542" stroke="#53321E" strokeWidth="2.5" />
        <ellipse cx="76" cy="81" rx="16" ry="11" fill="#F2D7BD" />
        <ellipse cx="104" cy="81" rx="16" ry="11" fill="#F2D7BD" />
        <rect x="83.5" y="86" width="6" height="9" rx="2" fill="#FFFFFF" stroke="#53321E" strokeWidth="1.4" />
        <rect x="90.5" y="86" width="6" height="9" rx="2" fill="#FFFFFF" stroke="#53321E" strokeWidth="1.4" />
        <ellipse cx="56" cy="80" rx="8.5" ry="5" fill="#F26457" opacity={blushing ? 0.85 : 0.45} />
        <ellipse cx="124" cy="80" rx="8.5" ry="5" fill="#F26457" opacity={blushing ? 0.85 : 0.45} />
        {renderEyes()}
        <ellipse cx="90" cy="75" rx="7.5" ry="5" fill="#3E2417" />
        {crowned && <GoldenCrown />}
      </svg>
    );
  }

  if (critter === 'rabbit') {
    return (
      <svg className="critter-svg" viewBox="0 0 180 124" aria-hidden="true">
        {/* Tall bunny ears */}
        <ellipse cx="64" cy="28" rx="12" ry="26" transform="rotate(-10 64 28)" fill="#FFFDF9" stroke="#C7B9A5" strokeWidth="2.4" />
        <ellipse cx="64" cy="30" rx="6" ry="17" transform="rotate(-10 64 30)" fill="#F9A8D4" />
        <ellipse cx="116" cy="28" rx="12" ry="26" transform="rotate(10 116 28)" fill="#FFFDF9" stroke="#C7B9A5" strokeWidth="2.4" />
        <ellipse cx="116" cy="30" rx="6" ry="17" transform="rotate(10 116 30)" fill="#F9A8D4" />
        {/* Head */}
        <ellipse cx="90" cy="68" rx="44" ry="37" fill="#FFFDF9" stroke="#C7B9A5" strokeWidth="2.4" />
        {/* Rosy cheeks */}
        <ellipse cx="58" cy="80" rx="9" ry="5.2" fill="#F472B6" opacity={blushing ? 0.82 : 0.45} />
        <ellipse cx="122" cy="80" rx="9" ry="5.2" fill="#F472B6" opacity={blushing ? 0.82 : 0.45} />
        {renderEyes()}
        {/* Cute pink bunny nose & smile */}
        <ellipse cx="90" cy="75" rx="6" ry="4" fill="#EC4899" />
        <path d="M83 82 Q90 88 97 82" stroke="#785A46" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        {crowned && <GoldenCrown />}
      </svg>
    );
  }

  if (critter === 'fox') {
    return (
      <svg className="critter-svg" viewBox="0 0 180 124" aria-hidden="true">
        {/* Fluffy fox tail */}
        <ellipse cx="145" cy="84" rx="22" ry="32" transform="rotate(20 145 84)" fill="#EA580C" stroke="#9A3412" strokeWidth="2.4" />
        <ellipse cx="152" cy="68" rx="12" ry="14" transform="rotate(20 152 68)" fill="#FFF7ED" />
        {/* Pointy fox ears */}
        <polygon points="48,54 56,16 80,44" fill="#EA580C" stroke="#9A3412" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="55,47 60,26 73,43" fill="#FFF7ED" />
        <polygon points="132,54 124,16 100,44" fill="#EA580C" stroke="#9A3412" strokeWidth="2.4" strokeLinejoin="round" />
        <polygon points="125,47 120,26 107,43" fill="#FFF7ED" />
        {/* Head */}
        <ellipse cx="90" cy="68" rx="46" ry="36" fill="#F97316" stroke="#9A3412" strokeWidth="2.4" />
        {/* Cream fox cheeks */}
        <ellipse cx="64" cy="82" rx="20" ry="15" fill="#FFF7ED" />
        <ellipse cx="116" cy="82" rx="20" ry="15" fill="#FFF7ED" />
        <ellipse cx="56" cy="82" rx="8" ry="4.5" fill="#F26457" opacity={blushing ? 0.85 : 0.42} />
        <ellipse cx="124" cy="82" rx="8" ry="4.5" fill="#F26457" opacity={blushing ? 0.85 : 0.42} />
        {renderEyes()}
        <ellipse cx="90" cy="76" rx="6.5" ry="4.5" fill="#231815" />
        <path d="M84 84 Q90 89 96 84" stroke="#7C2D12" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        {crowned && <GoldenCrown />}
      </svg>
    );
  }

  // Default: Squirrel (Sincap)
  return (
    <svg className="critter-svg" viewBox="0 0 180 124" aria-hidden="true">
      <ellipse cx="144" cy="78" rx="24" ry="36" transform="rotate(14 144 78)" fill="#C96A28" stroke="#8C4212" strokeWidth="2.5" />
      <ellipse cx="150" cy="74" rx="12" ry="20" transform="rotate(14 150 74)" fill="#F6C898" />
      <ellipse cx="58" cy="36" rx="13" ry="17" transform="rotate(-10 58 36)" fill="#D9772E" stroke="#8C4212" strokeWidth="2.5" />
      <ellipse cx="59" cy="38" rx="6.5" ry="9" transform="rotate(-10 59 38)" fill="#FDE2C4" />
      <ellipse cx="122" cy="36" rx="13" ry="17" transform="rotate(10 122 36)" fill="#D9772E" stroke="#8C4212" strokeWidth="2.5" />
      <ellipse cx="121" cy="38" rx="6.5" ry="9" transform="rotate(10 121 38)" fill="#FDE2C4" />
      <ellipse cx="90" cy="66" rx="45" ry="37" fill="#E08136" stroke="#8C4212" strokeWidth="2.5" />
      <ellipse cx="69" cy="81" rx="16" ry="12" fill="#FFF3DF" />
      <ellipse cx="111" cy="81" rx="16" ry="12" fill="#FFF3DF" />
      <ellipse cx="57" cy="81" rx="8" ry="4.8" fill="#F26457" opacity={blushing ? 0.85 : 0.48} />
      <ellipse cx="123" cy="81" rx="8" ry="4.8" fill="#F26457" opacity={blushing ? 0.85 : 0.48} />
      {renderEyes()}
      <ellipse cx="90" cy="75" rx="6" ry="4.2" fill="#5C2B10" />
      <path d="M84 83 Q90 88 96 83" stroke="#5C2B10" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      {crowned && <GoldenCrown />}
    </svg>
  );
}

export default function SquirrelWorkshop({ lang = 'tr', speed = 1, onBack, onFinish, backLabel, headerActions = null }) {
  const de = lang === 'de';
  const { options, clock, replay, preview } = useActivitySession();
  const [stats, setStats] = useState(() => loadStats());
  const [critter, setCritter] = useState(options.critter ?? 'squirrel');
  const [speedId, setSpeedId] = useState(options.speedId ?? 'medium');
  const [hintEnabled, setHintEnabled] = useState(true);
  const [roundNum, setRoundNum] = useState(1);
  const [roundData, setRoundData] = useState(() => createSmartRound(1, null, false));
  const [phase, setPhase] = useState('playing'); // 'playing' | 'hit' | 'timeout' | 'transition' | 'done'
  const [hiddenSlotIds, setHiddenSlotIds] = useState([]);
  const [shakingSlotId, setShakingSlotId] = useState(null);
  const [hitSlotId, setHitSlotId] = useState(null);
  const [score, setScore] = useState(0);
  const [caughtCount, setCaughtCount] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxRunStreak, setMaxRunStreak] = useState(0);
  const [newRecordBanner, setNewRecordBanner] = useState(false);
  const [unlockNotice, setUnlockNotice] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [remainingMs, setRemainingMs] = useState(() => SPEED_MODES.find(s => s.id === speedId).ms);

  const speedConfig = SPEED_MODES.find(s => s.id === speedId) || SPEED_MODES[1];
  const speedMsRef = useRef(speedConfig.ms);
  speedMsRef.current = speedConfig.ms;

  const roundNumRef = useRef(roundNum);
  roundNumRef.current = roundNum;
  const roundDataRef = useRef(roundData);
  roundDataRef.current = roundData;
  const scoreRef = useRef(score);
  scoreRef.current = score;
  const caughtRef = useRef(caughtCount);
  caughtRef.current = caughtCount;
  const wrongRef = useRef(wrong);
  wrongRef.current = wrong;
  const streakRef = useRef(streak);
  streakRef.current = streak;
  const maxRunStreakRef = useRef(maxRunStreak);
  maxRunStreakRef.current = maxRunStreak;
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const audioTokenRef = useRef(0);
  const timerStartRef = useRef(clock.now());
  const rafRef = useRef(null);
  const nextTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);
  const submittedRef = useRef(false);
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  const playTargetAudio = useCallback((letter) => {
    if (!letter) return;
    audioTokenRef.current += 1;
    const token = audioTokenRef.current;
    clock.after(() => {
      if (audioTokenRef.current === token) {
        playAudioFile(letter.audio, {
          label: letter.char,
          speed,
          presentation: 'activity',
        });
      }
    }, 160);
  }, [speed]);

  const advanceToNextRound = useCallback((prevTargetId, nextStreakVal) => {
    if (roundNumRef.current >= TOTAL_ROUNDS) {
      // Check & save personal record
      const prevBest = statsRef.current.bestScore;
      const prevBestStreak = statsRef.current.bestStreak;
      const isNewRecord = scoreRef.current > prevBest && scoreRef.current > 0;
      const updatedStats = {
        totalCaught: statsRef.current.totalCaught,
        bestScore: Math.max(prevBest, scoreRef.current),
        bestStreak: Math.max(prevBestStreak, maxRunStreakRef.current),
      };
      setStats(updatedStats);
      statsRef.current = updatedStats;
      saveStats(updatedStats);
      setNewRecordBanner(isNewRecord);

      setPhase('done');
      sfx.playSuccess();
      if (!submittedRef.current) {
        submittedRef.current = true;
        finishRef.current?.({
          correct: caughtRef.current,
          total: Math.max(caughtRef.current + wrongRef.current, TOTAL_ROUNDS),
        });
      }
      return;
    }

    setPhase('transition');
    nextTimerRef.current = clock.after(() => {
      const nextRoundNum = roundNumRef.current + 1;
      const triggerBonus = nextStreakVal > 0 && nextStreakVal % 3 === 0;
      const next = createSmartRound(nextRoundNum, prevTargetId, triggerBonus);
      setRoundNum(nextRoundNum);
      roundNumRef.current = nextRoundNum;
      setRoundData(next);
      roundDataRef.current = next;
      setHiddenSlotIds([]);
      setShakingSlotId(null);
      setHitSlotId(null);
      setFeedbackMsg(
        triggerBonus
          ? (de ? '👑 Bonus-Runde! Fang die goldene Krone für +2 Punkte!' : '👑 Altın Taç Turu! Taçlı yuvayı yakala, +2 bonus puan kazan!')
          : ''
      );
      setRemainingMs(speedMsRef.current);
      timerStartRef.current = clock.now();
      setPhase('playing');
      playTargetAudio(next.target);
    }, 260);
  }, [playTargetAudio, de]);

  // Play initial target sound on mount & cleanup on unmount
  useEffect(() => {
    if (preview) return;
    timerStartRef.current = clock.now();
    playTargetAudio(roundDataRef.current.target);
    return () => {
      audioTokenRef.current += 1;
      stopCurrentAudio();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (nextTimerRef.current) clock.cancel(nextTimerRef.current);
      if (shakeTimerRef.current) clock.cancel(shakeTimerRef.current);
    };
  }, [playTargetAudio, preview]);

  // Smooth per-round countdown bar
  useEffect(() => {
    if (preview || phase !== 'playing') return;

    timerStartRef.current = clock.now();
    const duration = speedMsRef.current;
    setRemainingMs(duration);

    const step = () => {
      const elapsed = clock.now() - timerStartRef.current;
      const left = Math.max(0, duration - elapsed);
      setRemainingMs(left);

      if (left <= 0) {
        sfx.playTryAgain();
        setWrong(w => w + 1);
        wrongRef.current += 1;
        setStreak(0);
        streakRef.current = 0;
        const target = roundDataRef.current.target;
        setHitSlotId(target.id);
        setPhase('timeout');
        setFeedbackMsg(
          de
            ? `Zeit um! Gesucht war „${letterName(target, lang)} (${target.char})“. Nächste Runde...`
            : `Süre doldu! Doğru harf: "${letterName(target, lang)} (${target.char})". Yeni tur geliyor...`
        );
        nextTimerRef.current = clock.after(() => {
          advanceToNextRound(target.id, 0);
        }, 1250);
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, roundNum, speedId, advanceToNextRound, de, lang, preview]);

  const handleListen = () => {
    if (!roundData?.target) return;
    audioTokenRef.current += 1;
    playAudioFile(roundData.target.audio, {
      label: roundData.target.char,
      speed,
      presentation: 'activity',
    });
  };

  const handleSlotClick = (letter) => {
    if (phase !== 'playing') return;
    if (hiddenSlotIds.includes(letter.id) || shakingSlotId === letter.id) return;

    const target = roundData.target;
    if (letter.id === target.id) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      sfx.playPop();
      sfx.playStar();

      const pointsEarned = roundData.isBonus ? 2 : 1;
      const nextScore = scoreRef.current + pointsEarned;
      const nextCaught = caughtRef.current + 1;
      const nextStreak = streakRef.current + 1;
      const nextMaxStreak = Math.max(maxRunStreakRef.current, nextStreak);

      setScore(nextScore);
      scoreRef.current = nextScore;
      setCaughtCount(nextCaught);
      caughtRef.current = nextCaught;
      setStreak(nextStreak);
      streakRef.current = nextStreak;
      setMaxRunStreak(nextMaxStreak);
      maxRunStreakRef.current = nextMaxStreak;

      // Update lifetime caught count & check for newly unlocked critters!
      const prevTotal = statsRef.current.totalCaught;
      const nextTotal = prevTotal + 1;
      const newlyUnlocked = CRITTERS.find(c => c.unlockAt > prevTotal && c.unlockAt <= nextTotal);
      const updatedStats = {
        ...statsRef.current,
        totalCaught: nextTotal,
        bestStreak: Math.max(statsRef.current.bestStreak, nextMaxStreak),
      };
      setStats(updatedStats);
      statsRef.current = updatedStats;
      saveStats(updatedStats);

      if (newlyUnlocked) {
        setUnlockNotice(
          de
            ? `🎉 Neu freigeschaltet: ${newlyUnlocked.emoji} ${newlyUnlocked.de}!`
            : `🎉 Yeni arkadaş açıldı: ${newlyUnlocked.emoji} ${newlyUnlocked.tr}!`
        );
      }

      setHitSlotId(letter.id);
      setPhase('hit');
      setFeedbackMsg(
        roundData.isBonus
          ? (de
            ? `👑 +2 Bonus! Du hast die goldene Krone „${letterName(target, lang)} (${target.char})“ gefangen!`
            : `👑 +2 Altın Bonus! "${letterName(target, lang)} (${target.char})" harfini yakaladın!`)
          : (de
            ? `Super! Du hast „${letterName(target, lang)} (${target.char})“ gefangen!`
            : `Harika! "${letterName(target, lang)} (${target.char})" harfini yakaladın!`)
      );
      nextTimerRef.current = clock.after(() => {
        advanceToNextRound(target.id, nextStreak);
      }, 880);
    } else {
      // Wrong click: blush & shake briefly, then duck back down into burrow
      sfx.playTryAgain();
      setWrong(w => w + 1);
      wrongRef.current += 1;
      setStreak(0);
      streakRef.current = 0;
      setShakingSlotId(letter.id);
      setFeedbackMsg(
        de
          ? `Das war „${letterName(letter, lang)}“. Höre noch einmal zu!`
          : `Bu "${letterName(letter, lang)}" harfi! Tekrar dinleyip doğru yuvayı seç.`
      );
      shakeTimerRef.current = clock.after(() => {
        setShakingSlotId(curr => (curr === letter.id ? null : curr));
        setHiddenSlotIds(prev => (prev.includes(letter.id) ? prev : [...prev, letter.id]));
      }, 320);
    }
  };

  const handleSelectCritter = (c) => {
    if (stats.totalCaught < c.unlockAt) {
      const left = c.unlockAt - stats.totalCaught;
      sfx.playTryAgain();
      setFeedbackMsg(
        de
          ? `🔒 ${c.emoji} ${c.de}: Fange noch ${left} Buchstaben zum Freischalten!`
          : `🔒 ${c.emoji} ${c.tr} için ${left} harf daha yakala!`
      );
      return;
    }
    sfx.playPop();
    setCritter(c.id);
    setUnlockNotice('');
  };

  const restart = () => {
    replay?.();
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (nextTimerRef.current) clock.cancel(nextTimerRef.current);
    if (shakeTimerRef.current) clock.cancel(shakeTimerRef.current);
    const fresh = createSmartRound(1, null, false);
    submittedRef.current = false;
    setRoundNum(1);
    roundNumRef.current = 1;
    setRoundData(fresh);
    roundDataRef.current = fresh;
    setHiddenSlotIds([]);
    setShakingSlotId(null);
    setHitSlotId(null);
    setScore(0);
    scoreRef.current = 0;
    setCaughtCount(0);
    caughtRef.current = 0;
    setWrong(0);
    wrongRef.current = 0;
    setStreak(0);
    streakRef.current = 0;
    setMaxRunStreak(0);
    maxRunStreakRef.current = 0;
    setNewRecordBanner(false);
    setUnlockNotice('');
    setFeedbackMsg('');
    setRemainingMs(speedMsRef.current);
    setPhase('playing');
    playTargetAudio(fresh.target);
  };

  const activeCritterMeta = CRITTERS.find(c => c.id === critter) || CRITTERS[0];

  if (phase === 'done') {
    return (
      <div className="activity-game-frame squirrel-workshop-frame">
        {headerActions && (
          <div className="squirrel-topbar is-summary-bar">
            <div className="squirrel-header-actions">{headerActions}</div>
          </div>
        )}
        <div className="squirrel-score-pills is-summary" aria-label={de ? 'Ergebnis' : 'Skor'}>
          {newRecordBanner && (
            <span className="squirrel-stat-pill record">
              <span>🎉</span>
              <strong>{de ? 'Neuer Rekord!' : 'Yeni Rekor!'}</strong>
            </span>
          )}
          <span className="squirrel-stat-pill caught">
            <span>{activeCritterMeta.emoji}</span>
            <span>{de ? 'Punkte' : 'Puan'}:</span>
            <strong>{score}</strong>
          </span>
          <span className="squirrel-stat-pill wrong">
            <span>❌</span>
            <span>{de ? 'Falsch' : 'Hatalı'}:</span>
            <strong>{wrong}</strong>
          </span>
          <span className="squirrel-stat-pill streak">
            <span>🏆</span>
            <span>{de ? 'Rekord' : 'Rekor'}:</span>
            <strong>{stats.bestScore}</strong>
          </span>
          <span className="squirrel-stat-pill streak">
            <span>🔥</span>
            <span>{de ? 'Beste Serie' : 'En İyi Seri'}:</span>
            <strong>{stats.bestStreak}x</strong>
          </span>
        </div>
        <Finish
          lang={lang}
          correct={caughtCount}
          total={Math.max(caughtCount + wrong, TOTAL_ROUNDS)}
          backLabel={backLabel}
          onBack={onBack}
          onReplay={restart}
        />
      </div>
    );
  }

  const pct = Math.max(0, Math.min(100, (remainingMs / speedConfig.ms) * 100));
  const topSlots = roundData.slots.slice(0, 2);
  const bottomSlots = roundData.slots.slice(2, 5);
  const showFlowers = streak >= 3;
  const isHintWindow = hintEnabled && phase === 'playing' && remainingMs <= 1500 && remainingMs > 0;
  const difficultyLabel = roundNum >= 11
    ? (de ? 'Usta · Benzer Harfler' : 'Usta · Kardeş Harfler')
    : roundNum >= 6
      ? (de ? 'Gelişen Seviye' : 'Orta Seviye')
      : (de ? 'Isınma Turu' : 'Isınma Turu');

  const defaultTip = de
    ? `Höre den Buchstaben und tippe auf ${activeCritterMeta.emoji} ${activeCritterMeta.de}!`
    : `Sesi dinle, doğru harfi tutan ${activeCritterMeta.emoji} yuvaya tıkla!`;

  const renderBurrow = (letter) => {
    const isHidden = phase === 'transition' || hiddenSlotIds.includes(letter.id);
    const isShaking = shakingSlotId === letter.id;
    const isCorrectHit = (phase === 'hit' || phase === 'timeout') && hitSlotId === letter.id;
    const isTimeoutReveal = phase === 'timeout' && hitSlotId === letter.id;
    const isTarget = letter.id === roundData.target.id;
    const isCrowned = roundData.isBonus && isTarget;
    const shouldHintWiggle = isHintWindow && isTarget;

    return (
      <button
        key={`${roundNum}-${letter.id}`}
        type="button"
        className={[
          'squirrel-burrow-btn',
          isHidden ? 'is-hiding' : 'is-peeking',
          isShaking ? 'is-shaking' : '',
          isCorrectHit ? 'is-correct' : '',
          isTimeoutReveal ? 'is-timeout-reveal' : '',
          isCrowned ? 'is-bonus-crown' : '',
          shouldHintWiggle ? 'is-hint-wiggle' : '',
        ].filter(Boolean).join(' ')}
        onClick={() => handleSlotClick(letter)}
        disabled={phase !== 'playing' || isHidden || isShaking}
        aria-label={letter.char}
      >
        {isCorrectHit && (
          <span className="squirrel-hit-badge" aria-hidden="true">
            {isTimeoutReveal
              ? `👀 ${letterName(letter, lang)}`
              : roundData.isBonus
                ? (de ? '👑 +2 Bonus!' : '👑 +2 Bonus!')
                : (de ? '⭐ +1 Super!' : '⭐ +1 Harika!')}
          </span>
        )}

        {phase === 'hit' && isCorrectHit && (
          <span className="squirrel-confetti" aria-hidden="true">
            {CONFETTI_BURST.map((c, idx) => (
              <span
                key={idx}
                className="squirrel-confetti-dot"
                style={{ '--cx': `${c.x}px`, '--cy': `${c.y}px`, background: c.color }}
              />
            ))}
          </span>
        )}

        <span className="squirrel-hole-back" aria-hidden="true" />

        <span className="squirrel-critter-wrap">
          <CritterSVG
            critter={critter}
            happy={phase === 'hit' && isCorrectHit}
            blushing={isShaking}
            crowned={isCrowned}
          />
          <span className="squirrel-sign-wrap">
            <span className="squirrel-paw left" aria-hidden="true" />
            <span className="squirrel-letter-sign">
              <Glyph letter={letter} />
            </span>
            <span className="squirrel-paw right" aria-hidden="true" />
          </span>
        </span>

        <span className="squirrel-hole-front" aria-hidden="true" />
      </button>
    );
  };

  return (
    <div className="activity-game-frame squirrel-workshop-frame">
      {/* Top HUD */}
      <div className="activity-round-meta squirrel-top-meta">
        {onBack && (
          <button type="button" className="activity-btn" onClick={onBack} aria-label={de ? 'Zurück' : 'Geri'}>
            <ArrowLeft size={16} />
            <span>{backLabel || (de ? 'Aktivitäten' : 'Etkinlikler')}</span>
          </button>
        )}

        <button
          type="button"
          className="squirrel-sound-pill"
          onClick={handleListen}
          aria-label={de ? 'Zielbuchstaben erneut anhören' : 'Hedef harfi tekrar dinle'}
        >
          <span className="squirrel-sound-icon" aria-hidden="true">
            <Volume2 size={17} />
          </span>
          <span>{de ? 'Sesi Dinle · Finde den Buchstaben!' : 'Sesi Dinle · Doğru Yuvaya Tıkla!'}</span>
        </button>

        <div className="squirrel-score-pills" aria-label={de ? 'Skor' : 'Skor'}>
          <span className="squirrel-stat-pill caught" title={de ? 'Gefangene Buchstaben' : 'Yakalanan Puan'}>
            <span>{activeCritterMeta.emoji}</span>
            <span className="stat-label">{de ? 'Punkte' : 'Yakalanan'}:</span>
            <strong>{score}</strong>
          </span>
          <span className="squirrel-stat-pill wrong" title={de ? 'Falsche Versuche' : 'Hatalı Harfler'}>
            <span>❌</span>
            <span className="stat-label">{de ? 'Falsch' : 'Hatalı'}:</span>
            <strong>{wrong}</strong>
          </span>
          {streak > 1 && (
            <span className="squirrel-stat-pill streak">
              <span>🔥</span>
              <strong>{streak}x</strong>
            </span>
          )}
          {stats.bestScore > 0 && (
            <span className="squirrel-stat-pill best" title={de ? 'Persönlicher Rekord' : 'Kişisel Rekorun'}>
              <span>🏆</span>
              <strong>{stats.bestScore}</strong>
            </span>
          )}
          {headerActions && <div className="squirrel-header-actions">{headerActions}</div>}
        </div>
      </div>

      {/* Pedagogical Remaining-Time Bar (drains smoothly) + Round Progress Pill (fills forward) */}
      <div className="squirrel-timer-wrap">
        <div className="squirrel-timer-meta">
          <span className={`squirrel-time-readout ${pct <= 25 ? 'is-low' : pct <= 55 ? 'is-mid' : 'is-high'}`}>
            <span className="squirrel-time-dot" aria-hidden="true" />
            <span>{de ? 'Restzeit' : 'Kalan Süre'}:</span>
            <strong>{(remainingMs / 1000).toFixed(1)}s</strong>
            {roundData.isBonus && (
              <span className="squirrel-bonus-tag">👑 {de ? 'Bonus +2' : 'Altın Bonus +2'}</span>
            )}
          </span>
          <span className="squirrel-round-pill">
            <span className="squirrel-round-text">
              {difficultyLabel} · <strong>{de ? 'Tur' : 'Tur'} {roundNum} / {TOTAL_ROUNDS}</strong>
            </span>
            <span className="squirrel-round-mini-track" aria-hidden="true">
              <span
                className="squirrel-round-mini-fill"
                style={{ width: `${Math.round((roundNum / TOTAL_ROUNDS) * 100)}%` }}
              />
            </span>
          </span>
        </div>
        <div
          className="squirrel-timer-track"
          role="progressbar"
          aria-label={de ? 'Verbleibende Rundenzeit' : 'Kalan tur süresi'}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pct)}
        >
          <div
            className={`squirrel-timer-fill ${pct <= 25 ? 'is-low' : pct <= 55 ? 'is-mid' : 'is-high'} ${roundData.isBonus ? 'is-bonus' : ''}`}
            style={{ width: `${pct}%` }}
          >
            {pct > 4 && <span className="squirrel-timer-tip" aria-hidden="true" />}
          </div>
        </div>
      </div>

      {/* Sunlit Garden Meadow Table with 5 Burrows + Combo Flowers */}
      <div className={`squirrel-meadow-arena critter-${critter}`}>
        <div className="squirrel-sun" aria-hidden="true" />
        <div className="squirrel-hill hill-left" aria-hidden="true" />
        <div className="squirrel-hill hill-right" aria-hidden="true" />

        {showFlowers && (
          <div className="squirrel-meadow-flowers" aria-hidden="true">
            <span className="meadow-flower f1">🌼</span>
            <span className="meadow-flower f2">🌸</span>
            <span className="meadow-flower f3">🌼</span>
            <span className="meadow-flower f4">🌷</span>
            <span className="meadow-flower f5">🌸</span>
            <span className="meadow-flower f6">🌼</span>
          </div>
        )}

        <div className="squirrel-burrows-grid">
          <div className="squirrel-row squirrel-row-top">
            {topSlots.map(renderBurrow)}
          </div>
          <div className="squirrel-row squirrel-row-bottom">
            {bottomSlots.map(renderBurrow)}
          </div>
        </div>
      </div>

      {/* Bottom Feedback + Character Unlocks, Hint & Speed Controls */}
      <div className="squirrel-bottom-bar">
        <p className={`squirrel-feedback-text ${unlockNotice ? 'is-unlock' : phase === 'hit' ? 'is-good' : phase === 'timeout' ? 'is-warn' : ''}`}>
          {unlockNotice || feedbackMsg || defaultTip}
        </p>

        <div className="squirrel-mode-controls">
          {!options.critter && <div className="squirrel-chip-group" role="group" aria-label={de ? 'Figur wählen' : 'Karakter seç'}>
            {CRITTERS.map(c => {
              const locked = stats.totalCaught < c.unlockAt;
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`squirrel-chip ${critter === c.id ? 'is-active' : ''} ${locked ? 'is-locked' : ''}`}
                  onClick={() => handleSelectCritter(c)}
                  aria-pressed={critter === c.id}
                  title={locked ? (de ? `${c.unlockAt} Buchstaben nötig` : `${c.unlockAt} harf yakalayınca açılır`) : (de ? c.de : c.tr)}
                >
                  {c.emoji} {de ? c.de : c.tr}
                  {locked && <span className="chip-lock">🔒{c.unlockAt}</span>}
                </button>
              );
            })}
          </div>}

          <div className="squirrel-chip-group" role="group" aria-label={de ? 'Einstellungen' : 'Ayarlar'}>
            <button
              type="button"
              className={`squirrel-chip ${hintEnabled ? 'is-active' : ''}`}
              onClick={() => setHintEnabled(v => !v)}
              aria-pressed={hintEnabled}
              title={de ? 'Tipp bei den letzten 1,5 Sekunden' : 'Son 1.5 saniyede doğru yuva hafifçe kıpırdar'}
            >
              👀 {de ? 'Tipp' : 'İpucu'}
            </button>
            {!options.speedId && SPEED_MODES.map(m => (
              <button
                key={m.id}
                type="button"
                className={`squirrel-chip ${speedId === m.id ? 'is-active' : ''}`}
                onClick={() => setSpeedId(m.id)}
                aria-pressed={speedId === m.id}
              >
                {m.emoji} {de ? m.de : m.tr}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
