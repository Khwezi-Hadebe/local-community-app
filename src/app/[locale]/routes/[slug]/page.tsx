import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { cache } from "react";
import { FareSummaryCard } from "@/components/FareSummaryCard";
import { ReportForm } from "@/components/forms/ReportForm";
import { RouteFacts } from "@/components/RouteFacts";
import { RouteMap } from "@/components/RouteMap";
import { ShareLink } from "@/components/ShareLink";
import { Link } from "@/i18n/navigation";
import { todayInSouthAfrica } from "@/lib/dates";
import { getDb } from "@/lib/db/client";
import { getFareSummaries } from "@/lib/fares/fareRepository";
import { formatRand } from "@/lib/fares/money";
import { findRoute } from "@/lib/routes/routeRepository";

/** The title and the page both need the route, so one request loads it once. */
const loadRoute = cache((slug: string) => findRoute(getDb(), slug));

type RoutePageProps = PageProps<"/[locale]/routes/[slug]">;

export async function generateMetadata({ params }: RoutePageProps): Promise<Metadata> {
  const route = await loadRoute((await params).slug);
  if (!route) return {};
  const t = await getTranslations("Route");
  return { title: t("title", { origin: route.origin, destination: route.destination }) };
}

export default async function RoutePage({ params }: RoutePageProps) {
  const route = await loadRoute((await params).slug);
  if (!route) notFound();

  const t = await getTranslations("Route");
  const summary = (await getFareSummaries(getDb(), [route._id])).get(route._id);
  const { origin, destination } = route;
  const message = summary
    ? t("whatsappWithFare", { origin, destination, fare: formatRand(summary.typicalCents) })
    : t("whatsappNoFare", { origin, destination });

  return (
    <>
      <header>
        <h1 className="page-title">{t("title", { origin, destination })}</h1>
        <RouteFacts route={route} />
      </header>
      <div className="columns">
        <FareSummaryCard summary={summary} />
        <RouteMap route={route} />
      </div>
      <ReportForm routeId={route._id} today={todayInSouthAfrica()} />
      <div className="button-row">
        <ShareLink label={t("whatsapp")} message={message} />
        <Link
          href={{ pathname: "/", query: { from: destination, to: origin } }}
          prefetch={false}
          className="button button-secondary"
        >
          {t("wayBack")}
        </Link>
      </div>
    </>
  );
}
