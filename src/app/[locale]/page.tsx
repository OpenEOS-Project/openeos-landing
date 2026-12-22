import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { pageMetadata } from "@/lib/site";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { Features } from "@/components/sections/Features";
import { Pricing } from "@/components/sections/Pricing";
import { holeAktuelleVersion } from "@/lib/changelog-api";
import { OpenSource } from "@/components/sections/OpenSource";
import { CTA } from "@/components/sections/CTA";
import { TseSpotlight } from "@/components/sections/TseSpotlight";
import { tseLaunchSpotlight } from "@/lib/tse-availability";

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

  const release = await holeAktuelleVersion();

  return (
    <>
      <Header />
      <main>
        <Hero release={release} />
        {tseLaunchSpotlight && <TseSpotlight />}
        <Features />
        <Pricing />
        <OpenSource />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
