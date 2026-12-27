import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AddRouteForm } from "@/components/forms/AddRouteForm";
import { todayInSouthAfrica } from "@/lib/dates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("AddRoute");
  return { title: t("heading") };
}

export default async function AddRoutePage() {
  const t = await getTranslations("AddRoute");
  return (
    <>
      <header className="stack">
        <h1 className="page-title">{t("heading")}</h1>
        <p>{t("intro")}</p>
      </header>
      <AddRouteForm today={todayInSouthAfrica()} />
    </>
  );
}
