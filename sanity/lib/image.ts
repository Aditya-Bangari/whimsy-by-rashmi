import imageUrlBuilder from "@sanity/image-url";
import type { SanityImage } from "@/lib/types";
import { client } from "./client";

const builder = imageUrlBuilder(client);

export function urlFor(src: SanityImage) {
  return builder.image(src).auto("format");
}
