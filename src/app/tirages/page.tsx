import type { Metadata } from "next";
import { getStartingPrintPrice } from "@/data/print-config";
import { printArtworks } from "@/data/print-photos";
import { PrintsGallery } from "@/components/PrintsGallery";

export const metadata: Metadata = {
  title: "Tirages d'art | Félix Larrouy Photographie",
  description:
    "Découvrez une sélection de photographies de montagne disponibles en tirage d'art.",
};

export default function PrintsPage() {
  const startingPrice = getStartingPrintPrice();

  return (
    <PrintsGallery artworks={printArtworks} startingPrice={startingPrice} />
  );
}
