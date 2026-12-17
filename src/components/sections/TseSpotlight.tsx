import { useTranslations } from "next-intl";
import { FileSpreadsheet, Landmark, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ArrowIcon";
import { NewBadge } from "@/components/NewBadge";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "";

const ICONS = [ShieldCheck, Landmark, FileSpreadsheet];

/**
 * Band zum Start von Cloud-TSE und Kassenmeldung, direkt unter dem Hero.
 * Dunkel wie die Kassenpflicht-Karte in den Features; führt auf /tse.
 * Sichtbar nur, solange `tseLaunchSpotlight` gilt (lib/tse-availability).
 */
export function TseSpotlight() {
  const t = useTranslations("tseSpotlight");
  const points = t.raw("points") as string[];

  return (
    <section className="tse-spot" aria-label={t("label")}>
      <div className="tse-spot__inner">
        <div className="tse-spot__copy">
          <NewBadge />
          <h2 className="tse-spot__title">
            <span>{t("titleL1")}</span>
            <span className="u-accent-light">{t("titleL2")}</span>
          </h2>
          <p className="tse-spot__text">{t("copy")}</p>
          <div className="tse-spot__cta">
            <Link href="/tse" className="btn btn--light btn--lg">
              <span>{t("cta")}</span>
              <ArrowIcon />
            </Link>
            <a href={`${APP_URL}/register`} className="btn btn--outline-light btn--lg">
              <span>{t("ctaStart")}</span>
              <ArrowIcon />
            </a>
          </div>
        </div>
        <ul className="tse-spot__points">
          {points.map((point, i) => {
            const Icon = ICONS[i] ?? ShieldCheck;
            return (
              <li key={point}>
                <Icon aria-hidden="true" />
                <span>{point}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
