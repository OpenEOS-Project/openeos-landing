import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  ChevronDown,
  CircleHelp,
  Code,
  Euro,
  Info,
  Landmark,
  Lock,
  Receipt,
  TabletSmartphone,
  type LucideIcon,
} from 'lucide-react';

import { docsUrl, pageMetadata } from '@/lib/site';
import { kassenmeldungComingSoon, tseComingSoon } from '@/lib/tse-availability';
import { ComingSoonBadge } from '@/components/ComingSoonBadge';
import { Link } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ContactTrigger } from '@/components/ContactTrigger';
import { FaqHashOpener } from '@/components/sections/FaqHashOpener';

/*
 * Häufige Fragen.
 *
 * Abschnitte und Fragen stehen in messages/*.json unter faq.sections; die
 * Schlüssel sind zugleich die Sprungmarken (/faq#tse, /faq#bargeldlos) und
 * in beiden Sprachen gleich. Andere Teile von OpenEOS verlinken darauf —
 * ein Schlüssel wird deshalb nicht umbenannt.
 *
 * Eine Antwort ist eine Liste von Blöcken: Text ist ein Absatz, eine
 * Liste von Texten eine Aufzählung.
 *
 * Solange die Cloud-TSE „Bald verfügbar“ ist (lib/tse-availability),
 * ersetzt `soon` die Frage und einzelne Blöcke (Schlüssel = Nummer des
 * Blocks; `null` blendet den Block aus); `badge` setzt das Abzeichen neben
 * die Frage. Im Abschnitt `kassenmeldung` gilt stattdessen
 * `kassenmeldungComingSoon` (folgt der Cloud-TSE, lässt sich aber getrennt
 * schalten).
 *
 * `kmSoon` (gleich aufgebaut) gilt in jedem Abschnitt, solange nur die
 * Kassenmeldung „Bald verfügbar“ ist — für Fragen, die die automatische
 * Kassenmeldung versprechen. Gilt zugleich `soon`, hat `soon` Vorrang.
 */

type Block = string | string[];
type Soon = { q?: string; a?: Record<string, Block | null>; badge?: boolean };
type Item = { q: string; a: Block[]; soon?: Soon; kmSoon?: Soon };
type Variant = 'soon' | 'kmSoon' | null;
type Section = { title: string; items: Record<string, Item>; note?: string };

/** Gilt in diesem Abschnitt gerade „Bald verfügbar“? */
function comingSoon(sectionKey: string) {
  return sectionKey === 'kassenmeldung' ? kassenmeldungComingSoon : tseComingSoon;
}

/** Welche Ersatztexte gelten für diese Frage gerade: `soon`, `kmSoon` oder keine? */
function variant(sectionKey: string, item: Item): Variant {
  if (comingSoon(sectionKey) && item.soon) return 'soon';
  if (kassenmeldungComingSoon && item.kmSoon) return 'kmSoon';
  return null;
}

/** Pfad (für t.rich) und Inhalt jedes Blocks — mit `soon`/`kmSoon`, wenn es gilt. */
function answerBlocks(base: string, item: Item, v: Variant) {
  return item.a.flatMap((block, i) => {
    const alt = v ? item[v]?.a?.[i] : undefined;
    if (alt === null) return [];
    return alt === undefined
      ? [{ path: `${base}.a.${i}`, block }]
      : [{ path: `${base}.${v}.a.${i}`, block: alt }];
  });
}

function question(item: Item, v: Variant) {
  return (v && item[v]?.q) || item.q;
}

const ICONS: Record<string, LucideIcon> = {
  tse: Receipt,
  kassenmeldung: Landmark,
  allgemein: CircleHelp,
  kosten: Euro,
  'open-source': Code,
  daten: Lock,
  geraete: TabletSmartphone,
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'faq' });
  return pageMetadata({ locale, path: '/faq', title: t('metaTitle'), description: t('metaDescription') });
}

/** Text ohne Auszeichnung — für die strukturierten Daten. */
function plain(text: string) {
  return text.replace(/<\/?[a-zA-Z]+>/g, '');
}

