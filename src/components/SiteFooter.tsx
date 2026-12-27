import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const t = useTranslations("Footer");
  const nav = useTranslations("Nav");
  return (
    <footer className={styles.footer}>
      <p>{t("disclaimer")}</p>
      <p className={styles.links}>
        <Link href="/add">{nav("add")}</Link>
        <Link href="/about">{nav("about")}</Link>
      </p>
    </footer>
  );
}
