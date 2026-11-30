/* MTI6-GTADWIY-COCKPIT — tool-router: tool validation + registry
 * Part of the js/tool-router.js split (v273). Classic script, no
 * import/export: loaded before js/tool-router.js in sw.js APP_SHELL
 * order. Registers its functions on the shared window.__MTI6ToolRouter
 * namespace (NS); the barrel assembles the public surface
 * (global.ToolRouter). Move-only split — no behavior change. See
 * js/tool-router.js for the file header.
 */
(function (global) {
  "use strict";
  var NS = global.__MTI6ToolRouter = global.__MTI6ToolRouter || {};

  // ---- Registry validation ------------------------------------------------

  // Returns an array of error strings (empty = valid). Never throws.
  NS.validateTool = function validateTool(record) {
    var errors = [];
    if (!record || typeof record !== "object") {
      return ["Tool record must be an object."];
    }
    if (!NS.isNonEmptyString(record.id)) {
      errors.push("id is required and must be a non-empty string.");
    } else if (NS.tools[record.id]) {
      errors.push("A tool with id " + record.id + " is already registered.");
    }
    if (!NS.isNonEmptyString(record.classId)) {
      errors.push("classId is required and must be a non-empty string.");
    } else if (!NS.isKnownClass(record.classId)) {
      errors.push("classId " + record.classId + " is not a known tool class.");
    }
    if (!NS.isNonEmptyString(record.name)) {
      errors.push("name is required and must be a non-empty string.");
    }
    if (!NS.isNonEmptyString(record.description)) {
      errors.push("description is required and must be a non-empty string.");
    }
    if (!Array.isArray(record.capabilities) || !NS.isStringArray(record.capabilities)) {
      errors.push("capabilities must be an array of strings.");
    }
    if (record.permissionRequirement !== undefined &&
        record.permissionRequirement !== null &&
        !NS.isKnownPermission(record.permissionRequirement)) {
      errors.push("permissionRequirement must be one of: " +
        Object.keys(NS.permissions()).join(", ") + ".");
    }
    if (record.approvalRequirement !== undefined &&
        record.approvalRequirement !== null &&
        typeof record.approvalRequirement !== "boolean") {
      errors.push("approvalRequirement must be a boolean.");
    }
    if (record.availability !== undefined &&
        record.availability !== null &&
        NS.AVAILABILITIES.indexOf(record.availability) === -1) {
      errors.push("availability must be one of: " + NS.AVAILABILITIES.join(", ") + ".");
    }
    // A tool's existence never implies permission: a record that
    // arrives already enabled, or already available, is rejected —
    // enabling requires an explicit grant record via grantTool.
    if (record.enabled === true) {
      errors.push("A tool must be registered disabled (enabled=false); enabling requires an explicit grant via grantTool.");
    }
    if (record.availability === "AVAILABLE") {
      errors.push("A tool must be registered with availability UNAVAILABLE; availability is granted via grantTool, never at registration.");
    }
    // Access kinds: inherited from the class by default; an explicit
    // list must be a non-empty array of known kinds and a SUBSET of
    // the class's kinds — never wider. A tool claiming FINANCIAL
    // without its class allowing it is rejected here (the subset
    // check), and the class itself must be consistent with its risk
    // tier or no tool in that class can register.
    var clsForKinds = NS.isNonEmptyString(record.classId) ? NS.classById(record.classId) : null;
    if (clsForKinds) {
      var classKindErrors = NS.validateClassAccessKinds();
      for (var ci = 0; ci < classKindErrors.length; ci++) {
        if (classKindErrors[ci].indexOf("Class " + clsForKinds.id + " ") === 0) {
          errors.push(classKindErrors[ci]);
        }
      }
      if (record.accessKinds !== undefined && record.accessKinds !== null) {
        if (!Array.isArray(record.accessKinds) || record.accessKinds.length === 0 ||
            !NS.isStringArray(record.accessKinds)) {
          errors.push("accessKinds must be a non-empty array of strings (omit it to inherit the class's accessKinds).");
        } else {
          var unknownKinds = [];
          for (var ki = 0; ki < record.accessKinds.length; ki++) {
            if (!NS.isKnownAccessKind(record.accessKinds[ki]) &&
                unknownKinds.indexOf(record.accessKinds[ki]) === -1) {
              unknownKinds.push(record.accessKinds[ki]);
            }
          }
          if (unknownKinds.length) {
            errors.push("accessKinds contains unknown access kind(s): " + unknownKinds.join(", ") +
              ". Known kinds: " + NS.ACCESS_KINDS.join(", ") + ".");
          } else {
            var classKinds = NS.classAccessKinds(record.classId);
            if (record.accessKinds.indexOf("FINANCIAL") !== -1 &&
                classKinds.indexOf("FINANCIAL") === -1) {
              errors.push("Tool claims FINANCIAL access, but class " + record.classId +
                " does not allow FINANCIAL access.");
            }
            if (!NS.kindsAreSubset(record.accessKinds, classKinds)) {
              var wider = record.accessKinds.filter(function (k) {
                return classKinds.indexOf(k) === -1;
              });
              errors.push("accessKinds " + wider.join(", ") +
                " are wider than class " + record.classId + " allows (" +
                classKinds.join(", ") + "); a tool may only narrow its class's accessKinds.");
            }
          }
        }
      }
    } else if (record.accessKinds !== undefined && record.accessKinds !== null) {
      errors.push("accessKinds cannot be validated without a known classId.");
    }
    var secretField = NS.findSecretField(record, [
      ["id", record.id],
      ["name", record.name],
      ["description", record.description],
      ["capabilities", record.capabilities]
    ]);
    if (secretField) {
      errors.push("Field " + secretField + " looks like a secret or credential and must not be stored in a tool record.");
    }
    return errors;
  }

  // Registers a tool. Defaults are fail-closed: enabled=false,
  // availability=UNAVAILABLE. Throws an Error listing every reason
  // on invalid input; nothing is stored.
  NS.registerTool = function registerTool(record) {
    var errors = NS.validateTool(record);
    if (errors.length) {
      throw new Error("Invalid tool record: " + errors.join(" "));
    }
    var cls = NS.classById(record.classId);
    var tool = {
      id: record.id.trim(),
      classId: record.classId,
      name: record.name.trim(),
      description: record.description.trim(),
      capabilities: record.capabilities.slice(),
      // Inherited from the class by default; an explicit list was
      // already validated as a subset, so store it de-duplicated.
      accessKinds: (record.accessKinds !== undefined && record.accessKinds !== null)
        ? NS.dedupeKinds(record.accessKinds)
        : NS.classAccessKinds(record.classId),
      permissionRequirement: record.permissionRequirement || NS.permissionForTier(cls.riskTier),
      // Approval is required by default unless the caller explicitly
      // passes false AND the class tier is READ_ONLY. A caller cannot
      // register a financial / media / approval-required tool as
      // approval-free.
      approvalRequirement: (record.approvalRequirement === undefined || record.approvalRequirement === null)
        ? true
        : (cls.riskTier === "READ_ONLY" ? record.approvalRequirement : true),
      availability: "UNAVAILABLE",
      enabled: false,
      grant: null
    };
    NS.tools[tool.id] = tool;
    return NS.copyTool(tool);
  }

  // Validates an explicit grant record. Returns error strings.
  NS.validateGrant = function validateGrant(grant) {
    var errors = [];
    if (!grant || typeof grant !== "object") {
      return ["Grant must be an object { grantedBy, grantedAt, scope }."];
    }
    if (!NS.isNonEmptyString(grant.grantedBy)) {
      errors.push("grantedBy is required and must be a non-empty string (who granted it).");
    }
    if (!NS.isNonEmptyString(grant.grantedAt)) {
      errors.push("grantedAt is required and must be a non-empty ISO timestamp string.");
    } else if (isNaN(Date.parse(grant.grantedAt))) {
      errors.push("grantedAt must be a valid ISO timestamp string.");
    }
    if (!NS.isNonEmptyString(grant.scope)) {
      errors.push("scope is required and must be a non-empty string (what the grant covers).");
    }
    var secretField = NS.findSecretField(grant, [
      ["grantedBy", grant.grantedBy],
      ["scope", grant.scope]
    ]);
    if (secretField) {
      errors.push("Grant field " + secretField + " looks like a secret or credential and must not be stored.");
    }
    return errors;
  }

  // Enables a tool under an explicit grant record. Financial classes
  // keep execution availability UNAVAILABLE even when granted:
  // granting a financial tool records that it may be *considered*,
  // never that it may execute — no execution path exists in this
  // build. Returns the updated tool copy; throws on invalid input.
  NS.grantTool = function grantTool(toolId, grant) {
    if (typeof toolId !== "string" || !NS.tools[toolId]) {
      throw new Error("grantTool: no tool with id " + String(toolId) + " is registered.");
    }
    var errors = NS.validateGrant(grant);
    if (errors.length) {
      throw new Error("Invalid grant: " + errors.join(" "));
    }
    var tool = NS.tools[toolId];
    tool.enabled = true;
    tool.grant = {
      grantedBy: grant.grantedBy.trim(),
      grantedAt: grant.grantedAt.trim(),
      scope: grant.scope.trim()
    };
    // Financial execution stays UNAVAILABLE even after a grant.
    tool.availability = NS.isFinancialClass(tool.classId) ? "UNAVAILABLE" : "AVAILABLE";
    return NS.copyTool(tool);
  }

  // Revokes a grant: disabled and unavailable again. Returns the
  // updated tool copy, or null when the id is unknown.
  NS.revokeTool = function revokeTool(toolId) {
    if (typeof toolId !== "string" || !NS.tools[toolId]) return null;
    var tool = NS.tools[toolId];
    tool.enabled = false;
    tool.availability = "UNAVAILABLE";
    tool.grant = null;
    return NS.copyTool(tool);
  }

  NS.getTool = function getTool(toolId) {
    if (typeof toolId !== "string") return null;
    return NS.copyTool(NS.tools[toolId] || null);
  }

  NS.listTools = function listTools() {
    return Object.keys(NS.tools).sort().map(function (id) {
      return NS.copyTool(NS.tools[id]);
    });
  }

  NS.listToolsByClass = function listToolsByClass(classId) {
    if (!NS.isKnownClass(classId)) return [];
    return NS.listTools().filter(function (tool) {
      return tool.classId === classId;
    });
  }

  NS.listClasses = function listClasses() {
    return NS.TOOL_CLASSES.map(function (cls) {
      return {
        id: cls.id,
        label: cls.label,
        description: cls.description,
        riskTier: cls.riskTier,
        defaultAvailability: cls.defaultAvailability,
        accessKinds: cls.accessKinds ? cls.accessKinds.slice() : []
      };
    });
  }
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
