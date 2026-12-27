import { useTranslations } from "next-intl";
import styles from "./HowItWorks.module.css";

const STEPS = ["search", "compare", "share"] as const;

export function HowItWorks() {
  const t = useTranslations("HowItWorks");
  return (
    <section className="stack" aria-labelledby="how-it-works">
      <h2 id="how-it-works">{t("heading")}</h2>
      <ol className={styles.steps}>
        {STEPS.map((step, index) => (
          <li key={step} className="card">
            <span className={styles.number} aria-hidden="true">
              {index + 1}
            </span>
            <h3>{t(`${step}Title`)}</h3>
            <p className="muted">{t(`${step}Text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
