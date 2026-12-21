"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useState, type ComponentProps } from "react";
import { socialLinks } from "@/data/socialLinks";
import {
  getPrintPrice,
  getStartingPrintPrice,
  printFormats,
  printPaper,
  type PrintFormat,
} from "@/data/print-config";
import type { PrintArtwork } from "@/data/print-photos";
import { getPrintGeometry } from "@/lib/print-geometry";

import "yet-another-react-lightbox/styles.css";

const Lightbox = dynamic(
  async () => {
    const [lightboxModule, { default: Fullscreen }, { default: Zoom }] =
      await Promise.all([
        import("yet-another-react-lightbox"),
        import("yet-another-react-lightbox/plugins/fullscreen"),
        import("yet-another-react-lightbox/plugins/zoom"),
      ]);
    const LightboxComponent = lightboxModule.default;

    return function LazyLightbox(
      props: ComponentProps<typeof LightboxComponent>,
    ) {
      return <LightboxComponent {...props} plugins={[Fullscreen, Zoom]} />;
    };
  },
  { ssr: false },
);

type Props = {
  artwork: PrintArtwork;
};

const currency = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

function getFormatDimensions(format: PrintFormat, isLandscape: boolean) {
  return isLandscape
    ? { width: format.longSide, height: format.shortSide }
    : { width: format.shortSide, height: format.longSide };
}

function formatCentimeters(value: number) {
  return `${value.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} cm`;
}

