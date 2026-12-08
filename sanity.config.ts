"use client";

import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";

export default defineConfig({
  basePath: "/studio",
  title: "Whimsy by Rashmi",
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: { types: schemaTypes },
});
