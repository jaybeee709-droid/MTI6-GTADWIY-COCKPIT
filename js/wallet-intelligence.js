/* MTI6-GTADWIY-COCKPIT — Wallet Intelligence foundation (continuous campaign)
 * Split barrel: standards-first wallet intelligence, built FRESH from the
 * current codebase. No connection code, no live provider calls, no address
 * fetching, no private keys, no seed phrases, no secrets anywhere. This
 * file records what is KNOWN about wallets — discovery, connection state,
 * and explicitly granted capabilities — and nothing else. It never
 * executes a transaction: execution stays UNAVAILABLE in this build.
 * The implementation now lives in the sibling classic scripts loaded
 * before this file in sw.js APP_SHELL order (js/wallet-intelligence-*.js),
 * all registering on the shared window.__MTI6WalletIntelligence namespace;
 * this barrel only assembles the public surface (WalletIntelligence).
 * Move-only split — no behavior change. See git history for the full
 * API notes of the original header.
 */
(function (global) {
  "use strict";
  var G = global.__MTI6WalletIntelligence;
  if (!G) return;


  global.WalletIntelligence = {
    WALLET_STATES: G.WALLET_STATES.slice(),
    TRANSITIONS: G.TRANSITIONS,
    LIFECYCLE_STATES: G.LIFECYCLE_STATES.slice(),
    LIFECYCLE_TRANSITIONS: G.LIFECYCLE_TRANSITIONS,
    LEGACY_TO_LIFECYCLE: G.LEGACY_TO_LIFECYCLE,
    WALLET_MODES: G.WALLET_MODES.slice(),
    GROUP_LABELS: G.GROUP_LABELS.slice(),
    CAPABILITIES: G.CAPABILITIES.slice(),
    SIGNING_CAPABILITIES: G.SIGNING_CAPABILITIES.slice(),
    EXTENDED_CAPABILITIES: G.EXTENDED_CAPABILITIES.slice(),
    EXTENDED_SIGNING_CAPABILITIES: G.EXTENDED_SIGNING_CAPABILITIES.slice(),
    WATCH_ONLY_FORBIDDEN: G.WATCH_ONLY_FORBIDDEN.slice(),
    STANDARDS: G.STANDARDS.slice(),
    DISCOVERY_METHODS: G.DISCOVERY_METHODS.slice(),
    AUDIT_MAX: G.AUDIT_MAX,
    FRESH_DAYS: G.FRESH_DAYS,
    DEFAULT_MAX_AGE_DAYS: G.DEFAULT_MAX_AGE_DAYS,
    newWalletId: G.newWalletId,
    createWallet: G.createWallet,
    validateWallet: G.validateWallet,
    addWallet: G.addWallet,
    getWallet: G.getWallet,
    listWallets: G.listWallets,
    removeWallet: G.removeWallet,
    canTransition: G.canTransition,
    stateAtLeast: G.stateAtLeast,
    transitionWallet: G.transitionWallet,
    lifecycleStates: G.lifecycleStates,
    canTransitionLifecycle: G.canTransitionLifecycle,
    grantCapability: G.grantCapability,
    revokeCapability: G.revokeCapability,
    hasCapability: G.hasCapability,
    setCapability: G.setCapability,
    getCapability: G.getCapability,
    listCapabilities: G.listCapabilities,
    capabilitySet: G.capabilitySet,
    setWalletMode: G.setWalletMode,
    setGroupLabel: G.setGroupLabel,
    validateAccount: G.validateAccount,
    addAccount: G.addAccount,
    listAccounts: G.listAccounts,
    getAccount: G.getAccount,
    truncateAddress: G.truncateAddress,
    fullAddress: G.fullAddress,
    describeWallet: G.describeWallet,
    summary: G.summary,
    classifyFreshness: G.classifyFreshness,
    freshnessLabel: G.freshnessLabel,
    FRESHNESS_STATES: G.FRESHNESS_STATES.slice(),
    FRESH_MS: G.FRESH_MS,
    AGING_MS: G.AGING_MS,
    stampFreshness: G.stampFreshness,
    freshnessOf: G.freshnessOf,
    withFreshness: G.withFreshness,
    markStale: G.markStale,
    PROVIDER_TIERS: G.PROVIDER_TIERS.slice(),
    PROVIDER_HEALTH_STATES: G.PROVIDER_HEALTH_STATES.slice(),
    FAILOVER_STATES: G.FAILOVER_STATES.slice(),
    resolveRpcProvider: G.resolveRpcProvider,
    ERROR_STATES: G.ERROR_STATES.slice(),
    errorStates: G.errorStates,
    describeError: G.describeError,
    recordPriceConflict: G.recordPriceConflict,
    getPriceConflicts: G.getPriceConflicts,
    clearPriceConflicts: G.clearPriceConflicts,
    recordProviderHealth: G.recordProviderHealth,
    providerHealth: G.providerHealth,
    listProviderHealth: G.listProviderHealth,
    clearProviderHealth: G.clearProviderHealth,
    canExecuteTransaction: G.canExecuteTransaction,
    requestTransaction: G.requestTransaction,
    getAuditLog: G.getAuditLog,
    clearAuditLog: G.clearAuditLog,
    reset: G.reset
  };
})(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this));
