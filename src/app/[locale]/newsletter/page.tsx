import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { pageMetadata } from '@/lib/site';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { NewsletterForm } from '@/components/newsletter/NewsletterForm';

/* Newsletter ohne Konto: Themen waehlen, Double-Opt-in per Mail.
   Wer ein Konto hat, waehlt die Themen auch in der App. */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'newsletter' });
  return pageMetadata({
    locale,
    path: '/newsletter',
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

export default async function NewsletterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('newsletter');

  return (
    <>
      <Header />
      <main className="feedback newsletter">
        <div className="feedback__inner page-wrap">
          <header className="section-head">
            <h1 className="section-title">
              {t('titleL1')} <span className="u-accent">{t('titleL2')}</span>
            </h1>
            <p className="section-sub">{t('sub')}</p>
          </header>

          <NewsletterForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
