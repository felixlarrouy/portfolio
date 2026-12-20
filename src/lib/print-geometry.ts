export type PrintGeometry = {
  paperWidth: number;
  paperHeight: number;
  availableWidth: number;
  availableHeight: number;
  photoWidth: number;
  photoHeight: number;
  photoLeft: number;
  photoTop: number;
};

export function getPrintGeometry(
  sourceWidth: number,
  sourceHeight: number,
  paperWidth: number,
  paperHeight: number,
  margin: number,
): PrintGeometry {
  const availableWidth = paperWidth - margin * 2;
  const availableHeight = paperHeight - margin * 2;

  if (
    sourceWidth <= 0 ||
    sourceHeight <= 0 ||
    availableWidth <= 0 ||
    availableHeight <= 0
  ) {
    throw new Error("Les dimensions de la photo, du papier et des marges doivent être valides.");
  }

  return {
    paperWidth,
    paperHeight,
    availableWidth,
    availableHeight,
    photoWidth: availableWidth,
    photoHeight: availableHeight,
    photoLeft: margin,
    photoTop: margin,
  };
}
