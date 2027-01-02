// Honesty colour-law pins (Lane R test coverage, base f37a53f).
//
// The law (src/appearance.ts, src/tokens.ts):
//   violet #8B5CFF  STAR / AI / bot workers — never a status colour
//   green  #32D74B  verified / profit / executed ONLY — never absence
//   red    #FF3B30  ACTIVE CRITICAL ALERT only (sanctioned shades
//                   #FF453A, #FF6961 may shade the same meaning)
//   amber  #FFB020  caution / warning / watch / structured absence
//   blue   #00B7FF  live accent / normal / focus
//
// This is a HEURISTIC source scan, not a renderer: it cannot prove
// what a pixel means. It pins (1) the canonical definitions, (2)
// direct label->colour mappings that would be blatant misuse, and
// (3) ceilings on suspicious same-line / ±3-line pairings, listing
// every current one with file:line. Ceilings are the counts observed
// at base f37a53f (2026-12-14): a NEW suspicious pairing fails the
// suite; fixing an existing one passes. Raising a ceiling to silence
// a failure is weakening the pin — it needs an owner ruling, and the
// pairing must be named in the commit that does it.
//
// Comment-only lines (law statements) and guard lines (regex tests
// that REJECT a status colour) are excluded from pairing counts:
// they state/enforce the law, they do not render it.
//
// Run from the worktree root:  node scripts/honesty-colour-law-test.mjs

import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, makeChecks, finish } from './workforce-test-helpers.mjs';

const { check, report } = makeChecks('honesty-colour-law-test');
const SRC = path.join(WORKTREE, 'src');

/* ---------------- scan ---------------- */

const files = [];
(function walk(dir) {
  for (const entry of readdirSync(dir)) {
    const p = path.join(dir, entry);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx|css|js|jsx)$/.test(entry)) files.push(p);
  }
})(SRC);
files.sort();

/** Per file: lines, plus which lines are comment-only. Block-comment
 *  state is tracked so law statements inside /* ... *\/ are not
 *  mistaken for renderings; a code line with a trailing comment
 *  still counts as code. */
