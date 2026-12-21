import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PrintConfigurator } from "@/components/PrintConfigurator";
import { getPrintArtwork, printArtworks } from "@/data/print-photos";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return printArtworks.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const artwork = getPrintArtwork(slug);

  if (!artwork) return {};

  return {
    title: `${artwork.title} | Tirages d'art`,
    description: `Configurez le tirage d'art « ${artwork.title} » et demandez un devis personnalisé.`,
  };
}

export default async function PrintArtworkPage({ params }: PageProps) {
  const { slug } = await params;
  const artwork = getPrintArtwork(slug);

  if (!artwork) notFound();

  return (
    <div className="relative left-1/2 w-[calc(100vw-3rem)] max-w-none -translate-x-1/2">
      <PrintConfigurator artwork={artwork} />
    </div>
  );
}
