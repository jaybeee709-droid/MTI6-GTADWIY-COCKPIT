import React, { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { shellStyles } from './SectionShell';
import TruthBlock from './TruthBlock';
import PersistenceCaption from './PersistenceCaption';
import { colors, touch } from '../theme/tokens';
import { useResponsive } from '../theme/useResponsive';
import { createSessionStore } from '../storage/adapter';
import {
  HARD_ASSET_FAMILIES,
  HARD_ASSET_LEVELS,
  HARD_ASSET_SECTIONS,
  HARD_ASSET_SECTION_STATE,
  STORAGE_CLASSES,
  validateHoldingInput,
  type HardAssetHolding,
  type HardAssetSection,
  type StorageClass,
} from '../data/hardAssets';

/**
 * Hard Assets — Earnings branch panel (docs/HARD-ASSETS.md).
 * Phone and tablet share the same setup: same seven sections,
 * same honest states, 44px targets; the shared parity layout only
 * caps/centres content on tablet (SectionShell) and widens the
 * family grid here. NO_DATA / NOT_CONNECTED / UNKNOWN throughout —
 * no prices, dealers, holdings, alerts or values are seeded.
 * Holdings exist only as records Daniel enters himself, in the
 * Vault section, UNVERIFIED on entry.
 */

interface HardAssetsDeviceState {
  holdings: HardAssetHolding[];
}

const hardAssetsStore = createSessionStore<HardAssetsDeviceState>(
  { holdings: [] },
  { persistKey: 'hard-assets-mobile-v1' },
);

export default function HardAssetsPanel() {
  const layout = useResponsive();
  const [section, setSection] = useState<HardAssetSection>('Overview');
  const [state, setState] = useState<HardAssetsDeviceState>(hardAssetsStore.get());
  const [familyId, setFamilyId] = useState<string>('metals');
  const [itemLabel, setItemLabel] = useState('');
  const [detail, setDetail] = useState('');
  const [quantity, setQuantity] = useState('');
  const [provenance, setProvenance] = useState('');
  const [storageClass, setStorageClass] = useState<StorageClass>('UNKNOWN');
  const [locationLabel, setLocationLabel] = useState('');
  const [insurance, setInsurance] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => hardAssetsStore.subscribe(setState), []);

  const sectionState = HARD_ASSET_SECTION_STATE[section];

  const recordHolding = () => {
    const v = validateHoldingInput({
      familyId,
      itemLabel,
      detail,
      quantity,
      provenance,
      storageClass,
      locationLabel,
      insurance,
    });
    if (!v.ok || !v.record) {
      setMessage(v.errors.join(' '));
      return;
    }
    const cur = hardAssetsStore.get();
    hardAssetsStore.set({ holdings: [v.record, ...cur.holdings].slice(0, 500) });
    setItemLabel('');
    setDetail('');
    setQuantity('');
    setProvenance('');
    setLocationLabel('');
    setInsurance('');
    setMessage(
      'Recorded UNVERIFIED — owner-entered record of what you state; authenticity, location and insurance stay exactly as recorded (UNKNOWN where blank).',
    );
  };

  return (
    <View style={{ gap: 16 }}>
      <View style={shellStyles.card}>
        <Text style={shellStyles.heading}>Hard Assets — Earnings branch</Text>
        <Text style={shellStyles.caption}>
          Physical in hand is the preferred end state. Bots prepare only — Daniel approves and
          transacts. Distributions come only from verified profits; the only loss by design is
          Daniel&apos;s own spending. Dealer/vault places belong on the World Engine Map (master
          map), never on the separate Crypto Globe. Band: {layout.band} — same setup on phone
          and tablet.
        </Text>
        <PersistenceCaption subject="Recorded holdings on this device" state={hardAssetsStore.state} />
        <View style={shellStyles.chipRow}>
          {HARD_ASSET_SECTIONS.map((s) => (
            <Pressable
              key={s}
              accessibilityRole="button"
              accessibilityLabel={`Hard Assets section ${s}`}
              accessibilityState={{ selected: section === s }}
              onPress={() => setSection(s)}
              style={[
                shellStyles.chip,
                { minHeight: touch.min },
                section === s && { borderColor: colors.borderActive },
              ]}
            >
              <Text style={shellStyles.chipText}>{s}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <TruthBlock state={sectionState.state} note={`${section}: ${sectionState.note}`} />

      {section === 'Overview' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Families — levels 1–10 from recorded activity only</Text>
          <View style={{ flexDirection: layout.isTablet ? 'row' : 'column', flexWrap: 'wrap', gap: 12 }}>
            {HARD_ASSET_FAMILIES.map((f) => (
              <View key={f.id} style={{ flexBasis: layout.isTablet ? '47%' : '100%', gap: 2 }}>
                <Text style={shellStyles.rowLabel}>{f.label}</Text>
                <Text style={shellStyles.caption}>{f.covers}</Text>
                <Text style={shellStyles.caption}>In hand: {f.inHand}</Text>
                <Text style={shellStyles.caption}>
                  Level: NO_DATA — no recorded activity in this family yet (never a score).
                </Text>
              </View>
            ))}
          </View>
          <Text style={shellStyles.caption}>
            Ladder: {HARD_ASSET_LEVELS.map((l) => `${l.level} ${l.label}`).join(' · ')}. A level
            is a recorded-activity marker with its records shown — never earnings, never a
            valuation.
          </Text>
          <View style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>Total value</Text>
            <Text style={shellStyles.rowValue}>—</Text>
          </View>
          <View style={shellStyles.rowBetween}>
            <Text style={shellStyles.rowLabel}>Owner-recorded holdings</Text>
            <Text style={shellStyles.rowValue}>
              {state.holdings.length === 0 ? 'NO_DATA' : state.holdings.length}
            </Text>
          </View>
        </View>
      ) : null}

      {section === 'Metals' || section === 'Gems' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>
            {section} — structure, testing, authenticity
          </Text>
          <Text style={shellStyles.caption}>
            {section === 'Metals'
              ? 'Record form, weight, fineness, mint/refiner and serial where present. Testing ladder: visual/hallmark → weight & dimensions → magnet → specific gravity → acid → electronic/XRF → professional assay, method and tester named each time.'
              : 'Record cut, carat, colour and clarity as reported, plus lab identity and certificate number where present. A certificate stays UNVERIFIED until confirmed with the issuer through an independent route — a seller-provided link is not verification.'}
          </Text>
          <Text style={shellStyles.caption}>
            Price / premium / spread: UNKNOWN (no connected source). Authenticity per record:
            UNVERIFIED until named evidence promotes it. No numeric purity or authenticity
            score exists here.
          </Text>
        </View>
      ) : null}

      {section === 'Dealers' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Dealer engine — prepare-only, unpopulated</Text>
          <Text style={shellStyles.caption}>
            NO_DATA — no dealer records exist yet, and none are invented. A prepared comparison
            will show identity anchors with provenance, item identity (claimed vs verified),
            the full cost stack (price, premium over a named spot reference or UNKNOWN,
            shipping, transit insurance, taxes, payment fees, assay, storage) and the exit
            side (buy-back terms/spread or UNKNOWN), freshness per figure, and risks in words
            — no dealer score. Pipeline ends at PREPARED → OWNER APPROVAL; Daniel transacts
            himself. Dealer places pin only on the World Engine Map from recorded coordinates.
          </Text>
        </View>
      ) : null}

      {section === 'Tokenized' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Tokenized — claims register</Text>
          <Text style={shellStyles.caption}>
            NO_DATA — register empty. A tokenized hard asset is a digital claim, not physical in
            hand: issuer, backing claim, custodian/storage class of the backing, audit state
            and redemption terms must each be evidenced or stay UNKNOWN/UNVERIFIED. Token
            identity needs network-qualified anchors plus provenance — name/ticker matching
            alone never establishes it. Token positions never inflate the physical holdings or
            Vault sections, and bots never buy, redeem or sign.
          </Text>
        </View>
      ) : null}

      {section === 'Vault' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Vault &amp; holdings — owner-entered only</Text>
          {STORAGE_CLASSES.map((c) => (
            <Text key={c.id} style={shellStyles.caption}>
              • {c.label}: {c.note}
            </Text>
          ))}
          <Text style={shellStyles.caption}>
            Insurance per storage class (insurer, covered perils, limit vs holdings, transit
            cover, renewal) is UNKNOWN until Daniel records it — an UNKNOWN position is shown
            plainly, never green. Storage locations are UNKNOWN until recorded as a label;
            Daniel&apos;s own storage is never pinned on any map.
          </Text>

          <Text style={shellStyles.heading}>Record a physical holding</Text>
          <View style={shellStyles.chipRow}>
            {HARD_ASSET_FAMILIES.map((f) => (
              <Pressable
                key={f.id}
                accessibilityRole="button"
                accessibilityLabel={`Holding family ${f.label}`}
                accessibilityState={{ selected: familyId === f.id }}
                onPress={() => setFamilyId(f.id)}
                style={[
                  shellStyles.chip,
                  { minHeight: touch.min },
                  familyId === f.id && { borderColor: colors.borderActive },
                ]}
              >
                <Text style={shellStyles.chipText}>{f.label}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={itemLabel}
            onChangeText={setItemLabel}
            placeholder="Item label, your words (required)"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Holding item label"
            style={shellStyles.input}
          />
          <TextInput
            value={detail}
            onChangeText={setDetail}
            placeholder="Form / weight / fineness / maker / serial (as recorded)"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Holding detail"
            style={shellStyles.input}
          />
          <TextInput
            value={quantity}
            onChangeText={setQuantity}
            placeholder="Piece count (blank = UNKNOWN, never estimated)"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Holding quantity"
            keyboardType="number-pad"
            style={shellStyles.input}
          />
          <TextInput
            value={provenance}
            onChangeText={setProvenance}
            placeholder="Provenance — source/dealer, how acquired (required)"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Holding provenance"
            style={shellStyles.input}
          />
          <View style={shellStyles.chipRow}>
            {STORAGE_CLASSES.map((c) => (
              <Pressable
                key={c.id}
                accessibilityRole="button"
                accessibilityLabel={`Storage class ${c.label}`}
                accessibilityState={{ selected: storageClass === c.id }}
                onPress={() => setStorageClass(c.id)}
                style={[
                  shellStyles.chip,
                  { minHeight: touch.min },
                  storageClass === c.id && { borderColor: colors.borderActive },
                ]}
              >
                <Text style={shellStyles.chipText}>{c.label}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={locationLabel}
            onChangeText={setLocationLabel}
            placeholder="Location label only (blank = UNKNOWN; never a precise address)"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Holding location label"
            style={shellStyles.input}
          />
          <TextInput
            value={insurance}
            onChangeText={setInsurance}
            placeholder="Insurance position (blank = UNKNOWN)"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Holding insurance"
            style={shellStyles.input}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Record holding"
            onPress={recordHolding}
            style={[shellStyles.chip, { minHeight: touch.min, justifyContent: 'center' }]}
          >
            <Text style={shellStyles.chipText}>RECORD HOLDING (UNVERIFIED)</Text>
          </Pressable>
          {message ? <Text style={shellStyles.caption}>{message}</Text> : null}
          {state.holdings.slice(0, 8).map((h) => (
            <Text key={h.id} style={shellStyles.caption}>
              • {h.itemLabel} — {h.familyId} · qty {h.quantity || 'UNKNOWN'} · {h.storageClass}
              {' · '}location {h.locationLabel} · insurance {h.insurance} · UNVERIFIED · source:{' '}
              {h.provenance}
            </Text>
          ))}
          {state.holdings.length === 0 ? (
            <Text style={shellStyles.caption}>
              NO_DATA — no owner-entered holdings on this device. Nothing is seeded or invented
              to fill the vault.
            </Text>
          ) : null}
        </View>
      ) : null}

      {section === 'Alerts' ? (
        <View style={shellStyles.card}>
          <Text style={shellStyles.heading}>Alerts — NOT_CONNECTED</Text>
          <Text style={shellStyles.caption}>
            NO_DATA — no evidenced alert source (price, premium, dealer, vault) is connected, so
            no alert is shown and none is fabricated. Red is reserved for a confirmed,
            currently-active alert; absence of alerts is never rendered green as proof of
            safety.
          </Text>
        </View>
      ) : null}
    </View>
  );
}
