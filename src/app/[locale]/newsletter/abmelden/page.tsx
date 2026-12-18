import type { Metadata } from 'next';
import { Suspense } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { pageMetadata } from '@/lib/site';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { NewsletterManage } from '@/components/newsletter/NewsletterManage';

/* Ziel eines Links aus Newsletter-Mails. Der Token steht in der Adresse
   und wird erst im Browser gelesen — die Seite selbst bleibt statisch und
   gehoert nicht in Suchmaschinen. */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'newsletter.manage' });
  const meta = await pageMetadata({ locale, path: '/newsletter/abmelden', title: t('metaTitle') });
  meta.robots = { index: false, follow: false };
  /* Keine Referrer-Weitergabe: die Adresse enthaelt den Token. */
  meta.referrer = 'no-referrer';
  return meta;
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('newsletter.manage');

  return (
    <>
      <Header />
      <main className="feedback newsletter">
        <div className="feedback__inner page-wrap">
          <header className="section-head">
            <h1 className="section-title">{t('title')}</h1>
            <p className="section-sub">{t('sub')}</p>
          </header>
          <Suspense fallback={<p className="newsletter__status">{t('loading')}</p>}>
            <NewsletterManage />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
