import { useTranslations } from "next-intl";
import { Notice } from "@/components/Notice";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("Errors");
  return (
    <Notice heading={t("notFoundHeading")} text={t("notFoundText")}>
      <Link href="/" className="button">
        {t("goHome")}
      </Link>
    </Notice>
  );
}
