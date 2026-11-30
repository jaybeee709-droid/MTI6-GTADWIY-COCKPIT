/* MTI6-GTADWIY-COCKPIT — resource-engine: store access + candidate/gap reads
 * Part of the js/resource-engine.js split (v273). Classic script, no
 * import/export: loaded before js/resource-engine.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ResourceEngine
 * namespace (NS); the barrel assembles the public surface
 * (global.ResourceEngine). Move-only split — no behavior change. See
 * js/resource-engine.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ResourceEngine = global.__MTI6ResourceEngine || {};

  NS.db = function db() { return global.CockpitDB || null; }
  NS.clone = function clone(o) { return JSON.parse(JSON.stringify(o)); }
  NS.nowIso = function nowIso(now) { return now || new Date().toISOString(); }
  NS.normText = function normText(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/\s+/g, " ").trim();
  }
  NS.slugify = function slugify(s) {
    return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  NS.validActor = function validActor(actor) {
    return !!actor && NS.ACTOR_TYPES.indexOf(actor.type) !== -1 &&
      typeof actor.ref === "string" && actor.ref.length > 0;
  }
  NS.actorLabel = function actorLabel(actor) { return actor.type + ":" + actor.ref; }
  // The owner-decision functions accept either an actor object
  // ({type:"OWNER", ref}) or the directive's decision shape
  // ({by:"owner", at, note}). Both normalize to the OWNER actor; any
  // other "by" is not the owner and is refused.
  NS.ownerActorFrom = function ownerActorFrom(opts) {
    opts = opts || {};
    if (opts.actor && NS.validActor(opts.actor)) {
      return opts.actor.type === "OWNER" ? opts.actor : null;
    }
    if (typeof opts.by === "string" && opts.by.toLowerCase() === "owner") {
      return { type: "OWNER", ref: "owner" };
    }
    if (opts.by && typeof opts.by === "object" && opts.by.type === "OWNER" && opts.by.ref) {
      return opts.by;
    }
    return null;
  }
  NS.ownerError = function ownerError(opts, action) {
    if (!NS.ownerActorFrom(opts)) {
      return "Only the owner can " + action + " — resource decisions are never a STAR or worker action (§35/§36).";
    }
    return null;
  }

  NS.readAll = function readAll() {
    var d = NS.db();
    if (!d || typeof d.getAll !== "function") return Promise.resolve([]);
    return d.getAll(NS.STORE).catch(function () { return []; });
  }
  NS.persist = function persist(rec) {
    var d = NS.db();
    if (!d || typeof d.put !== "function") return Promise.reject(new Error("CockpitDB.put unavailable."));
    return d.put(NS.STORE, rec).then(function () { return rec; });
  }

  NS.isCandidate = function isCandidate(rec) { return !!rec && rec.recordKind === NS.RECORD_KIND; }
  NS.isGap = function isGap(rec) { return !!rec && rec.recordKind === NS.GAP_KIND; }

  // Identity for dedupe: normalized provider name + the documentation
  // / authority anchor host + capability domain. Name alone never
  // dedupes (Standing Anchor Rule); the anchor is the host of the
  // official documentation (or of the original source when no docs
  // are recorded).
  NS.anchorHost = function anchorHost(rec) {
    var url = rec && (rec.documentation || rec.originalSource || "");
    var m = /https?:\/\/([^\/\s)]+)/i.exec(String(url));
    return m ? m[1].toLowerCase() : NS.normText(url);
  }
  NS.identityKey = function identityKey(rec) {
    if (!rec) return "";
    return NS.normText(rec.provider || rec.name || "") + "|" + NS.anchorHost(rec) + "|" + NS.normText(rec.domain || "");
  }

  NS.listCandidates = function listCandidates(filter) {
    filter = filter || {};
    return NS.readAll().then(function (records) {
      var out = records.filter(NS.isCandidate);
      if (filter.stage) out = out.filter(function (c) { return c.pipelineStage === filter.stage; });
      if (filter.domain) out = out.filter(function (c) { return c.domain === filter.domain; });
      out.sort(function (a, b) {
        var da = a.discoveredAt || "", dbv = b.discoveredAt || "";
        if (da !== dbv) return da < dbv ? -1 : 1;
        return a.id < b.id ? -1 : 1;
      });
      return out;
    });
  }
  NS.getCandidate = function getCandidate(id) {
    return NS.readAll().then(function (records) {
      for (var i = 0; i < records.length; i++) {
        if (records[i].id === id && NS.isCandidate(records[i])) return records[i];
      }
      return null;
    });
  }
  NS.listGaps = function listGaps(filter) {
    filter = filter || {};
    return NS.readAll().then(function (records) {
      var out = records.filter(NS.isGap);
      if (filter.status) out = out.filter(function (g) { return g.status === filter.status; });
      out.sort(function (a, b) { return a.id < b.id ? -1 : 1; });
      return out;
    });
  }
  NS.getGap = function getGap(id) {
    return NS.readAll().then(function (records) {
      for (var i = 0; i < records.length; i++) {
        if (records[i].id === id && NS.isGap(records[i])) return records[i];
      }
      return null;
    });
  }
  NS.stageCounts = function stageCounts() {
    return NS.listCandidates().then(function (list) {
      var counts = { total: list.length };
      NS.STAGES.concat(NS.PARKED_STAGES).concat(NS.TERMINAL_STAGES).forEach(function (s) { counts[s] = 0; });
      list.forEach(function (c) { if (counts.hasOwnProperty(c.pipelineStage)) counts[c.pipelineStage] += 1; });
      return counts;
    });
  }
  NS.isStale = function isStale(candidate, now) {
    if (!candidate || !candidate.discoveredAt) return false;
    if (NS.TERMINAL_STAGES.indexOf(candidate.pipelineStage) !== -1) return false;
    if (candidate.pipelineStage === "CONNECTED") return false;
    var t = Date.parse(candidate.discoveredAt);
    var ref = now ? Date.parse(now) : Date.now();
    if (isNaN(t) || isNaN(ref)) return false;
    return (ref - t) > NS.STALE_DAYS * 24 * 60 * 60 * 1000;
  }
})(window);
