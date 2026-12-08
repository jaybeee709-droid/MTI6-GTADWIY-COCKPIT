declare const __MTI6_BUILD_ID__: string;

/** Exact commit baked into this bundle by Vite. Netlify supplies
 * COMMIT_REF; local builds report "local" rather than guessing. */
export const MTI6_BUILD_ID: string =
  typeof __MTI6_BUILD_ID__ === 'string' && __MTI6_BUILD_ID__.length > 0
    ? __MTI6_BUILD_ID__
    : 'unknown';
