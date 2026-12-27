import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Hero } from "@/components/Hero";
import { HowItWorks } from "@/components/HowItWorks";
import { LoadingCards } from "@/components/LoadingCards";
import { RecentRoutes } from "@/components/RecentRoutes";
import { SearchForm } from "@/components/SearchForm";
import { SearchResults } from "@/components/SearchResults";
import { getDb } from "@/lib/db/client";
import { listPlaces } from "@/lib/routes/routeRepository";

const MAX_QUERY_LENGTH = 60;

/** A query parameter can be missing or repeated. */
function readParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, MAX_QUERY_LENGTH) ?? "";
}

export default async function HomePage({ searchParams }: PageProps<"/[locale]">) {
  const params = await searchParams;
  const search = { from: readParam(params.from), to: readParam(params.to) };
  const isSearching = Boolean(search.from || search.to);
  const t = await getTranslations("Home");
  const places = await listPlaces(getDb());

  return (
    <>
      <Hero heading={t("heading")} intro={t("intro")}>
        <SearchForm places={places} search={search} />
      </Hero>
      <Suspense key={`${search.from}|${search.to}`} fallback={<LoadingCards />}>
        {isSearching ? <SearchResults search={search} /> : <RecentRoutes />}
      </Suspense>
      {!isSearching && <HowItWorks />}
    </>
  );
}
