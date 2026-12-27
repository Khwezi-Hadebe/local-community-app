import { useTranslations } from "next-intl";
import styles from "./LoadingCards.module.css";

export function LoadingCards() {
  const t = useTranslations("Search");
  return (
    <div className={styles.cards} role="status" aria-label={t("loading")}>
      {[1, 2, 3, 4].map((card) => (
        <div key={card} className={`card ${styles.card}`} />
      ))}
    </div>
  );
}
