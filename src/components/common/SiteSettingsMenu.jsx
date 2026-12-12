import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BookOpen,
  CircleHelp,
  Focus,
  Keyboard,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { FlagDE, FlagTR } from './CountryFlags.jsx';
import { sfx } from '../../utils/audioPlayer.js';
import { THEMES, isDarkTheme } from '../../utils/themes.js';
import '../../styles/site-settings-menu.css';

export default function SiteSettingsMenu({
  lang = 'tr',
  theme = 'aqua',
  effects = true,
  fullscreen = false,
  focus = false,
  fontSize = null,
  onLangChange,
  onThemeChange,
  onEffectsChange,
  onToggleFullscreen,
  onToggleFocus,
  onOpenGuide,
  onOpenShortcuts,
  ebookHref,
}) {
  const de = lang === 'de';
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState(null);
  const btnRef = useRef(null);
  const popRef = useRef(null);

  const computeCoords = () => {
    if (typeof window === 'undefined' || !btnRef.current) return null;
    const vw = window.innerWidth;
    if (vw <= 600) {
      return { mobile: true };
    }
    const rect = btnRef.current.getBoundingClientRect();
    const popW = 258;
    const left = Math.max(12, Math.min(rect.right - popW, vw - popW - 12));
    const top = Math.min(rect.bottom + 8, window.innerHeight - 460);
    return { mobile: false, top: Math.max(12, top), left };
  };

  const toggleOpen = () => {
    setOpen(prev => {
      const next = !prev;
      if (next) setCoords(computeCoords());
      return next;
    });
  };

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (e) => {
      if (
        btnRef.current?.contains(e.target) ||
        popRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onResize = () => setCoords(computeCoords());
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const popoverNode = open && typeof document !== 'undefined' ? createPortal(
    <>
      {coords?.mobile && (
        <div
          className="ssm-mobile-scrim"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      )}
      <div
        ref={popRef}
        className={`site-settings-popover ${coords?.mobile ? 'is-mobile' : ''} ${isDarkTheme(theme) ? 'is-dark' : ''}`}
        style={coords && !coords.mobile ? { top: `${coords.top}px`, left: `${coords.left}px` } : undefined}
        role="menu"
        aria-label={de ? 'Einstellungen' : 'Ayarlar menüsü'}
      >
        {onLangChange && (
          <div className="ssm-section">
            <span className="ssm-label">{de ? 'Sprache' : 'Dil'}</span>
            <div className="ssm-row">
              <button
                type="button"
                className={`ssm-chip ${lang === 'tr' ? 'is-active' : ''}`}
                aria-pressed={lang === 'tr'}
                onClick={() => onLangChange('tr')}
              >
                <FlagTR circle size={16} />
                <span>Türkçe</span>
              </button>
              <button
                type="button"
                className={`ssm-chip ${lang === 'de' ? 'is-active' : ''}`}
                aria-pressed={lang === 'de'}
                onClick={() => onLangChange('de')}
              >
                <FlagDE circle size={16} />
                <span>Deutsch</span>
              </button>
            </div>
          </div>
        )}

        {onThemeChange && (
          <>
            <div className="ssm-section">
              <span className="ssm-label">{de ? 'Tag-Farben' : 'Gündüz Temaları'}</span>
              <div className="ssm-theme-grid">
                {THEMES.filter((t) => !t.isDark).map((t) => {
                  const active = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`ssm-chip ssm-theme-chip ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => onThemeChange(t.id)}
                    >
                      <span
                        className="ssm-swatch"
                        style={{ background: t.swatch }}
                        aria-hidden="true"
                      />
                      <span>{de ? t.de : t.tr}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="ssm-section">
              <span className="ssm-label">{de ? 'Nacht-Farben' : 'Gece Temaları'}</span>
              <div className="ssm-theme-grid">
                {THEMES.filter((t) => t.isDark).map((t) => {
                  const active = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`ssm-chip ssm-theme-chip ${active ? 'is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => onThemeChange(t.id)}
                    >
                      <span
                        className="ssm-swatch"
                        style={{ background: t.swatch }}
                        aria-hidden="true"
                      />
                      <span>{de ? t.de : t.tr}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {fontSize && (
          <div className="ssm-section">
            <span className="ssm-label">
              {fontSize.label || (de ? 'Schriftgröße' : 'Yazı Boyutu')}
            </span>
            <div className={fontSize.onReset ? 'ssm-row ssm-row-font' : 'ssm-row'}>
              <button
                type="button"
                className="ssm-chip"
                onClick={fontSize.onDecrease}
                disabled={fontSize.canDecrease === false}
                aria-label={de ? 'Verkleinern' : 'Yazıyı küçült'}
                title={de ? 'Verkleinern' : 'Yazıyı küçült'}
              >
                <span>A−</span>
              </button>
              {fontSize.onReset && (
                <button
                  type="button"
                  className="ssm-chip ssm-chip-icon"
                  onClick={fontSize.onReset}
                  disabled={fontSize.canReset === false}
                  aria-label={de ? 'Standardgröße' : 'Varsayılan boyuta dön'}
                  title={de ? 'Standardgröße' : 'Varsayılan boyuta dön'}
                >
                  <RotateCcw size={14} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                className="ssm-chip"
                onClick={fontSize.onIncrease}
                disabled={fontSize.canIncrease === false}
                aria-label={de ? 'Vergrößern' : 'Yazıyı büyüt'}
                title={de ? 'Vergrößern' : 'Yazıyı büyüt'}
              >
                <span>A+</span>
              </button>
            </div>
          </div>
        )}

        <div className="ssm-divider" />

        {onEffectsChange && (
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={effects}
            className="ssm-item"
            onClick={() => {
              const next = !effects;
              sfx.enabled = next;
              onEffectsChange(next);
            }}
          >
            <span className="ssm-item-left">
              {effects ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
              <span>{de ? 'Klick- & Spielklänge' : 'Etkileşim Sesleri'}</span>
            </span>
            <span className={`ssm-status-pill ${effects ? 'is-on' : ''}`}>
              {effects ? (de ? 'An' : 'Açık') : (de ? 'Aus' : 'Kapalı')}
            </span>
          </button>
        )}

        {onToggleFullscreen && (
          <button
            type="button"
            role="menuitem"
            className="ssm-item"
            onClick={() => {
              onToggleFullscreen();
              setOpen(false);
            }}
          >
            <span className="ssm-item-left">
              {fullscreen ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}
              <span>{fullscreen ? (de ? 'Vollbild verlassen' : 'Tam Ekrandan Çık') : (de ? 'Vollbild' : 'Tam Ekran')}</span>
            </span>
          </button>
        )}

        {onToggleFocus && (
          <button
            type="button"
            role="menuitem"
            className={`ssm-item ${focus ? 'is-active' : ''}`}
            onClick={() => {
              onToggleFocus();
              setOpen(false);
            }}
          >
            <span className="ssm-item-left">
              <Focus size={16} aria-hidden="true" />
              <span>{focus ? (de ? 'Fokus beenden' : 'Odak Modundan Çık') : (de ? 'Fokusmodus' : 'Odak Modu')}</span>
            </span>
          </button>
        )}

        {onOpenGuide && (
          <button
            type="button"
            role="menuitem"
            className="ssm-item"
            onClick={() => {
              setOpen(false);
              onOpenGuide();
            }}
          >
            <span className="ssm-item-left">
              <CircleHelp size={16} aria-hidden="true" />
              <span>{de ? 'Hilfe & Anleitung' : 'Yardım & Kılavuz'}</span>
            </span>
          </button>
        )}

        {onOpenShortcuts && (
          <button
            type="button"
            role="menuitem"
            className="ssm-item"
            onClick={() => {
              setOpen(false);
              onOpenShortcuts();
            }}
          >
            <span className="ssm-item-left">
              <Keyboard size={16} aria-hidden="true" />
              <span>{de ? 'Tastenkürzel (?)' : 'Klavye Kısayolları (?)'}</span>
            </span>
          </button>
        )}

        {ebookHref && (
          <>
            <div className="ssm-divider" />
            <a
              href={ebookHref}
              target="_blank"
              rel="noopener noreferrer"
              role="menuitem"
              className="ssm-item"
              onClick={() => setOpen(false)}
            >
              <span className="ssm-item-left">
                <BookOpen size={16} aria-hidden="true" />
                <span>{de ? 'Zur E-Buch-Ansicht' : 'E-Kitap Sürümüne Geç'}</span>
              </span>
            </a>
          </>
        )}
      </div>
    </>,
    document.body
  ) : null;

  return (
    <div className="site-settings-wrap">
      <button
        ref={btnRef}
        type="button"
        className="site-settings-btn"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={de ? 'Einstellungen' : 'Ayarlar'}
        title={de ? 'Einstellungen' : 'Ayarlar'}
        onClick={toggleOpen}
      >
        <Settings size={16} aria-hidden="true" />
        <span>{de ? 'Menü' : 'Ayarlar'}</span>
      </button>
      {popoverNode}
    </div>
  );
}
