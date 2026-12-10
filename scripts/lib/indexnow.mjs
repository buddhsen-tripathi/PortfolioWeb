// IndexNow: after a publish, tell Bing, Yandex, Seznam, Naver and other
// participating search engines which pages changed, so they recrawl them soon
// instead of on their own schedule. Google doesn't take part.
//
// Needs INDEXNOW_KEY (8-128 letters, digits or dashes; e.g. `openssl rand -hex 16`)
// set both where the site runs, which serves it at /indexnow-key.txt so engines
// can check it, and in .env.local for the publish scripts. Without it this does
// nothing. A failed notification only warns: the publish itself already worked.

import { GetObjectCommand } from "@aws-sdk/client-s3";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ENDPOINT = "https://api.indexnow.org/indexnow";
const KEY_PATH = "/indexnow-key.txt";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/** The same slug the site derives for a project page (src/lib/projects.ts). */
export function projectSlug(project) {
  if (project.slug?.trim()) return project.slug.trim();
  return project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * The site's address, the same one the sitemap uses: SITE_URL if set, else
 * `contact.url` from the published config on R2, else from the local override.
 */
export async function resolveSiteUrl(s3, bucket) {
  if (process.env.SITE_URL) return process.env.SITE_URL;
  try {
    const key = process.env.R2_CONFIG_KEY || "config/site.config.json";
    const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const url = JSON.parse(await res.Body.transformToString()).contact?.url;
    if (url) return url;
  } catch {}
  try {
    const local = JSON.parse(await readFile(path.join(ROOT, "src", "site.config.local.json"), "utf8"));
    if (local.contact?.url) return local.contact.url;
  } catch {}
  return null;
}

/** Submits the site's `paths` (e.g. "/blogs/my-post") to IndexNow. Never throws. */
export async function notifyIndexNow(siteUrl, paths, { dry = false } = {}) {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key) {
    console.log("\nIndexNow: skipped (set INDEXNOW_KEY to tell search engines about changes)");
    return;
  }
  if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) {
    console.warn("\nIndexNow: skipped, INDEXNOW_KEY must be 8-128 letters, digits or dashes");
    return;
  }
  if (!siteUrl) {
    console.warn("\nIndexNow: skipped, no site address (set contact.url in the config, or SITE_URL)");
    return;
  }

  let origin;
  try {
    origin = new URL(siteUrl).origin;
  } catch {
    console.warn(`\nIndexNow: skipped, "${siteUrl}" isn't a valid site address`);
    return;
  }
  const urlList = [...new Set(paths)].map((p) => `${origin}${p}`);
  if (urlList.length === 0) return;

  console.log(`\nIndexNow: ${dry ? "would submit" : "submitting"} ${urlList.length} URL${urlList.length === 1 ? "" : "s"}`);
  for (const url of urlList) console.log(`  ${url}`);
  if (dry) return;

  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: new URL(origin).host, key, keyLocation: `${origin}${KEY_PATH}`, urlList }),
      signal: AbortSignal.timeout(15_000),
    });
    if (res.ok) {
      console.log(`IndexNow: accepted (${res.status})`);
    } else if (res.status === 403) {
      console.warn(`IndexNow: key rejected (403). Check that ${origin}${KEY_PATH} shows INDEXNOW_KEY (set it on the host and redeploy).`);
    } else if (res.status === 422) {
      console.warn(`IndexNow: URLs rejected (422). They must be on ${new URL(origin).host}, the host that serves the key.`);
    } else {
      console.warn(`IndexNow: failed (${res.status} ${res.statusText})`);
    }
  } catch (err) {
    console.warn(`IndexNow: failed (${err.message})`);
  }
}
