import { useTranslations } from "next-intl";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";

export default function HomePage() {
  const t = useTranslations("Home");
  return (
    <>
      <Hero heading={t("heading")} intro={t("intro")} />
      <HowItWorks />
    </>
  );
}
