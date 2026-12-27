import { useTranslations } from "next-intl";
import { isDemoDatabase } from "@/lib/config";
import styles from "./DemoBanner.module.css";

export function DemoBanner() {
  const t = useTranslations("Demo");
  if (!isDemoDatabase()) return null;
  return <p className={styles.banner}>{t("banner")}</p>;
}
