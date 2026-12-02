import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  Smartphone,
  QrCode,
  Monitor,
  CreditCard,
  ShieldCheck,
  Ticket,
  Recycle,
  ReceiptText,
  UserCheck,
  LayoutGrid,
  Printer,
  CalendarClock,
  BarChart3,
  Sparkles,
  Webhook,
  Github,
  Landmark,
  Scale,
  Check,
} from "lucide-react";
import { kassenmeldungComingSoon, tseComingSoon } from "@/lib/tse-availability";
import { ComingSoonBadge } from "@/components/ComingSoonBadge";
import { Link } from "@/i18n/navigation";

/*
 * Features in drei Stufen statt sechzehn gleich lauter Kacheln:
 *
 * 1. Drei große Karten für das, womit ein Vereinsfest steht und fällt —
 *    bebildert mit den Zeichnungen aus „Ein Abend im Festzelt“ (/comic),
 *    keine nachgebauten Oberflächen.
 * 2. Der Rest kompakt in drei Gruppen zu je vier Punkten.
 * 3. Eine eigene Karte für Cloud-TSE und Kassenmeldung. Die Abzeichen
 *    „Bald verfügbar“ hängen an lib/tse-availability; fallen sie weg,
 *    bleibt das Raster, wie es ist. Die Einleitung sagt „in Kürze“,
 *    solange eines von beiden noch aussteht.
 */

const highlights = [
  { key: "mobile", Icon: Smartphone, panel: 1, focus: "50% 72%" },
  { key: "qrOrder", Icon: QrCode, panel: 5, focus: "50% 62%" },
  { key: "kitchen", Icon: Monitor, panel: 4, focus: "50% 30%" },
] as const;

const groups = [
  {
    key: "sell",
    items: [
      { key: "payment", Icon: CreditCard },
      { key: "receipts", Icon: ReceiptText },
      { key: "tokens", Icon: Ticket },
      { key: "pfand", Icon: Recycle },
    ],
  },
  {
    key: "organize",
    items: [
      { key: "waiters", Icon: UserCheck },
      { key: "tables", Icon: LayoutGrid },
      { key: "printer", Icon: Printer },
      { key: "shifts", Icon: CalendarClock },
    ],
  },
  {
    key: "extend",
    items: [
      { key: "stats", Icon: BarChart3 },
      { key: "assistant", Icon: Sparkles },
      { key: "api", Icon: Webhook },
      { key: "openSource", Icon: Github },
    ],
  },
] as const;

export function Features() {
  const t = useTranslations("features");

  return (
    <section className="features" id="features">
      <header className="section-head">
        <h2 className="section-title">
          <span>{t("titleL1")}</span>
          <span className="u-accent">{t("titleL2")}</span>
        </h2>
        <p className="section-sub">{t("sub")}</p>
      </header>

      <div className="features__body">
        <ul className="fhl" role="list" aria-label={t("highlightsLabel")}>
          {highlights.map(({ key, Icon, panel, focus }) => (
            <li key={key} className="fhl__card">
              <div className="fhl__media">
                <Image
                  src={`/comic/panel-${panel}.webp`}
                  alt=""
                  width={760}
                  height={1013}
                  sizes="(max-width: 600px) 100vw, (max-width: 1000px) 40vw, 400px"
                  style={{ objectPosition: focus }}
                />
              </div>
              <div className="fhl__body">
                <span className="fhl__icon" aria-hidden="true">
                  <Icon />
                </span>
                <h3>{t(`items.${key}.title`)}</h3>
                <p>{t(`items.${key}.copy`)}</p>
              </div>
            </li>
          ))}
        </ul>

        <div className="fgroups">
          {groups.map((group) => (
            <section
              key={group.key}
              className="fgroup"
              aria-labelledby={`fgroup-${group.key}`}
            >
              <h3 id={`fgroup-${group.key}`} className="fgroup__title">
                {t(`groups.${group.key}`)}
              </h3>
              <ul className="fgroup__list" role="list">
                {group.items.map(({ key, Icon }) => (
                  <li key={key} className="fitem">
                    <span className="fitem__icon" aria-hidden="true">
                      <Icon />
                    </span>
                    <div>
                      <h4>{t(`items.${key}.title`)}</h4>
                      <p>{t(`items.${key}.copy`)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section className="flegal" aria-labelledby="flegal-title">
          <div className="flegal__head">
            <span className="flegal__icon" aria-hidden="true">
              <Scale />
            </span>
            <h3 id="flegal-title">{t("legal.title")}</h3>
            <p>
              {t(
                tseComingSoon || kassenmeldungComingSoon
                  ? "legal.subSoon"
                  : "legal.sub",
              )}
            </p>
          </div>

          <div className="flegal__item">
            <div className="flegal__title">
              <ShieldCheck aria-hidden="true" />
              <h4>
                {t("legal.tse.title")}
                {tseComingSoon && <ComingSoonBadge />}
              </h4>
            </div>
            <p>
              {t.rich("legal.tse.copy", {
                faq: (chunks) => <Link href="/faq#tse">{chunks}</Link>,
              })}
            </p>
            <ul className="flegal__extras" role="list">
              {(t.raw("legal.extras") as string[]).map((extra) => (
                <li key={extra}>
                  <Check aria-hidden="true" />
                  {extra}
                </li>
              ))}
            </ul>
          </div>

          <div className="flegal__item">
            <div className="flegal__title">
              <Landmark aria-hidden="true" />
              <h4>
                {t("legal.kassenmeldung.title")}
                {kassenmeldungComingSoon && <ComingSoonBadge />}
              </h4>
            </div>
            <p>
              {t.rich(
                kassenmeldungComingSoon
                  ? "legal.kassenmeldung.copySoon"
                  : "legal.kassenmeldung.copy",
                {
                  faq: (chunks) => <Link href="/faq#kassenmeldung">{chunks}</Link>,
                },
              )}
            </p>
          </div>
        </section>
      </div>
    </section>
  );
}
