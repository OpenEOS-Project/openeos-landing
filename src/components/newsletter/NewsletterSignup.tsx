import { useTranslations } from 'next-intl';

import { NewsletterForm } from './NewsletterForm';

/**
 * Kompakte Anmeldung am Ende der Ratgeber-Artikel. Der Rahmen ist
 * statisch, nur das Formular laeuft im Browser — die Artikel bleiben
 * statisch gebaut.
 */
export function NewsletterSignup() {
  const t = useTranslations('newsletter.compact');
  return (
    <aside className="feedback newsletter-box" aria-labelledby="newsletter-box-title">
      <h2 id="newsletter-box-title" className="newsletter-box__title">
        {t('title')}
      </h2>
      <p className="newsletter-box__text">{t('text')}</p>
      <NewsletterForm variant="compact" />
    </aside>
  );
}
