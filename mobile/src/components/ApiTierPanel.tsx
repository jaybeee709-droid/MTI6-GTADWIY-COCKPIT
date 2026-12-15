import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { shellStyles } from './SectionShell';
import TruthBlock from './TruthBlock';
import {
  API_TIER_KEYED_COUNT,
  API_TIER_KEYLESS_COUNT,
  API_TIER_PROVIDERS,
  KEYED_SEAMS,
} from '../../../packages/knowledge-data/src/api-tier-metadata';

/**
 * Mobile API-tier panel (census gap closed Dec 15, 2026) over the
 * shared metadata home (packages/knowledge-data
 * api-tier-metadata — same registry web ApiTierPanel reads).
 * Metadata only on mobile: fetchers stay web-side, so provider
 * health here is UNKNOWN, never claimed live. Keyed seams show
 * env var NAMES only; owner places keys himself in Netlify.
 */
export default function ApiTierPanel() {
  const [openTier, setOpenTier] = useState<number | null>(null);
  return (
    <View>
      <Text style={shellStyles.heading}>API tiers</Text>
      <Text style={shellStyles.bodyText}>
        {API_TIER_KEYLESS_COUNT} keyless providers (Tiers 1–14) + {API_TIER_KEYED_COUNT} keyed
