#!/usr/bin/env node
// Syncs site configuration between local files and Cloudflare R2 (`config/site.config.json`).
//
// Usage:
//   bun run migrate:config            # Uploads src/site.config.local.ts (or src/site.config.ts) to R2
//   bun run migrate:config -- --dry   # Preview the JSON payload without uploading
//   bun run migrate:config -- --pull  # Pull config/site.config.json from R2 into local override files
//
// After an upload, tells search engines which pages the change touches through
// IndexNow (scripts/lib/indexnow.mjs).

import { config } from "dotenv";
import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { notifyIndexNow, projectSlug } from "./lib/indexnow.mjs";

config({ path: ".env.local" });

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");
const LOCAL_TS_PATH = path.join(PROJECT_ROOT, "src", "site.config.local.ts");
const LOCAL_JSON_PATH = path.join(PROJECT_ROOT, "src", "site.config.local.json");
const DEFAULT_CONFIG_PATH = path.join(PROJECT_ROOT, "src", "site.config.ts");
const CONFIG_KEY = process.env.R2_CONFIG_KEY || "config/site.config.json";

const args = new Set(process.argv.slice(2));
const DRY = args.has("--dry");
const PULL = args.has("--pull");

function requireEnv(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing required env: ${name} (load .env.local first)`);
    process.exit(1);
  }
  return v;
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function createS3Client() {
  const ACCOUNT_ID = requireEnv("R2_ACCOUNT_ID");
  const ACCESS_KEY = requireEnv("R2_ACCESS_KEY_ID");
  const SECRET_KEY = requireEnv("R2_SECRET_ACCESS_KEY");
  const BUCKET = requireEnv("R2_BUCKET_NAME");

  const s3 = new S3Client({
    region: "auto",
    endpoint:
      process.env.R2_ENDPOINT ||
      `https://${ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: ACCESS_KEY, secretAccessKey: SECRET_KEY },
    forcePathStyle: true,
  });

  return { s3, BUCKET };
}

// Config lists that have their own page. A section whose list is empty has no page.
const SECTION_PAGES = {
  projects: "/projects",
  experiences: "/experience",
  hackathons: "/hackathons",
  research: "/research",
  writing: "/blogs",
};

// Config that only the home page shows.
const HOME_ONLY = new Set(["home", "socialPreviews"]);

/*
 * The pages a config change touches. The home page shows a bit of everything,
 * and anything else outside the section lists (name, nav, SEO, ...) appears on
 * every page, so it touches all the top-level pages. Each project also has its own page.
 */
function changedPages(before, after) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const changed = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter(
    (key) => !same(before[key], after[key])
  );
  if (changed.length === 0) return [];

  const sitewide = changed.some((key) => !(key in SECTION_PAGES) && !HOME_ONLY.has(key));
  const pages = new Set(["/"]);
  for (const [key, page] of Object.entries(SECTION_PAGES)) {
    const exists = !Array.isArray(after[key]) || after[key].length > 0;
    if (changed.includes(key) || (sitewide && exists)) pages.add(page);
  }

  if (changed.includes("projects")) {
    const bySlug = (list = []) => new Map(list.map((project) => [projectSlug(project), project]));
    const old = bySlug(before.projects);
    const now = bySlug(after.projects);
    for (const slug of new Set([...old.keys(), ...now.keys()])) {
      if (!same(old.get(slug), now.get(slug))) pages.add(`/projects/${slug}`);
    }
  }
  return [...pages];
}

async function readPublished(s3, BUCKET) {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: CONFIG_KEY }));
    return JSON.parse(await res.Body.transformToString());
  } catch (err) {
    if (err.name === "NoSuchKey" || err.$metadata?.httpStatusCode === 404) return {};
    throw err;
  }
}

async function writeLocalOverride(parsed) {
  const body = JSON.stringify(parsed, null, 2) + "\n";
  const tsContent = `import type { SiteConfig } from "@/site.config";\n\nexport const siteConfig: SiteConfig = ${JSON.stringify(parsed, null, 2)};\n`;
  await writeFile(LOCAL_JSON_PATH, body, "utf8");
  await writeFile(LOCAL_TS_PATH, tsContent, "utf8");
  console.log(`saved  src/site.config.local.json (${Buffer.byteLength(body)} bytes)`);
  console.log(`saved  src/site.config.local.ts (${Buffer.byteLength(tsContent)} bytes)`);
}

async function pullFromR2() {
  const { s3, BUCKET } = createS3Client();
  console.log(`R2 pull config ← bucket=${BUCKET} key=${CONFIG_KEY}\n`);

  const response = await s3.send(
    new GetObjectCommand({
      Bucket: BUCKET,
      Key: CONFIG_KEY,
    })
  );

  if (!response.Body) {
    console.error(`Empty response body for ${CONFIG_KEY}`);
    process.exit(1);
  }

  const raw = await response.Body.transformToString();
  const parsed = JSON.parse(raw);

  if (DRY) {
    console.log(JSON.stringify(parsed, null, 2));
    return;
  }

  await writeLocalOverride(parsed);
}

async function loadConfigForPush() {
  // Prefer the editable .ts override (script runs via Bun). Fall back to the
  // runtime JSON mirror, then the tracked demo template.
  if (await fileExists(LOCAL_TS_PATH)) {
    const mod = await import(pathToFileURL(LOCAL_TS_PATH).href);
    if (!mod.siteConfig) {
      console.error("Failed to load siteConfig from src/site.config.local.ts");
      process.exit(1);
    }
    return { siteConfig: mod.siteConfig, sourceLabel: "src/site.config.local.ts" };
  }

  if (await fileExists(LOCAL_JSON_PATH)) {
    const raw = await readFile(LOCAL_JSON_PATH, "utf8");
    return { siteConfig: JSON.parse(raw), sourceLabel: "src/site.config.local.json" };
  }

  const mod = await import(pathToFileURL(DEFAULT_CONFIG_PATH).href);
  if (!mod.siteConfig) {
    console.error("Failed to load siteConfig from src/site.config.ts");
    process.exit(1);
  }
  return { siteConfig: mod.siteConfig, sourceLabel: "src/site.config.ts" };
}

async function pushToR2() {
  const { siteConfig, sourceLabel } = await loadConfigForPush();
  const body = JSON.stringify(siteConfig, null, 2) + "\n";

  if (DRY) {
    console.log(
      `R2 migrate config (dry-run) from ${sourceLabel} → key=${CONFIG_KEY} (${Buffer.byteLength(body)} bytes)\n`
    );
    console.log(body);
    return;
  }

  const { s3, BUCKET } = createS3Client();
  console.log(`R2 migrate config (${sourceLabel}) → bucket=${BUCKET} key=${CONFIG_KEY}\n`);
  const published = await readPublished(s3, BUCKET);

  await s3.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: CONFIG_KEY,
      Body: body,
      ContentType: "application/json; charset=utf-8",
    })
  );

  // Keep the runtime JSON mirror in sync so local `next dev` can load it
  // without importing the TypeScript override when R2 is unavailable.
  await writeFile(LOCAL_JSON_PATH, body, "utf8");

  console.log(`up     ${CONFIG_KEY} (${Buffer.byteLength(body)} bytes)`);
  console.log(`saved  src/site.config.local.json (${Buffer.byteLength(body)} bytes)`);

  const pages = changedPages(published, siteConfig);
  if (pages.length) await notifyIndexNow(siteConfig.contact?.url, pages);
}

async function main() {
  if (PULL) {
    await pullFromR2();
  } else {
    await pushToR2();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