function plainAnswer(blocks: Block[]) {
  return blocks.map((b) => (Array.isArray(b) ? b.map(plain).join('; ') : plain(b))).join(' ');
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('faq');
  const sections = t.raw('sections') as Record<string, Section>;
  const itemBase = (key: string, id: string) => `sections.${key}.items.${id}`;

  const tags = {
    b: (chunks: ReactNode) => <strong>{chunks}</strong>,
    tse: (chunks: ReactNode) => <a href="#was-ist-eine-tse">{chunks}</a>,
    order: (chunks: ReactNode) => <a href="#nur-bestellen">{chunks}</a>,
    ladenkasse: (chunks: ReactNode) => <a href="#offene-ladenkasse">{chunks}</a>,
    kassenmeldung: (chunks: ReactNode) => <a href="#kassenmeldung">{chunks}</a>,
    integration: (chunks: ReactNode) => <a href="#tse-integration">{chunks}</a>,
    notse: (chunks: ReactNode) => <a href="#bargeldlos">{chunks}</a>,
    laender: (chunks: ReactNode) => <a href="#laender">{chunks}</a>,
    modesdocs: (chunks: ReactNode) => <a href={docsUrl(locale, 'betriebsarten')}>{chunks}</a>,
    kmdocs: (chunks: ReactNode) => (
      <a href={docsUrl(locale, 'integrationen/cloud-tse#mitteilung')}>{chunks}</a>
    ),
    usp: (chunks: ReactNode) => (
      <a
        href="https://www.usp.gv.at/themen/steuern-finanzen/steuerliche-rechte-und-pflichten/registrierkassen/registrierkassenpflicht.html"
        target="_blank"
        rel="noopener noreferrer"
      >
        {chunks}
      </a>
    ),
    contact: (chunks: ReactNode) => (
      <ContactTrigger type="contact" className="faq__inline-btn">
        {chunks}
      </ContactTrigger>
    ),
    changelog: (chunks: ReactNode) => <Link href="/changelog">{chunks}</Link>,
    launch: (chunks: ReactNode) => <Link href="/tse">{chunks}</Link>,
    ratgeber: (chunks: ReactNode) => <Link href="/ratgeber/bratwurststeuer-2027">{chunks}</Link>,
    screens: (chunks: ReactNode) => <Link href="/screens">{chunks}</Link>,
    pricing: (chunks: ReactNode) => <Link href="/#pricing">{chunks}</Link>,
    privacy: (chunks: ReactNode) => <Link href="/datenschutz">{chunks}</Link>,
    selfhost: (chunks: ReactNode) => <a href={docsUrl(locale, 'selbst-betreiben/intro/')}>{chunks}</a>,
    compare: (chunks: ReactNode) => (
      <a href={docsUrl(locale, 'selbst-betreiben/gehostet-oder-selbst/')}>{chunks}</a>
    ),
    github: (chunks: ReactNode) => (
      <a href="https://github.com/OpenEOS-Project" target="_blank" rel="noopener noreferrer">
        {chunks}
      </a>
    ),
    demo: (chunks: ReactNode) => (
      <ContactTrigger type="demo" className="faq__inline-btn">
        {chunks}
      </ContactTrigger>
    ),
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale,
    mainEntity: Object.entries(sections).flatMap(([key, section]) =>
      Object.entries(section.items).map(([id, item]) => ({
        '@type': 'Question',
        name: plain(question(item, variant(key, item))),
        acceptedAnswer: {
          '@type': 'Answer',
          text: plainAnswer(
            answerBlocks(itemBase(key, id), item, variant(key, item)).map(({ block }) => block),
          ),
        },
      })),
    ),
  };

  return (
    <>
      <Header />
      <main className="faq">
        <script
          type="application/ld+json"
          // "<" maskiert, damit kein Text das Skript-Element beenden kann.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <FaqHashOpener />

        <div className="faq__inner page-wrap">
          <header className="section-head">
            <h1 className="section-title">
              {t('titleL1')} <span className="u-accent">{t('titleL2')}</span>
            </h1>
            <p className="section-sub">{t('sub')}</p>
          </header>

          <nav className="faq__topics" aria-label={t('topics')}>
            {Object.entries(sections).map(([key, section]) => {
              const Icon = ICONS[key] ?? CircleHelp;
              return (
                <a key={key} href={`#${key}`} className="faq__topic">
                  <Icon aria-hidden="true" />
                  {section.title}
                </a>
              );
            })}
          </nav>

          <div className="faq__list">
            {Object.entries(sections).map(([key, section]) => {
              const Icon = ICONS[key] ?? CircleHelp;
              return (
                <section
                  key={key}
                  id={key}
                  className="faq__group"
                  data-faq-section=""
                  aria-labelledby={`${key}-title`}
                >
                  <h2 id={`${key}-title`} className="faq__group-title">
                    <Icon aria-hidden="true" />
                    {section.title}
                  </h2>

                  <div className="faq__items">
                    {key === 'tse' && tseComingSoon && (
                      <p className="faq__soon">
                        <ComingSoonBadge />
                        <span>{t.rich('tseSoon', tags)}</span>
                      </p>
                    )}
                    {Object.entries(section.items).map(([id, item]) => {
                      const v = variant(key, item);
                      return (
                        <details key={id} id={id} className="faq__item">
                          <summary className="faq__q">
                            <span>
                              {question(item, v)}
                              {v && item[v]?.badge && (
                                <>
                                  {' '}
                                  <ComingSoonBadge />
                                </>
                              )}
                            </span>
                            <ChevronDown aria-hidden="true" className="faq__chevron" />
                          </summary>
                          <div className="faq__a">
                            {answerBlocks(itemBase(key, id), item, v).map(({ path, block }, i) => {
                              return Array.isArray(block) ? (
                                <ul key={i}>
                                  {block.map((_, j) => (
                                    <li key={j}>{t.rich(`${path}.${j}`, tags)}</li>
                                  ))}
                                </ul>
                              ) : (
                                <p key={i}>{t.rich(path, tags)}</p>
                              );
                            })}
                          </div>
                        </details>
                      );
                    })}

                    {section.note && (
                      <p className="faq__note">
                        <Info aria-hidden="true" />
                        <span>{section.note}</span>
                      </p>
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          <p className="faq__foot">
            {t.rich('foot', {
              link: (chunks) => <Link href="/feedback">{chunks}</Link>,
            })}
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
