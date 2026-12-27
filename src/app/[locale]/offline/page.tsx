import { useTranslations } from "next-intl";
import { Notice } from "@/components/Notice";

/** Saved by the service worker and shown when a page is not available offline. */
export default function OfflinePage() {
  const t = useTranslations("Offline");
  return <Notice heading={t("heading")} text={t("text")} />;
}
