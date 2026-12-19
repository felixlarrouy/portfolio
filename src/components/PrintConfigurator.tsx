"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { socialLinks } from "@/data/socialLinks";
import {
  getPrintPrice,
  printFormats,
  printPaper,
  type PrintFormat,
} from "@/data/print-config";
import type { PrintArtwork } from "@/data/print-photos";
import { getPrintGeometry } from "@/lib/print-geometry";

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
  const [margin, setMargin] = useState(0);
  const [photoUnavailable, setPhotoUnavailable] = useState(false);

  const { photo, title } = artwork;
  const selectedFormat =
    printFormats.find((format) => format.id === selectedFormatId) ?? printFormats[0];
  const paperDimensions = getFormatDimensions(
    selectedFormat,
    photo.width >= photo.height,
  );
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

  const priceLabel = price === null ? "À renseigner" : currency.format(price);
  const subject = `Demande de devis — ${title}`;
  const body = [
    "Bonjour Félix,",
    "",
    "Je souhaiterais recevoir un devis pour le tirage suivant :",
    `Photographie : ${title}`,
    `Papier : ${printPaper.name}`,
    `Format du papier : ${paperDimensions.width} × ${paperDimensions.height} cm`,
    `Marge blanche choisie : ${safeMargin === 0 ? "aucune" : `${safeMargin} cm sur chaque côté`}`,
    `Estimation affichée : ${priceLabel}`,
    "",
    "Merci !",
  ].join("\n");
  const requestUrl = `${socialLinks.email.href}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="space-y-8">

      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:gap-14">
        <figure className="lg:sticky lg:top-8">
          <div className="relative h-[min(72vh,56rem)] min-h-[20rem] w-full bg-neutral-50">
            {photoUnavailable ? (
              <p
                className="absolute inset-0 flex items-center justify-center px-6 text-center text-sm text-neutral-600"
                role="alert"
              >
                Cette photographie est momentanément indisponible.
              </p>
            ) : (
              <Image
                src={photo.src}
                alt={title}
                fill
                loading="eager"
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-contain"
                onError={() => setPhotoUnavailable(true)}
              />
            )}
          </div>
        </figure>

        <section className="space-y-8" aria-label="Options du tirage">
          <header className="space-y-3">
            <h1 className="text-4xl md:text-5xl">{title}</h1>
            <p className="text-sm text-neutral-500">
              Impression en France par le laboratoire photo Picto.
            </p>
          </header>

          <div className="space-y-5 border-y border-neutral-200 py-6">
            <div className="space-y-2">
              <h2 className="text-sm font-medium">{printPaper.name}</h2>
              <p className="text-sm leading-6 text-neutral-600">
                {printPaper.description}
              </p>
            </div>
            <fieldset className="space-y-3">
              <legend className="text-sm">Format du papier</legend>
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
              <label htmlFor="print-margin" className="block text-sm">
                Marge blanche
              </label>
              <p className="text-xs text-neutral-500">
                Même largeur sur les quatre côtés ; comprise dans le format du papier.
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
              </div>
              <div className="flex justify-between text-xs text-neutral-500">
                <span>0 cm</span>
                <span>{maxMargin} cm</span>
              </div>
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
                <p className="text-xs text-neutral-500">Estimation</p>
                <p className="mt-1 text-xl">
                  {price === null ? "Sur demande" : currency.format(price)}
                </p>
              </div>
            </div>

            <div className="flex min-h-48 items-center justify-center bg-neutral-100 px-5 py-7">
              <div
                className="relative shrink-0 bg-neutral-900 p-2 shadow-xl"
                style={{
                  width: `min(100%, ${Math.min(360, (paperDimensions.width / paperDimensions.height) * 280)}px)`,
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
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 30vw, 80vw"
                      className="object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>
            <p className="text-xs text-neutral-500">
              Cadre de présentation simulé ; non inclus dans le tirage ni dans le tarif.
            </p>

            {photoUnavailable ? (
              <p className="text-sm text-red-700" role="alert">
                La demande de devis est indisponible car la photo ne peut pas être chargée.
              </p>
            ) : (
              <a
                href={requestUrl}
                className="inline-flex min-h-12 w-full items-center justify-center border border-black bg-black px-5 py-3 text-sm text-white transition-colors hover:bg-white hover:text-black"
              >
                Demander un devis
              </a>
            )}
            <p className="text-center text-xs text-neutral-500">
              Votre email s&apos;ouvrira avec ces détails. Aucune commande ni paiement.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
