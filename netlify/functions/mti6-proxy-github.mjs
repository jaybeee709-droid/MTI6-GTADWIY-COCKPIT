// GitHub Intelligence — governed READ-ONLY repo observation.
// Fixed repo + development branch only. No token is read, no write
// method exists: bots observe and propose Build Queue items; Muse
// implements locally; Daniel approves every push. main/production,
// secrets, and other repos are refused by construction.
import { envelope, isPlainObject, unknownKey, UPSTREAM_TIMEOUT_MS } from "./mti6-proxy-shared.mjs";

export const GITHUB_REPO = "jaybeee709-droid/MTI6-GTADWIY-COCKPIT";
export const GITHUB_BRANCH = "development";
const API = `https://api.github.com/repos/${GITHUB_REPO}`;
const CACHE_MS = 5 * 60 * 1000;
const cache = new Map();

const fail = (code, message, status) => envelope(false, "github", null, { code, message }, status);
const SECRET_PATH = /(^|\/)(\.env[^/]*|.*\.(pem|key)|id_rsa[^/]*|credentials[^/]*|.*secret[^/]*)$/i;

export function validateGithubPath(path) {
  if (path === undefined || path === "") return { path: "" };
  if (typeof path !== "string" || path.length > 300) return { error: "path must be a short repo-relative string." };
  if (path.startsWith("/") || path.includes("..") || path.includes("\\") || /[\u0000-\u001f]/.test(path))
    return { error: "path must stay inside the repository." };
  if (SECRET_PATH.test(path)) return { error: "Secret-shaped paths are never read." };
  return { path };
}

async function getJson(fetchImpl, url) {
  const res = await fetchImpl(url, {
    method: "GET",
    headers: { Accept: "application/vnd.github+json", "User-Agent": "MTI6-GitHub-Intelligence" },
    signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
  });
  let data = null;
  try { data = await res.json(); } catch { data = null; }
  const rate = { limit: Number(res.headers?.get?.("x-ratelimit-limit")) || null,
    remaining: Number(res.headers?.get?.("x-ratelimit-remaining")) || null,
    resetAt: res.headers?.get?.("x-ratelimit-reset")
      ? new Date(Number(res.headers.get("x-ratelimit-reset")) * 1000).toISOString() : null };
  if (res.status === 403 || res.status === 429)
    throw Object.assign(new Error("rate"), { code: "RATE_LIMITED", rate });
  if (!res.ok || data === null) throw Object.assign(new Error("upstream"), { code: "UPSTREAM_ERROR", rate });
  return { data, rate };
}

const brief = (x) => ({
  number: x.number, title: String(x.title ?? "").slice(0, 200), state: x.state,
  url: x.html_url, updatedAt: x.updated_at,
  head: x.head?.ref ?? null, base: x.base?.ref ?? null, draft: x.draft ?? null,
});

