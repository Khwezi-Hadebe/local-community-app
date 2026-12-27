import type { Metadata, Viewport } from "next";
import { Inter, Sora } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Suspense, type ReactNode } from "react";
import { DemoBanner } from "@/components/DemoBanner";
import { OfflineSupport } from "@/components/OfflineSupport";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { routing } from "@/i18n/routing";
import { cssVariables, palette } from "@/theme/tokens";
import "../globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora" });

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export const viewport: Viewport = { themeColor: palette.ocean900 };

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Meta");
  return {
    title: { default: t("title"), template: "%s | Malini?" },
    description: t("description"),
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html lang={locale} className={`${inter.variable} ${sora.variable}`}>
      <head>
        <style>{cssVariables()}</style>
      </head>
      <body>
        <NextIntlClientProvider>
          <Suspense>
            <SiteHeader />
          </Suspense>
          <DemoBanner />
          <main id="content">{children}</main>
          <SiteFooter />
          <OfflineSupport />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
