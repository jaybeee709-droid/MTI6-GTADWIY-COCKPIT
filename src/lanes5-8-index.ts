/* Lanes 5-8 barrel (new file; integrator wires into shared registries). */
export * from './lanes5-8-core';
export * from './lanes5-8-lane5';
export * from './lanes5-8-lane6';
export * from './lanes5-8-lane7';
export * from './lanes5-8-lane8';
import { LANE5_SOURCES } from './lanes5-8-lane5';
import { LANE6_SOURCES } from './lanes5-8-lane6';
import { LANE7_SOURCES } from './lanes5-8-lane7';
import { LANE8_SOURCES } from './lanes5-8-lane8';
export const LANES5_8_SOURCES = [...LANE5_SOURCES, ...LANE6_SOURCES, ...LANE7_SOURCES, ...LANE8_SOURCES];