export async function handleGithubRepoIntel(payload, deps = {}) {
  if (!isPlainObject(payload)) return fail("INVALID_REQUEST", "github.repoIntel payload must be an object.", 400);
  const bad = unknownKey(payload, new Set(["path"]));
  if (bad) return fail("INVALID_REQUEST", `Unknown parameter "${bad}" for github.repoIntel.`, 400);
  const v = validateGithubPath(payload.path);
  if (v.error) return fail("INVALID_REQUEST", v.error, 400);
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch;
  const now = deps.now ?? Date.now();
  const key = v.path || "__snapshot__";
  const hit = cache.get(key);
  if (hit && now - hit.at < CACHE_MS) return envelope(true, "github", { ...hit.data, cached: true }, null, 200);
  try {
    let data;
    if (v.path) {
      const { data: item } = await getJson(fetchImpl, `${API}/contents/${v.path.split("/").map(encodeURIComponent).join("/")}?ref=${GITHUB_BRANCH}`);
      if (Array.isArray(item)) {
        data = { state: "DIRECTORY", repo: GITHUB_REPO, branch: GITHUB_BRANCH, path: v.path,
          entries: item.slice(0, 200).map((e) => ({ name: e.name, path: e.path, type: e.type, size: e.size ?? null, sha: e.sha })) };
      } else {
        let text = null;
        if (item.encoding === "base64" && typeof item.content === "string" && (item.size ?? 0) <= 120000) {
          text = Buffer.from(item.content.replace(/\n/g, ""), "base64").toString("utf8");
          if (text.includes("\u0000")) text = null;
        }
        data = { state: text === null ? "METADATA_ONLY" : "FILE", repo: GITHUB_REPO, branch: GITHUB_BRANCH,
          path: item.path, size: item.size ?? null, sha: item.sha, url: item.html_url,
          text: text === null ? null : text.slice(0, 60000),
          note: text === null ? "Binary or oversized file: metadata only, content UNKNOWN." : "Read-only development file text, capped." };
      }
    } else {
      const legs = await Promise.allSettled([
        getJson(fetchImpl, API),
        getJson(fetchImpl, `${API}/branches/${GITHUB_BRANCH}`),
        getJson(fetchImpl, `${API}/pulls?state=open&per_page=20`),
        getJson(fetchImpl, `${API}/issues?state=open&per_page=20`),
        getJson(fetchImpl, `${API}/commits?sha=${GITHUB_BRANCH}&per_page=10`),
        getJson(fetchImpl, `${API}/branches?per_page=100`),
        getJson(fetchImpl, `${API}/actions/runs?branch=${GITHUB_BRANCH}&per_page=8`),
      ]);
      const leg = (i) => legs[i].status === "fulfilled" ? legs[i].value.data : null;
      const rateLimit = legs.map((l) => l.status === "fulfilled" ? l.value.rate : l.reason?.rate)
        .find((r) => r && r.remaining !== null) ?? null;
      const [repo, branch, pulls, issues, commits, branches, runs] = [0,1,2,3,4,5,6].map(leg);
      if (!repo && !branch) throw Object.assign(new Error("upstream"),
        { code: legs.some((l) => l.reason?.code === "RATE_LIMITED") ? "RATE_LIMITED" : "UPSTREAM_ERROR", rate: rateLimit });
      data = { state: "SNAPSHOT", repo: GITHUB_REPO, branch: GITHUB_BRANCH, visibility: repo ? (repo.private ? "private" : "public") : null,
        defaultBranch: repo?.default_branch ?? null, pushedAt: repo?.pushed_at ?? null, openIssuesCount: repo?.open_issues_count ?? null,
        headSha: branch?.commit?.sha ?? null,
        pulls: Array.isArray(pulls) ? pulls.map(brief) : [],
        issues: Array.isArray(issues) ? issues.filter((i) => !i.pull_request).map(brief) : [],
        commits: Array.isArray(commits) ? commits.map((c) => ({ sha: c.sha, message: String(c.commit?.message ?? "").split("\n")[0].slice(0, 200), at: c.commit?.author?.date ?? null, url: c.html_url })) : [],
        branches: Array.isArray(branches) ? branches.map((b) => ({ name: b.name, headSha: b.commit?.sha ?? null, protected: !!b.protected })) : null,
        ciRuns: Array.isArray(runs?.workflow_runs) ? runs.workflow_runs.map((r) => ({
          name: r.name, runNumber: r.run_number, headSha: r.head_sha, status: r.status,
          conclusion: r.conclusion ?? null, at: r.created_at ?? null, url: r.html_url })) : null,
        rateLimit,
        note: "Public read-only observation. Bots propose; Muse implements; Daniel approves push. No commit/merge/main action exists." };
    }
    const out = { ...data, cached: false, readOnly: true, fetchedAt: new Date(now).toISOString() };
    cache.set(key, { at: now, data: out });
    return envelope(true, "github", out, null, 200);
  } catch (e) {
    if (hit) return envelope(true, "github",
      { ...hit.data, cached: true, stale: true, staleAgeSec: Math.round((now - hit.at) / 1000),
        rateLimit: e?.rate ?? hit.data.rateLimit ?? null }, null, 200);
    if (e?.code === "RATE_LIMITED") return fail("RATE_LIMITED", "GitHub public rate limit reached; no cached observation held — state UNKNOWN.", 429);
    return fail("UPSTREAM_ERROR", "GitHub could not be read; state UNKNOWN, nothing invented.", 502);
  }
}
