"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type KeyboardEvent } from "react";
import type { PrintArtwork } from "@/data/print-photos";

type Props = {
  artworks: PrintArtwork[];
  startingPrice: number | null;
  initialOrientation: Orientation;
};

type Orientation = "landscape" | "portrait";

const orientations: { id: Orientation; label: string }[] = [
  { id: "landscape", label: "Format Paysage" },
  { id: "portrait", label: "Format Portrait" },
];

const currency = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

export function PrintsGallery({
  artworks,
  startingPrice,
  initialOrientation,
}: Props) {
  const router = useRouter();
  const [orientation, setOrientation] = useState<Orientation>(initialOrientation);
  const visibleArtworks = artworks.filter((artwork) =>
    orientation === "landscape"
      ? artwork.photo.width >= artwork.photo.height
      : artwork.photo.width < artwork.photo.height,
  );

  function selectOrientation(nextOrientation: Orientation) {
    setOrientation(nextOrientation);
    router.replace(
      nextOrientation === "portrait"
        ? "/tirages?orientation=portrait"
        : "/tirages",
      { scroll: false },
    );
  }

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const currentIndex = orientations.findIndex((tab) => tab.id === orientation);
    let nextIndex: number | undefined;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % orientations.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + orientations.length) % orientations.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = orientations.length - 1;
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      selectOrientation(orientations[nextIndex].id);
      document.getElementById(`prints-tab-${orientations[nextIndex].id}`)?.focus();
    }
  }

  return (
    <div className="space-y-6 md:space-y-8">
      <header className="mx-auto max-w-2xl space-y-3 text-center">
        <h1 className="text-4xl md:text-5xl">Tirages d&apos;art</h1>
        <p className="text-sm leading-6 text-neutral-600 md:text-base">
          Une sélection de paysages à faire vivre chez vous. Chaque tirage est
          préparé à la demande, sans commande ni paiement en ligne.
        </p>
      </header>

      <div className="space-y-8">
        <div
          aria-label="Orientation des photographies"
          className="flex justify-center gap-2"
          role="tablist"
        >
          {orientations.map((tab) => (
            <button
              key={tab.id}
              id={`prints-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={orientation === tab.id}
              aria-controls="prints-panel"
              tabIndex={orientation === tab.id ? 0 : -1}
              onClick={() => selectOrientation(tab.id)}
              onKeyDown={handleTabKeyDown}
              className={`min-h-11 border-b-2 px-4 py-2 text-sm transition-colors ${
                orientation === tab.id
                  ? "border-black text-black"
                  : "border-transparent text-neutral-600 hover:border-neutral-400 hover:text-black"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <section
          id="prints-panel"
          role="tabpanel"
          aria-labelledby={`prints-tab-${orientation}`}
          aria-label="Photographies disponibles en tirage"
          className={`relative left-1/2 grid w-screen -translate-x-1/2 grid-cols-1 gap-x-7 gap-y-8 px-4 sm:grid-cols-3 md:px-8 lg:gap-y-12 ${
            orientation === "portrait" ? "lg:grid-cols-4" : ""
          }`}
        >
          {visibleArtworks.map((artwork, index) => (
            <article key={artwork.slug} className="min-w-0">
              <Link
                href={`/tirages/${artwork.slug}?orientation=${orientation}`}
                className="relative block w-full overflow-hidden border-3 border-black"
                style={{
                  aspectRatio: `${artwork.photo.width} / ${artwork.photo.height}`,
                }}
              >
                <Image
                  src={artwork.photo.srcSet?.[1]?.src ?? artwork.photo.src}
                  alt={artwork.title}
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes="(min-width: 640px) 30vw, calc(100vw - 32px)"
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
                    href={`/tirages/${artwork.slug}?orientation=${orientation}`}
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
    </div>
  );
}
