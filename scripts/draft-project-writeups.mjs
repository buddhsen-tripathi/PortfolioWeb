#!/usr/bin/env bun
// Drafts the technical "How it works" part of each project write-up from its GitHub repo.
// The story above it (problem, role, impact) is yours to write.
//
// For every project with a `github` repo, it reads the README, manifests and
// the most central source files, asks a model on OpenRouter for a short
// architecture summary ("How it works"), and writes the result to
// src/app/projects/writeups/<slug>.mdx with `draft: true` in the frontmatter.
// Drafts render in `bun run dev` only. Edit one, delete the `draft: true` line,
// then publish it with `bun run migrate:projects`.
//
// Usage:
//   bun run draft:projects                  # draft every project that has no write-up yet
//   bun run draft:projects -- --only acme-cloud,acme-cli  # some projects, by slug
//   bun run draft:projects -- --force       # overwrite existing local write-ups
//   bun run draft:projects -- --dry         # list the files each draft would read, no model call
//
// Env: GITHUB_TOKEN, OPENROUTER_API_KEY, optional OPENROUTER_TEXT_MODEL
// (OPENROUTER_MODEL is left alone: it holds the image model).

import { config as loadEnv } from "dotenv";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { serialize } from "next-mdx-remote/serialize";
import { projectSlug } from "../src/lib/projects.ts";

loadEnv({ path: ".env.local" });

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "src", "app", "projects", "writeups");
const MODEL = process.env.OPENROUTER_TEXT_MODEL || "anthropic/claude-sonnet-5.5";

const argv = process.argv.slice(2);
const DRY = argv.includes("--dry");
const FORCE = argv.includes("--force");
const ONLY = argv.includes("--only") ? argv[argv.indexOf("--only") + 1]?.split(",") : null;

const TOTAL_BUDGET = 90_000; // characters of source sent per project
const FILE_BUDGET = 8_000;
const MAX_PATHS = 500;

const SKIP_DIR = /(^|\/)(node_modules|dist|build|out|\.next|\.git|vendor|coverage|__pycache__|\.venv|venv|target|\.turbo|\.cache|public|static|assets|images|img|fixtures|__snapshots__)\//i;
const SKIP_FILE = /(\.lock|lock\.json|lock\.yaml|\.min\.js|\.map|\.snap|\.d\.ts|\.(png|jpe?g|gif|webp|svg|ico|pdf|woff2?|ttf|mp[34]|wav|zip|gz|pt|pth|bin|safetensors|npz|npy|pkl|csv|parquet))$/i;
const TEST_FILE = /(^|\/)(tests?|__tests__|e2e|spec)\/|\.(test|spec)\.[a-z]+$/i;
const SOURCE_EXT = /\.(ts|tsx|js|jsx|mjs|astro|vue|svelte|py|ipynb|go|rs|rb|java|kt|swift|c|cc|cpp|h|cs|sql|prisma|sh)$/i;
const MANIFEST = /(^|\/)(package\.json|pyproject\.toml|requirements\.txt|setup\.py|Cargo\.toml|go\.mod|Dockerfile|docker-compose\.ya?ml|wrangler\.(toml|jsonc?)|(astro|next|vite)\.config\.[mc]?[jt]s|pnpm-workspace\.yaml|turbo\.json|Makefile)$/i;
const DOC = /(^|\/)(AGENTS|CLAUDE|ARCHITECTURE|DESIGN)\.md$/i;
const CENTRAL = /(^|\/)(index|main|app|server|cli|api|router|routes?|model|models|train|engine|core|handler|worker|schema)\.[a-z]+$/i;

function requireEnv(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`Missing ${name} in .env.local`);
    process.exit(1);
  }
  return v;
}

const GITHUB_TOKEN = requireEnv("GITHUB_TOKEN");
const gh = (url, accept = "application/vnd.github+json") =>
  fetch(url, {
    headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: accept, "User-Agent": "portfolio-draft-writeups" },
  });

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