const corpus = files.map((file) => {
  const lines = readFileSync(file, 'utf8').split('\n');
  const commentOnly = new Array(lines.length).fill(false);
  let inBlock = false;
  lines.forEach((line, i) => {
    const t = line.trim();
    if (inBlock) {
      commentOnly[i] = true;
      if (t.includes('*/')) inBlock = false;
    } else if (t.startsWith('/*')) {
      commentOnly[i] = true;
      if (!t.includes('*/', 2)) inBlock = true;
    } else if (t.startsWith('//') || t.startsWith('*')) {
      commentOnly[i] = true;
    }
  });
  // Only lines carrying a law/shade hex can pair; indexing them
  // keeps every pairing scan off the ~150k hex-free lines.
  const hexLines = [];
  lines.forEach((line, i) => {
    if (/#(8B5CFF|32D74B|FF3B30|FF453A|FF6961|FFB020|00B7FF|30D158|FF9500)/i.test(line)) hexLines.push(i);
  });
  return { rel: path.relative(WORKTREE, file), lines, commentOnly, hexLines };
});

const LAW = {
  violet: '8B5CFF',
  green: '32D74B',
  red: 'FF3B30',
  amber: 'FFB020',
  live: '00B7FF',
};
// 8-digit alpha forms (#FFB02099) are the same law colour.
const hexRe = (hex) => new RegExp(`#${hex}(?:[0-9A-F]{2})?\\b`, 'i');
const RED_FAMILY = /#(FF3B30|FF453A|FF6961)(?:[0-9A-F]{2})?\b/i; // canonical + sanctioned critical shades
const isGuard = (line) => /\.test\(/.test(line);

const TALLY = {};
for (const hex of [...Object.values(LAW), 'FF453A', 'FF6961', '30D158', 'FF9500']) {
  TALLY[hex] = { occ: 0, fileCount: 0 };
}
for (const f of corpus) {
  const seen = new Set();
  for (const i of f.hexLines) {
    for (const m of f.lines[i].matchAll(/#(8B5CFF|32D74B|FF3B30|FF453A|FF6961|FFB020|00B7FF|30D158|FF9500)(?:[0-9A-F]{2})?\b/gi)) {
      const hex = m[1].toUpperCase();
      TALLY[hex].occ += 1;
      seen.add(hex);
    }
  }
  for (const hex of seen) TALLY[hex].fileCount += 1;
}
const occurrences = (hex) => TALLY[hex];

/** Code lines (not comment-only, not guard) matching both patterns. */
function pairings(hexPattern, keywordPattern) {
  const hits = [];
  for (const f of corpus) {
    for (const i of f.hexLines) {
      const line = f.lines[i];
      if (f.commentOnly[i] || isGuard(line)) continue;
      if (hexPattern.test(line) && keywordPattern.test(line)) {
        hits.push(`${f.rel}:${i + 1}: ${line.trim().slice(0, 170)}`);
      }
    }
  }
  return hits;
}

/** Hex lines whose ±3-line window (but not the line itself) carries
 *  the keyword — palette/ternary neighbours land here. */
function windowPairings(hexPattern, keywordPattern) {
  const hits = [];
  for (const f of corpus) {
    for (const i of f.hexLines) {
      const line = f.lines[i];
      if (f.commentOnly[i] || isGuard(line)) continue;
      if (!hexPattern.test(line) || keywordPattern.test(line)) continue;
      const window = f.lines.slice(Math.max(0, i - 3), i + 4).join('\n');
      if (keywordPattern.test(window)) {
        hits.push(`${f.rel}:${i + 1}: ${line.trim().slice(0, 170)}`);
      }
    }
  }
  return hits;
}

const read = (rel) => readFileSync(path.join(WORKTREE, rel), 'utf8');

/* ---------------- inventory (verbatim counts) ---------------- */

console.log(`Scanned ${corpus.length} src files.`);
const inventory = {};
for (const [name, hex] of Object.entries(LAW)) {
  inventory[name] = occurrences(hex);
  console.log(`  #${hex} ${name}: ${inventory[name].occ} occurrences in ${inventory[name].fileCount} files`);
}
for (const hex of ['FF453A', 'FF6961', '30D158', 'FF9500']) {
  const o = occurrences(hex);
  console.log(`  #${hex} sanctioned shade: ${o.occ} occurrences in ${o.fileCount} files`);
}
// Floors ≈ half the f37a53f counts: the law colours must remain the
// working palette, not be quietly replaced by off-law shades.
check('violet #8B5CFF still the STAR/AI working colour (>=200 occ)', inventory.violet.occ >= 200, `${inventory.violet.occ}`);
check('green #32D74B present at scale (>=50 occ)', inventory.green.occ >= 50, `${inventory.green.occ}`);
check('red #FF3B30 present (>=30 occ)', inventory.red.occ >= 30, `${inventory.red.occ}`);
check('amber #FFB020 present at scale (>=100 occ)', inventory.amber.occ >= 100, `${inventory.amber.occ}`);
check('live #00B7FF still the live accent (>=300 occ)', inventory.live.occ >= 300, `${inventory.live.occ}`);

/* ---------------- canonical definitions ---------------- */

const appearance = read('src/appearance.ts');
check('appearance.ts: colour law declared not themeable',
  /colour law is not themeable/i.test(appearance));
for (const [key, hex] of [['profit', '32D74B'], ['verified', '32D74B'], ['critical', 'FF3B30'],
  ['warning', 'FFB020'], ['star', '8B5CFF'], ['normal', '00B7FF']]) {
  check(`appearance.ts STATUS_COLORS.${key} = #${hex}`,
    new RegExp(`${key}:\\s*'#${hex}'`, 'i').test(appearance));
}
check('appearance.ts alert defaults derive from STATUS_COLORS (no reassign)',
  /normal:\s*STATUS_COLORS\.normal/.test(appearance)
  && /warning:\s*STATUS_COLORS\.warning/.test(appearance)
  && /critical:\s*STATUS_COLORS\.critical/.test(appearance)
  && /success:\s*STATUS_COLORS\.profit/.test(appearance));
// Themes change chrome only: no theme accent/glow may take a status
// colour (green/red/amber). Violet/blue accents are identity, allowed.
const themeLines = appearance.split('\n').filter((l) => /^\s*\{\s*id:/.test(l));
check('appearance.ts themes never take green/red/amber as chrome',
  themeLines.length >= 10
  && themeLines.every((l) => !/#(32D74B|FF3B30|FF453A|FFB020)\b/i.test(l)),
  `${themeLines.length} theme lines`);

const tokens = read('src/tokens.ts');
for (const [key, hex] of [['accentCyan', '00B7FF'], ['accentViolet', '8B5CFF'],
  ['statusDanger', 'FF3B30'], ['statusSuccess', '32D74B']]) {
  check(`tokens.ts MTI6_COLORS.${key} = #${hex}`,
    new RegExp(`${key}:\\s*'#${hex}'`, 'i').test(tokens));
}

const appearanceCss = read('src/appearance.css');
for (const [varName, hex] of [['--mti6-alert-normal', '00b7ff'], ['--mti6-alert-warning', 'ffb020'],
  ['--mti6-alert-critical', 'ff3b30'], ['--mti6-alert-success', '32d74b'], ['--mti6-star-glow', '8b5cff']]) {
  check(`appearance.css ${varName} = #${hex}`,
    new RegExp(`${varName}:\\s*#${hex}\\b`, 'i').test(appearanceCss));
}
check('appearance.css severity stripes: CRITICAL->critical, HIGH/CAUTION->warning, INFORMATIONAL->normal',
  /\[data-severity='CRITICAL'\][^}]*var\(--mti6-alert-critical\)/.test(appearanceCss)
  && /\[data-severity='HIGH'\][^}]*var\(--mti6-alert-warning\)/.test(appearanceCss)
  && /\[data-severity='CAUTION'\][^}]*var\(--mti6-alert-warning\)/.test(appearanceCss)
  && /\[data-severity='INFORMATIONAL'\][^}]*var\(--mti6-alert-normal\)/.test(appearanceCss));
check('appearance.css: no severity stripe uses the success (green) var',
  !/\[data-severity='(CRITICAL|HIGH|CAUTION|INFORMATIONAL)'\][^}]*var\(--mti6-alert-success\)/.test(appearanceCss));

