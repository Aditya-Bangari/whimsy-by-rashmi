/**
 * Bulk import: CSV + photo folder → Sanity.
 * Usage: pnpm run import -- --csv products.csv --photos ./photos [--dry-run]
 * (Must be `pnpm run import` — plain `pnpm import` hits pnpm's built-in command.)
 * Requires SANITY_API_WRITE_TOKEN in the environment (manage.sanity.io → API → Tokens, "Editor").
 * Idempotent: deterministic _ids mean re-runs update rather than duplicate.
 */
import { parse } from "csv-parse/sync";
import { createClient } from "next-sanity";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import path from "node:path";

// tsx does not auto-load Next's .env.local — pick up Sanity env vars from it.
try {
  process.loadEnvFile(path.join(process.cwd(), ".env.local"));
} catch {
  // no .env.local — rely on the ambient environment
}
import {
  rowToSeed,
  slugify,
  type CsvRow,
  type ProductSeed,
} from "../lib/import-transform";

const arg = (flag: string): string | undefined => {
  const i = process.argv.indexOf(flag);
  return i === -1 ? undefined : process.argv[i + 1];
};
const csvPath = arg("--csv");
const photosDir = arg("--photos");
const dryRun = process.argv.includes("--dry-run");

if (!csvPath || !photosDir) {
  console.error(
    "Usage: pnpm run import -- --csv <file> --photos <dir> [--dry-run]",
  );
  process.exit(1);
}
if (!dryRun && !process.env.SANITY_API_WRITE_TOKEN) {
  console.error("SANITY_API_WRITE_TOKEN is required (skip with --dry-run)");
  process.exit(1);
}

// Created lazily so --dry-run works with no Sanity env configured at all.
const makeClient = () => {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  if (!projectId || projectId === "placeholder0") {
    console.error(
      "NEXT_PUBLIC_SANITY_PROJECT_ID is missing or still the placeholder — set the real project id in .env.local",
    );
    process.exit(1);
  }
  return createClient({
    projectId,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
    apiVersion: "2026-07-01",
    token: process.env.SANITY_API_WRITE_TOKEN,
    useCdn: false,
  });
};

async function main() {
  const rows: CsvRow[] = parse(readFileSync(csvPath!, "utf8"), {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  const seeds: ProductSeed[] = [];
  const errors: string[] = [];
  for (const [i, row] of rows.entries()) {
    try {
      const seed = rowToSeed(row);
      const photoPath = path.join(photosDir!, seed.photoFilename);
      if (!existsSync(photoPath)) {
        throw new Error(`"${seed.name}": photo not found at ${photoPath}`);
      }
      seeds.push(seed);
    } catch (e) {
      errors.push(`Row ${i + 2}: ${e instanceof Error ? e.message : e}`);
    }
  }

  if (errors.length > 0) {
    console.error(`❌ ${errors.length} bad row(s):\n${errors.join("\n")}`);
    process.exit(1);
  }
  console.log(`✅ ${seeds.length} rows validated.`);
  if (dryRun) return;

  const client = makeClient();

  // Ensure categories
  const categorySlugs = [...new Set(seeds.map((s) => s.categorySlug))];
  for (const [i, slug] of categorySlugs.entries()) {
    const name = slug.charAt(0).toUpperCase() + slug.slice(1);
    await client.createIfNotExists({
      _id: `category-${slug}`,
      _type: "category",
      name,
      slug: { current: slug },
      displayOrder: (i + 1) * 10,
    });
  }
  console.log(`✅ ${categorySlugs.length} categories ensured.`);

  // Ensure settings singleton
  await client.createIfNotExists({
    _id: "siteSettings",
    _type: "siteSettings",
    brandName: "Whimsy by Rashmi",
    whatsappNumber: "919971534065",
    announcement: "Free shipping over ₹499",
    freeShippingThreshold: 499,
    deliveryNote: "Ships in 2–3 days",
  });
  console.log("✅ Site settings ensured.");

  // Upload photos + products
  for (const [i, seed] of seeds.entries()) {
    const photoPath = path.join(photosDir!, seed.photoFilename);
    const asset = await client.assets.upload(
      "image",
      createReadStream(photoPath),
      { filename: seed.photoFilename },
    );
    const { categorySlug, photoFilename, ...doc } = seed;
    await client.createOrReplace({
      ...doc,
      photos: [
        {
          _type: "image",
          _key: "photo-1",
          asset: { _type: "reference", _ref: asset._id },
        },
      ],
      category: { _type: "reference", _ref: `category-${categorySlug}` },
    });
    console.log(`  [${i + 1}/${seeds.length}] ${seed.name}`);
  }
  console.log("🎉 Import complete.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
