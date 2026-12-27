import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import styles from "./SiteHeader.module.css";

export function SiteHeader() {
  const t = useTranslations("Nav");
  return (
    <header className={styles.header}>
      <a href="#content" className={styles.skip}>
        {t("skip")}
      </a>
      <nav className={styles.bar} aria-label={t("main")}>
        <Link href="/" className={styles.brand} aria-label={t("home")}>
          Malini<span className={styles.mark}>?</span>
        </Link>
        <Link href="/add" className={styles.link}>
          {t("add")}
        </Link>
        <Link href="/about" className={styles.link}>
          {t("about")}
        </Link>
        <LanguageSwitcher />
      </nav>
    </header>
  );
}
