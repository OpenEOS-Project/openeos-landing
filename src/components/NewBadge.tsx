import { useTranslations } from "next-intl";
import { Sparkles } from "lucide-react";

/** Kleines Abzeichen „Neu“ — Gegenstück zu ComingSoonBadge, gleiche Form. */
export function NewBadge() {
  const t = useTranslations("tse");
  return (
    <span className="new-badge">
      <Sparkles aria-hidden="true" />
      {t("new")}
    </span>
  );
}
