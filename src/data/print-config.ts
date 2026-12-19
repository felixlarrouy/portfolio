export const printFormats = [
  { id: "20x30", shortSide: 20, longSide: 30 },
  { id: "30x45", shortSide: 30, longSide: 45 },
  { id: "40x60", shortSide: 40, longSide: 60 },
  { id: "50x75", shortSide: 50, longSide: 75 },
  { id: "60x90", shortSide: 60, longSide: 90 },
] as const;

export type PrintFormat = (typeof printFormats)[number];
export type PrintFormatId = PrintFormat["id"];

export const salePriceMultiplier = 2.5;

export const printPaper: {
  name: string;
  description: string;
  pricesEuros: Record<PrintFormatId, number | null>;
} = {
  name: "Fine Art Hahnemühle Bright White 310 g",
  description:
    "Papier mat 100 % coton, au blanc éclatant et au grain fin. Édition limitée à 30 exemplaires.",
  pricesEuros: {
    "20x30": 13.67,
    "30x45": 23.90,
    "40x60": 38.23,
    "50x75": 56.64,
    "60x90": 79.14,
  },
};

export function getPrintPrice(formatId: PrintFormatId): number | null {
  if (!Number.isFinite(salePriceMultiplier) || salePriceMultiplier <= 0) {
    throw new Error("Le coefficient multiplicateur doit être un nombre positif.");
  }

  const basePriceEuros = printPaper.pricesEuros[formatId];

  if (basePriceEuros === null) return null;
  if (!Number.isFinite(basePriceEuros) || basePriceEuros < 0) {
    throw new Error("Le prix de base doit être un montant positif exprimé en euros.");
  }

  const salePrice = basePriceEuros * salePriceMultiplier;
  return Math.ceil(salePrice);
}

export function getStartingPrintPrice(): number | null {
  const prices = printFormats
    .map((format) => getPrintPrice(format.id))
    .filter((price): price is number => price !== null);

  return prices.length ? Math.min(...prices) : null;
}
