'use client';

import { FormEvent, useId, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import {
  NEWSLETTER_TOPICS,
  subscribe,
  validateSignup,
  type NewsletterTopic,
} from '@/lib/newsletter/api';
import { appSettingsUrl } from './app-url';

/**
 * Anmeldung zum Newsletter mit Double-Opt-in (die API schickt die
 * Bestaetigungsmail).
 *
 * Kein eigenes Einwilligungs-Haekchen: Die Themen sind die Einwilligung —
 * nichts ist vorausgewaehlt, mindestens eins muss man selbst anhaken, und
 * der Einwilligungstext steht direkt ueber dem Knopf. Ein zusaetzliches
 * „Ich willige ein“ wuerde dasselbe ein zweites Mal abfragen. Nachweis ist
 * der Klick in der Bestaetigungsmail.
 *
 * Die Erfolgsmeldung ist fuer jede Adresse dieselbe — ob neu, schon
 * angemeldet oder mit Konto, verraet die Seite nicht. Spam-Schutz wie beim
 * Feedback-Formular: unsichtbares Feld und Zeit zwischen Laden und Absenden.
 */
export function NewsletterForm({ variant = 'page' }: { variant?: 'page' | 'compact' }) {
  const t = useTranslations('newsletter');
  const locale = useLocale();
  const id = useId();

  const [startedAt] = useState(() => Date.now());
  const [email, setEmail] = useState('');
  const [topics, setTopics] = useState<NewsletterTopic[]>([]);
  const [honig, setHonig] = useState('');
  const [fehler, setFehler] = useState<{ email?: string; topics?: string }>({});
  const [zustand, setZustand] = useState<'idle' | 'sendet' | 'fertig'>('idle');
  const [apiFehler, setApiFehler] = useState<string | null>(null);

  const umschalten = (topic: NewsletterTopic, an: boolean) =>
    setTopics((prev) => (an ? [...prev, topic] : prev.filter((x) => x !== topic)));

  const absenden = async (e: FormEvent) => {
    e.preventDefault();
    setApiFehler(null);
    const errs = validateSignup({ email, topics });
    setFehler({
      email:
        errs.email === 'required'
          ? t('errors.emailRequired')
          : errs.email === 'invalid'
            ? t('errors.emailInvalid')
            : undefined,
      topics: errs.topics ? t('errors.topicsRequired') : undefined,
    });
    if (errs.email || errs.topics) return;

    setZustand('sendet');
    const ergebnis = await subscribe({ email, topics, locale, website: honig, startedAt });
    if (ergebnis.ok) {
      setZustand('fertig');
      return;
    }
    setZustand('idle');
    setApiFehler(ergebnis.error === 'rateLimit' ? t('errors.rateLimit') : t('errors.generic'));
  };

  if (zustand === 'fertig') {
    return (
      <div className="feedback__done newsletter__done" role="status" data-testid="newsletter-done">
        <span className="feedback__done-icon" aria-hidden="true">
          ✓
        </span>
        <h2 className="feedback__done-title">{t('successTitle')}</h2>
        <p className="feedback__done-text">{t('successBody')}</p>
      </div>
    );
  }

  const compact = variant === 'compact';

  return (
    <form
      className={`feedback__form newsletter__form${compact ? ' newsletter__form--compact' : ''}`}
      onSubmit={absenden}
      noValidate
      data-testid="newsletter-form"
    >
      <fieldset className="feedback__kinds" aria-describedby={fehler.topics ? `${id}-topics-err` : undefined}>
        <legend className="field__label">{t('topicsLabel')}</legend>
        <div className="newsletter__topics">
          {NEWSLETTER_TOPICS.map((topic) => {
            const an = topics.includes(topic);
            return (
              <label key={topic} className={`newsletter__topic${an ? ' is-active' : ''}`}>
                <input
                  type="checkbox"
                  name="topics"
                  value={topic}
                  checked={an}
                  onChange={(e) => umschalten(topic, e.target.checked)}
                />
                <span className="newsletter__topic-text">
                  <span className="feedback__kind-title">{t(`topics.${topic}.title`)}</span>
                  {!compact && <span className="feedback__kind-hint">{t(`topics.${topic}.hint`)}</span>}
                </span>
              </label>
            );
          })}
        </div>
        {fehler.topics && (
          <span id={`${id}-topics-err`} className="field__error">
            {fehler.topics}
          </span>
        )}
      </fieldset>

      <div className={`field ${fehler.email ? 'field--error' : ''}`}>
        <label className="field__label" htmlFor={`${id}-email`}>
          {t('email')}
        </label>
        <input
          id={`${id}-email`}
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          maxLength={254}
          aria-invalid={fehler.email ? true : undefined}
        />
        {fehler.email && <span className="field__error">{fehler.email}</span>}
      </div>

      {/* Für Menschen unsichtbar; wer hier etwas einträgt, ist keiner. */}
      <div className="feedback__trap" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Website</label>
        <input
          id={`${id}-website`}
          tabIndex={-1}
          autoComplete="off"
          value={honig}
          onChange={(e) => setHonig(e.target.value)}
        />
      </div>

      <p className="newsletter__consent">
        {t.rich('consent', {
          privacy: (chunks) => <Link href="/datenschutz">{chunks}</Link>,
        })}
      </p>

      {apiFehler && (
        <p className="feedback__error" role="alert">
          {apiFehler}
        </p>
      )}

      <div className="newsletter__actions">
        <button type="submit" className="btn btn--primary btn--lg" disabled={zustand === 'sendet'}>
          {zustand === 'sendet' ? '…' : t('submit')}
        </button>
      </div>

      {!compact && (
        <p className="newsletter__account">
          {t.rich('account', {
            app: (chunks) => <a href={appSettingsUrl()}>{chunks}</a>,
          })}
        </p>
      )}
    </form>
  );
}
