import { createClient } from "next-sanity";
import { dataset, projectId } from "../env";

export const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-07-01",
  useCdn: true,
});

export async function sanityFetch<T>(
  query: string,
  params: Record<string, unknown> = {},
  options?: { revalidate?: number },
): Promise<T> {
  return client.fetch<T>(query, params, {
    next: { revalidate: options?.revalidate ?? 3600, tags: ["sanity"] },
  });
}
