import { useActivitySession, ActivityHelp } from './ActivitySession.jsx';
import React, { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Copy, Layers, RotateCcw, Sparkles, Star, Timer, Trophy, Volume2, X } from 'lucide-react';
import ReaderDialog from './ReaderDialog';
import AllLettersBoard from './AllLettersBoard';
import PositionWorkshop from './PositionWorkshop';
import SquirrelWorkshop from './SquirrelWorkshop';
import MakhrajWorkshop from './MakhrajWorkshop';
import ElifbaMark from '../../components/common/ElifbaMark';
import {CardConfetti,Feedback,Glyph} from './ActivityPrimitives';
import { activitiesForPage, activityKey, createPairs, MEMORY_LEVELS } from '../../data/bookActivities';
import { LETTERS, letterName } from '../../data/alphabetData';
import { memoryReducer, newMemoryGame, performMonteSwap } from '../../utils/memoryGame';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer';

const formatTimer = secs => {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

function RehalBookIcon(props) {
  // Çocuklara sevimli gelen, tüm hafıza kartlarının arkasında aynı görünen gülümseyen yıldızlı kitap logosu
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" {...props}>
      {/* Yumuşak dairesel hale */}
      <circle cx="50" cy="52" r="38" fill="#E6F7F1" stroke="#96DBC2" strokeWidth="2.2" />
      {/* Üstte parlayan sevimli yıldızlar */}
      <path d="M50 10L52.6 16.2L59.2 17L54.2 21.4L55.6 28L50 24.6L44.4 28L45.8 21.4L40.8 17L47.4 16.2L50 10Z" fill="#F5A623" stroke="#C27808" strokeWidth="1.4" strokeLinejoin="round" />
      <circle cx="31" cy="24" r="3" fill="#F5A623" opacity="0.85" />
      <circle cx="69" cy="24" r="3" fill="#F5A623" opacity="0.85" />
      {/* Minik kurdele ayaklar */}
      <path d="M38 76V88L42.5 84.5L47 88V76H38Z" fill="#F5A623" stroke="#C27808" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M53 76V88L57.5 84.5L62 88V76H53Z" fill="#F5A623" stroke="#C27808" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Sevimli zümrüt kitap gövdesi */}
      <rect x="26" y="32" width="48" height="46" rx="13" fill="#16805C" stroke="#0E5A40" strokeWidth="2.4" />
      {/* Krem sayfalar */}
      <rect x="31" y="37" width="38" height="36" rx="9" fill="#FFFBF0" />
      <line x1="50" y1="39" x2="50" y2="71" stroke="#F5C451" strokeWidth="1.8" strokeDasharray="2 3" strokeLinecap="round" />
      {/* Mutlu gözler & parıltılar */}
      <circle cx="41" cy="52" r="4.2" fill="#14533C" />
      <circle cx="42.4" cy="50.6" r="1.4" fill="#FFFFFF" />
      <circle cx="59" cy="52" r="4.2" fill="#14533C" />
      <circle cx="60.4" cy="50.6" r="1.4" fill="#FFFFFF" />
      {/* Pembe yanaklar & sevimli gülümseme */}
      <ellipse cx="36" cy="57.5" rx="3.5" ry="2" fill="#F26457" opacity="0.55" />
      <ellipse cx="64" cy="57.5" rx="3.5" ry="2" fill="#F26457" opacity="0.55" />
      <path d="M44.5 58.5Q50 64.5 55.5 58.5" stroke="#14533C" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const MEMORY_BEST_TIMES_KEY = 'elifba_memory_best_times_v1';

function loadBestTimes(count) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(MEMORY_BEST_TIMES_KEY);
    if (!raw) return [];
    const data = JSON.parse(raw);
    const list = data[count];
    return Array.isArray(list) ? list.filter(n => typeof n === 'number' && n > 0).slice(0, 3) : [];
  } catch (e) {
    return [];
  }
}

