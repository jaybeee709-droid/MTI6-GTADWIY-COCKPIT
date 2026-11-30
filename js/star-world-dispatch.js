/* MTI6-GTADWIY-COCKPIT — star-world: intent matching + answer dispatch
 * Part of the js/star-world.js split (v273). Classic script, no
 * import/export: loaded before js/star-world.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6StarWorld
 * namespace (NS); the barrel assembles the public surface
 * (global.StarWorld). Move-only split — no behavior change. See
 * js/star-world.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6StarWorld = global.__MTI6StarWorld || {};

  // Matches one per-entity intent in the (padded, lowercased) text.
  // Returns { intent, phrase } / { intent: "path", phrase, phrase2 } /
  // { intent: "stale" } / null. A matched pattern whose phrase is a
  // context word or an aggregate-domain word is NOT an entity intent
  // — the matcher keeps looking, so the CW-9 context routes and the
  // aggregate routes still win those questions.
  NS.matchEntityIntent = function matchEntityIntent(t) {
    var m, p, p2;
    m = /what does (?:mti6|the cockpit) know about (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "know", phrase: p };
    m = /tell me about (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "know", phrase: p };
    m = /what do you know about (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "know", phrase: p };
    m = /(?:show (?:me )?(?:the )?)?path from (.+?) to (.+?)\s*$/.exec(t);
    if (m) {
      p = NS.cleanPhrase(m[1]); p2 = NS.cleanPhrase(m[2]);
      if (p && p2) return { intent: "path", phrase: p, phrase2: p2 };
    }
    m = /what is (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "know", phrase: p };
    m = /what does (.+?) depend on\s*\??\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "dependencies", phrase: p };
    m = /what(?:'s| is) dependent on (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "dependents", phrase: p };
    m = /what depends on (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "dependents", phrase: p };
    m = /(?:how many|what|which) strategies (?:use|involve|are (?:based|built) on) (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "strategies", phrase: p };
    m = /why is (.+?) (?:marked )?unverified\s*\??\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "evidence", phrase: p };
    m = /which sources support (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "evidence", phrase: p };
    m = /what evidence (?:is there )?(?:for|supports?) (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "evidence", phrase: p };
    m = /where did (.+?) come from\s*\??\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "evidence", phrase: p };
    m = /how fresh is (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "freshness", phrase: p };
    m = /is (.+?) stale\s*\??\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "freshness", phrase: p };
    if (/show (?:me )?(?:the )?stale records\s*$/.test(t)) return { intent: "stale" };
    m = /(?:what|which) bots are (?:investigating|assigned to|working on|looking into) (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "assignments", phrase: p };
    m = /who is (?:investigating|assigned to|working on|looking into) (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "assignments", phrase: p };
    m = /(?:what|which) alerts (?:concern|are (?:about|for)|for) (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "alerts", phrase: p };
    m = /show (?:me )?everything connected to (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "connected", phrase: p };
    m = /what(?:'s| is) connected to (.+?)\s*$/.exec(t);
    if (m && (p = NS.cleanPhrase(m[1]))) return { intent: "connected", phrase: p };
    return null;
  }

  // WE-5 follow-up (v110): the last disambiguation STAR asked, kept
  // session-only in memory — never stored, never a canonical write.
  // A reply that names ONLY the kind of one of the offered entities
  // resolves the question exactly as if the kind had been in the
  // query (the same resolveEntity call, the same WorldQuery answer).
  // Anything else clears it: a new question starts fresh and never
  // answers a stale disambiguation.
  NS.pendingAmbiguity = null;

  // A bare kind word ("asset", "the protocol") — nothing else in
  // the message. Returns { word, kindCtx } or null. Only the kind
  // words STAR already understands in a question (KIND_WORDS).
  NS.matchKindFollowUp = function matchKindFollowUp(t) {
    var s = String(t || "").trim().toLowerCase()
      .replace(/[?.,!]+$/, "").trim().replace(/^the\s+/, "");
    if (!s || !NS.KIND_WORDS[s]) return null;
    return { word: s, kindCtx: NS.KIND_WORDS[s] };
  }

  // Screen Lock (v111, corrected owner language): STAR routes
  // through the SAME central WakeLock capability as Settings — one
  // source of truth, synchronized both ways. Screen Lock ON =
  // release the wake lock, normal device sleep. Screen Lock OFF =
  // request the wake lock, keep the screen awake while visible.
  // Text commands only; no voice work in this package. Returns
  // true (Screen Lock ON), false (OFF), or null (not a Screen Lock
  // command). Deliberately narrow: "turn off the screen" means the
  // opposite and never matches, and a bare "screen lock" with no
  // on/off is a question, not a command.
  NS.matchScreenLock = function matchScreenLock(t) {
    if (/\bkeep (?:my |the )?screen (?:on|awake|lit)\b/.test(t)) return false;
    if (/\bturn (?:the )?screen lock off\b/.test(t)) return false;
    if (/\bscreen lock off\b/.test(t)) return false;
    // Owner clarification 2026-11-17 (v112): "release screen" releases
    // the MTI6 wake lock and allows normal sleep — Screen Lock ON.
    // The v111 build had this backwards (OFF, screen stays awake).
    if (/\brelease (?:the )?screen(?: lock)?\b/.test(t)) return true;
    if (/\bturn (?:the )?screen lock on\b/.test(t)) return true;
    if (/\bscreen lock on\b/.test(t)) return true;
    if (/\ballow (?:the )?screen to sleep\b/.test(t)) return true;
    if (/\blet (?:the )?screen sleep\b/.test(t)) return true;
    return null;
  }

  // Screen Lock command: set the central preference and report the
  // preference AND the actual lock state honestly — if the browser
  // denied or released the lock, the reply says so; ACTIVE is only
  // claimed when a lock is actually held. Never touches the graph
  // or any record: the preference is localStorage only. A command
  // is not an entity answer, so a pending disambiguation is
  // cleared — a new question starts fresh (v110 invariant).
  NS.screenLockAnswer = async function screenLockAnswer(t) {
    var on = NS.matchScreenLock(t);
    if (on === null) return null;
    NS.pendingAmbiguity = null;
    var W = global.WakeLock;
    if (!W || typeof W.setScreenLock !== "function" ||
        typeof W.getState !== "function") {
      return "Screen lock is NOT_AVAILABLE — the wake-lock module did not load, so I cannot change it. Nothing was changed. " + NS.FOOTER;
    }
    var s = await W.setScreenLock(on);
    var body;
    if (s.screenLockOn) {
      body = "Screen lock is ON — the wake lock is released, so the screen can dim or sleep normally. Wake lock: " + s.state + ".";
    } else if (s.state === "ACTIVE") {
      body = "Screen lock is OFF — the screen stays awake while this tab is visible. Wake lock: ACTIVE.";
    } else if (s.state === "NOT_SUPPORTED") {
      body = "Screen lock is OFF — I asked the browser to keep the screen awake, but this browser has no Wake Lock API. Wake lock: NOT_SUPPORTED — the screen cannot be kept lit by the cockpit.";
    } else if (s.state === "FAILED") {
      body = "Screen lock is OFF — I asked the browser to keep the screen awake, but the request was rejected" + (s.reason ? " (" + s.reason + ")" : "") + ". Wake lock: FAILED — the screen may still dim or sleep.";
    } else {
      body = "Screen lock is OFF — the wake lock was requested. Wake lock: " + s.state + " — it will be held while this tab is visible.";
    }
    return body + " " + NS.FOOTER;
  }

  // The WE-5 dispatcher: match, collect, fail-closed check,
  // resolve, render. Returns a reply string, or null when the
  // text is not a per-entity intent (the caller then falls through
  // to the aggregate and context routes).
  NS.entityAnswer = async function entityAnswer(t) {
    // WE-5 follow-up (v110): a bare kind word answers the pending
    // disambiguation. A follow-up with no pending question falls
    // through to normal matching (and answers nothing), and any
    // other message clears the pending question first.
    var followUp = NS.matchKindFollowUp(t);
    var m = null;
    var pending = null;
    if (followUp && NS.pendingAmbiguity) {
      pending = NS.pendingAmbiguity;
      m = { intent: pending.intent, phrase: pending.phrase,
        phrase2: pending.phrase2 || null };
    } else {
      NS.pendingAmbiguity = null;
      m = NS.matchEntityIntent(t);
    }
    if (!m) return null;
    var c = await NS.collectFull();
    if (c.error) return c.error + " " + NS.FOOTER;
    if (c.report && c.report.status === "FAILED") {
      return "The World Engine collection is FAILED — " +
        (c.report.failures || []).join("; ") +
        ". No entity answer is given while the graph is structurally " +
        "invalid: graph-derived state is not presented as current " +
        "(contract §7.2). " + NS.FOOTER;
    }
    if (m.intent === "stale") {
      return NS.renderStaleRecords(c) + "\n" + NS.basisText(c) + "\n" + NS.FOOTER;
    }
    // The follow-up kind selects among the offered groups. Zero
    // matches is an honest no; two or more is still ambiguous and
    // the question is asked again over the narrowed set — never a
    // guess. Exactly one proceeds below, re-resolved through
    // resolveEntity with the kind, so the answer is identical to
    // asking with the kind in the query.
    if (followUp && pending) {
      var narrowed = pending.groups.filter(function (gr) {
        return gr.nodeIds.some(function (id) {
          var n = c.graph.nodes[id];
          return n && NS.nodeMatchesKind(n, followUp.kindCtx);
        });
      });
      if (narrowed.length === 0) {
        var offered = pending.groups.map(function (gr) { return gr.kind; })
          .sort().join(", ");
        var pendingPhrase = pending.phrase;
        NS.pendingAmbiguity = null;
        return "“" + followUp.word + "” is not one of the kinds I " +
          "offered for “" + pendingPhrase + "” — the options were " +
          offered + ". Ask again naming one of those kinds, or ask " +
          "about a different name.\n" + NS.basisText(c) + "\n" + NS.FOOTER;
      }
      if (narrowed.length > 1) {
        NS.pendingAmbiguity = { intent: pending.intent, phrase: pending.phrase,
          phrase2: pending.phrase2 || null, side: pending.side,
          groups: narrowed };
        return NS.ambiguityText(pending.phrase, { groups: narrowed }) +
          "\n" + NS.basisText(c) + "\n" + NS.FOOTER;
      }
      NS.pendingAmbiguity = null;
    }
    var stripped = NS.stripKind(m.phrase);
    var phrase = stripped.phrase;
    var kindCtx = stripped.kindCtx;
    if (followUp && pending && pending.side === "phrase") kindCtx = followUp.kindCtx;
    var resolved = NS.resolveEntity(c.graph, phrase, kindCtx);
    if (resolved.status === "ambiguous") {
      NS.pendingAmbiguity = { intent: m.intent, phrase: phrase,
        phrase2: m.phrase2 || null, side: "phrase",
        groups: resolved.groups };
      return NS.ambiguityText(phrase, resolved) + "\n" + NS.basisText(c) + "\n" + NS.FOOTER;
    }
    if (resolved.status !== "ok") {
      return NS.notFoundText(phrase, c) + "\n" + NS.basisText(c) + "\n" + NS.FOOTER;
    }
    if (m.intent === "path") {
      var stripped2 = NS.stripKind(m.phrase2);
      var toKindCtx = stripped2.kindCtx;
      if (followUp && pending && pending.side === "phrase2") toKindCtx = followUp.kindCtx;
      var to = NS.resolveEntity(c.graph, stripped2.phrase, toKindCtx);
      if (to.status === "ambiguous") {
        NS.pendingAmbiguity = { intent: "path", phrase: phrase,
          phrase2: stripped2.phrase, side: "phrase2", groups: to.groups };
        return NS.ambiguityText(stripped2.phrase, to) + "\n" + NS.basisText(c) + "\n" + NS.FOOTER;
      }
      if (to.status !== "ok") {
        return NS.notFoundText(stripped2.phrase, c) + "\n" + NS.basisText(c) + "\n" + NS.FOOTER;
      }
      return NS.renderPath(c, resolved, to) + "\n" + NS.basisText(c) + "\n" + NS.FOOTER;
    }
    var body = null;
    if (m.intent === "know") body = NS.renderKnow(c, resolved);
    else if (m.intent === "connected") body = NS.renderConnected(c, resolved);
    else if (m.intent === "dependencies") body = NS.renderDependencies(c, resolved);
    else if (m.intent === "dependents") body = NS.renderDependents(c, resolved);
    else if (m.intent === "strategies") body = NS.renderStrategies(c, resolved);
    else if (m.intent === "evidence") body = NS.renderEvidence(c, resolved);
    else if (m.intent === "freshness") body = NS.renderFreshness(c, resolved);
    else if (m.intent === "assignments") body = NS.renderAssignments(c, resolved);
    else if (m.intent === "alerts") body = NS.renderAlerts(c, resolved);
    if (body === null) return null;
    return body + "\n" + NS.basisText(c) + "\n" + NS.FOOTER;
  }

  // CW-9: STAR summons a Tribe principal into its own separate
  // movable/resizable participant window. The principal is named by
  // its canonical identity (JUDAH … BENJAMIN, or tribe-judah …);
  // role labels are assignments, never names, and STAR is never a
  // principal. The main session (you + STAR) stays where it is —
  // STAR remains available while the participant window is open.
  NS.PRINCIPAL_NAMES = ["JUDAH", "REUBEN", "GAD", "ASHER", "NAPHTALI", "MANASSEH",
    "SIMEON", "LEVI", "ISSACHAR", "ZEBULUN", "JOSEPH", "BENJAMIN"];
  NS.bringAnswer = function bringAnswer(text) {
    var t = " " + String(text || "").toLowerCase() + " ";
    var foundId = null;
    NS.PRINCIPAL_NAMES.forEach(function (name) {
      var id = "tribe-" + name.toLowerCase();
      if (t.indexOf(" " + name.toLowerCase() + " ") !== -1 || t.indexOf(id) !== -1) foundId = id;
    });
    if (!foundId) {
      return "To summon a Tribe principal, name one of the twelve: JUDAH, REUBEN, GAD, ASHER, NAPHTALI, MANASSEH, SIMEON, LEVI, ISSACHAR, ZEBULUN, JOSEPH, BENJAMIN — for example “bring Judah”. STAR itself is never a principal, and the window opens as a separate movable/resizable window while this chat stays open. " + NS.FOOTER;
    }
    var P = global.Participants;
    if (!P || typeof P.openPrincipal !== "function") {
      return "Participant windows are NOT_AVAILABLE — the Participants module did not load, so " + foundId + " cannot be summoned. Nothing was opened. " + NS.FOOTER;
    }
    var r = null;
    try { r = P.openPrincipal(foundId); } catch (e) { r = null; }
    if (!r || !r.opened) {
      var reason = (r && r.reason) || "UNKNOWN";
      return "Could not summon " + foundId + " (" + reason + "). No window was opened and nothing was changed. " + NS.FOOTER;
    }
    var name = foundId.replace("tribe-", "").toUpperCase();
    var ctx = "";
    if (global.StarContext && typeof global.StarContext.describe === "function") {
      try {
        var d = global.StarContext.describe();
        if (d && d.indexOf("No Crypto World context") === -1) ctx = " The window carries STAR's current selected context: " + d.split("\n")[0];
      } catch (e) {}
    }
    return name + " is open in a separate participant window" + (r.alreadyOpen ? " (it was already open, so it was focused instead of duplicated)" : "") +
      ". The window shows the principal's real assignment, status and history only — no fabricated activity — and says NOT_CONNECTED while no worker runtime exists." + ctx +
      " This chat stays open: STAR remains available. " + NS.FOOTER;
  }

  NS.helpAnswer = function helpAnswer() {
    return "In demo mode I answer from the cockpit's real records — no AI backend is connected. Ask me: " +
      "“cockpit status” (the five Globe layers + World Engine graph), “how many records / majors / strategies” (encyclopedia + entity counts), " +
      "“opportunities” (recorded pipeline), “entity candidates” or “entity pipeline” (candidate stages, owner gate queue, frozen batches), “alerts” or “security status”, “bots / assignments” (workforce records), or “wallets” (connection + execution state). " +
      "Ask about one thing (WE-5, from the World Engine query surface, with its basis): “what does MTI6 know about Uniswap”, “what does Ethereum depend on”, “what depends on Ethereum”, “what strategies use Aave”, “why is X unverified”, “how fresh is X”, “show the path from X to Y”, “what bots are investigating X”, “what alerts concern X”, “show everything connected to X” — an ambiguous name is asked back, never guessed; reply with just the kind, like “asset”, to pick one. " +
      "Screen Lock: “Keep screen on” or “Turn screen lock off” keeps the screen awake while the cockpit is visible; “Turn screen lock on”, “Allow screen to sleep”, or “Release screen” releases it so the device sleeps normally — the same Screen Lock as Settings, and the two stay in sync. " +
      "Crypto World context (CW-9): open a Crypto World workspace and ask “current context”, “why is this shown”, “how fresh is this”, “what does this depend on”, “what source failed” or “simulate this” — every answer comes from the selection STAR is keeping, with the WHY chain Canonical Activity → Asset → Network → Protocol → Strategy → Source Observation → Cost → Risk → Freshness → Dependency. " +
      "“Bring Judah” (or any of the twelve Tribe principals) opens that principal in a separate participant window. " +
      "Prices still go to the Price Scouts and news/GitHub activity to the Knowledge Scouts. Anything that would change something outside this device needs your approval and is not executed here. " + NS.FOOTER;
  }

  // Returns a reply string for cockpit-state questions, or null for
  // everything else. Patterns are deliberately narrow so price,
  // news, GitHub, and general conversation keep their existing routes.
  NS.answer = async function answer(text) {
    var t = " " + String(text || "").toLowerCase().replace(/\s+/g, " ").trim() + " ";
    try {
      // Screen Lock (v111): device-setting commands go before the
      // WE-5 entity dispatcher — they are not entity questions, and
      // they never touch the graph or any record.
      var screenLockReply = await NS.screenLockAnswer(t);
      if (screenLockReply) return screenLockReply;
      // WE-5: per-entity intents go first — "what do you know about
      // X" would otherwise match the help route, and "what is in
      // the entity pipeline?" must keep falling through to the
      // pipeline route (the matcher refuses aggregate-domain and
      // context words, so those questions pass through untouched).
      var entityReply = await NS.entityAnswer(t);
      if (entityReply) return entityReply;
      if (/\b(what can you (answer|tell|do)|what do you know|your knowledge)\b/.test(t)) return NS.helpAnswer();
      if (/\b(cockpit status|globe status|layer status|world engine status|system status)\b/.test(t) ||
          (/^\s*(status|status\?)\s*$/.test(t))) return await NS.statusAnswer();
      // Resource Engine route — sits BEFORE the entity pipeline
      // route because "resource candidates" contains "candidate".
      // Narrow triggers: resource-engine / resource-candidate /
      // capability-gap phrasing, so encyclopedia, entity and
      // opportunity questions keep their existing routes.
      if (/\bresource engine\b/.test(t) || /\bresource (candidates|pipeline|gaps)\b/.test(t) ||
          /\b(api|provider) candidates\b/.test(t) || /\bcapability gaps\b/.test(t) ||
          /\bwhat apis\b/.test(t)) return await NS.resourceAnswer();
      // P5: the entity candidate pipeline route sits BEFORE the
      // generic counts route — "how many entity candidates…" would
      // otherwise match countsAnswer on "entit". The trigger stays
      // narrow: it needs a candidate / entity-pipeline / frozen-batch
      // token, so encyclopedia and opportunity questions keep their
      // existing routes.
      if (/\bcandidate/.test(t) || /\bentity pipeline\b/.test(t) || /\bfrozen batch/.test(t) ||
          (/\bpipeline\b/.test(t) && /\b(entit|gate|frozen|discover)/.test(t))) return await NS.pipelineAnswer();
      if (/\b(how many|count|counts)\b/.test(t) && /\b(major|type|strateg|record|asset|network|protocol|entit|encyclopedia)/.test(t)) return await NS.countsAnswer();
      if (/\bencyclopedia\b/.test(t) && /\b(status|count|records|hold|holds|contain|contains)\b/.test(t)) return await NS.countsAnswer();
      if (/\bopportunit/.test(t)) return NS.opportunitiesAnswer();
      if (/\b(alert|alerts|security status)\b/.test(t)) return NS.alertsAnswer();
      if (/\b(bot|bots|principal|principals|assignment|assignments|worker|workers|tribe|workforce)\b/.test(t) &&
          /\b(status|count|how many|assigned|active|list|recorded|operations)\b/.test(t)) return NS.botsAnswer();
      if (/\bwallet/.test(t)) return NS.walletsAnswer();
      // CW-9: selected-context routes — narrow triggers, before the
      // generic fallthrough. "bring/summon" sits first among them
      // so a summon is never answered as a workforce status.
      if (/\b(bring|summon|open)\b/.test(t) &&
          (/\b(judah|reuben|gad|asher|naphtali|manasseh|simeon|levi|issachar|zebulun|joseph|benjamin)\b/.test(t) ||
           /tribe-(judah|reuben|gad|asher|naphtali|manasseh|simeon|levi|issachar|zebulun|joseph|benjamin)/.test(t) ||
           /\b(tribe|principal)\b/.test(t))) return NS.bringAnswer(text);
      if (/\b(simulate|simulation)\b/.test(t)) return NS.simulateAnswer();
      if (/\b(why is this shown|where did this come from|why am i seeing|why this)\b/.test(t)) return NS.whyAnswer();
      if (/\b(current context|what am i looking at|my context|selected context|what is selected)\b/.test(t)) return NS.contextAnswer();
      if (/\b(how fresh|freshness|how old is this|when was this (observed|retrieved|updated))\b/.test(t)) return NS.freshnessAnswer();
      if (/\b(what does (this|it) depend on|dependencies|what depends on)\b/.test(t)) return NS.dependenciesAnswer();
      if (/\b(what source failed|did a fallback|fallback (provide|provided))\b/.test(t) ||
          (/\b(source|fallback)\b/.test(t) && /\b(context|selection|workspace|shown|this)\b/.test(t))) return NS.sourceAnswer();
      if (/\b(world engine|graph)\b/.test(t) && /\b(status|count|how many|nodes|edges|hold|holds)\b/.test(t)) return await NS.countsAnswer();
    } catch (e) {
      return "I could not read the cockpit's records to answer that (local demo). Nothing was changed. " + NS.FOOTER;
    }
    return null;
  }
})(typeof window !== "undefined" ? window : this);