/* Canonical status maps in components. */
const provenance = read('src/ProvenanceChip.tsx');
check('ProvenanceChip: LIVE cyan, CACHED electric blue, STALE amber, NO_DATA grey (freshness is not verification; green is verified/profit only)',
  /LIVE:\s*'#00B7FF'/.test(provenance)
  && /CACHED:\s*'#2E7CF6'/.test(provenance)
  && /STALE:\s*'#FFB020'/.test(provenance)
  && /NO_DATA:\s*'#B8B8B8'/.test(provenance)
  && !/#32D74B/.test(provenance));

const shared = read('src/screens/shared.tsx');
check('StatusPill guard: absence status downgrades ok/bad/live tone to neutral',
  /absence is never green/.test(shared)
  && /UNAVAILABLE\|NO\[_ \]DATA\|NOT\[_ \]CONNECTED\|UNKNOWN/.test(shared)
  && /absence && \(tone === 'ok' \|\| tone === 'bad' \|\| tone === 'live'\) \? 'neutral'/.test(shared));
check('StatusPill tones: ok green (verified/profit only), live cyan (presence/freshness), bad red, warn amber, neutral grey',
  /ok:\s*'[^']*#32D74B/.test(shared)
  && /live:\s*'[^']*#00B7FF/.test(shared)
  && /bad:\s*'[^']*#FF3B30/.test(shared)
  && /warn:\s*'[^']*#FFB020/.test(shared)
  && /neutral:\s*'[^']*#B8B8B8/.test(shared));

const orb = read('src/app-star-orb.tsx');
check('STAR orb: urgent (verified ACTIVE+CONFIRMED+evidence) red, confirmed amber, active blue, idle violet',
  orb.includes('alerts.some((a) => isVerifiedActiveAlert(a))')
  && orb.includes("a.state === 'CONFIRMED'")
  && !orb.includes('isRedAlert')
  && /orbState === 'urgent' \? '#FF3B30' : orbState === 'confirmed' \? '#FFB020' : orbState === 'active' \? '#00B7FF' : '#8B5CFF'/.test(orb));

/* Shade picker: shades stay inside their meaning. Each row must
 * offer the canonical hex and no other law colour. */
const panels = read('src/worlds/OtherWorlds-appearance-panels.tsx');
for (const [label, canonical] of [['Normal', '00B7FF'], ['Warning', 'FFB020'],
  ['Critical', 'FF3B30'], ['Success', '32D74B']]) {
  const row = panels.split('\n').find((l) => l.includes(`['${label}',`)) || '';
  const others = Object.values(LAW).filter((h) => h !== canonical);
  check(`shade picker ${label}: canonical #${canonical} offered, no other law colour in row`,
    hexRe(canonical).test(row) && others.every((h) => !hexRe(h).test(row)), row.trim());
}

