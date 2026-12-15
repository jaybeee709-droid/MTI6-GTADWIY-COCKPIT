import React from 'react';
import { Text } from 'react-native';
import { shellStyles } from './SectionShell';
import type { BackendState } from '../storage/adapter';

/**
 * Measured persistence label for one on-device store (wave2 lane E
 * honesty sweep). Renders the store's exact BackendState verbatim —
 * PERSISTED_NATIVE only when the native backend truly opened and
 * probed on this device, SESSION_ONLY_NOT_PERSISTED when values
 * live in memory for this session only. Installing a package or
 * setting a persistKey never upgrades this label by itself, and
 * the Galaxy restart proof stays Daniel's until he runs it
 * (docs/GALAXY-PERSISTENCE-PROOF-PREP-2026-12-15.md).
 */
export default function PersistenceCaption({
  subject,
  state,
}: {
  subject: string;
  state: BackendState;
}) {
  return (
    <Text style={shellStyles.caption}>
      {subject}: {state}
      {state === 'PERSISTED_NATIVE'
        ? ' — measured on this device; survives restart, dies on uninstall, no backup/sync exists. Galaxy restart proof still pending.'
        : state === 'SESSION_ONLY_NOT_PERSISTED'
          ? ' — in memory for this session only, not persisted (development build required for native storage).'
          : ' — native storage unavailable here; nothing is stored.'}
    </Text>
  );
}
