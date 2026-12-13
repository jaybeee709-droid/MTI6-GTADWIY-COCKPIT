/* MTI6 wireframe globe mark (2026-12-13, Daniel screenshot
 * direction, logo touchup): big electric-blue/cyan wireframe globe
 * filling the frame, bright glowing rim, thin lat/long grid,
 * glowing nodes, faint swivel/orbit rings, little different-colour
 * star/light specks inside (violet, green, cyan, blue), and a dark
 * interior with a very subtle land mask. The logo form carries
 * small 'MTI6 GTADWIY' text at the centre middle, as light/bright
 * as the outline (fontSize 25, fill #B8F6FF); the Crypto Globe
 * sphere uses the same mark with no centre text.
 * Static copies of this geometry: icons/icon.svg + favicon.svg +
 * icons/icon-*.png (regenerate: scripts/generate-logo-icons.py). */
import React, { useId } from 'react';

export const MTI6_GLOBE_OUTLINE = '#00CFFF';
export const MTI6_GLOBE_LAND = '#0B4F8A';
export const MTI6_GLOBE_TEXT = '#B8F6FF';

const LAND_PATHS = [
  // North America
  'M80 179 L111 128 L160 104 L208 116 L232 147 L213 176 L232 196 L201 220 L172 205 L152 239 L128 225 L111 251 L99 213 L73 201 Z',
  // South America
  'M160 275 L196 261 L220 292 L208 348 L184 401 L164 357 L147 309 Z',
  // Europe
  'M254 131 L292 109 L324 128 L309 160 L278 172 L254 157 Z',
  // Africa
  'M261 196 L316 184 L345 220 L333 292 L297 348 L273 292 L249 237 Z',
  // Asia
  'M326 119 L401 104 L444 140 L425 191 L381 203 L365 239 L345 196 L321 164 Z',
  // Australia
  'M386 309 L437 302 L449 338 L413 357 L381 340 Z',
];

const NODES: Array<[number, number]> = [
  [256, 51], [128, 116], [256, 116], [384, 116], [88, 216],
  [172, 176], [340, 176], [424, 216], [172, 336], [256, 376],
  [340, 336], [128, 396], [384, 396], [256, 461],
];

// Little different-colour star / light specks inside the globe
// (same deterministic set as the icon generator).
const SPECKS: Array<[number, number, number, string]> = [
  [233.8, 359.2, 3.1, '#8B5CFF'], [88.3, 288.0, 3.9, '#32D74B'],
  [196.6, 216.4, 2.6, '#00F0FF'], [299.2, 421.4, 2.1, '#2E7CFF'],
  [384.9, 353.0, 3.9, '#7DEFFF'], [301.7, 434.5, 1.9, '#8B5CFF'],
  [264.5, 199.9, 1.8, '#32D74B'], [332.8, 101.4, 2.8, '#00F0FF'],
  [204.7, 336.2, 1.8, '#2E7CFF'], [289.2, 341.1, 2.1, '#7DEFFF'],
  [431.3, 328.1, 3.6, '#8B5CFF'], [348.7, 216.3, 3.2, '#32D74B'],
  [287.0, 209.3, 2.0, '#00F0FF'], [392.7, 133.5, 2.8, '#2E7CFF'],
  [277.8, 169.7, 3.1, '#7DEFFF'], [297.7, 134.2, 1.9, '#8B5CFF'],
  [102.1, 295.1, 3.8, '#32D74B'], [267.5, 417.6, 3.1, '#00F0FF'],
  [125.8, 130.9, 3.2, '#2E7CFF'], [244.0, 389.8, 4.0, '#7DEFFF'],
  [139.4, 260.1, 3.9, '#8B5CFF'], [367.5, 344.6, 2.9, '#32D74B'],
  [331.3, 430.6, 2.4, '#00F0FF'], [344.5, 314.1, 2.2, '#2E7CFF'],
  [278.1, 318.4, 4.2, '#7DEFFF'], [402.1, 326.4, 3.5, '#8B5CFF'],
  [89.5, 334.6, 2.0, '#32D74B'], [408.1, 258.1, 2.7, '#00F0FF'],
  [274.2, 185.8, 3.6, '#2E7CFF'], [213.1, 169.6, 2.0, '#7DEFFF'],
  [327.6, 404.0, 2.3, '#8B5CFF'], [401.3, 358.6, 3.2, '#32D74B'],
  [368.8, 190.2, 1.8, '#00F0FF'], [200.8, 425.5, 2.8, '#2E7CFF'],
  [319.8, 77.0, 2.8, '#7DEFFF'], [377.6, 151.7, 3.9, '#8B5CFF'],
  [248.6, 159.9, 4.2, '#32D74B'], [159.1, 406.4, 3.9, '#00F0FF'],
  [149.3, 217.4, 2.2, '#2E7CFF'], [227.1, 370.1, 1.8, '#7DEFFF'],
  [203.1, 383.3, 2.8, '#8B5CFF'], [340.8, 340.4, 3.9, '#32D74B'],
  [303.1, 411.4, 2.7, '#00F0FF'], [247.4, 441.4, 4.1, '#2E7CFF'],
  [311.4, 433.5, 3.0, '#7DEFFF'], [204.7, 301.8, 2.7, '#8B5CFF'],
  [427.4, 245.1, 2.6, '#32D74B'], [268.3, 367.5, 4.0, '#00F0FF'],
  [338.5, 386.2, 4.0, '#2E7CFF'], [389.1, 204.3, 2.3, '#7DEFFF'],
  [155.5, 281.2, 2.8, '#8B5CFF'], [291.3, 416.7, 1.9, '#32D74B'],
  [311.6, 337.0, 1.8, '#00F0FF'], [357.6, 311.5, 3.8, '#2E7CFF'],
  [299.5, 343.7, 2.1, '#7DEFFF'], [171.5, 103.0, 2.3, '#8B5CFF'],
];

