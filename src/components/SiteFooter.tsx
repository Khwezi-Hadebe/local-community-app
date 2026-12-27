import { useTranslations } from "next-intl";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const t = useTranslations("Footer");
  return (
    <footer className={styles.footer}>
      <p>{t("disclaimer")}</p>
    </footer>
  );
}
