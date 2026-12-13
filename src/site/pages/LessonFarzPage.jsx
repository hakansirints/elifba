import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Gamepad2, Home, RotateCcw, Sparkles, Star, Trophy, Volume2 } from 'lucide-react';
import { playAudioFile, stopCurrentAudio, sfx } from '../../utils/audioPlayer.js';
import SiteSettingsMenu from '../../components/common/SiteSettingsMenu.jsx';
import { SITE_FARZ_TOPICS } from '../data/siteFarzData.js';
import '../styles/site-lesson-rules.css';
import '../styles/site-lesson-fetha.css';
import '../styles/site-lesson-ezan.css';
import '../styles/site-lesson-farz.css';

function buildShuffledDeck(groups) {
  const list = groups.flatMap((g) =>
    g.items.map((item, idx) => ({
      ...item,
      key: `${g.id}-${idx}`,
      groupId: g.id,
    }))
  );
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export default function LessonFarzPage({
  topicId = 'islam-iman',
  lang = 'tr',
  speed = 1,
  theme = 'aqua',
  effects = true,
  onGoHome,
  onLangChange,
  onThemeChange,
  onEffectsChange,
}) {
  const de = lang === 'de';
  const current = SITE_FARZ_TOPICS[topicId] || SITE_FARZ_TOPICS['islam-iman'];
  const totalItems = useMemo(
    () => current.groups.reduce((sum, g) => sum + g.items.length, 0),
    [current]
  );

  const [mode, setMode] = useState('explore');
  const [collected, setCollected] = useState(() => new Set());
  const [deck, setDeck] = useState(() => buildShuffledDeck(current.groups));
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const timerRef = useRef(null);

  useEffect(() => {
    setMode('explore');
    setCollected(new Set());
    setDeck(buildShuffledDeck(current.groups));
    setQIdx(0);
    setScore(0);
    setFeedback(null);
    return () => {
      clearTimeout(timerRef.current);
      stopCurrentAudio();
    };
  }, [topicId, current]);

  const playGroupAudio = (group) => {
    stopCurrentAudio();
    playAudioFile(de ? group.audioDe : group.audioTr, {
      label: de ? group.titleDe : group.titleTr,
      speed,
      presentation: 'activity',
    });
  };

  const toggleStar = (key) => {
    setCollected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
        sfx.playStar();
      }
      return next;
    });
  };

  const startGame = () => {
    clearTimeout(timerRef.current);
    setDeck(buildShuffledDeck(current.groups));
    setQIdx(0);
    setScore(0);
    setFeedback(null);
    setMode('game');
    sfx.playStar();
  };

  const handleAnswer = (groupId) => {
    if (feedback === 'ok' || qIdx >= deck.length) return;
    const question = deck[qIdx];
    if (groupId === question.groupId) {
      sfx.playStar();
      setScore((s) => s + 1);
      setFeedback('ok');
      timerRef.current = setTimeout(() => {
        setQIdx((i) => i + 1);
        setFeedback(null);
      }, 620);
    } else {
      setFeedback('err');
    }
  };

  const progressRatio =
    mode === 'explore'
      ? totalItems > 0
        ? (collected.size / totalItems) * 100
        : 0
      : deck.length > 0
      ? (score / deck.length) * 100
      : 0;

  return (
    <div className="sf-shell">
      <div className="sf-container">
        <header className="sf-header">
          <div className="sf-head-left">
            <button
              type="button"
              className="sf-home-btn"
              onClick={onGoHome}
              aria-label={de ? 'Startseite' : 'Anasayfa'}
              title={de ? 'Startseite' : 'Anasayfa'}
            >
              <Home size={18} aria-hidden="true" />
            </button>
            <div className="sf-titles">
              <h1>{de ? current.titleDe : current.titleTr}</h1>
              <span>
                {de
                  ? '4. Teil · Religiöses Grundwissen (32 Farz)'
                  : '4. Bölüm · Temel Dini Bilgiler (32 Farz)'}
              </span>
            </div>
          </div>

          <div className="sez-pills" role="tablist" aria-label={de ? 'Modus' : 'Mod'}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'explore'}
              className={`sez-pill ${mode === 'explore' ? 'is-active' : ''}`}
              onClick={() => setMode('explore')}
            >
              <Sparkles size={13} aria-hidden="true" style={{ marginRight: 5 }} />
              {de ? 'Entdecken & Sterne' : 'Keşfet & Yıldız Topla'}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'game'}
              className={`sez-pill ${mode === 'game' ? 'is-active' : ''}`}
              onClick={startGame}
            >
              <Gamepad2 size={13} aria-hidden="true" style={{ marginRight: 5 }} />
              {de ? 'Mini-Spiel' : 'Mini Oyun: Hangi Sepete?'}
            </button>
          </div>

          <div className="sf-head-right">
            <SiteSettingsMenu
              lang={lang}
              theme={theme}
              effects={effects}
              onLangChange={onLangChange}
              onThemeChange={onThemeChange}
              onEffectsChange={onEffectsChange}
            />
          </div>
        </header>

        <section key={`${current.id}-${mode}`} className="sr-stage" aria-live="polite">
          <div className="sfz-banner">
            <div className="sfz-banner-left">
              <span className="sfz-formula">{de ? current.formulaDe : current.formulaTr}</span>
              <span className="sfz-guide">{de ? current.guideDe : current.guideTr}</span>
            </div>
            <div className="sfz-star-wrap">
              <div className="sfz-star-track">
                <div className="sfz-star-fill" style={{ width: `${progressRatio}%` }} />
              </div>
              <span className="sfz-star-count">
                {mode === 'explore'
                  ? `★ ${collected.size} / ${totalItems}`
                  : `${score} / ${deck.length}`}
              </span>
            </div>
          </div>

          {mode === 'explore' ? (
            <div className={`sfz-groups ${current.cols === 3 ? 'is-cols-3' : ''}`}>
              {current.groups.map((group) => (
                <section key={group.id} className="sfz-group">
                  <div className="sfz-group-head">
                    <div className="sfz-group-title">
                      <span className="sfz-count-pill">{group.items.length}</span>
                      <h2>{de ? group.titleDe : group.titleTr}</h2>
                    </div>
                    <button
                      type="button"
                      className="sfz-audio-btn"
                      onClick={() => playGroupAudio(group)}
                    >
                      <Volume2 size={14} aria-hidden="true" />
                      <span>{de ? 'Hören' : 'Dinle'}</span>
                    </button>
                  </div>

                  <div className="sfz-tiles">
                    {group.items.map((item, idx) => {
                      const key = `${group.id}-${idx}`;
                      const isCollected = collected.has(key);
                      return (
                        <button
                          key={key}
                          type="button"
                          className={`sfz-tile ${isCollected ? 'is-collected' : ''}`}
                          aria-pressed={isCollected}
                          onClick={() => toggleStar(key)}
                        >
                          <span className="sfz-tile-icon" aria-hidden="true">
                            {item.icon}
                          </span>
                          <span className="sfz-tile-body">
                            <strong>
                              {idx + 1}. {de ? item.de : item.tr}
                            </strong>
                            {!de && item.subTr && <small>{item.subTr}</small>}
                          </span>
                          <Star
                            size={15}
                            className="sfz-tile-star"
                            fill={isCollected ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : qIdx >= deck.length ? (
            <div className="sfz-game">
              <div className="sfz-q-card is-ok">
                <Trophy size={42} color="#eab308" aria-hidden="true" />
                <span className="sfz-q-step">{de ? 'Großartig!' : 'Harika Gittin!'}</span>
                <strong className="sfz-q-text">
                  {de
                    ? `${score} von ${deck.length} richtig zugeordnet!`
                    : `${deck.length} sorudan ${score} doğru!`}
                </strong>
                <span className="sfz-q-sub">
                  {de
                    ? 'Du kennst diese Pflichten jetzt super.'
                    : 'Bu bölümdeki farzları başarıyla tamamladın!'}
                </span>
              </div>
              <button type="button" className="sfz-restart" onClick={startGame}>
                <RotateCcw size={15} aria-hidden="true" />
                <span>{de ? 'Nochmal spielen' : 'Tekrar Oyna'}</span>
              </button>
            </div>
          ) : (
            <div className="sfz-game">
              <div
                className={`sfz-q-card ${
                  feedback === 'ok' ? 'is-ok' : feedback === 'err' ? 'is-err' : ''
                }`}
              >
                <span className="sfz-q-icon" aria-hidden="true">
                  {deck[qIdx].icon}
                </span>
                <span className="sfz-q-step">
                  {de
                    ? `Frage ${qIdx + 1} / ${deck.length}`
                    : `Soru ${qIdx + 1} / ${deck.length}`}
                </span>
                <strong className="sfz-q-text">
                  {de ? deck[qIdx].de : deck[qIdx].tr}
                </strong>
                {!de && deck[qIdx].subTr && (
                  <span className="sfz-q-sub">{deck[qIdx].subTr}</span>
                )}
              </div>

              <div className="sfz-baskets">
                {current.groups.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    className="sfz-basket"
                    onClick={() => handleAnswer(group.id)}
                  >
                    <strong>{de ? group.shortDe : group.shortTr}</strong>
                    <small>
                      {group.items.length} {de ? 'Pflichten' : 'farz'}
                    </small>
                  </button>
                ))}
              </div>

              <div
                className={`sfz-feedback ${
                  feedback === 'ok' ? 'is-ok' : feedback === 'err' ? 'is-err' : ''
                }`}
              >
                {feedback === 'ok'
                  ? de
                    ? '✓ Richtig! Super gemacht.'
                    : '✓ Süper! Doğru sepet!'
                  : feedback === 'err'
                  ? de
                    ? '✗ Fast! Versuch es nochmal.'
                    : '✗ Yaklaştın, diğer sepeti dene!'
                  : ''}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
