import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import {
  Banknote,
  CalendarPlus,
  Check,
  CreditCard,
  Gavel,
  Info,
  Landmark,
  ShieldCheck,
  Ticket,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";

import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CTA } from "@/components/sections/CTA";
import { ArrowIcon } from "@/components/ArrowIcon";
import { ContactTrigger } from "@/components/ContactTrigger";
import { Link } from "@/i18n/navigation";
import { docsUrl, pageMetadata } from "@/lib/site";
import { kassenmeldungComingSoon, kmKey, tsePageAvailable } from "@/lib/tse-availability";

/*
 * Cloud-TSE und Kassenmeldung auf einer Seite: warum (Pflicht, Bußgeld,
 * Meldung), wie (drei Schritte), Vergleich, Betriebsarten, FAQ-Verweise.
 * Kurze Adresse /tse für Mails, Social Media und Flyer.
 *
 * Rechtliche Aussagen nur wie in der FAQ (#tse, #kassenmeldung) und im
 * Anwendungserlass zu § 146a AO; keine Preise außer dem öffentlichen Preis
 * pro Event-Tag, kein TSE-Anbieter. Solange die Cloud-TSE „Bald verfügbar“
 * ist (lib/tse-availability), gibt es die Seite nicht. Solange nur die
 * Kassenmeldung „Bald verfügbar“ ist, gelten die Texte unter
 * `tsePage.kmSoon` (über `k()`), und die ELSTER-Bestätigung am Beispiel-Beleg
 * fällt weg.
 */

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "";

const WHY: [key: string, icon: LucideIcon][] = [
  ["duty", Users],
  ["fine", Gavel],
  ["report", Landmark],
];

const STEPS: [key: string, icon: LucideIcon][] = [
  ["setup", CalendarPlus],
  ["activate", ShieldCheck],
  ["sell", Banknote],
];

const COMPARE_ROWS = ["tse", "contract", "report", "receipts", "audit", "cost"] as const;

const MODES: [key: string, icon: LucideIcon][] = [
  ["orders", Ticket],
  ["cashless", CreditCard],
  ["full", Banknote],
];

const FAQ_LINKS = [
  "was-ist-eine-tse",
  "ohne-tse",
  "kassenmeldung-openeos",
  "kassenmeldung-angaben",
  "bargeldlos",
  "laender",
] as const;

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "tsePage" });
  return pageMetadata({
    locale,
    path: "/tse",
    title: t(kmKey("metaTitle", t.has)),
    description: t(kmKey("metaDescription", t.has)),
  });
}

