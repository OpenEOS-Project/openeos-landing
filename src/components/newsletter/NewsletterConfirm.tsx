'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { confirm, manageHref, readToken, type NewsletterTopic } from '@/lib/newsletter/api';

type State =
  | { kind: 'loading' }
  | { kind: 'done'; topics: NewsletterTopic[]; manageToken: string }
  | { kind: 'invalid' }
  | { kind: 'error' };

/**
 * Bestaetigungslink aus der Mail (Double-Opt-in). Bestaetigt wird erst im
 * Browser per POST — Vorschau-Abrufe von Mailprogrammen und Virenscannern
 * (GET ohne JavaScript) bestaetigen so nichts.
 */
export function NewsletterConfirm() {
  const t = useTranslations('newsletter');
  const params = useSearchParams();
  const token = readToken(params.get('token'));
  const [state, setState] = useState<State>(() => (token ? { kind: 'loading' } : { kind: 'invalid' }));
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    confirm(token).then((r) => {
      if (r.ok) setState({ kind: 'done', topics: r.data.topics, manageToken: r.data.manageToken });
      else setState({ kind: r.error === 'invalidToken' || r.error === 'validation' ? 'invalid' : 'error' });
    });
  }, [token]);

  if (state.kind === 'loading') {
    return (
      <p className="newsletter__status" role="status">
        {t('confirm.loading')}
      </p>
    );
  }

  if (state.kind === 'done') {
    return (
      <div className="feedback__done newsletter__done" role="status" data-testid="newsletter-confirmed">
        <span className="feedback__done-icon" aria-hidden="true">
          ✓
        </span>
        <h2 className="feedback__done-title">{t('confirm.doneTitle')}</h2>
        <p className="feedback__done-text">{t('confirm.doneBody')}</p>
        <ul className="newsletter__list">
          {state.topics.map((topic) => (
            <li key={topic}>{t(`topics.${topic}.title`)}</li>
          ))}
        </ul>
        <Link href={manageHref(state.manageToken)} className="newsletter__link">
          {t('confirm.manage')}
        </Link>
      </div>
    );
  }

  return (
    <div className="newsletter__problem" role="alert" data-testid="newsletter-invalid">
      <h2 className="feedback__done-title">
        {state.kind === 'invalid' ? t('confirm.invalidTitle') : t('errors.generic')}
      </h2>
      {state.kind === 'invalid' && <p className="feedback__done-text">{t('confirm.invalidBody')}</p>}
      <Link href="/newsletter" className="btn btn--primary btn--lg">
        {t('confirm.again')}
      </Link>
    </div>
  );
}
