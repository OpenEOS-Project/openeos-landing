import { useTranslations } from "next-intl";
import { HeroDemo } from "./HeroDemo";
import { ContactTrigger } from "@/components/ContactTrigger";
import { ArrowIcon } from "@/components/ArrowIcon";
import { Link } from "@/i18n/navigation";
import { kmKey, tseLaunchSpotlight } from "@/lib/tse-availability";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "";

/**
 * Die Version kommt als Eigenschaft statt aus einem eigenen Abruf: das
 * Badge steht im serverseitig gerenderten Kopf, und ein zweiter Abruf an
 * derselben Stelle waere nur eine zweite Gelegenheit zu scheitern.
 */
export function Hero({ version }: { version: string | null }) {
  const t = useTranslations("hero");

  return (
    <section className="hero" id="top">
      <div className="hero__inner">
        <div className="hero__copy">
          {/* Zum Start der Cloud-TSE führt die Pille auf /tse statt die
              Version zu nennen (lib/tse-availability); die Kassenmeldung
              nennt sie erst, wenn sie live ist (kmSoon). */}
          {tseLaunchSpotlight ? (
            <Link href="/tse" className="pill pill--link">
              <span className="pill__dot" />
              <span>{t(kmKey("pillTse", t.has))}</span>
              <ArrowIcon />
            </Link>
          ) : (
            <div className="pill">
              <span className="pill__dot" />
              {/* Ohne erreichbare API lieber der Satz ohne Nummer als eine
                  veraltete Nummer. */}
              <span>{version ? t("pillVersion", { version }) : t("pill")}</span>
            </div>
          )}

          <h1 className="hero__title">
            <span>{t("titleL1")}</span>
            <span className="u-stroke">{t("titleL2")}</span>
            <span className="u-accent">{t("titleL3")}</span>
          </h1>

          <p className="hero__sub">{t("sub")}</p>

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
        </div>

        <HeroDemo />

        <dl className="hero__stats">
          <div>
            <dt>{t("stat1Label")}</dt>
            <dd>{t("stat1Value")}</dd>
          </div>
          <div>
            <dt>{t("stat2Label")}</dt>
            <dd>{t("stat2Value")}</dd>
          </div>
          <div>
            <dt>{t("stat3Label")}</dt>
            <dd>{t("stat3Value")}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