export default async function TsePage({ params }: Props) {
  if (!tsePageAvailable) notFound();
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("tsePage");
  /** Schlüssel mit Rücksicht auf die Kassenmeldung (`kmSoon.<key>`). */
  const k = (key: string) => kmKey(key, t.has);

  const summary = t.raw(k("summary")) as { value: string; label: string }[];
  const receiptItems = t.raw("receipt.items") as { qty: string; name: string; price: string }[];
  const docsLink = (path: string) => {
    const DocsLink = (chunks: ReactNode) => <a href={docsUrl(locale, path)}>{chunks}</a>;
    return DocsLink;
  };

  return (
    <>
      <Header />
      <main className="tse-page">
        {/* ---------- Kopf ---------- */}
        <section className="tse-hero">
          <div className="tse-hero__copy">
            <div className="pill">
              <span className="pill__dot" />
              <span>{t("pill")}</span>
            </div>
            <h1 className="hero__title">
              <span>{t("titleL1")}</span>
              <span className="u-stroke">{t("titleL2")}</span>
              <span className="u-accent">{t("titleL3")}</span>
            </h1>
            <p className="hero__sub">{t(k("sub"))}</p>
            <div className="hero__cta">
              <a href={`${APP_URL}/register`} className="btn btn--primary btn--lg">
                <span>{t("ctaStart")}</span>
                <ArrowIcon />
              </a>
              <ContactTrigger type="demo" className="btn btn--ghost btn--lg">
                <span>{t("ctaDemo")}</span>
                <ArrowIcon />
              </ContactTrigger>
            </div>
            <dl className="hero__stats tse-hero__stats">
              {summary.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Beispiel-Beleg: zeigt, was die TSE auf jeden Bon schreibt. */}
          <figure className="tse-hero__stage" aria-label={t("receipt.label")}>
            <div className="tse-receipt">
              <p className="tse-receipt__head">
                <strong>OpenEOS</strong>
                <span>{t("receipt.event")}</span>
              </p>
              <ul className="tse-receipt__items">
                {receiptItems.map((item) => (
                  <li key={item.name}>
                    <span>
                      <b>{item.qty}</b> {item.name}
                    </span>
                    <span>{item.price}</span>
                  </li>
                ))}
              </ul>
              <p className="tse-receipt__sum">
                <span>{t("receipt.total")}</span>
                <b>{t("receipt.totalValue")}</b>
              </p>
              <p className="tse-receipt__paid">
                <Banknote aria-hidden="true" />
                {t("receipt.paid")}
              </p>
              <p className="tse-receipt__tse-title">
                <ShieldCheck aria-hidden="true" />
                {t("receipt.tse")}
              </p>
              <dl className="tse-receipt__tse">
                <dt>{t("receipt.start")}</dt>
                <dd>{t("receipt.startValue")}</dd>
                <dt>{t("receipt.end")}</dt>
                <dd>{t("receipt.endValue")}</dd>
                <dt>{t("receipt.tx")}</dt>
                <dd>{t("receipt.txValue")}</dd>
                <dt>{t("receipt.counter")}</dt>
                <dd>{t("receipt.counterValue")}</dd>
                <dt>{t("receipt.signature")}</dt>
                <dd className="tse-receipt__sig">MEUCIQDx4f…9a2Kw=</dd>
              </dl>
            </div>
            {!kassenmeldungComingSoon && (
              <div className="tse-elster" aria-hidden="true">
                <span className="tse-elster__icon">
                  <Check />
                </span>
                <span>
                  <b>{t("receipt.elster")}</b>
                  <small>{t("receipt.elsterSub")}</small>
                </span>
              </div>
            )}
          </figure>
        </section>

        {/* ---------- Warum ---------- */}
        <section className="tse-section" aria-labelledby="tse-why">
          <header className="section-head">
            <h2 className="section-title" id="tse-why">
              <span>{t("why.titleL1")}</span>
              <span className="u-accent">{t("why.titleL2")}</span>
            </h2>
            <p className="section-sub">{t("why.sub")}</p>
          </header>
          <ul className="tse-facts">
            {WHY.map(([key, Icon]) => (
              <li key={key} className={`tse-fact tse-fact--${key}`}>
                <Icon aria-hidden="true" className="tse-fact__icon" />
                <b className="tse-fact__value">{t(`why.items.${key}.value`)}</b>
                <h3 className="tse-fact__title">{t(`why.items.${key}.title`)}</h3>
                <p>{t(`why.items.${key}.copy`)}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------- So funktioniert's ---------- */}
        <section className="tse-section tse-section--tint" aria-labelledby="tse-steps">
          <header className="section-head">
            <h2 className="section-title" id="tse-steps">
              <span>{t("steps.titleL1")}</span>
              <span className="u-accent">{t("steps.titleL2")}</span>
            </h2>
            <p className="section-sub">{t(k("steps.sub"))}</p>
          </header>
          <ol className="tse-steps">
            {STEPS.map(([key, Icon], i) => (
              <li key={key} className="tse-step">
                <span className="tse-step__n">{String(i + 1).padStart(2, "0")}</span>
                <Icon aria-hidden="true" className="tse-step__icon" />
                <h3 className="tse-step__title">{t(`steps.items.${key}.title`)}</h3>
                <p>{t(k(`steps.items.${key}.copy`))}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- Vergleich ---------- */}
        <section className="tse-section" aria-labelledby="tse-compare">
          <header className="section-head">
            <h2 className="section-title" id="tse-compare">
              <span>{t("compare.titleL1")}</span>
              <span className="u-accent">{t("compare.titleL2")}</span>
            </h2>
          </header>
          <div className="tse-compare">
            <table>
              <caption className="sr-only">{t("compare.caption")}</caption>
              <thead>
                <tr>
                  <th scope="col">{t("compare.topic")}</th>
                  <th scope="col">{t("compare.without")}</th>
                  <th scope="col" className="tse-compare__with">
                    {t("compare.with")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row}>
                    <th scope="row">{t(`compare.rows.${row}.topic`)}</th>
                    <td data-label={t("compare.without")}>
                      <X aria-hidden="true" />
                      <span>{t(`compare.rows.${row}.without`)}</span>
                    </td>
                    <td data-label={t("compare.with")} className="tse-compare__with">
                      <Check aria-hidden="true" />
                      <span>{t(k(`compare.rows.${row}.with`))}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Monatsdeckel (API: BILLING_MONTHLY_CAP_EUR), wie auf der Preiskarte. */}
          <p className="tse-compare__note">
            {t.rich("compare.capNote", {
              faq: (chunks) => <Link href="/faq#monatsdeckel">{chunks}</Link>,
            })}
          </p>
        </section>

        {/* ---------- Betriebsarten ---------- */}
        <section className="tse-section tse-section--tint" aria-labelledby="tse-modes">
          <header className="section-head">
            <h2 className="section-title" id="tse-modes">
              <span>{t("modes.titleL1")}</span>
              <span className="u-accent">{t("modes.titleL2")}</span>
            </h2>
            <p className="section-sub">{t("modes.sub")}</p>
          </header>
          <ul className="tse-modes">
            {MODES.map(([key, Icon]) => (
              <li key={key} className={`tse-mode${key === "full" ? " tse-mode--featured" : ""}`}>
                <header>
                  <Icon aria-hidden="true" />
                  <span className="tse-mode__tag">{t(`modes.items.${key}.tag`)}</span>
                </header>
                <h3>{t(`modes.items.${key}.title`)}</h3>
                <p>{t(k(`modes.items.${key}.copy`))}</p>
              </li>
            ))}
          </ul>
          <p className="tse-modes__note">
            {t.rich("modes.note", { modesdocs: docsLink("betriebsarten") })}
          </p>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className="tse-section" aria-labelledby="tse-faq">
          <div className="tse-faq">
            <h2 className="tse-faq__title" id="tse-faq">
              {t("faq.title")}
            </h2>
            <ul className="tse-faq__list">
              {FAQ_LINKS.map((id) => (
                <li key={id}>
                  <Link href={`/faq#${id}`}>
                    <span>{t(`faq.links.${id}`)}</span>
                    <ArrowIcon />
                  </Link>
                </li>
              ))}
            </ul>
            <p className="tse-faq__more">
              <Link href="/faq#tse">{t("faq.all")}</Link>
              <span aria-hidden="true">·</span>
              <a href={docsUrl(locale, "integrationen/cloud-tse/")}>{t("faq.docs")}</a>
            </p>
            <p className="tse-disclaimer" role="note">
              <Info aria-hidden="true" />
              <span>{t("disclaimer")}</span>
            </p>
          </div>
        </section>

        <CTA />
      </main>
      <Footer />
    </>
  );
}
