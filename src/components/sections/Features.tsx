import type { ComponentType, ReactNode, SVGProps } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  BarChart3,
  BellRing,
  BookOpen,
  Calculator,
  CalendarClock,
  ChefHat,
  Clock,
  CreditCard,
  FileSpreadsheet,
  Github,
  HandCoins,
  KeyRound,
  Landmark,
  LayoutGrid,
  MonitorSmartphone,
  Package,
  Printer,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Ticket,
  TrendingUp,
  UserCheck,
  Webhook,
} from "lucide-react";
import {
  kassenmeldungComingSoon,
  kmKey,
  tseComingSoon,
  tsePageAvailable,
} from "@/lib/tse-availability";
import { docsUrl } from "@/lib/site";
import { ComingSoonBadge } from "@/components/ComingSoonBadge";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ArrowIcon";
import { FeatureStory, type StoryChapter, type StoryShot } from "./FeatureStory";

/*
 * „Ein Festabend mit OpenEOS“: Die Funktionen als Ablauf eines Abends,
 * vom Aufbau am Vortag bis zur Auswertung danach. Die Texte entstehen hier
 * auf dem Server; FeatureStory (Client) kümmert sich nur um Bühne,
 * Fortschrittslinie und Bewegung.
 *
 * Bildschirmfotos aus /screens/<sprache>/ (siehe Screens.tsx), die
 * Comic-Panels aus /comic/ liegen nur als Stimmung hinter dem Gerät.
 */

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

type ShotKey =
  | "editor"
  | "shifts"
  | "pos"
  | "guest"
  | "customer"
  | "station"
  | "settle"
  | "audit"
  | "dashboard";

const SHOT_FILES: Record<ShotKey, string> = {
  editor: "tables-editor",
  shifts: "shifts",
  pos: "pos-order",
  guest: "guest-shop",
  customer: "customer",
  station: "station",
  settle: "pos-settle",
  audit: "cash-audit",
  dashboard: "dashboard",
};

/* Hochformat vom Handy (390x844, dreifach); alle anderen 2400x1500. */
const SHOT_SIZES: Partial<Record<ShotKey, [number, number]>> = {
  guest: [1170, 2532],
};

/* Den Online-Shop gibt es nur auf Deutsch: Auch die englische Seite
   zeigt ihn so, wie Gäste ihn sehen. */
const SHOT_GERMAN_ONLY: ShotKey[] = ["guest"];

type ChapterDef = {
  key: "prep" | "open" | "self" | "kitchen" | "close" | "after";
  shot: ShotKey;
  frame: StoryShot["frame"];
  extra?: ShotKey;
  /** Rahmen des zweiten Bilds, sonst „browser“. */
  extraFrame?: StoryShot["frame"];
  comic?: number;
  chips: [string, Icon][];
};

const CHAPTERS: ChapterDef[] = [
  {
    key: "prep",
    shot: "editor",
    frame: "browser",
    extra: "shifts",
    comic: 4,
    chips: [
      ["products", Package],
      ["tables", LayoutGrid],
      ["shifts", CalendarClock],
      ["waiters", KeyRound],
    ],
  },
  {
    key: "open",
    shot: "pos",
    frame: "tablet",
    comic: 1,
    chips: [
      ["mobile", Smartphone],
      ["tables", LayoutGrid],
      ["card", CreditCard],
      ["tokens", Ticket],
    ],
  },
  {
    key: "self",
    shot: "guest",
    frame: "phone",
    extra: "customer",
    extraFrame: "monitor",
    comic: 3,
    chips: [
      ["qr", QrCode],
      ["display", MonitorSmartphone],
      ["receipts", ReceiptText],
    ],
  },
  {
    key: "kitchen",
    shot: "station",
    frame: "monitor",
    comic: 2,
    chips: [
      ["station", ChefHat],
      ["printer", Printer],
      ["alert", BellRing],
    ],
  },
  {
    key: "close",
    shot: "settle",
    frame: "tablet",
    extra: "audit",
    extraFrame: "tablet",
    comic: 5,
    chips: [
      ["waiters", UserCheck],
      ["count", Calculator],
      ["tips", HandCoins],
    ],
  },
  {
    key: "after",
    shot: "dashboard",
    frame: "browser",
    chips: [
      ["dashboard", BarChart3],
      ["hours", Clock],
      ["top", TrendingUp],
    ],
  },
];

