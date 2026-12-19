import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getStartingPrintPrice } from "@/data/print-config";
import { printArtworks } from "@/data/print-photos";

const currency = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export const metadata: Metadata = {
  title: "Tirages d'art | Félix Larrouy Photographie",
  description:
    "Découvrez une sélection de photographies de montagne disponibles en tirage d'art.",
};

export default function PrintsPage() {
  const startingPrice = getStartingPrintPrice();

  return (
    <div className="space-y-12 md:space-y-16">
      <header className="mx-auto max-w-2xl space-y-3 text-center">
        <h1 className="text-4xl md:text-5xl">Tirages d&apos;art</h1>
        <p className="text-sm leading-6 text-neutral-600 md:text-base">
          Une sélection de paysages à faire vivre chez vous. Chaque tirage est
          préparé à la demande, sans commande ni paiement en ligne.
        </p>
      </header>

      <section
        aria-label="Photographies disponibles en tirage"
        className="relative left-1/2 grid w-screen -translate-x-1/2 grid-cols-1 gap-x-7 gap-y-8 px-4 sm:grid-cols-2 md:px-8 lg:gap-y-12"
      >
        {printArtworks.map((artwork, index) => (
          <article key={artwork.slug} className="min-w-0">
            <Link
              href={`/tirages/${artwork.slug}`}
              className="relative block w-full overflow-hidden border-3 border-black"
              style={{ aspectRatio: `${artwork.photo.width} / ${artwork.photo.height}` }}
            >
              <Image
                src={artwork.photo.srcSet?.[1]?.src ?? artwork.photo.src}
                alt={artwork.title}
                fill
                loading={index === 0 ? "eager" : "lazy"}
                sizes="(min-width: 640px) 46vw, calc(100vw - 32px)"
                className="object-cover"
              />
            </Link>
            <div className="flex items-center justify-between gap-4 pt-4">
              <h2 className="min-w-0 text-xl">{artwork.title}</h2>
              <div className="flex shrink-0 items-center gap-4">
                <p className="text-sm text-neutral-600">
                  {startingPrice === null
                    ? "Prix sur demande"
                    : `À partir de ${currency.format(startingPrice)}`}
                </p>
                <Link
                  href={`/tirages/${artwork.slug}`}
                  className="inline-flex min-h-11 items-center border-b border-neutral-400 py-2 text-sm transition-colors hover:border-black"
                >
                  Voir les options
                  <span className="sr-only"> pour {artwork.title}</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
