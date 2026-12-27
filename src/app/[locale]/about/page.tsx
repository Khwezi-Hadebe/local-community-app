import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { DeleteMyData } from "@/components/forms/DeleteMyData";

const CITY_DATA_URL = "https://odp-cctegis.opendata.arcgis.com/datasets/cctegis::taxi-routes";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("About");
  return { title: t("heading") };
}

export default function AboutPage() {
  const t = useTranslations("About");
  return (
    <>
      <header className="stack">
        <h1 className="page-title">{t("heading")}</h1>
        <p>{t("intro")}</p>
      </header>
      <section className="card stack">
        <h2>{t("fareHeading")}</h2>
        <p>{t("fareText")}</p>
      </section>
      <section className="card stack">
        <h2>{t("privacyHeading")}</h2>
        <p>{t("privacyText")}</p>
        <p>{t("deleteText")}</p>
        <DeleteMyData />
      </section>
      <section className="card stack">
        <h2>{t("dataHeading")}</h2>
        <p>{t("dataText")}</p>
        <a href={CITY_DATA_URL}>{t("dataLink")}</a>
      </section>
    </>
  );
}
