import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bug,
  CheckCircle2,
  Lightbulb,
  MessageSquarePlus,
  Paperclip,
  Send,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { sfx } from '../../utils/audioPlayer.js';
import '../styles/site-feedback-modal.css';

const FEEDBACK_EMAIL = 'hakansirints@gmail.com';
const FORMSUBMIT_AJAX_ENDPOINT = `https://formsubmit.co/ajax/${FEEDBACK_EMAIL}`;
const FORMSUBMIT_FILE_ENDPOINT = `https://formsubmit.co/${FEEDBACK_EMAIL}`;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const OPEN_FEEDBACK_EVENT = 'elifba:open-feedback';

export function openSiteFeedback() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_FEEDBACK_EVENT));
  }
}

export default function SiteFeedbackModal({
  open = false,
  path = '/',
  lang = 'tr',
  theme = 'aqua',
  onClose,
}) {
  const de = lang === 'de';
  const fileInputRef = useRef(null);
  const [type, setType] = useState('bug');
  const [message, setMessage] = useState('');
  const [sender, setSender] = useState('');
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sent, setSent] = useState(false);

  const clearFile = () => {
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetForm = () => {
    setType('bug');
    setMessage('');
    setSender('');
    clearFile();
    setErrorMsg('');
    setSent(false);
    setSubmitting(false);
  };

  const handleClose = () => {
    if (sent) resetForm();
    onClose?.();
  };

  const acceptFile = (incoming) => {
    if (!incoming) return;
    if (!incoming.type?.startsWith('image/')) {
      setErrorMsg(de ? 'Bitte wähle eine Bilddatei (PNG, JPG, WEBP).' : 'Lütfen bir görsel dosyası seç (PNG, JPG, WEBP).');
      return;
    }
    if (incoming.size > MAX_FILE_BYTES) {
      setErrorMsg(de ? 'Die Datei darf maximal 5 MB groß sein.' : 'Görsel boyutu en fazla 5 MB olabilir.');
      return;
    }
    setErrorMsg('');
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(incoming);
    setPreviewUrl(URL.createObjectURL(incoming));
  };

  useEffect(() => {
    if (!open || typeof document === 'undefined') return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    const onPaste = (e) => {
      if (sent) return;
      const item = Array.from(e.clipboardData?.items || []).find((i) =>
        i.type?.startsWith('image/')
      );
      if (item) {
        const pasted = item.getAsFile();
        if (pasted) acceptFile(pasted);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('paste', onPaste);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('paste', onPaste);
    };
  }, [open, sent, previewUrl]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!open || typeof document === 'undefined') return null;

  const viewportStr = `${window.innerWidth}×${window.innerHeight}`;
  const typeLabelTr = type === 'bug' ? 'Hata Bildirimi' : type === 'idea' ? 'Öneri / Fikir' : 'Teşekkür / Görüş';
  const typeLabelDe = type === 'bug' ? 'Fehlermeldung' : type === 'idea' ? 'Vorschlag / Idee' : 'Feedback / Lob';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = message.trim();
    if (!trimmed) {
      setErrorMsg(de ? 'Bitte gib eine Nachricht ein.' : 'Lütfen kısaca mesajını yaz.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const payloadFields = {
      _subject: `[Elif-Ba Bahçesi] ${typeLabelTr} · ${path}`,
      _template: 'table',
      _captcha: 'false',
      Tur: typeLabelTr,
      Mesaj: trimmed,
      Gonderen: sender.trim() || 'Belirtilmedi',
      Sayfa: `${window.location.origin}${window.location.pathname}#${path}`,
      Ekran: viewportStr,
      Dil: lang.toUpperCase(),
      Tema: theme,
    };

    try {
      if (!file) {
        // Text-only: FormSubmit official JSON AJAX endpoint (fast, 2-4s)
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), 18000);
        try {
          const res = await fetch(FORMSUBMIT_AJAX_ENDPOINT, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify(payloadFields),
            signal: controller.signal,
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
        } finally {
          window.clearTimeout(timer);
        }
      } else {
        // With screenshot: FormSubmit requires standard multipart POST (not /ajax/)
        // Submit into a hidden iframe so the page never navigates away.
        await new Promise((resolve, reject) => {
          const frameName = `sfb_target_${Date.now()}`;
          const iframe = document.createElement('iframe');
          iframe.name = frameName;
          iframe.style.display = 'none';
          document.body.appendChild(iframe);

          const form = document.createElement('form');
          form.method = 'POST';
          form.action = FORMSUBMIT_FILE_ENDPOINT;
          form.enctype = 'multipart/form-data';
          form.target = frameName;
          form.style.display = 'none';

          Object.entries(payloadFields).forEach(([k, v]) => {
            const input = document.createElement('input');
            input.type = 'hidden';
            input.name = k;
            input.value = v;
            form.appendChild(input);
          });

          const fileInput = document.createElement('input');
          fileInput.type = 'file';
          fileInput.name = 'attachment';
          const dt = new DataTransfer();
          dt.items.add(file);
          fileInput.files = dt.files;
          form.appendChild(fileInput);

          document.body.appendChild(form);

          let settled = false;
          const cleanup = () => {
            window.clearTimeout(timer);
            iframe.remove();
            form.remove();
          };
          const timer = window.setTimeout(() => {
            if (settled) return;
            settled = true;
            cleanup();
            reject(new Error('timeout'));
          }, 25000);

          iframe.addEventListener('load', () => {
            if (settled) return;
            settled = true;
            cleanup();
            resolve();
          });

          form.submit();
        });
      }

      sfx.playStar();
      setSent(true);
    } catch {
      setErrorMsg(
        de
          ? 'Senden fehlgeschlagen. Bitte prüfe deine Internetverbindung oder nutze den E-Mail-Link unten.'
          : 'Gönderilemedi. İnternet bağlantını kontrol edebilir veya aşağıdaki e-posta bağlantısıyla doğrudan gönderebilirsin.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const mailtoHref = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(
    `[Elif-Ba Bahçesi] ${de ? typeLabelDe : typeLabelTr} (${path})`
  )}&body=${encodeURIComponent(
    `${message}\n\n---\nSayfa: ${path}\nEkran: ${viewportStr}\nDil: ${lang.toUpperCase()}`
  )}`;

  return createPortal(
    <div
      className="sfb-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={de ? 'Feedback & Fehler melden' : 'Görüş ve hata bildir'}
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="sfb-modal">
        {sent ? (
          <div className="sfb-success">
            <div className="sfb-success-icon" aria-hidden="true">
              <CheckCircle2 size={36} />
            </div>
            <h2>{de ? 'Nachricht gesendet!' : 'Bildirimin Ulaştı!'}</h2>
            <p>
              {de
                ? 'Vielen Dank für dein Feedback. Deine Nachricht wurde erfolgreich übermittelt.'
                : 'Katkın için teşekkürler! Mesajın ve varsa ekran görüntün başarıyla iletildi.'}
            </p>
            <button type="button" className="sfb-submit-btn" onClick={handleClose}>
              {de ? 'Zurück zur Seite' : 'Siteye Dön'}
            </button>
          </div>
        ) : (
          <form className="sfb-form" onSubmit={handleSubmit}>
            <div className="sfb-head">
              <div className="sfb-head-title">
                <MessageSquarePlus size={19} aria-hidden="true" />
                <div>
                  <h2>{de ? 'Feedback & Fehler melden' : 'Görüş & Hata Bildir'}</h2>
                  <p>
                    {de
                      ? 'Teile einen Fehler oder eine Idee – gerne mit Screenshot.'
                      : 'Karşılaştığın bir sorunu veya fikrini ekran görüntüsüyle doğrudan ilet.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="sfb-close"
                onClick={handleClose}
                aria-label={de ? 'Schließen' : 'Kapat'}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="sfb-types" role="radiogroup" aria-label={de ? 'Kategorie' : 'Bildirim türü'}>
              <button
                type="button"
                role="radio"
                aria-checked={type === 'bug'}
                className={`sfb-type-chip ${type === 'bug' ? 'is-active' : ''}`}
                onClick={() => setType('bug')}
              >
                <Bug size={14} aria-hidden="true" />
                <span>{de ? 'Fehler' : 'Hata Bildir'}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={type === 'idea'}
                className={`sfb-type-chip ${type === 'idea' ? 'is-active' : ''}`}
                onClick={() => setType('idea')}
              >
                <Lightbulb size={14} aria-hidden="true" />
                <span>{de ? 'Idee' : 'Öneri / Fikir'}</span>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={type === 'praise'}
                className={`sfb-type-chip ${type === 'praise' ? 'is-active' : ''}`}
                onClick={() => setType('praise')}
              >
                <Star size={14} aria-hidden="true" />
                <span>{de ? 'Lob' : 'Teşekkür'}</span>
              </button>
            </div>

            <div className="sfb-field">
              <label htmlFor="sfb-message">{de ? 'Nachricht *' : 'Mesajın *'}</label>
              <textarea
                id="sfb-message"
                className="sfb-textarea"
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={
                  type === 'bug'
                    ? (de ? 'Welcher Fehler ist aufgetreten?' : 'Hangi sayfada ne sorun yaşadın? Kısaca yazabilirsin...')
                    : type === 'idea'
                      ? (de ? 'Welche Verbesserung wünschst du dir?' : 'Siteyi daha güzel yapacak fikrini paylaş...')
                      : (de ? 'Dein Feedback...' : 'Görüşlerini yazabilirsin...')
                }
              />
            </div>

            <div className="sfb-field">
              <span className="sfb-label-text">
                {de ? 'Screenshot (optional)' : 'Ekran Görüntüsü (İsteğe bağlı)'}
              </span>
              {previewUrl && file ? (
                <div className="sfb-preview">
                  <img src={previewUrl} alt={de ? 'Vorschau' : 'Ekran görüntüsü önizlemesi'} />
                  <div className="sfb-preview-meta">
                    <strong>{file.name || 'ekran-goruntusu.png'}</strong>
                    <span>{Math.max(1, Math.round(file.size / 1024))} KB</span>
                  </div>
                  <button
                    type="button"
                    className="sfb-remove-img"
                    onClick={clearFile}
                    aria-label={de ? 'Entfernen' : 'Görseli kaldır'}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <label
                  className={`sfb-dropzone ${dragActive ? 'is-drag' : ''}`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    acceptFile(e.dataTransfer?.files?.[0]);
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => acceptFile(e.target.files?.[0])}
                  />
                  <Paperclip size={16} aria-hidden="true" />
                  <strong>
                    {de
                      ? 'Bild wählen, hierher ziehen oder mit Strg+V einfügen'
                      : 'Görsel seç, sürükle-bırak veya Ctrl+V ile yapıştır'}
                  </strong>
                  <span>PNG, JPG, WEBP · {de ? 'Max. 5 MB' : 'Maks. 5 MB'}</span>
                </label>
              )}
            </div>

            <div className="sfb-field">
              <label htmlFor="sfb-sender">
                {de ? 'Name oder E-Mail (optional)' : 'Adın veya E-postan (İsteğe bağlı)'}
              </label>
              <input
                id="sfb-sender"
                type="text"
                className="sfb-input"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder={de ? 'Falls wir dir antworten sollen' : 'Geri dönüş istersen yazabilirsin'}
              />
            </div>

            <div className="sfb-context">
              <span>{de ? 'Automatisch:' : 'Otomatik:'}</span>
              <span>{path}</span>
              <span>·</span>
              <span>{viewportStr}</span>
              <span>·</span>
              <span>{lang.toUpperCase()}</span>
            </div>

            {errorMsg && (
              <div className="sfb-error" role="alert">
                <span>{errorMsg}</span>
                <a href={mailtoHref}>{de ? 'Per E-Mail-App senden' : 'E-posta uygulamasıyla gönder'}</a>
              </div>
            )}

            <div className="sfb-footer">
              <button type="button" className="sfb-cancel-btn" onClick={handleClose}>
                {de ? 'Abbrechen' : 'İptal'}
              </button>
              <button type="submit" className="sfb-submit-btn" disabled={submitting}>
                <Send size={14} aria-hidden="true" />
                <span>
                  {submitting
                    ? (de ? 'Wird gesendet…' : 'Gönderiliyor…')
                    : (de ? 'Absenden' : 'Gönder')}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
