import type { ReactNode } from "react";
import styles from "./Hero.module.css";

interface HeroProps {
  heading: string;
  intro: string;
  children?: ReactNode;
}

/** The dark banner at the top of the home page. The search form goes inside it. */
export function Hero({ heading, intro, children }: HeroProps) {
  return (
    <section className={styles.hero}>
      <h1>{heading}</h1>
      <p>{intro}</p>
      {children}
    </section>
  );
}