/* Same order the site uses: local override first, then R2, then the demo config. */
async function loadProjects() {
  const localJson = path.join(ROOT, "src", "site.config.local.json");
  if (await exists(localJson)) return JSON.parse(await readFile(localJson, "utf8")).projects;

  if (process.env.R2_ACCESS_KEY_ID && process.env.R2_BUCKET_NAME) {
    const s3 = new S3Client({
      region: "auto",
      endpoint: process.env.R2_ENDPOINT || `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
      forcePathStyle: true,
    });
    try {
      const res = await s3.send(
        new GetObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: process.env.R2_CONFIG_KEY || "config/site.config.json",
        })
      );
      return JSON.parse(await res.Body.transformToString()).projects;
    } catch (err) {
      console.warn(`Couldn't read the config from R2 (${err.name}); using the demo config.`);
    }
  }

  const { siteConfig } = await import("../src/site.config.ts");
  return siteConfig.projects;
}

/* Lower score = read first. */
function score(p) {
  const depth = p.split("/").length - 1;
  if (/^readme\.md$/i.test(p)) return -100;
  if (DOC.test(p)) return -50 + depth;
  if (MANIFEST.test(p)) return -40 + depth * 2;
  let s = depth * 10;
  if (CENTRAL.test(p)) s -= 15;
  if (/(^|\/)(src|lib|app|engine|packages|core)\//.test(p)) s -= 5;
  if (/config|\.config\./i.test(p)) s += 8;
  return s;
}

function notebookToText(raw) {
  try {
    const nb = JSON.parse(raw);
    return nb.cells
      .map((c) => {
        const src = Array.isArray(c.source) ? c.source.join("") : c.source;
        return c.cell_type === "code" ? `# %% code\n${src}` : `# %% markdown\n${src}`;
      })
      .join("\n\n");
  } catch {
    return "";
  }
}

async function collectSource(repo) {
  const meta = await (await gh(`https://api.github.com/repos/${repo}`)).json();
  const branch = meta.default_branch || "main";
  const tree = await (await gh(`https://api.github.com/repos/${repo}/git/trees/${branch}?recursive=1`)).json();
  const blobs = (tree.tree ?? []).filter((t) => t.type === "blob").map((t) => ({ path: t.path, size: t.size ?? 0 }));

  const keep = blobs.filter(
    (b) => !SKIP_DIR.test(`${b.path}`) && !SKIP_FILE.test(b.path) && !TEST_FILE.test(b.path)
  );
  const allPaths = keep.map((b) => b.path).slice(0, MAX_PATHS);

  const candidates = keep
    .filter((b) => /^readme\.md$/i.test(b.path) || DOC.test(b.path) || MANIFEST.test(b.path) || SOURCE_EXT.test(b.path))
    .filter((b) => b.size < 400_000)
    .sort((a, b) => score(a.path) - score(b.path));

  const files = [];
  let used = 0;
  for (const c of candidates) {
    if (used >= TOTAL_BUDGET) break;
    const res = await gh(`https://raw.githubusercontent.com/${repo}/${branch}/${c.path.split("/").map(encodeURIComponent).join("/")}`, "*/*");
    if (!res.ok) continue;
    let text = await res.text();
    if (c.path.endsWith(".ipynb")) text = notebookToText(text);
    if (!text.trim()) continue;
    if (text.length > FILE_BUDGET) text = `${text.slice(0, FILE_BUDGET)}\n… (truncated)`;
    if (used + text.length > TOTAL_BUDGET) text = text.slice(0, TOTAL_BUDGET - used);
    files.push({ path: c.path, text });
    used += text.length;
  }

  return { branch, description: meta.description ?? "", allPaths, totalFiles: keep.length, files };
}

const SYSTEM = `You write the technical "How it works" section of a project page on a software engineer's portfolio. The engineer writes the rest of the page (the problem, their role, the impact) and will edit your draft before it is published.

Voice: first person, as the engineer ("I built", "I chose"). Plain and specific. Every claim must be supported by the README or code you are given; if something isn't evident, leave it out rather than guess. Never invent users, metrics, or results, and don't describe the project's purpose or impact: that part is the engineer's.

Explain what a reader can't get from skimming the repo: the main parts, how data or requests move between them, and the technical decisions visible in the code and why they matter. Don't list files or directories.

Avoid: marketing language and superlatives; em dashes; "it's not X, it's Y" constructions; rhetorical questions; lists of three adjectives; a closing summary sentence.

Output the MDX body only, with no frontmatter: the heading "## How it works" followed by two or three short paragraphs. MDX rules: no raw HTML or JSX tags, no curly braces outside code spans, and put every identifier, file path, command, or code fragment in backticks. Keep it under 220 words.`;

function userPrompt(project, repo, src) {
  return [
    `Project: ${project.title}`,
    `Category: ${project.category}`,
    `One-line description from the portfolio: ${project.description}`,
    `Tech listed on the portfolio: ${project.techstacks.join(", ")}`,
    `Repository: ${repo} (${src.totalFiles} source files; GitHub description: ${src.description || "none"})`,
    "",
    `File list${src.allPaths.length < src.totalFiles ? ` (first ${src.allPaths.length})` : ""}:`,
    src.allPaths.join("\n"),
    "",
    "Selected files:",
    ...src.files.map((f) => `\n===== ${f.path} =====\n${f.text}`),
  ].join("\n");
}

async function draft(project, repo, src) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${requireEnv("OPENROUTER_API_KEY")}`,
      "Content-Type": "application/json",
      "X-Title": "portfolio project write-ups",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 4000,
      usage: { include: true },
      temperature: 0.3,
      messages: [
        { role: "system", content: SYSTEM },
        { role: "user", content: userPrompt(project, repo, src) },
      ],
    }),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message || `OpenRouter ${res.status}`);
  const choice = json.choices?.[0];
  if (choice?.finish_reason === "length") throw new Error("the draft hit the output limit and was cut off");
  let text = choice?.message?.content ?? "";
  text = text.trim().replace(/^```(?:mdx|markdown|md)?\n([\s\S]*?)\n```$/, "$1").trim();
  return { text, usage: json.usage };
}

async function main() {
  const projects = (await loadProjects()).filter((p) => p.github);
  const selected = ONLY ? projects.filter((p) => ONLY.includes(projectSlug(p))) : projects;
  if (!selected.length) {
    console.log(ONLY ? `No project with a repo matches "${ONLY.join(",")}".` : "No projects with a github repo.");
    return;
  }

  console.log(`Drafting with ${MODEL}${DRY ? " (dry run)" : ""}\n`);
  await mkdir(OUT_DIR, { recursive: true });

  for (const project of selected) {
    const slug = projectSlug(project);
    const out = path.join(OUT_DIR, `${slug}.mdx`);
    if (!FORCE && !DRY && (await exists(out))) {
      console.log(`skip   ${slug} (write-up exists; --force to redo)`);
      continue;
    }

    try {
      const src = await collectSource(project.github);
      const chars = src.files.reduce((n, f) => n + f.text.length, 0);
      console.log(`read   ${slug}: ${src.files.length} files, ${Math.round(chars / 1000)}k chars`);
      if (DRY) {
        for (const f of src.files) console.log(`         ${f.path}`);
        continue;
      }

      const { text, usage } = await draft(project, project.github, src);
      try {
        await serialize(text);
      } catch (err) {
        console.warn(`warn   ${slug}: MDX didn't compile (${err.message.split("\n")[0]}). Fix it before publishing.`);
      }

      const frontmatter = [
        "---",
        "draft: true",
        `repo: ${project.github}`,
        `model: ${MODEL}`,
        `generatedAt: ${new Date().toISOString()}`,
        "---",
        "",
      ].join("\n");
      await writeFile(out, `${frontmatter}${text}\n`);
      const cost = usage?.cost ? `, $${Number(usage.cost).toFixed(3)}` : "";
      console.log(`draft  ${slug} → ${path.relative(ROOT, out)} (${usage?.total_tokens ?? "?"} tokens${cost})`);
    } catch (err) {
      console.error(`ERR    ${slug}: ${err.message}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