function recordBestTime(count, timeInSecs) {
  if (!timeInSecs || timeInSecs <= 0) return [];
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(MEMORY_BEST_TIMES_KEY);
    const data = raw ? JSON.parse(raw) : {};
    const current = Array.isArray(data[count]) ? data[count] : [];
    const updated = [...current, timeInSecs].sort((a, b) => a - b).slice(0, 3);
    data[count] = updated;
    window.localStorage.setItem(MEMORY_BEST_TIMES_KEY, JSON.stringify(data));
    return updated;
  } catch (e) {
    return [];
  }
}

function Pairs({page,lang,speed=1,onFinish}) {
  const { options, clock, paused, replay } = useActivitySession();
  const de = lang === 'de';
  const [pairCount, setPairCount] = useState(options.pairs ?? 6);
  const [state, dispatch] = useReducer(memoryReducer, null, () => newMemoryGame(createPairs(page, Math.random, pairCount)));
  const [intro,setIntro]=useState('reveal'); // 'reveal' | 'closing' | 'ready'
  const cancelReveal = useRef(null);
  const [undo, setUndo] = useState(null);
  const [roundId,setRoundId]=useState(0);
  const [confettiKeys,setConfettiKeys]=useState([]);
  const [seconds,setSeconds]=useState(0);
  const [bestTimes, setBestTimes] = useState(() => loadBestTimes(pairCount));
  const previousMatches=useRef(0),finished=useRef(false),rootRef=useRef(null),replayRef=useRef(null);
  const done=state.feedback==='complete',matchedPairs=state.matched.length/2;

  useEffect(() => {
    let interval = null;
    if (intro === 'ready' && !done && !paused) {
      interval = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [intro, done, paused]);

  // Saygı ve sükûnet ile: Kartlar açılır, harfler incelenir ("Bismillah"), ardından sakince kapanır.
  useEffect(() => {
    let tReady = null;
    setIntro('reveal');

    // 1. Harfleri tanıma ve aklında tutma aşaması (2300ms)
    const tClose = clock.after(() => {
      setIntro('closing');
      sfx.playFlip();

      // 2. Kartların kapanışı ve oyuna başlama
      tReady = clock.after(() => {
        setIntro('ready');
      }, 450);
    }, 2300);
    cancelReveal.current = () => { clock.cancel(tClose); if (tReady) clock.cancel(tReady); };

    return cancelReveal.current;
  }, [roundId]);

  useEffect(()=>{
    if(state.feedback!=='mismatch')return;
    const timer=clock.after(()=>dispatch({type:'conceal'}),1100);return()=>clock.cancel(timer);
  },[state.feedback]);
  useEffect(()=>{
    if(state.matched.length<=previousMatches.current)return;
    const newlyMatched = state.matched.slice(previousMatches.current);
    previousMatches.current=state.matched.length;
    setConfettiKeys(newlyMatched);
    const confTimer = clock.after(()=>setConfettiKeys([]),800);
    if(done){
      sfx.playSuccess();
      if(!finished.current){
        finished.current=true;
        onFinish({correct:pairCount,total:pairCount});
        const currentSecs = Math.max(seconds, 1);
        const updatedBest = recordBestTime(pairCount, currentSecs);
        setBestTimes(updatedBest);
      }
      replayRef.current?.focus({preventScroll:true});
    } else {
      sfx.playStar();
      rootRef.current?.querySelector('.memory-card:not(:disabled)')?.focus({preventScroll:true});
    }
    return ()=>clock.cancel(confTimer);
  },[state.matched,done,pairCount,seconds]);
  useEffect(() => {
    if (!undo) return;
    const timeout = clock.after(() => setUndo(null), 6500);
    return () => clock.cancel(timeout);
  }, [undo, clock]);

  const restoreRound = () => {
    if (!undo) return;
    cancelReveal.current?.();
    previousMatches.current = undo.state.matched.length;
    dispatch({type:'restore', state:undo.state});
    setSeconds(undo.seconds);
    setPairCount(undo.count);
    setBestTimes(loadBestTimes(undo.count));
    setIntro('ready');
    setUndo(null);
    replayRef.current?.focus({preventScroll:true});
  };

  const restart=count=>{
    setUndo(!done && (state.turns || state.open.length) ? { state, count:pairCount, seconds } : null);
    replay?.();
    previousMatches.current=0;
    finished.current=false;
    setConfettiKeys([]);
    setSeconds(0);
    setPairCount(count);
    setBestTimes(loadBestTimes(count));
    const newCards = createPairs(page,Math.random,count);
    dispatch({type:'restart',cards:newCards});
    setRoundId(n => n + 1);
  };
  const flip=key=>{
    if(intro!=='ready'||state.open.length===2||state.matched.includes(key)||state.open.includes(key))return;
    setUndo(null);
    const card=state.cards.find(c=>c.key===key);
    if(card?.letter?.audio){
      playAudioFile(card.letter.audio,{label:letterName(card.letter,lang),speed,presentation:'activity'});
    } else {
      sfx.playFlip();
    }
    dispatch({type:'flip',key});
  };
  const isCardOpen = c => intro==='reveal' || state.open.includes(c.key) || state.matched.includes(c.key);
  return <div className="memory-game activity-game-frame" ref={rootRef}>
    <div className="memory-toolbar">
      {!options.pairs && <div className="memory-level-group" role="group" aria-label={de ? 'Anzahl der Paare' : 'Çift sayısı'}>
        <span className="memory-level-label">{de ? 'Paare:' : 'Çift sayısı:'}</span>
        <div className="memory-level-pills">
          {MEMORY_LEVELS.map(n => (
            <button
              key={n}
              type="button"
              className={`memory-level-btn ${pairCount === n ? 'is-active' : ''}`}
              aria-pressed={pairCount === n}
              onClick={() => {
                if (pairCount !== n) restart(n);
              }}
            >
              {n}
            </button>
          ))}
        </div>
      </div>}
      <div className="memory-stats">
        <span className="memory-meter">
          <Star size={16} fill="currentColor"/>
          <span role="status">{matchedPairs}/{pairCount} {de ? 'Paare' : 'çift'}</span>
          <span className="memory-turns">· {state.turns} {de?'Versuche':'deneme'}</span>
        </span>
        <span className="activity-timer-badge" aria-label={de?`Zeit: ${formatTimer(seconds)}`:`Süre: ${formatTimer(seconds)}`}><Timer size={14}/><span>{formatTimer(seconds)}</span></span>
        {bestTimes.length > 0 && (
          <span className="memory-best-badge" title={de ? `Top 3 Zeiten: ${bestTimes.map((s, idx) => `${idx + 1}. ${formatTimer(s)}`).join(' · ')}` : `En iyi 3 süre: ${bestTimes.map((s, idx) => `${idx + 1}. ${formatTimer(s)}`).join(' · ')}`}>
            <Trophy size={13}/>
            <span>{formatTimer(bestTimes[0])}</span>
          </span>
        )}
      </div>
      {undo && <button className="activity-btn memory-undo" onClick={restoreRound}>{de ? 'Zurück' : 'Geri al'}</button>}
      <button ref={replayRef} className="activity-btn" onClick={()=>restart(pairCount)} aria-label={de?'Neu mischen':'Kartları yeniden karıştır'}>
        <RotateCcw size={17}/>
      </button>
    </div>
    <div className={`activity-pairs pairs-${pairCount}`} style={{'--memory-cols':pairCount}} aria-label={de?'Buchstaben-Memory':'Harf hafıza kartları'}>{state.cards.map((c,i)=>{const matched=state.matched.includes(c.key),open=isCardOpen(c),hasConfetti=confettiKeys.includes(c.key);return <button className={`memory-card ${open?'is-open':''} ${intro==='reveal'?'is-intro-reveal':''} ${matched?'is-matched':''} ${hasConfetti?'has-confetti':''}`} key={c.key} style={{'--card-i':i}} aria-label={open?`${letterName(c.letter,lang)}${matched?(de?' · gefunden':' · eşleşti'):''}`:(de?`Karte ${i+1} öffnen`:`${i+1}. kartı aç`)} aria-pressed={open} aria-disabled={intro!=='ready'||state.open.length===2||open} disabled={intro!=='ready'||matched} onClick={()=>flip(c.key)}><span className="memory-card-inner"><span className="memory-face memory-back" aria-hidden="true"><RehalBookIcon/><small>{i+1}</small></span><span className="memory-face memory-front" aria-hidden={!open}><Glyph letter={c.letter}/>{matched&&<span className="memory-check"><Check size={16}/></span>}</span></span>{hasConfetti&&<CardConfetti/>}</button>;})}</div>
    <Feedback
      tone={done?'complete':intro!=='ready'?'ready':state.feedback==='match'?'match':state.feedback==='mismatch'?'encourage':'ready'}
      reward={matchedPairs}
      title={
        done
          ? (de?`Alle Paare in ${formatTimer(seconds)} gefunden!`:`Bütün çiftleri ${formatTimer(seconds)} sürede buldun!`)
          : intro==='reveal'
          ? (de?'Bismillah · Buchstaben einprägen':'Bismillah · Harflerin yerlerine dikkatle bak')
          : intro==='closing'
          ? (de?'Bismillah, finde die Paare!':'Bismillah, haydi eşlerini bul!')
          : state.feedback==='match'
          ? (de?'Ein Stern für dich!':'Bir yıldız daha senin!')
          : state.feedback==='mismatch'
          ? (de?'Yerlerini aklında tut!':'Yerlerini aklında tut!')
          : state.feedback==='pick'
          ? (de?'Wo ist die gleiche Form?':'Acaba eşi nerede?')
          : (de?'Los geht’s, Karten entdecken!':'Haydi, kartları keşfet!')
      }
      detail={
        done
          ? (bestTimes.length > 0
              ? (de
                  ? `🏆 Beste 3 Zeiten: ${bestTimes.map((s, idx) => `${idx + 1}. ${formatTimer(s)}`).join('   ·   ')}`
                  : `🏆 En İyi 3 Süre: ${bestTimes.map((s, idx) => `${idx + 1}. ${formatTimer(s)}`).join('   ·   ')}`)
              : (de ? 'Du kannst eine neue Runde spielen.' : 'Bir tur daha oynayabilirsin.'))
          : intro==='reveal'
          ? (de?'Schau dir die Buchstaben in Ruhe an, gleich wenden sich die Karten.':'Harflere sükunetle bak ve aklında tut, birazdan kartlar ters çevrilecek.')
          : intro==='closing'
          ? (de?'Öffne nacheinander zwei Karten mit Bedacht.':'Sırayla iki kart açarak aynı harfleri eşleştir.')
          : state.feedback==='mismatch'
          ? (de?'Die Karten drehen sich gleich zurück.':'Kartlar birazdan yeniden kapanacak.')
          : (de?'Zwei Karten nacheinander öffnen.':'Sırayla iki kartı çevir.')
      }
    >
      {done&&<button className="activity-btn activity-primary" onClick={()=>restart(pairCount)}><RotateCcw size={17}/>{de?'Noch mal':'Yeniden'}</button>}
    </Feedback>
  </div>;
}
export default function ActivityDrawer({pages,lang,speed,progress,onFinish,onClose,effects=true,onEffectsChange,initialSession=null,initialPage=null,hideBack=false,exitLabel,studiedCards,onStudy}) {
  const de=lang==='de',[page,setPage]=useState(initialPage||pages[0]),[session,setSession]=useState(initialSession),[run,setRun]=useState(0),[targetId,setTargetId]=useState('random');
  useEffect(()=>()=>stopCurrentAudio(),[]);
  const back=()=>{stopCurrentAudio();setSession(null);};
  const list=activitiesForPage(page),active=list.find(a=>a.id===session);
  const hasOwnUnifiedHeader = active && (session === 'squirrel' || (session === 'makhraj' && !hideBack));
  const drawerTitle = session === 'makhraj' && hideBack
    ? (de ? 'Mahradsch & Aussprache-Studio' : 'Mahreç & Telaffuz Stüdyosu')
    : active?.[lang] ?? (de ? 'Aktivitäten & Spiele' : 'Etkinlikler ve Oyunlar');
  const modalActions = (
    <>
    <ActivityHelp />
    {onClose && <button
      className="activity-btn activity-exit-btn"
      onClick={onClose}
      aria-label={exitLabel || (de ? 'Aktivitäten schließen' : 'Kapat')} title={exitLabel}
    >
      <X size={18} />
      <span className="activity-close-label">{exitLabel || (de ? 'Schließen' : 'Kapat')}</span>
    </button>}
    </>
  );
  const content = <>
    {hasOwnUnifiedHeader ? (
      <h2 id="activity-drawer-title" className="sr-only">{drawerTitle}</h2>
    ) : (
      <header className="activity-drawer-header">
        <div className="activity-brand">
          {active && !hideBack ? (
            <button className="activity-btn" aria-label={de ? 'Aktivitäten' : 'Etkinlikler'} onClick={back}>
              <ArrowLeft size={17} /><span>{de ? 'Aktivitäten' : 'Etkinlikler'}</span>
            </button>
          ) : !active ? (
            <ElifbaMark />
          ) : null}
          <div>
            <h2 id="activity-drawer-title">{drawerTitle}</h2>
          </div>
        </div>
        <div className="activity-header-actions">{modalActions}</div>
      </header>
    )}
    <div className="activity-drawer-body">
      {!active && (
        <div className="activity-session-heading">
          <span className="activity-invite"><Sparkles size={19}/>{de ? 'Welches Spiel spielen wir?' : 'Hangi oyunu oynayalım?'}</span>
        </div>
      )}
      {active ? (
        session === 'squirrel' ? (
          <SquirrelWorkshop
            key={`squirrel-${page}-${run}`}
            lang={lang}
            speed={speed}
            onBack={hideBack ? null : back}
            headerActions={modalActions}
            onFinish={result => onFinish(page, session, result)}
          />
        ) : session === 'makhraj' ? (
          <MakhrajWorkshop
            studiedCards={studiedCards}
            onStudy={onStudy}
            key={`makhraj-${page}-${run}`}
            lang={lang}
            speed={speed}
            onBack={hideBack ? null : back}
            headerActions={hideBack ? null : modalActions}
            standalone={hideBack}
            onFinish={result => onFinish(page, session, result)}
          />
        ) : ['train', 'chameleon'].includes(session) ? (
          <PositionWorkshop
            key={`pos-${page}-${session}-${run}`}
            mode={session}
            page={page}
            lang={lang}
            speed={speed}
            onBack={hideBack ? null : back}
            onFinish={result => onFinish(page, session, result)}
          />
        ) : session === 'trace' ? (
          <AllLettersBoard key={`all-${page}-${run}`} lang={lang} speed={speed} standalone={hideBack} onBack={hideBack ? null : back} onFinish={result => onFinish(page, session, result)} />
        ) : (
          <Pairs key={`${page}-${run}`} page={page} lang={lang} speed={speed} onFinish={result => onFinish(page, session, result)} />
        )
      ) : (
        <div className="activity-cards">
          {list.map(a => {
            const Icon = a.id === 'squirrel' ? Sparkles
              : a.id === 'makhraj' ? Volume2
              : a.id === 'pairs' ? Copy
              : a.id === 'train' ? Layers
              : Sparkles;
            const accent = a.id === 'squirrel' || a.id === 'pairs' || a.id === 'chameleon' ? 'berry'
              : a.id === 'makhraj' || a.id === 'train' ? 'sky'
              : 'mint';
            const complete = progress.completed?.includes(activityKey(page, a.id));
            return (
              <button
                className="activity-card"
                data-accent={accent}
                key={a.id}
                onClick={() => { stopCurrentAudio(); setSession(a.id); setRun(n => n + 1); }}
              >
                <span className="activity-card-icon"><Icon size={30} /></span>
                <strong>{a[lang]}</strong>
                <span>{a.hint[lang]}</span>
                <small>{complete ? <><CheckCircle2 size={16} />{de ? 'Noch einmal spielen' : 'Yeniden oyna'}</> : <>{de ? 'Los geht’s' : 'Haydi başla'}<ArrowRight size={16} /></>}</small>
              </button>
            );
          })}
        </div>
      )}
    </div>
  </>;
  return hideBack ? (
    <div className="reader-dialog-backdrop activity-drawer-backdrop">
      <section className="reader-dialog" aria-labelledby="activity-drawer-title">{content}</section>
    </div>
  ) : (
    <ReaderDialog labelledBy="activity-drawer-title" onClose={onClose} className="activity-drawer-backdrop">{content}</ReaderDialog>
  );
}
