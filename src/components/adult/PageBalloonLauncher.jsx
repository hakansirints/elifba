import React from 'react';
import { Home, Volume2, Copy, Trophy, Layers, Puzzle, Cloud } from 'lucide-react';
import { sfx } from '../../utils/audioPlayer';
import '../../styles/page14-launchers.css';

function SquirrelBadgeIcon({ size = 26 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <ellipse cx="10.5" cy="9" rx="3.2" ry="4.4" transform="rotate(-12 10.5 9)" fill="#FFFFFF" />
      <ellipse cx="21.5" cy="9" rx="3.2" ry="4.4" transform="rotate(12 21.5 9)" fill="#FFFFFF" />
      <ellipse cx="16" cy="17.5" rx="10" ry="8.5" fill="#FFFFFF" />
      <circle cx="12.5" cy="16.2" r="1.6" fill="#B45309" />
      <circle cx="19.5" cy="16.2" r="1.6" fill="#B45309" />
      <ellipse cx="16" cy="19.2" rx="1.8" ry="1.2" fill="#92400E" />
      <path d="M13.5 21.6 Q16 23.6 18.5 21.6" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

const PAGE14_LAUNCHER_META = {
  home: {
    Icon: Home,
    titleTr: 'Anasayfa',
    titleDe: 'Startseite',
    actionTr: 'Anasayfaya dön',
    actionDe: 'Zur Startseite',
    sound: 'star',
  },
  squirrel: {
    Icon: SquirrelBadgeIcon,
    titleTr: 'Sincap Harf Avı',
    titleDe: 'Eichhörnchen-Jagd',
    actionTr: 'Oyunu başlat',
    actionDe: 'Spiel starten',
    sound: 'pop',
  },
  makhraj: {
    Icon: Volume2,
    titleTr: 'Mahreç & Telaffuz',
    titleDe: 'Aussprache & Mahradsch',
    actionTr: 'Atölyeyi başlat',
    actionDe: 'Werkstatt starten',
    sound: 'star',
  },
  pairs: {
    Icon: Copy,
    titleTr: 'Eşini Bul',
    titleDe: 'Paare finden',
    actionTr: 'Oyunu başlat',
    actionDe: 'Spiel starten',
    sound: 'star',
  },
  kunut_ladder: {
    Icon: Layers,
    titleTr: 'Yankı Merdiveni (Kunût)',
    titleDe: 'Echo-Treppe (Qunût)',
    actionTr: 'Ezber stüdyosunu aç',
    actionDe: 'Lernstudio öffnen',
    sound: 'none',
  },
  kunut_train: {
    Icon: Puzzle,
    titleTr: 'Dua Treni (Kunût)',
    titleDe: 'Bittgebet-Zug (Qunût)',
    actionTr: 'Sıralama oyununu aç',
    actionDe: 'Sortierspiel öffnen',
    sound: 'none',
  },
  kunut_eraser: {
    Icon: Cloud,
    titleTr: 'Sihirli Silgi (Kunût)',
    titleDe: 'Zauberradierer (Qunût)',
    actionTr: 'Ezber testini aç',
    actionDe: 'Auswendig-Modus öffnen',
    sound: 'none',
  },
};

function ActivityLauncher({ activity, lang = 'tr', disabled = false, onLaunch }) {
  const de = lang === 'de';
  const meta = PAGE14_LAUNCHER_META[activity] || PAGE14_LAUNCHER_META.squirrel;
  const title = de ? meta.titleDe : meta.titleTr;
  const label = `${title}: ${de ? meta.actionDe : meta.actionTr}`;
  const Icon = meta.Icon;

  return (
    <button
      type="button"
      className={`page14-activity-button page14-activity-${activity}`}
      aria-label={label}
      title={title}
      disabled={disabled}
      onPointerDown={event => event.stopPropagation()}
      onPointerUp={event => event.stopPropagation()}
      onClick={event => {
        event.stopPropagation();
        if (disabled) return;
        if (activity === 'home' || activity === 'pairs') sfx.playStar();
        onLaunch?.();
      }}
    >
      <span className="page14-glass-icon"><Icon size={26} strokeWidth={2} aria-hidden="true" /></span>
      <span className="page14-activity-tooltip" aria-hidden="true">{title}</span>
    </button>
  );
}

export function PageHomeLauncher(props) {
  return <ActivityLauncher {...props} activity="home" />;
}

export function PageSquirrelLauncher(props) {
  return <ActivityLauncher {...props} activity="squirrel" />;
}

export function PageMakhrajLauncher(props) {
  return <ActivityLauncher {...props} activity="makhraj" />;
}

export function PagePairsLauncher(props) {
  return <ActivityLauncher {...props} activity="pairs" />;
}

export default function Page14ActivityLaunchers({
  lang = 'tr',
  pageWidth = 320,
  disabled = false,
  onGoHome,
  onLaunchSquirrel,
  onLaunchMakhraj,
  onLaunchPairs,
}) {
  const de = lang === 'de';
  // The source page's inner frame starts at x=148 in its 1281px artwork.
  const marginWidth = pageWidth * 148 / 1281;
  const railWidth = marginWidth * .78;
  const sizeFactor = .75;
  return (
    <div
      className="page14-activity-launchers"
      style={{
        '--launcher-size-factor': sizeFactor,
        '--page14-mobile-scale': railWidth / 64,
        '--page14-mobile-inset': `${(marginWidth - railWidth * sizeFactor) / 2}px`,
      }}
      role="region"
      aria-label={de ? 'Seitenaktivitäten' : 'Sayfa etkinlikleri'}
    >
      <div className="page14-controls-glass">
        {onGoHome && <PageHomeLauncher lang={lang} disabled={disabled} onLaunch={onGoHome} />}
        <PageSquirrelLauncher lang={lang} disabled={disabled} onLaunch={onLaunchSquirrel} />
        <PageMakhrajLauncher lang={lang} disabled={disabled} onLaunch={onLaunchMakhraj} />
        <PagePairsLauncher lang={lang} disabled={disabled} onLaunch={onLaunchPairs} />
      </div>
    </div>
  );
}

export function Page53ActivityLaunchers({
  lang = 'tr',
  pageWidth = 320,
  disabled = false,
  onGoHome,
  onLaunchLadder,
  onLaunchTrain,
  onLaunchEraser,
}) {
  const de = lang === 'de';
  const marginWidth = pageWidth * 148 / 1281;
  const railWidth = marginWidth * .78;
  const sizeFactor = .75;
  return (
    <div
      className="page14-activity-launchers page53-activity-launchers"
      style={{
        '--launcher-size-factor': sizeFactor,
        '--page14-mobile-scale': railWidth / 64,
        '--page14-mobile-inset': `${(marginWidth - railWidth * sizeFactor) / 2}px`,
      }}
      role="region"
      aria-label={de ? 'Qunût-Lernstudio' : 'Kunût ezber etkinlikleri'}
    >
      <div className="page14-controls-glass">
        {onGoHome && <PageHomeLauncher lang={lang} disabled={disabled} onLaunch={onGoHome} />}
        <ActivityLauncher activity="kunut_ladder" lang={lang} disabled={disabled} onLaunch={onLaunchLadder} />
        <ActivityLauncher activity="kunut_train" lang={lang} disabled={disabled} onLaunch={onLaunchTrain} />
        <ActivityLauncher activity="kunut_eraser" lang={lang} disabled={disabled} onLaunch={onLaunchEraser} />
      </div>
    </div>
  );
}

export function PageHomeOnlyLauncher({ lang = 'tr', pageWidth = 320, disabled = false, onGoHome }) {
  const de = lang === 'de';
  const marginWidth = pageWidth * 148 / 1281;
  const railWidth = marginWidth * .78;
  const sizeFactor = .75;
  return (
    <div
      className="page14-activity-launchers page-home-only-launchers"
      style={{
        '--launcher-size-factor': sizeFactor,
        '--page14-mobile-scale': railWidth / 64,
        '--page14-mobile-inset': `${(marginWidth - railWidth * sizeFactor) / 2}px`,
      }}
      role="region"
      aria-label={de ? 'Startseite' : 'Anasayfa'}
    >
      <div className="page14-controls-glass">
        <PageHomeLauncher lang={lang} disabled={disabled} onLaunch={onGoHome} />
      </div>
    </div>
  );
}

/**
 * Sayfa 15 Kenar Etkinlik Başlatıcısı (10 Soruluk Harf Testi)
 */
export function Page15ActivityLaunchers({ lang = 'tr', pageWidth = 320, disabled = false, onGoHome, onLaunchQuiz }) {
  const de = lang === 'de';
  const marginWidth = pageWidth * 148 / 1281;
  const railWidth = marginWidth * .78;
  const sizeFactor = .75;
  const title = de ? 'Buchstaben-Quiz (10 Fragen)' : 'Harf Testi (10 Soru)';
  const label = `${title}: ${de ? 'Quiz starten' : 'Yarışmayı başlat'}`;

  return (
    <div
      className="page14-activity-launchers page15-activity-launchers"
      style={{
        '--launcher-size-factor': sizeFactor,
        '--page14-mobile-scale': railWidth / 64,
        '--page14-mobile-inset': `${(marginWidth - railWidth * sizeFactor) / 2}px`,
      }}
      role="region"
      aria-label={de ? 'Seitenaktivitäten' : 'Sayfa etkinlikleri'}
    >
      <div className="page14-controls-glass">
        {onGoHome && <PageHomeLauncher lang={lang} disabled={disabled} onLaunch={onGoHome} />}
        <button
          type="button"
          className="page14-activity-button page15-activity-quiz"
          aria-label={label}
          title={title}
          disabled={disabled}
          onPointerDown={event => event.stopPropagation()}
          onPointerUp={event => event.stopPropagation()}
          onClick={event => {
            event.stopPropagation();
            if (disabled) return;
            sfx.playStar();
            onLaunchQuiz?.();
          }}
        >
          <span className="page14-glass-icon">
            <Trophy size={26} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="page14-activity-tooltip" aria-hidden="true">{title}</span>
        </button>
      </div>
    </div>
  );
}
