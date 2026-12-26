/**
 * GitHub Intelligence — bots READ the repo and PROPOSE changes.
 * Observation is fixed-repo/development/read-only via gateway.
 * A proposal becomes a Build Queue item with evidence; Muse
 * implements locally, Daniel approves every push. Bots never
 * commit, merge, touch main/production, or read secrets.
 */
import { addBuildEvidence, addBuildItem, loadBuildQueue, type BuildItem } from './build-queue';

export interface GithubSnapshot {
  state: string; repo: string; branch: string; headSha?: string | null;
  visibility?: string; pushedAt?: string; openIssuesCount?: number;
  pulls?: Array<{ number: number; title: string; state: string; url: string; head: string | null; base: string | null }>;
  issues?: Array<{ number: number; title: string; state: string; url: string }>;
  commits?: Array<{ sha: string; message: string; at: string | null; url?: string }>;
  branches?: Array<{ name: string; headSha: string | null; protected: boolean }> | null;
  ciRuns?: Array<{ name: string; runNumber: number; headSha: string; status: string;
    conclusion: string | null; at: string | null; url: string }> | null;
  rateLimit?: { limit: number | null; remaining: number | null; resetAt: string | null } | null;
  stale?: boolean; staleAgeSec?: number;
  path?: string; text?: string | null; note?: string; fetchedAt?: string; cached?: boolean;
}

export async function readGithubIntel(path = ''): Promise<GithubSnapshot> {
  const res = await fetch('/api/mti6', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'github.repoIntel', payload: path ? { path } : {} }),
  });
  const env = (await res.json().catch(() => null)) as { ok?: boolean; data?: GithubSnapshot; error?: { message?: string } } | null;
  if (!env?.ok || !env.data) throw new Error(env?.error?.message ?? 'GitHub read unavailable — state UNKNOWN.');
  return env.data;
}

const FORBIDDEN = /\b(merge (to )?main|push to main|force[- ]push|reset --hard|delete (the )?repo|seed phrase|private key|api key value|execute (a )?(trade|swap))\b/i;

export function proposeGithubChange(input: {
  title: string; spec: string; principalId: string | null;
  snapshot: GithubSnapshot | null; path?: string;
}): { ok: boolean; message: string; item?: BuildItem } {
  const title = input.title.trim(); const spec = input.spec.trim();
  if (!title || !spec) return { ok: false, message: 'Title and spec required — nothing proposed.' };
  if (FORBIDDEN.test(`${title} ${spec}`))
    return { ok: false, message: 'Refused: main/force/secrets/financial execution are outside bot proposal scope.' };
  const queue = loadBuildQueue();
  const dupe = queue.find((b) => b.status === 'PREPARED' && b.title.toLowerCase() === title.toLowerCase());
  if (dupe) return { ok: false, message: `Duplicate PREPARED proposal already queued: ${dupe.title}`, item: dupe };
  let next = addBuildItem(queue, { title, kind: 'BUILD_PREP', principalId: input.principalId, spec });
  const item = next.find((b) => b.title === title);
  if (!item) return { ok: false, message: 'Proposal could not be recorded.' };
  const s = input.snapshot;
  next = addBuildEvidence(next, item.id, {
    checked: input.path ? `GitHub development file ${input.path}` : 'GitHub development snapshot',
    finding: s ? `head ${s.headSha ?? 'UNKNOWN'} · ${s.pulls?.length ?? 0} open PR(s) · ${s.issues?.length ?? 0} open issue(s) · fetched ${s.fetchedAt ?? 'UNKNOWN'}` : 'No snapshot attached — evidence UNKNOWN, verify before building.',
    source: 'github.repoIntel (read-only, development)',
  });
  return { ok: true, message: 'Proposal queued PREPARED with evidence. Muse implements locally; Daniel approves push.', item: next.find((b) => b.id === item.id) };
}
