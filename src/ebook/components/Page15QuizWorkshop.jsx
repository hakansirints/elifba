import { useActivitySession } from './ActivitySession.jsx';
import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X, RotateCcw, Star } from 'lucide-react';
import RafiMascot from '../../components/common/RafiMascot';
import { sfx } from '../../utils/audioPlayer';
import { QUIZ_15_QUESTIONS } from '../../data/page15Quiz';

export { QUIZ_15_QUESTIONS };

export default function Page15QuizWorkshop({ lang = 'tr', onBack, onFinish, backLabel, onReviewRule, closeMode = false }) {
  const de = lang === 'de';
  const { replay } = useActivitySession();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [mascotMood, setMascotMood] = useState('idle'); // 'idle' | 'success' | 'fail'

  const currentQ = QUIZ_15_QUESTIONS[currentIndex];

  const handleSelect = (option) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setSelectedOption(option);

    if (option.correct) {
      sfx.playStar();
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > maxStreak) setMaxStreak(newStreak);
      const points = 100 + (newStreak > 1 ? (newStreak - 1) * 20 : 0);
      setScore(s => s + points);
      setCorrectCount(c => c + 1);
      setMascotMood('success');
    } else {
      sfx.playPop();
      setStreak(0);
      setMascotMood('fail');
    }
  };

  const handleNext = () => {
    if (currentIndex < QUIZ_15_QUESTIONS.length - 1) {
      setCurrentIndex(i => i + 1);
      setSelectedOption(null);
      setIsAnswered(false);
      setMascotMood('idle');
    } else {
      setIsDone(true);
      onFinish?.({ correct: correctCount, total: QUIZ_15_QUESTIONS.length });
    }
  };

  const handleReplay = () => {
    replay?.();
    setCurrentIndex(0);
    setSelectedOption(null);
    setScore(0);
    setStreak(0);
    setMaxStreak(0);
    setCorrectCount(0);
    setIsDone(false);
    setIsAnswered(false);
    setMascotMood('idle');
  };

  if (isDone) {
    const stars = correctCount >= 9 ? 3 : correctCount >= 6 ? 2 : 1;
    return (
      <div className="kahoot-finish-screen">
        <div className="kahoot-finish-card">
          <div className="kahoot-finish-mascot">
            <RafiMascot state="success" />
          </div>

          <div className="kahoot-stars-row">
            {[1, 2, 3].map(starNum => (
              <span
                key={starNum}
                className={`kahoot-star ${starNum <= stars ? 'is-earned' : 'is-empty'}`}
              >
                ★
              </span>
            ))}
          </div>

          <h3 className="kahoot-finish-title">
            {stars === 3
              ? (de ? 'Großartig! Du bist ein Harf-Meister!' : 'Muhteşem! Tam bir Harf Kâşifisin!')
              : stars === 2
              ? (de ? 'Sehr gut gemacht! Fast perfekt!' : 'Çok Başarılı! Neredeyse Kusursuz!')
              : (de ? 'Guter Versuch! Übung macht den Meister!' : 'Güzel Gayret! Tekrar deneyerek yıldızları topla!')}
          </h3>

          <p className="kahoot-finish-desc">
            {de
              ? `Du hast ${correctCount} von 10 Fragen richtig beantwortet.`
              : `10 sorudan ${correctCount} tanesini doğru bildin.`}
          </p>

          <div className="kahoot-stats-grid">
            <div className="kahoot-stat-box">
              <span className="kahoot-stat-val text-emerald-400">{correctCount}</span>
              <span className="kahoot-stat-lbl">{de ? 'Richtig' : 'Doğru'}</span>
            </div>
            <div className="kahoot-stat-box">
              <span className="kahoot-stat-val text-rose-400">{10 - correctCount}</span>
              <span className="kahoot-stat-lbl">{de ? 'Falsch' : 'Yanlış'}</span>
            </div>
            <div className="kahoot-stat-box">
              <span className="kahoot-stat-val text-amber-400">{score}</span>
              <span className="kahoot-stat-lbl">{de ? 'Punkte' : 'Toplam Puan'}</span>
            </div>
            <div className="kahoot-stat-box">
              <span className="kahoot-stat-val text-indigo-400">{maxStreak}x</span>
              <span className="kahoot-stat-lbl">{de ? 'Beste Serie' : 'En İyi Seri'}</span>
            </div>
          </div>

          <div className="kahoot-finish-actions">
            <button
              type="button"
              className="kahoot-btn kahoot-btn-primary"
              onClick={handleReplay}
            >
              <RotateCcw size={18} />
              <span>{de ? 'Nochmal spielen' : 'Yeniden Oyna'}</span>
            </button>
            {onBack && <button
              type="button"
              className="kahoot-btn kahoot-btn-secondary"
              onClick={onBack}
            >
              <span>{backLabel || (de ? 'Zum Buch' : 'Kitaba Dön')}</span>
            </button>}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="kahoot-quiz-arena">
      {/* Quiz Top Status Bar */}
      {closeMode ? (
        <div className="kahoot-hud-bar quiz-status-bar">
          <span className="quiz-question-count" role="status">{de ? 'Frage' : 'Soru'} {currentIndex + 1} / {QUIZ_15_QUESTIONS.length}</span>
          <progress aria-label={de ? 'Beantwortete Fragen' : 'Cevaplanan soru sayısı'}
            max={QUIZ_15_QUESTIONS.length} value={currentIndex + Number(isAnswered)} />
          <span className="quiz-star-count" aria-label={de ? `${correctCount} Sterne` : `${correctCount} yıldız`}>
            <Star size={16} fill="currentColor" aria-hidden="true" />{correctCount}
          </span>
        </div>
      ) : <div className="kahoot-hud-bar">
        {onBack && (
          <button
            type="button"
            className="kahoot-hud-btn"
            onClick={onBack}
            aria-label={de ? 'Zurück' : 'Geri'}
          >
            <ArrowLeft size={16} />
            <span>{backLabel || (de ? 'Buch' : 'Kitaba Dön')}</span>
          </button>
        )}

        {/* Question Counter Pill */}
        <div className="kahoot-progress-pill" role="status">
          <span className="kahoot-progress-total">{de ? 'Frage' : 'Soru'}</span>
          <span className="kahoot-progress-num">{currentIndex + 1}</span>
          <span className="kahoot-progress-total">/ 10</span>
        </div>

        {/* Score & Streak + Close */}
        <div className="kahoot-score-hud">
          {streak > 1 && (
            <span className="kahoot-streak-badge animate-bounce">
              🔥 {streak}x {de ? 'Serie' : 'Seri'}
            </span>
          )}
          <span className="kahoot-score-val">
            ⭐ {score}
          </span>
        </div>

      </div>}

      {/* Question Card Box */}
      <div className="kahoot-question-box">
        <div className="kahoot-question-content">
          {!closeMode && <span className="kahoot-q-eyebrow">
            {de ? `FRAGE ${currentIndex + 1}` : `SORU ${currentIndex + 1}`}
          </span>}
          <h2 className="kahoot-question-text">
            {de ? currentQ.questionDe : currentQ.questionTr}
          </h2>
        </div>

        {/* Mini Mascot reaction indicator */}
        <div className="kahoot-mascot-indicator">
          <RafiMascot state={mascotMood} className="w-14 h-14" />
        </div>
      </div>

      {/* Kahoot 4-Color Answer Tiles Grid */}
      <div className="kahoot-tiles-grid">
        {currentQ.options.map((opt) => {
          const isSelected = selectedOption?.id === opt.id;
          let tileStateClass = '';
          if (isAnswered) {
            if (opt.correct) {
              tileStateClass = 'is-correct';
            } else if (isSelected && !opt.correct) {
              tileStateClass = 'is-wrong';
            } else {
              tileStateClass = 'is-dimmed';
            }
          }

          return (
            <button
              key={opt.id}
              type="button"
              className={`kahoot-tile kahoot-tile-${opt.color} ${tileStateClass}`}
              onClick={() => handleSelect(opt)}
              disabled={isAnswered}
            >
              <span className="kahoot-tile-shape" aria-hidden="true">{closeMode ? opt.id : opt.shape}</span>

              {opt.char && (
                <span className="kahoot-tile-arabic arabic-font" lang="ar" aria-hidden="true">
                  {opt.char}
                </span>
              )}

              <span className="kahoot-tile-text">
                {de ? opt.textDe : opt.textTr}
              </span>

              {isAnswered && opt.correct && (
                <span className="kahoot-tile-badge badge-correct">
                  <Check size={18} strokeWidth={3} />
                </span>
              )}
              {isAnswered && isSelected && !opt.correct && (
                <span className="kahoot-tile-badge badge-wrong">
                  <X size={18} strokeWidth={3} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom Feedback Banner & Next Button */}
      {isAnswered && (
        <div className={`kahoot-feedback-drawer ${selectedOption?.correct ? 'feedback-correct' : 'feedback-wrong'}`}>
          <div className="kahoot-feedback-info" role="status">
            <span className="kahoot-feedback-title">
              {selectedOption?.correct
                ? (de ? 'Richtig! Ausgezeichnet!' : 'Doğru Cevap! Harikasın!')
                : closeMode ? (de ? 'Schauen wir gemeinsam.' : 'Birlikte bakalım.') : (de ? 'Leider falsch!' : 'Yanlış Cevap!')}
            </span>
            <p className="kahoot-feedback-hint">
              {de ? currentQ.ruleHintDe : currentQ.ruleHintTr}
            </p>
          </div>

          {!selectedOption?.correct && onReviewRule && (
            <button type="button" className="activity-btn quiz-review"
              onClick={() => onReviewRule(currentQ.id <= 2 ? 0 : currentQ.id <= 6 ? 1 : currentQ.id <= 8 ? 2 : 3)}>
              {de ? 'Zur Regel' : 'Kurala dön'}
            </button>
          )}
          <button
            type="button"
            className={closeMode ? 'activity-btn activity-primary kahoot-next-btn' : 'kahoot-next-btn'}
            onClick={handleNext}
            autoFocus
          >
            <span>{currentIndex < 9 ? (de ? 'Nächste Frage' : 'Sonraki Soru') : (de ? 'Ergebnis sehen' : 'Sonuçları Gör')}</span>
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
