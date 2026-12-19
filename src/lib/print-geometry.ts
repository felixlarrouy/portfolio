export type PrintGeometry = {
  paperWidth: number;
  paperHeight: number;
  availableWidth: number;
  availableHeight: number;
  photoWidth: number;
  photoHeight: number;
  photoLeft: number;
  photoTop: number;
  extraHorizontalSpace: number;
  extraVerticalSpace: number;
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

  const scale = Math.min(availableWidth / sourceWidth, availableHeight / sourceHeight);
  const photoWidth = sourceWidth * scale;
  const photoHeight = sourceHeight * scale;
  const extraHorizontalSpace = availableWidth - photoWidth;
  const extraVerticalSpace = availableHeight - photoHeight;

  return {
    paperWidth,
    paperHeight,
    availableWidth,
    availableHeight,
    photoWidth,
    photoHeight,
    photoLeft: margin + extraHorizontalSpace / 2,
    photoTop: margin + extraVerticalSpace / 2,
    extraHorizontalSpace,
    extraVerticalSpace,
  };
}