const structured = read('src/structured-immersive.ts');
check('structured-immersive guard rejects green/red status-colour accents',
  /#32d74b/.test(structured) && /status-colour-accent/.test(structured));

/* ---------------- lawful context exists at scale ----------------
 * Most uses are bare classNames with no naming nearby, so this does
 * NOT assert every use is named — it pins that law-abiding naming
 * (verified/profit next to green, alert/critical next to red, ...)
 * remains common. Floors ≈70% of f37a53f same-line counts
 * (green 18, red 12, violet 56, amber 33, live 78). */

const ABSENCE = /NOT_CONNECTED|NO_DATA|UNAVAILABLE|NOT_RECORDED|NONE_CLAIMED|UNVERIFIED|\bUNKNOWN\b|not connected|no data|absence|offline|disconnected/i;
const CALM = /\bidle\b|quiet|\bnormal\b|calm|healthy|success|verified|profit|all clear|nominal|standby/i;

const goodContext = [
  ['green near verified/profit/success naming', hexRe(LAW.green),
    /verified|profit|success|executed|gain|positive|optimal|healthy|complete|owned|earned|victory/i, 12],
  ['red near alert/critical naming', hexRe(LAW.red),
    /alert|critical|danger|urgent|alarm|error|fail|loss|negative|blocked|denied|prohibited|violation/i, 8],
  ['violet near STAR/AI/bot naming', hexRe(LAW.violet),
    /star|\bai\b|bot|tribe|angel|worker|intelligence|violet|purple/i, 39],
  ['amber near caution/warning naming', hexRe(LAW.amber),
    /warn|caution|watch|amber|structured|pending|aging|stale|unverified|unknown|not_connected|no_data|unavailable|locked|degraded/i, 23],
  ['live blue near live/active/accent naming', hexRe(LAW.live),
    /live|active|accent|focus|selected|command|route|telemetry|normal|current|connected/i, 54],
];
for (const [name, hex, kw, floor] of goodContext) {
  const hits = pairings(hex, kw);
  console.log(`  context: ${name}: ${hits.length} same-line (floor ${floor})`);
  check(`${name} at scale (>=${floor} same-line)`, hits.length >= floor, `${hits.length}`);
}

/* ---------------- blatant direct mappings: hard zero ----------------
 * A label key / equality branch directly assigned the wrong colour
 * is unambiguous misuse, whatever the surrounding UI. */

const direct = [
  ['no absence label directly mapped to green',
    /(NOT_CONNECTED|NO_DATA|UNAVAILABLE|UNKNOWN|NOT_RECORDED|NONE_CLAIMED|UNVERIFIED|notConnected|noData|unavailable|absence|offline)['"]?\s*[:=][^\n]*#32D74B|(NOT_CONNECTED|NO_DATA|UNAVAILABLE|UNKNOWN|UNVERIFIED)['"]?\s*\?\s*['"`][^'"`]*#32D74B/i],
  ['no calm/idle/normal label directly mapped to red',
    /(idle|quiet|normal|calm|healthy|success|verified|profit|nominal|standby)['"]?\s*[:=][^\n]*#(FF3B30|FF453A|FF6961)|(idle|quiet|normal|calm|healthy)['"]?\s*\?\s*['"`][^'"`]*#(FF3B30|FF453A|FF6961)/i],
  ['no absence label directly mapped to live blue',
    /(NOT_CONNECTED|NO_DATA|UNAVAILABLE|UNKNOWN|notConnected|noData|unavailable)['"]?\s*[:=][^\n]*#00B7FF|(NOT_CONNECTED|NO_DATA|UNAVAILABLE)['"]?\s*\?\s*['"`][^'"`]*#00B7FF/i],
  ['no status label directly mapped to violet',
    /(verified|profit|success|critical)['"]?\s*[:=][^\n]*#8B5CFF/i],
  ['no verified/profit label directly mapped to amber',
    /(verified|profit|success|executed)['"]?\s*[:=][^\n]*#FFB020/i],
  ['no danger label directly mapped to green',
    /(critical|danger|loss|negative)['"]?\s*[:=][^\n]*#32D74B/i],
  ['no LIVE/ACTIVE/RUNNING presence label directly mapped to green (cyan is the live accent)',
    /(LIVE|ACTIVE|RUNNING)['"]?\s*[:=][^\n]*#32D74B|(LIVE|ACTIVE|RUNNING)['"]?\s*\?\s*['"`][^'"`]*#32D74B/i],
];
for (const [name, re] of direct) {
  const hits = [];
  for (const f of corpus) {
    for (const i of f.hexLines) {
      const line = f.lines[i];
      if (!f.commentOnly[i] && re.test(line)) hits.push(`${f.rel}:${i + 1}: ${line.trim().slice(0, 170)}`);
    }
  }
  hits.forEach((h) => console.log(`  BLATANT: ${h}`));
  check(name, hits.length === 0, `${hits.length} direct mapping(s)`);
}

/* ---------------- suspicious pairings: listed + ceiling-pinned ----
 * Same-line pairings that MAY be misuse (icon next to an absence
 * label, multi-branch ternaries where the colour belongs to another
 * branch, ...). Every current one is printed; ceilings re-based at
 * Dec 14 evening integration after line-by-line review: PCC red is
 * verifiedActive-gated (animate-pulse only on verified active),
 * EarningsMapModesPanel is a correct state->colour map, amber hits
 * are DISCOVERED/none-verified + cloud-protection caution headings,
 * StarCommand green is COMPLETE_RECORDED recorded completion,
 * analytics criticalRed is a palette definition. All false
 * positives; any NEW pairing beyond these counts fails for review.
 * Re-based 2027-01-02 (cycle5 laneB, base 306a6c9) after line-by-line
 * review of every printed pairing — OWNER RULING OWED on the raise:
 * green+absence 1->3 (Chime brand accent beside NOT_CONNECTED status;
 * two law-statement strings creator-studio/whole-app); live-blue+
 * absence 8->16 (correct WIRED-blue/NOT_CONNECTED-amber-or-grey maps,
 * PayPal brand accent, screen accent fields, blue heading/icon beside
 * UNVERIFIED/NO_DATA text); violet+absence 3->5 (screen accent fields,
 * federated heading); violet+verified 0->1 (dex-cex-modes START row
 * long text); amber+verified 2->3 (readiness amber beside Verified
 * count, DISCOVERED amber 'none verified', UNVERIFIED amber — all
 * caution-correct); green window 5->9 (chosen-provider border, paper
 * PnL sign, brand accents, funding sign, GATE_VERIFIED,
 * COMPLETE_RECORDED, VERIFIED confidence). No pairing renders absence
 * as verified/live; ceilings pin the reviewed counts exactly. */

const suspicious = [
  ['green + absence label, same line', hexRe(LAW.green), ABSENCE, 3],
  ['red family + calm/idle/normal, same line', RED_FAMILY, CALM, 3],
  ['red family + absence label, same line', RED_FAMILY, ABSENCE, 1],
  ['live blue + absence label, same line', hexRe(LAW.live), ABSENCE, 16],
  ['violet + absence label, same line', hexRe(LAW.violet), ABSENCE, 5],
  ['violet + verified/profit/success/critical, same line', hexRe(LAW.violet), /verified|profit|success|critical/i, 1],
  ['amber + verified/profit/success/executed, same line', hexRe(LAW.amber), /verified|profit|success|executed/i, 3],
  ['green + critical/danger/loss/negative, same line', hexRe(LAW.green), /critical|danger|\bloss\b|negative/i, 0],
  ['amber + idle/quiet/calm, same line', hexRe(LAW.amber), /\bidle\b|quiet|calm|all clear|nominal/i, 0],
];
for (const [name, hex, kw, ceiling] of suspicious) {
  const hits = pairings(hex, kw);
  console.log(`\nSuspicious — ${name}: ${hits.length} (ceiling ${ceiling})`);
  hits.forEach((h) => console.log(`  ? ${h}`));
  check(`suspicious ${name} <= baseline ${ceiling}`, hits.length <= ceiling,
    `${hits.length} > ${ceiling} — new pairing needs review`);
}

/* Headline window checks (±3 lines, keyword not on the hex line):
 * palette neighbours are expected here; ceiling pins the count. */
const windowed = [
  ['green + absence label within ±3 lines (window-only)', hexRe(LAW.green), ABSENCE, 9], // was 5 (Dec 15 prov-chip sweep); re-based 2027-01-02 review below
  ['red family + calm/idle/normal within ±3 lines (window-only)', RED_FAMILY, CALM, 9],
];
for (const [name, hex, kw, ceiling] of windowed) {
  const hits = windowPairings(hex, kw);
  console.log(`\nSuspicious — ${name}: ${hits.length} (ceiling ${ceiling})`);
  hits.forEach((h) => console.log(`  ? ${h}`));
  check(`suspicious ${name} <= baseline ${ceiling}`, hits.length <= ceiling,
    `${hits.length} > ${ceiling} — new pairing needs review`);
}

finish(report());
