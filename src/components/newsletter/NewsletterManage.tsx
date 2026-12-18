'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import {
  anySubscribed,
  getSubscription,
  readToken,
  readTopicParam,
  topicStates,
  unsubscribe,
  type NewsletterTopic,
  type TopicState,
} from '@/lib/newsletter/api';
import { appSettingsUrl } from './app-url';

type State =
  | { kind: 'loading' }
  | { kind: 'ready'; accountKind: 'account' | 'subscriber'; topics: TopicState[] }
  | { kind: 'invalid' }
  | { kind: 'error' };

/**
 * Abmeldelink aus Newsletter-Mails: je Thema abbestellen oder alle. Auch
 * hier erst auf Klick — der Abruf der Seite allein aendert nichts. (Die
 * Ein-Klick-Abmeldung nach RFC 8058 geht direkt an die API.)
 */
export function NewsletterManage() {
  const t = useTranslations('newsletter');
  const params = useSearchParams();
  const token = readToken(params.get('token'));
  const highlight = readTopicParam(params.get('topic'));

  const [state, setState] = useState<State>(() => (token ? { kind: 'loading' } : { kind: 'invalid' }));
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<NewsletterTopic | 'all' | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    getSubscription(token).then((r) => {
      if (r.ok) {
        setState({ kind: 'ready', accountKind: r.data.kind, topics: topicStates(r.data.topics) });
      } else {
        setState({ kind: r.error === 'invalidToken' || r.error === 'validation' ? 'invalid' : 'error' });
      }
    });
  }, [token]);

  const abbestellen = async (topic: NewsletterTopic | 'all') => {
    if (!token) return;
    setBusy(true);
    setFehler(null);
    const r = await unsubscribe(token, topic === 'all' ? undefined : [topic]);
    setBusy(false);
    if (r.ok) {
      setState((prev) =>
        prev.kind === 'ready' ? { ...prev, topics: topicStates(r.data.topics) } : prev,
      );
      setDone(topic);
    } else if (r.error === 'invalidToken') {
      setState({ kind: 'invalid' });
    } else {
      setFehler(r.error === 'rateLimit' ? t('errors.rateLimit') : t('errors.generic'));
    }
  };

  if (state.kind === 'loading') {
    return (
      <p className="newsletter__status" role="status">
        {t('manage.loading')}
      </p>
    );
  }

  if (state.kind !== 'ready') {
    return (
      <div className="newsletter__problem" role="alert" data-testid="newsletter-invalid">
        <h2 className="feedback__done-title">
          {state.kind === 'invalid' ? t('manage.invalidTitle') : t('errors.generic')}
        </h2>
        {state.kind === 'invalid' && <p className="feedback__done-text">{t('manage.invalidBody')}</p>}
        <Link href="/" className="btn btn--primary btn--lg">
          {t('manage.back')}
        </Link>
      </div>
    );
  }

  const irgendwas = anySubscribed(state.topics);

  return (
    <div className="newsletter__manage" data-testid="newsletter-manage">
      {done && done !== 'all' && irgendwas && (
        <p className="newsletter__notice" role="status">
          {t('manage.doneTopic', { topic: t(`topics.${done}.title`) })}
        </p>
      )}
      {!irgendwas && (
        <div className="newsletter__notice newsletter__notice--final" role="status" data-testid="newsletter-none-left">
          <p>
            <strong>{t('manage.noneLeft')}</strong>
          </p>
          <p>{t('manage.noneLeftHint')}</p>
        </div>
      )}

      <ul className="newsletter__rows">
        {state.topics.map(({ topic, subscribed }) => (
          <li
            key={topic}
            className={`newsletter__row${highlight === topic ? ' is-highlight' : ''}`}
            data-topic={topic}
          >
            <div className="newsletter__row-text">
              <span className="feedback__kind-title">{t(`topics.${topic}.title`)}</span>
              <span className="feedback__kind-hint">{t(`topics.${topic}.hint`)}</span>
              {highlight === topic && <span className="newsletter__row-flag">{t('manage.fromLink')}</span>}
            </div>
            {subscribed ? (
              <button
                type="button"
                className="btn btn--ghost newsletter__row-btn"
                disabled={busy}
                onClick={() => abbestellen(topic)}
              >
                {t('manage.unsubscribe')}
              </button>
            ) : (
              <span className="newsletter__row-state">{t('manage.notSubscribed')}</span>
            )}
          </li>
        ))}
      </ul>

      {fehler && (
        <p className="feedback__error" role="alert">
          {fehler}
        </p>
      )}

      {irgendwas && (
        <div className="newsletter__actions">
          <button
            type="button"
            className="btn btn--primary btn--lg"
            disabled={busy}
            onClick={() => abbestellen('all')}
          >
            {t('manage.unsubscribeAll')}
          </button>
        </div>
      )}

      <p className="newsletter__account">
        {state.accountKind === 'account' ? (
          t.rich('manage.account', { app: (chunks) => <a href={appSettingsUrl()}>{chunks}</a> })
        ) : (
          <Link href="/newsletter">{t('manage.resubscribe')}</Link>
        )}
      </p>
    </div>
  );
}
