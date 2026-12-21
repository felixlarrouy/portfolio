import type { Metadata } from "next";
import { getStartingPrintPrice } from "@/data/print-config";
import { printArtworks } from "@/data/print-photos";
import { PrintsGallery } from "@/components/PrintsGallery";

export const metadata: Metadata = {
  title: "Tirages d'art | Félix Larrouy Photographie",
  description:
    "Découvrez une sélection de photographies de montagne disponibles en tirage d'art.",
};

type PageProps = {
  searchParams: Promise<{ orientation?: string | string[] }>;
};

export default async function PrintsPage({ searchParams }: PageProps) {
  const { orientation } = await searchParams;
  const startingPrice = getStartingPrintPrice();

  return (
    <PrintsGallery
      artworks={printArtworks}
      startingPrice={startingPrice}
      initialOrientation={orientation === "portrait" ? "portrait" : "landscape"}
    />
  );
}
