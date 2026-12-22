// Cesium free route + Yahawah World: tiers, quota, GIBS, entry, cameras.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { WORKTREE, installLocalStorageShim, loadBundled, makeChecks, finish } from './workforce-test-helpers.mjs';
installLocalStorageShim();
let fetchCalls = 0;
globalThis.fetch = (...a) => { fetchCalls += 1; throw new Error(`TRIPWIRE ${String(a[0]).slice(0,50)}`); };
const { check, report } = makeChecks('cesium-yahawah');
const m = await loadBundled('src/cesium-yahawah.ts', 'cesium-yahawah');
const panel = readFileSync(path.join(WORKTREE,'src/worlds/UltraHdEarthPanel.tsx'),'utf8');
check('one account only, duplicate quota accounts denied',
  m.ACCOUNT_POLICY.accountsAllowed===1 && m.ACCOUNT_POLICY.duplicateAccountsForQuota===false);
check('one SCENE3D engine, no flat 2D, 6 surfaces',
  m.ENGINE.scene==='SCENE3D' && m.ENGINE.flat2d===false && m.ENGINE_SURFACES.length===6);
check('earnings:* isolated from crypto:*',
  m.canAccessNamespace('EARNINGS','earnings:tasks') && !m.canAccessNamespace('EARNINGS','crypto:wallet')
  && !m.canAccessNamespace('CRYPTO','earnings:tasks'));
check('tiers 3D16/HD8/Ultra3, google opt-in only, hide globe',
  m.QUALITY_TIERS.map(t=>t.sse).join()==='16,8,3' && !m.tierById('3D').google
  && m.tierById('ULTRA_HD').google && m.tierById('ULTRA_HD').hideGlobe
  && m.tierById('ULTRA_HD').dynamic);
const q=m.defaultQuota();
check('quota badge NO_DATA without token, never auto google',
  m.googleBadge(q)==='NO_DATA' && !m.canStartGoogle(q,false,true,true)
  && !m.canStartGoogle(q,true,true,false) && m.canStartGoogle(q,true,true,true));
check('quota exhausted/locked/offline badges + degrade to HD',
  m.googleBadge({...q,roots:1000},true,true)==='QUOTA-LIMITED'
  && m.googleBadge({...q,locked:true},true,true)==='QUOTA-LIMITED'
  && m.googleBadge(q,false,true)==='OFFLINE'
  && m.effectiveTier('ULTRA_HD',{...q,roots:800})==='HD');
check('quota persist + month rollover reset',
  (()=>{m.saveQuota({...q,roots:5});const a=m.loadQuota().roots===5;
    localStorage.setItem(m.QUOTA_KEY,JSON.stringify({month:'2000-01',roots:999,streamGb:9,locked:true}));
    return a && m.loadQuota().roots===0;})());
check('GIBS catalog keyless + HLS/SAR slot no invented id',
  m.GIBS_CATALOG.length>=14 && m.GIBS_CATALOG.filter(l=>l.truth==='SLOT_ONLY').every(l=>!l.layer)
  && m.gibsTileUrl(m.GIBS_CATALOG[0],'2026-12-19',2,1,1).includes('gibs.earthdata.nasa.gov')
  && m.gibsTileUrl(m.GIBS_CATALOG.find(l=>l.id==='hls'),'2026-12-19',2,1,1)===null);
check('entry grid zero quota on view, hero NYC placeholder',
  m.ENTRY_SLOTS.length===8 && m.ENTRY_SLOTS.every(s=>s.quotaOnView===0)
  && m.ENTRY_SLOTS[0].title.includes('Brooklyn Bridge'));
check('cameras 6 incl hands/third/drone/bot pip, one-root rule',
  m.CAMERA_MODES.length===6 && m.BOT_TEAM_RULES[0].includes('one Google root'));
check('model slots NO_DATA, license/size gate',
  m.MODEL_SLOTS.every(s=>s.status==='NO_DATA')
  && m.validateModelSlot(10,'UNKNOWN')==='BLOCKED_LICENSE'
  && m.validateModelSlot(99,'OPEN_LICENSE')==='TOO_BIG'
  && m.validateModelSlot(10,'OPEN_LICENSE')==='OK');
check('rules: no offline google cache, ultra never auto, CAN_EXECUTE false',
  m.CESIUM_RULES.some(r=>r.includes('never cached')) && m.CESIUM_RULES.some(r=>r.includes('never auto-loads'))
  && m.CESIUM_YAHAWAH_CAN_EXECUTE===false && m.cesiumViolations().length===0);
check('panel Yahawah entry/tier/GIBS/PiP, zero fetch',
  panel.includes('YAHAWAH') && panel.includes('ENTRY_SLOTS') && panel.includes('QUALITY_TIERS')
  && panel.includes('GIBS_CATALOG') && panel.includes('Bot command PiP') && fetchCalls===0);
check('free provider layers 26, fallback ends NO_DATA, ion=one account',
  m.FREE_PROVIDER_LAYERS.length===26 && m.FREE_PROVIDER_LAYERS.every(l=>l.fallback.endsWith('NO_DATA'))
  && m.FREE_PROVIDER_LAYERS.filter(l=>l.access==='ION1').length===5
  && m.providerFallback('google-3d').includes('ion-osm-bldg'));
check('proximity bubble Ultra<=250m HD<=3km else 3D',m.tierAtDistance(100)==='ULTRA_HD'&&m.tierAtDistance(1000)==='HD'&&m.tierAtDistance(9000)==='3D'&&m.BUBBLE.quotaSaver);
check('quality modes AUTO/CLEAR/HD/ULTRA/CINEMATIC phone-safe resolve',
  m.QUALITY_MODES.length===5 && m.resolveQMode('AUTO',9000,q,true).id==='CLEAR'
  && m.resolveQMode('AUTO',10,q,true).id==='HD'
  && m.resolveQMode('AUTO',1,q,true).id==='ULTRA_HD'
  && m.resolveQMode('AUTO',1,q,false).id==='HD'
  && m.resolveQMode('CINEMATIC_8K',1,q,true).sse===1.5
  && m.resolveQMode('CINEMATIC_8K',100,q,true).id==='ULTRA_HD'
  && m.resolveQMode('ULTRA_HD',1,{...q,roots:800},true).id==='HD'
  && m.QUALITY_MODES.every(x=>x.scale<=1)
  && (m.saveQMode('HD'),m.loadQMode()==='HD'));
check('custom everything owner+consent only',m.CUSTOM_SETTINGS.length===22&&m.canCustomize('voice-mimic',true,true)&&!m.canCustomize('voice-mimic',true,false)&&!m.canCustomize('sound',false,true));
finish(report());