const LATITUDES: Array<[number, number, number]> = [
  // cy, rx, ry
  [96, 127, 18], [136, 166, 23], [176, 189, 26], [216, 201, 28],
  [256, 205, 29], [296, 201, 28], [336, 189, 26], [376, 166, 23],
  [416, 127, 18],
];

export const Mti6GlobeMark: React.FC<{
  showLabel?: boolean;
  className?: string;
}> = ({ showLabel = true, className }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clipId = `mti6-globe-clip-${uid}`;
  const gradId = `mti6-globe-grad-${uid}`;
  return (
    <svg viewBox="0 0 512 512" className={className} role="img"
      aria-label={showLabel ? 'MTI6 GTADWIY globe logo' : 'MTI6 wireframe globe'}
      style={{ filter: 'drop-shadow(0 0 10px rgba(0,207,255,0.55))' }}>
      <defs>
        <radialGradient id={gradId} cx="50%" cy="46%" r="62%">
          <stop offset="0%" stopColor="#04182E" />
          <stop offset="70%" stopColor="#020D1C" />
          <stop offset="100%" stopColor="#01040D" />
        </radialGradient>
        <clipPath id={clipId}><circle cx="256" cy="256" r="205" /></clipPath>
      </defs>
      {/* faint swivel / orbit rings */}
      <g fill="none" stroke={MTI6_GLOBE_OUTLINE}>
        <ellipse cx="256" cy="256" rx="244" ry="68" strokeWidth="2" opacity="0.38"
          transform="rotate(-18 256 256)" />
        <ellipse cx="256" cy="256" rx="244" ry="68" strokeWidth="1.5" opacity="0.24"
          transform="rotate(28 256 256)" />
      </g>
      <circle cx="256" cy="256" r="205" fill={`url(#${gradId})`} />
      <g clipPath={`url(#${clipId})`}>
        {/* very subtle darker land mask (dark interior, like the pic) */}
        <g fill={MTI6_GLOBE_LAND} stroke="#1E90FF" strokeWidth="1.5" opacity="0.32">
          {LAND_PATHS.map((d) => <path key={d} d={d} />)}
        </g>
        {/* thin latitude / longitude wireframe grid */}
        <g fill="none" stroke={MTI6_GLOBE_OUTLINE} strokeWidth="1.6" opacity="0.55">
          {LATITUDES.map(([cy, rx, ry]) => (
            <ellipse key={cy} cx="256" cy={cy} rx={rx} ry={ry} />
          ))}
          <ellipse cx="256" cy="256" rx="42" ry="205" />
          <ellipse cx="256" cy="256" rx="84" ry="205" />
          <ellipse cx="256" cy="256" rx="126" ry="205" />
          <ellipse cx="256" cy="256" rx="168" ry="205" />
          <line x1="256" y1="51" x2="256" y2="461" />
        </g>
        {/* little different-colour star / light specks inside */}
        <g opacity="0.95">
          {SPECKS.map(([cx, cy, r, fill]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={fill} />
          ))}
        </g>
      </g>
      {/* bright glowing rim */}
      <circle cx="256" cy="256" r="205" fill="none"
        stroke={MTI6_GLOBE_OUTLINE} strokeWidth="13" opacity="0.20" />
      <circle cx="256" cy="256" r="205" fill="none"
        stroke={MTI6_GLOBE_OUTLINE} strokeWidth="5" />
      <circle cx="256" cy="256" r="202" fill="none"
        stroke="#D8F6FF" strokeWidth="1.5" opacity="0.85" />
      {/* glowing nodes */}
      <g fill="#D8F6FF" stroke={MTI6_GLOBE_OUTLINE} strokeWidth="2">
        {NODES.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" />)}
        <circle cx="478" cy="176" r="6" />
        <circle cx="40" cy="356" r="6" />
      </g>
      {showLabel && (
        <text x="256" y="265" textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif" fontWeight="700"
          fontSize="25" letterSpacing="1.5" fill={MTI6_GLOBE_TEXT}
          stroke="#01040D" strokeWidth="4" paintOrder="stroke">
          MTI6 GTADWIY
        </text>
      )}
    </svg>
  );
};
