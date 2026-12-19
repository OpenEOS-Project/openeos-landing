import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Features } from "@/components/sections/Features";
import { Pricing, type PricingData } from "@/components/sections/Pricing";
import { holeAktuelleVersion } from "@/lib/changelog-api";
import { OpenSource } from "@/components/sections/OpenSource";
import { CTA } from "@/components/sections/CTA";
import { TseSpotlight } from "@/components/sections/TseSpotlight";
import { tseLaunchSpotlight } from "@/lib/tse-availability";

async function fetchPricingData(): Promise<PricingData | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) return null;

  try {
    const response = await fetch(`${apiUrl}/api/pricing`, {
      next: { revalidate: 300 },
    });

    if (!response.ok) return null;

    return await response.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata({ locale, path: "/" });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  /* Beides nebeneinander statt nacheinander — zwei Abrufe an dieselbe
     API, die nichts voneinander wissen. */
  const [pricingData, release] = await Promise.all([
    fetchPricingData(),
    holeAktuelleVersion(),
  ]);

  return (
    <>
      <Header />
      <main>
        <Hero release={release} />
        {tseLaunchSpotlight && <TseSpotlight />}
        <Features />
        <Pricing pricingData={pricingData} />
        <OpenSource />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
