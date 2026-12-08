const GITHUB_REST_ENDPOINT = "https://api.github.com";

export async function fetchGitHubStars(repoFullName) {
  if (!repoFullName) return null;
  const token = process.env.GITHUB_TOKEN;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-web",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${GITHUB_REST_ENDPOINT}/repos/${repoFullName}`, {
      headers,
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.stargazers_count ?? null;
  } catch {
    return null;
  }
}

/* ── Project pages ───────────────────────────────────────────────────────── */

export type RepoSummary = {
  repo: string;
  url: string;
  stars: number;
  license: string | null;
  language: string | null;
};

/**
 * The few repo facts a project page's source line shows. Same cached request
 * as fetchGitHubStars; null for a private or missing repo, or when GitHub is down.
 */
export async function fetchRepoSummary(repoFullName: string): Promise<RepoSummary | null> {
  if (!repoFullName) return null;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-web",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  try {
    const res = await fetch(`${GITHUB_REST_ENDPOINT}/repos/${repoFullName}`, {
      headers,
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    const spdx = data.license?.spdx_id;
    return {
      repo: data.full_name ?? repoFullName,
      url: data.html_url ?? `https://github.com/${repoFullName}`,
      stars: data.stargazers_count ?? 0,
      license: spdx && spdx !== "NOASSERTION" ? spdx : null,
      language: data.language ?? null,
    };
  } catch {
    return null;
  }
}
