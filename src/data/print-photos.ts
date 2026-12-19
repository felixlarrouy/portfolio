import manifest from "@/data/photo-manifest.json";
import type { Photo } from "@/types/photo";

export type PrintArtwork = {
  id: string;
  slug: string;
  title: string;
  photo: Photo;
  description?: string;
};

const printWorks: PrintArtwork[] = manifest.tirages.map((photo) => {
  const filename = photo.src.slice(photo.src.lastIndexOf("/") + 1);
  const id = filename.replace(/\.[^.]+$/, "");
  const slug = id
    .toLocaleLowerCase("fr-FR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const title = id
    .replace(/[-_]+/g, " ")
    .replace(/(^|\s)\S/g, (word) => word.toLocaleUpperCase("fr-FR"));

  return { id, slug, title, photo };
});

export const printArtworks: PrintArtwork[] = printWorks;

export function getPrintArtwork(slug: string): PrintArtwork | undefined {
  return printArtworks.find((artwork) => artwork.slug === slug);
}