function Chips({ items }: { items: [string, Icon, string][] }) {
  return (
    <ul className="story-chips">
      {items.map(([key, Icon, label]) => (
        <li key={key} className="story-chip">
          <Icon aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

export function Features() {
  const t = useTranslations("features");
  const tScreens = useTranslations("screens");
  const locale = useLocale();
  const lang = locale === "en" ? "en" : "de";

  const shot = (key: ShotKey, frame: StoryShot["frame"]): StoryShot => {
    const [width, height] = SHOT_SIZES[key] ?? [2400, 1500];
    const dir = SHOT_GERMAN_ONLY.includes(key) ? "de" : lang;
    return {
      src: `/screens/${dir}/${SHOT_FILES[key]}.webp`,
      alt: tScreens(`items.${key}.alt`),
      frame,
      width,
      height,
    };
  };

  // Cloud-TSE noch nicht da: „beides in Kürze“; nur die Kassenmeldung
  // fehlt: `kmSoon.intro` (TSE jetzt, Meldung folgt).
  const intro = tseComingSoon ? "compliance.introSoon" : kmKey("compliance.intro", t.has);

  const compliance: ReactNode = (
    <div className="story-compliance">
      <h4 className="story-compliance__title">{t("compliance.title")}</h4>
      <p className="story-compliance__intro">
        {t(intro)}
      </p>
      <ul className="story-compliance__list">
        <li>
          <ShieldCheck aria-hidden="true" />
          <div>
            <p className="story-compliance__name">
              <strong>{t("compliance.tse.title")}</strong>
              {tseComingSoon && <ComingSoonBadge />}
            </p>
            <p>
              {t.rich("compliance.tse.copy", {
                faq: (chunks) => <Link href="/faq#tse">{chunks}</Link>,
              })}
            </p>
          </div>
        </li>
        <li>
          <Landmark aria-hidden="true" />
          <div>
            <p className="story-compliance__name">
              <strong>{t("compliance.kassenmeldung.title")}</strong>
              {kassenmeldungComingSoon && <ComingSoonBadge />}
            </p>
            <p>
              {t.rich(
                kassenmeldungComingSoon
                  ? "compliance.kassenmeldung.copySoon"
                  : "compliance.kassenmeldung.copy",
                {
                  faq: (chunks) => <Link href="/faq#kassenmeldung">{chunks}</Link>,
                },
              )}
            </p>
          </div>
        </li>
      </ul>
      <Chips
        items={[
          ["dsfinvk", FileSpreadsheet, t("compliance.chips.dsfinvk")],
          ["cashbook", BookOpen, t("compliance.chips.cashbook")],
        ]}
      />
      {tsePageAvailable && (
        <Link href="/tse" className="btn btn--light story-compliance__more">
          <span>{t("compliance.more")}</span>
          <ArrowIcon />
        </Link>
      )}
    </div>
  );

  const chapters: StoryChapter[] = CHAPTERS.map((c) => ({
    id: c.key,
    time: t(`chapters.${c.key}.time`),
    shot: shot(c.shot, c.frame),
    extra: c.extra ? shot(c.extra, c.extraFrame ?? "browser") : undefined,
    comic: c.comic ? `/comic/panel-${c.comic}.webp` : undefined,
    body: (
      <>
        <h3 className="story-chapter__title">{t(`chapters.${c.key}.title`)}</h3>
        <p className="story-chapter__copy">{t(`chapters.${c.key}.copy`)}</p>
        <Chips
          items={c.chips.map(([key, Icon]) => [key, Icon, t(`chapters.${c.key}.chips.${key}`)])}
        />
        {c.key === "after" && compliance}
      </>
    ),
  }));

  const more: [string, Icon, ReactNode][] = [
    ["assistant", Sparkles, t("more.assistant.copy")],
    ["api", Webhook, t("more.api.copy")],
    [
      "openSource",
      Github,
      t.rich("more.openSource.copy", {
        compare: (chunks) => (
          <a href={docsUrl(locale, "selbst-betreiben/gehostet-oder-selbst/")}>{chunks}</a>
        ),
      }),
    ],
  ];

  return (
    <section className="features" id="features" aria-labelledby="features-title">
      <header className="section-head">
        <h2 className="section-title" id="features-title">
          <span>{t("titleL1")}</span>{" "}
          <span className="u-accent">{t("titleL2")}</span>
        </h2>
        <p className="section-sub">{t("sub")}</p>
      </header>

      <FeatureStory chapters={chapters} label={t("progressLabel")} />

      <div className="story-more">
        <h3 className="story-more__title">{t("more.title")}</h3>
        <ul className="story-more__list">
          {more.map(([key, Icon, copy]) => (
            <li key={key} className="story-more__card">
              <span className="story-more__icon" aria-hidden="true">
                <Icon />
              </span>
              <div>
                <h4>{t(`more.${key}.title`)}</h4>
                <p>{copy}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
