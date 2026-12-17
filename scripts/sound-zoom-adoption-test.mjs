/* Sound/zoom adoption contract: per-screen cue map, zoom
 * states, profit/loss truth, alert priority, mute/quiet/
 * reduced-motion gates. */
import { loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
const A = await loadBundled('src/sound-zoom-adoption.ts', 'sound-zoom-adoption');
const { check, report } = makeChecks('Sound/zoom adoption');
const armed = { ...A.DEFAULT_ADOPTION_PREFS, armed: true };

check('validator clean, execution disabled, honest not-wired',
  A.soundZoomAdoptionProblems().length === 0
  && A.EXECUTION_STATE === 'DISABLED'
  && A.SCREEN_CUE_MAP.every((e) => e.wired === false
    && e.adoption === 'CONTRACT_READY' && e.affectsCanonical === false));

check('per-screen cue map covers all 25 decks, classes sane', (() => {
  if (A.SCREEN_CUE_MAP.length !== 25) return false;
  const fin = A.SCREEN_CUE_MAP.filter((e) => e.soundClass === 'financial');
  const alerting = A.SCREEN_CUE_MAP.filter((e) => e.soundClass === 'alerting');
  return fin.length === A.FINANCIAL_SOUND_SCREENS.size
    && alerting.length === A.ALERTING_SOUND_SCREENS.size
    && fin.every((e) => e.financialCues.length === 4)
    && A.SCREEN_CUE_MAP.filter((e) => e.soundClass !== 'financial')
      .every((e) => e.financialCues.length === 0)
    && A.screenCueEntry('nope') === null;
})());

check('interface events map to cues, unknown screen refuses',
  A.cueForScreenEvent('globe', 'tap', armed).cue === 'click'
  && A.cueForScreenEvent('bots', 'toggle-on', armed).cue === 'toggle-on'
  && A.cueForScreenEvent('bots', 'toggle-off', armed).cue === 'toggle-off'
  && A.cueForScreenEvent('crypto', 'select', armed).cue === 'select'
  && A.cueForScreenEvent('nope', 'tap', armed).silenceReason === 'UNKNOWN_SCREEN');

check('mute / volume-off / not-armed / category-off silence with reasons',
  A.cueForScreenEvent('globe', 'tap', { ...armed, muted: true }).silenceReason === 'MUTED'
  && A.cueForScreenEvent('globe', 'tap', { ...armed, volume: 'off' }).silenceReason === 'VOLUME_OFF'
  && A.cueForScreenEvent('globe', 'tap', A.DEFAULT_ADOPTION_PREFS).silenceReason === 'NOT_ARMED'
  && A.cueForScreenEvent('globe', 'tap',
    { ...armed, categories: { interface: false } }).silenceReason === 'CATEGORY_OFF'
  && A.cueForScreenEvent('globe', 'tap', { ...armed, muted: true })
    .visibleEquivalent.length > 0);

check('quiet mode: only high/critical alerts sound', (() => {
  const q = { ...armed, quietMode: true };
  return A.cueForScreenEvent('globe', 'tap', q).silenceReason === 'QUIET_MODE'
    && A.cueForAlert('security', 'information', q).play === false
    && A.cueForAlert('security', 'caution', q).play === false
    && A.cueForAlert('security', 'high', q).play === true
    && A.cueForAlert('security', 'critical', q, { active: true }).play === true
    && A.cueForFinancialEvent(
      { screenId: 'positions', kind: 'realized-profit', measured: true, amount: 5 }, q)
      .silenceReason === 'QUIET_MODE';
})());

check('alert priority 1..5, preempt strictly higher, critical needs active',
  A.alertPriority('information') === 1 && A.alertPriority('critical') === 5
  && A.shouldPreempt(2, 5) === true && A.shouldPreempt(5, 5) === false
  && A.shouldPreempt(5, 1) === false && A.shouldPreempt(null, 1) === true
  && A.cueForAlert('security', 'critical', armed).play === false
  && A.cueForAlert('security', 'critical', armed, { active: false }).play === false
  && A.cueForAlert('security', 'critical', armed, { active: true }).cue === 'error');

check('profit/loss truth: measured realized only, tiers, sign, zero, NO_DATA', (() => {
  const ok = A.cueForFinancialEvent(
    { screenId: 'positions', kind: 'realized-profit', measured: true, amount: 12 }, armed);
  const major = A.cueForFinancialEvent(
    { screenId: 'earnings', kind: 'payout-received', measured: true, amount: 900, tier: 'major' }, armed);
  const loss = A.cueForFinancialEvent(
    { screenId: 'positions', kind: 'realized-loss', measured: true, amount: -3 }, armed);
  return ok.play && ok.cue === 'profit' && ok.victory
    && major.cue === 'win' && loss.cue === 'loss' && !loss.victory
    && A.cueForFinancialEvent({ screenId: 'positions', kind: 'realized-profit', measured: false, amount: 12 }, armed).play === false
    && A.cueForFinancialEvent({ screenId: 'positions', kind: 'realized-profit', measured: true, amount: null }, armed).silenceReason === 'NO_DATA'
    && A.cueForFinancialEvent({ screenId: 'positions', kind: 'realized-profit', measured: true }, armed).silenceReason === 'NO_DATA'
    && A.cueForFinancialEvent({ screenId: 'positions', kind: 'realized-profit', measured: true, amount: 0 }, armed).silenceReason === 'ZERO_NOT_PROFIT_LOSS'
    && A.cueForFinancialEvent({ screenId: 'positions', kind: 'realized-profit', measured: true, amount: -1 }, armed).silenceReason === 'SIGN_MISMATCH'
    && A.cueForFinancialEvent({ screenId: 'globe', kind: 'realized-profit', measured: true, amount: 5 }, armed).silenceReason === 'WRONG_SCREEN';
})());

check('unrealized/estimate/simulated/discovery never victory', (() => {
  const kinds = ['unrealized-gain', 'unrealized-loss', 'estimate',
    'simulated', 'opportunity-discovered'];
  return kinds.every((kind) => {
    const d = A.cueForFinancialEvent(
      { screenId: 'crypto', kind, measured: true, amount: 50 }, armed);
    return !d.victory && d.cue !== 'profit' && d.cue !== 'win'
      && d.cue !== 'loss' && d.cue !== 'lose';
  });
})());

check('risk/liquidation: measured only, alert channel + priority', (() => {
  const liq = A.cueForFinancialEvent(
    { screenId: 'crypto', kind: 'liquidation-warning', measured: true }, armed);
  return liq.play && liq.channel === 'alert' && liq.priority === 5
    && A.cueForFinancialEvent(
      { screenId: 'crypto', kind: 'liquidation-warning', measured: false }, armed).play === false
    && A.cueForFinancialEvent(
      { screenId: 'crypto', kind: 'risk-threshold', measured: true },
      { ...armed, quietMode: true }).play === true;
})());

check('zoom lifecycle through adoption: states, cues, sheet/panel, origin', (() => {
  let w = A.makeAdoptionZoom('Bots', true);
  if (w.form !== 'sheet' || !w.starAccessible || !w.returnsToOriginOnClose) return false;
  let r = A.zoomAdoptionTransition(w, 'tap', armed);
  if (!r.accepted || r.window.state !== 'illuminated' || r.decision.cue !== 'click') return false;
  r = A.zoomAdoptionTransition(r.window, 'expand', armed);
  if (r.window.state !== 'expanding' || r.decision.cue !== 'zoom-in') return false;
  r = A.zoomAdoptionTransition(r.window, 'settled', armed);
  if (r.window.state !== 'open' || r.decision.cue !== 'open') return false;
  r = A.zoomAdoptionTransition(r.window, 'maximize', armed);
  if (r.window.state !== 'maximized' || r.decision.cue !== 'zoom-in') return false;
  r = A.zoomAdoptionTransition(r.window, 'restore', armed);
  r = A.zoomAdoptionTransition(r.window, 'minimize', armed);
  if (r.window.state !== 'minimized' || r.decision.cue !== 'zoom-out') return false;
  r = A.zoomAdoptionTransition(r.window, 'close', armed);
  r = A.zoomAdoptionTransition(r.window, 'settled', armed);
  const illegal = A.zoomAdoptionTransition(r.window, 'maximize', armed);
  return r.window.state === 'closed'
    && A.makeAdoptionZoom('Bots', false).form === 'panel'
    && A.ZOOM_STATES.length === 7
    && !illegal.accepted && illegal.window.state === 'closed'
    && illegal.decision.silenceReason === 'ILLEGAL_ZOOM';
})());

check('reduced motion / mute silence zoom whoosh, never block zoom', (() => {
  const w = { ...A.makeAdoptionZoom('Globe', true), state: 'illuminated' };
  const rm = A.zoomAdoptionTransition(w, 'expand', { ...armed, reducedMotion: true });
  const mu = A.zoomAdoptionTransition(w, 'expand', { ...armed, muted: true });
  return rm.accepted && rm.window.state === 'expanding'
    && rm.decision.play === false && rm.decision.silenceReason === 'REDUCED_MOTION'
    && mu.accepted && mu.window.state === 'expanding'
    && mu.decision.silenceReason === 'MUTED'
    /* reduced motion does not silence non-zoom cues */
    && A.cueForScreenEvent('globe', 'tap', { ...armed, reducedMotion: true }).play === true;
})());

check('studio prefs derivation: master off = mute, quiet/motion carry, armed explicit', (() => {
  const base = A.adoptionPrefsFromStudio(undefined, false);
  return base.muted === false && base.volume === 'medium' && base.armed === false
    && A.adoptionPrefsFromStudio({
      pack: 'futuristic',
      volumes: { master: 'off', interface: 'medium', profitLoss: 'medium', alert: 'high', starVoice: 'medium', tribeVoice: 'low', ambience: 'off' },
      categories: { interface: true }, quietMode: true, vibration: false, reducedMotion: true,
    }, true).muted === true;
})());

finish(report);
