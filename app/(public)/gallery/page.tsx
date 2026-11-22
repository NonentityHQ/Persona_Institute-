import { getGalleryPageData } from "@/lib/sanity/server";
import GalleryPageClient from "./GalleryPageClient";

export const metadata = {
  title: "Gallery | Persona Institute",
  description: "Explore classes, events and memorable moments at Persona Institute.",
};

export const revalidate = 120;

export default async function GalleryPage() {
  const { items } = await getGalleryPageData();
  return <GalleryPageClient items={items} />;
}
