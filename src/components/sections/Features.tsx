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
} from "lucide-react";
import { kassenmeldungComingSoon, tseComingSoon } from "@/lib/tse-availability";
import { ComingSoonBadge } from "@/components/ComingSoonBadge";
import { Link } from "@/i18n/navigation";

const items = [
  { key: "mobile", Icon: Smartphone },
  { key: "qrOrder", Icon: QrCode },
  { key: "kitchen", Icon: Monitor },
  { key: "payment", Icon: CreditCard },
  { key: "tse", Icon: ShieldCheck },
  { key: "tokens", Icon: Ticket },
  { key: "pfand", Icon: Recycle },
  { key: "receipts", Icon: ReceiptText },
  { key: "waiters", Icon: UserCheck },
  { key: "tables", Icon: LayoutGrid },
  { key: "printer", Icon: Printer },
  { key: "shifts", Icon: CalendarClock },
  { key: "stats", Icon: BarChart3 },
  { key: "assistant", Icon: Sparkles },
  { key: "api", Icon: Webhook },
  { key: "openSource", Icon: Github },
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

      <div className="features__grid">
        {items.map(({ key, Icon }) => (
          <article key={key} className="fbox">
            <span className="fbox__icon" aria-hidden="true">
              <Icon />
            </span>
            <h3 className="fbox__title">
              {t(`items.${key}.title`)}
              {/* Cloud-TSE für Bargeld in Deutschland: eigene Kachel, ggf. „Bald verfügbar“. */}
              {key === "tse" && tseComingSoon && <ComingSoonBadge />}
            </h3>
            <p>{t(`items.${key}.copy`)}</p>
            {/* Kassenmeldung ans Finanzamt gehört zur Cloud-TSE (lib/tse-availability). */}
            {key === "tse" && (
              <div className="fbox__extra">
                <h4 className="fbox__extra-title">
                  {t("items.tse.kassenmeldung.title")}
                  {kassenmeldungComingSoon && <ComingSoonBadge />}
                </h4>
                <p>
                  {t.rich(
                    kassenmeldungComingSoon
                      ? "items.tse.kassenmeldung.copySoon"
                      : "items.tse.kassenmeldung.copy",
                    {
                      faq: (chunks) => <Link href="/faq#kassenmeldung">{chunks}</Link>,
                    },
                  )}
                </p>
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
