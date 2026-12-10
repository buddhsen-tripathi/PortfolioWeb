#!/usr/bin/env node
// Publishes project write-ups from src/app/projects/writeups/ to Cloudflare R2
// under `projects/`, where the project pages read them.
//
// Uploads a file when it's new or its content changed, and skips any file that
// still has `draft: true` in its frontmatter, so an unreviewed AI draft can't
// be published by accident. Then tells search engines about the changed project
// pages through IndexNow (scripts/lib/indexnow.mjs).
//
// Usage:
//   bun run migrate:projects           # upload new and changed write-ups
//   bun run migrate:projects -- --dry  # show what would be uploaded

import { config } from "dotenv";
import { createHash } from "node:crypto";
import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import { notifyIndexNow, resolveSiteUrl } from "./lib/indexnow.mjs";

config({ path: ".env.local" });

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "src", "app", "projects", "writeups");
const PREFIX = "projects/";
const DRY = process.argv.includes("--dry");

function requireEnv(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing required env: ${name} (load .env.local first)`);
    process.exit(1);
  }
  return v;
}

const BUCKET = requireEnv("R2_BUCKET_NAME");
const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT || `https://${requireEnv("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: requireEnv("R2_ACCESS_KEY_ID"),
    secretAccessKey: requireEnv("R2_SECRET_ACCESS_KEY"),
  },
  forcePathStyle: true,
});

/* R2's ETag for a single-part upload is the MD5 of the body. */
async function remoteEtag(key) {
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
    return head.ETag?.replaceAll('"', "") ?? null;
  } catch (err) {
    if (err.name === "NotFound" || err.$metadata?.httpStatusCode === 404) return null;
    throw err;
  }
}

async function main() {
  let files;
  try {
    files = (await readdir(DIR)).filter((f) => f.endsWith(".mdx"));
  } catch (err) {
    if (err.code === "ENOENT") return console.log(`No write-ups at ${path.relative(ROOT, DIR)}; nothing to do.`);
    throw err;
  }

  console.log(`R2 migrate project write-ups → bucket=${BUCKET} prefix=${PREFIX} dry=${DRY}\n`);
  const stats = { uploaded: 0, same: 0, drafts: 0, errors: 0 };
  const published = [];

  for (const file of files) {
    const key = `${PREFIX}${file}`;
    const body = await readFile(path.join(DIR, file));

    if (matter(body.toString("utf8")).data.draft === true) {
      console.log(`draft  ${key} (remove "draft: true" once it's reviewed)`);
      stats.drafts++;
      continue;
    }

    try {
      const md5 = createHash("md5").update(body).digest("hex");
      if ((await remoteEtag(key)) === md5) {
        console.log(`same   ${key}`);
        stats.same++;
        continue;
      }
      if (!DRY) {
        await s3.send(
          new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: "text/markdown; charset=utf-8" })
        );
      }
      console.log(`${DRY ? "dry   " : "up    "} ${key}`);
      stats.uploaded++;
      published.push(`/projects/${file.replace(/\.mdx$/, "")}`);
    } catch (err) {
      console.error(`ERR    ${key}: ${err.message}`);
      stats.errors++;
    }
  }

  console.log(
    `\n${stats.uploaded} ${DRY ? "to upload" : "uploaded"}, ${stats.same} unchanged, ${stats.drafts} drafts held back, ${stats.errors} errors`
  );
  if (published.length) await notifyIndexNow(await resolveSiteUrl(s3, BUCKET), published, { dry: DRY });
  if (stats.errors) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