export function PrintConfigurator({ artwork }: Props) {
  const [selectedFormatId, setSelectedFormatId] = useState<PrintFormat["id"]>(
    printFormats[0].id,
  );
  const [hasChangedFormat, setHasChangedFormat] = useState(false);
  const [margin, setMargin] = useState(0);
  const [photoUnavailable, setPhotoUnavailable] = useState(false);
  const [isPhotoEnlarged, setIsPhotoEnlarged] = useState(false);

  const { photo, title } = artwork;
  const selectedFormat =
    printFormats.find((format) => format.id === selectedFormatId) ?? printFormats[0];
  const paperDimensions = getFormatDimensions(
    selectedFormat,
    photo.width >= photo.height,
  );
  const maxImageHeight = photo.width >= photo.height ? 60 : 80;
  const maxMargin = Math.min(
    10,
    Math.ceil(Math.min(paperDimensions.width, paperDimensions.height) / 2) - 1,
  );
  const safeMargin = Math.min(margin, maxMargin);
  const geometry = getPrintGeometry(
    photo.width,
    photo.height,
    paperDimensions.width,
    paperDimensions.height,
    safeMargin,
  );
  const price = getPrintPrice(selectedFormatId);
  const startingPrice = getStartingPrintPrice();
  const displayedPrice = hasChangedFormat
    ? price === null
      ? "Prix sur demande"
      : currency.format(price)
    : startingPrice === null
      ? "Prix sur demande"
      : `À partir de ${currency.format(startingPrice)}`;

  const priceLabel = price === null ? "À renseigner" : currency.format(price);
  const message = [
    "Salut Félix !",
    "",
    "Je souhaiterais commander le tirage suivant :",
    `Photographie : ${title}`,
    `Format du papier : ${paperDimensions.width} × ${paperDimensions.height} cm`,
    `Marge blanche choisie : ${safeMargin === 0 ? "aucune" : `${safeMargin} cm sur chaque côté`}`,
    `Prix affiché : ${priceLabel}`,
    "",
    "Merci !",
  ].join("\n");
  const requestUrl = `https://wa.me/${socialLinks.whatsapp.phone}?text=${encodeURIComponent(message)}`;

  return (
    <div className="space-y-8">
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:gap-14">
        <figure className="space-y-3 lg:sticky lg:top-8">
          <div className="relative flex min-h-[10rem] items-start justify-center px-5">
            {photoUnavailable ? (
              <p
                className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-neutral-600"
                role="alert"
              >
                Cette photographie est momentanément indisponible.
              </p>
            ) : (
              <div
                className="shrink-0 bg-neutral-900 p-2 shadow-xl"
                style={{
                  width: `min(100%, 800px, ${(paperDimensions.width / paperDimensions.height) * maxImageHeight}vh)`,
                }}
              >
                <div
                  className="relative w-full overflow-hidden bg-white"
                  style={{
                    aspectRatio: `${paperDimensions.width} / ${paperDimensions.height}`,
                  }}
                >
                  <div
                    className="absolute"
                    style={{
                      left: `${(geometry.photoLeft / paperDimensions.width) * 100}%`,
                      top: `${(geometry.photoTop / paperDimensions.height) * 100}%`,
                      width: `${(geometry.photoWidth / paperDimensions.width) * 100}%`,
                      height: `${(geometry.photoHeight / paperDimensions.height) * 100}%`,
                    }}
                  >
                    <button
                      type="button"
                      aria-label={`Agrandir la photographie : ${title}`}
                      onClick={() => setIsPhotoEnlarged(true)}
                      className="absolute inset-0 block w-full cursor-pointer"
                    >
                      <Image
                        src={photo.src}
                        alt={title}
                        fill
                        loading="eager"
                        sizes="(min-width: 1024px) 45vw, 90vw"
                        className="object-cover"
                        onError={() => setPhotoUnavailable(true)}
                      />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
          <figcaption className="text-center text-xs text-neutral-500">
            Simulation du tirage avec cadre ; le cadre n&apos;est pas inclus.
          </figcaption>
        </figure>

        <section className="space-y-8" aria-label="Options du tirage">
          <header className="space-y-3">
            <h1 className="text-4xl md:text-5xl">{title}</h1>
            <p className="text-2xl md:text-3xl">
              {displayedPrice}
            </p>
          </header>

          <div className="space-y-5 border-y border-neutral-200 py-6">
            <fieldset className="space-y-3">
              <legend className="text-lg font-medium">Format du papier</legend>
              <p className="text-xs text-neutral-500">
                Dimensions finales, marges blanches comprises.
              </p>
              <select
                value={selectedFormatId}
                onChange={(event) => {
                  const formatId = event.target.value as PrintFormat["id"];
                  const format = printFormats.find((item) => item.id === formatId);

                  if (!format) return;

                  const dimensions = getFormatDimensions(
                    format,
                    photo.width >= photo.height,
                  );
                  setSelectedFormatId(formatId);
                  setHasChangedFormat(true);
                  setMargin((current) =>
                    current * 2 >= Math.min(dimensions.width, dimensions.height)
                      ? 0
                      : current,
                  );
                }}
                className="min-h-11 w-full border border-neutral-300 bg-white px-3 py-2 text-sm text-black outline-none transition-colors hover:border-black focus:border-black"
              >
                {printFormats.map((format) => {
                  const dimensions = getFormatDimensions(
                    format,
                    photo.width >= photo.height,
                  );

                  return (
                    <option key={format.id} value={format.id}>
                      {dimensions.width} × {dimensions.height} cm
                    </option>
                  );
                })}
              </select>
            </fieldset>

            <div className="space-y-3">
              <label htmlFor="print-margin" className="block text-lg font-medium">
                Marge blanche
              </label>
              <p className="text-xs text-neutral-500">
                Même largeur sur les quatre côtés ; comprise dans le format du papier. Peut nécessiter un léger recadrage de la photo.
              </p>
              <div className="relative pt-7">
                <output
                  htmlFor="print-margin"
                  className="absolute top-0 -translate-x-1/2 rounded bg-black px-2 py-1 text-xs text-white"
                  style={{ left: `${(safeMargin / maxMargin) * 100}%` }}
                >
                  {safeMargin} cm
                </output>
                <input
                  id="print-margin"
                  type="range"
                  min={0}
                  max={maxMargin}
                  step={1}
                  value={safeMargin}
                  onChange={(event) => setMargin(Number(event.target.value))}
                  aria-valuetext={`${safeMargin} cm`}
                  className="min-h-11 w-full accent-black"
                />
                <div className="-mt-2 flex justify-between text-xs text-neutral-500">
                  <span>0 cm</span>
                  <span>{maxMargin} cm</span>
                </div>
              </div>
            </div>
            <div className="space-y-2 border-t border-neutral-200 pt-5">
              <h2 className="text-lg font-medium">{printPaper.name}</h2>
              <p className="text-sm leading-6 text-neutral-600">
                <span className="block">
                  {printPaper.description.split("\n")[0]}
                </span>
                <span className="mt-2 block">
                  {printPaper.description.split("\n").slice(1).join("\n")}
                </span>
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start justify-between gap-5">
              <div className="space-y-1 text-sm text-neutral-600">
                <p>
                  Zone photo : {formatCentimeters(geometry.photoWidth)} ×{" "}
                  {formatCentimeters(geometry.photoHeight)}
                </p>
                <p>
                  Marge : {safeMargin === 0 ? "aucune" : `${safeMargin} cm de chaque côté`}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs text-neutral-500">Prix TTC, frais de port inclus</p>
                <p className="mt-1 text-xl">
                  {price === null ? "Sur demande" : currency.format(price)}
                </p>
              </div>
            </div>

            {photoUnavailable ? (
              <p className="text-sm text-red-700" role="alert">
                La demande de devis est indisponible car la photo ne peut pas être chargée.
              </p>
            ) : (
              <a
                href={requestUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center border border-black bg-black px-5 py-3 text-sm text-white transition-colors hover:bg-white hover:text-black"
              >
                Demande d'info via Whatsapp
              </a>
            )}
            <p className="text-center text-xs text-neutral-500">
              WhatsApp s&apos;ouvrira avec votre message prérempli. Aucune commande ni paiement.
            </p>
          </div>
        </section>
      </div>
      {isPhotoEnlarged && (
        <Lightbox
          slides={[{ src: photo.src, alt: title, width: photo.width, height: photo.height }]}
          open
          close={() => setIsPhotoEnlarged(false)}
          controller={{
            closeOnBackdropClick: true,
            closeOnPullDown: true,
          }}
          render={{
            buttonPrev: () => null,
            buttonNext: () => null,
          }}
        />
      )}
    </div>
  );
}
