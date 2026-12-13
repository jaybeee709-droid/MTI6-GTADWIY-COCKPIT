/* MTI6 wireframe globe mark (2026-12-13, Daniel screenshot
 * direction): electric-blue lat/long wireframe globe with
 * glowing nodes, swivel/orbit rings, and a darker electric-blue
 * land mask inside. The logo form carries small 'MTI6 GTADWIY'
 * text at the centre middle in the globe-outline colour; the
 * Crypto Globe sphere uses the same mark with no centre text.
 * Static copies of this geometry: icons/icon.svg + favicon.svg. */
import React, { useId } from 'react';

export const MTI6_GLOBE_OUTLINE = '#00CFFF';
export const MTI6_GLOBE_LAND = '#0B4F8A';

const LAND_PATHS = [
  // North America
  'M110 192 L136 150 L176 130 L216 140 L236 166 L220 190 L236 206 L210 226 L186 214 L170 242 L150 230 L136 252 L126 220 L104 210 Z',
  // South America
  'M176 272 L206 260 L226 286 L216 332 L196 376 L180 340 L166 300 Z',
  // Europe
  'M254 152 L286 134 L312 150 L300 176 L274 186 L254 174 Z',
  // Africa
  'M260 206 L306 196 L330 226 L320 286 L290 332 L270 286 L250 240 Z',
  // Asia
  'M314 142 L376 130 L412 160 L396 202 L360 212 L346 242 L330 206 L310 180 Z',
  // Australia
  'M364 300 L406 294 L416 324 L386 340 L360 326 Z',
];

const NODES: Array<[number, number]> = [
  [256, 86], [150, 150], [256, 156], [362, 150], [106, 256],
  [186, 206], [326, 206], [406, 256], [186, 306], [256, 356],
  [326, 306], [150, 362], [362, 362], [256, 426],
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
        <radialGradient id={gradId} cx="38%" cy="32%" r="78%">
          <stop offset="0%" stopColor="#0A2A4A" />
          <stop offset="55%" stopColor="#04182E" />
          <stop offset="100%" stopColor="#020A16" />
        </radialGradient>
        <clipPath id={clipId}><circle cx="256" cy="256" r="170" /></clipPath>
      </defs>
      {/* swivel / orbit rings */}
      <g fill="none" stroke={MTI6_GLOBE_OUTLINE}>
        <ellipse cx="256" cy="256" rx="232" ry="66" strokeWidth="4" opacity="0.85"
          transform="rotate(-18 256 256)" />
        <ellipse cx="256" cy="256" rx="232" ry="66" strokeWidth="2.5" opacity="0.5"
          transform="rotate(28 256 256)" />
      </g>
      <circle cx="256" cy="256" r="170" fill={`url(#${gradId})`} />
      <g clipPath={`url(#${clipId})`}>
        {/* darker electric-blue land mask */}
        <g fill={MTI6_GLOBE_LAND} stroke="#1E90FF" strokeWidth="2" opacity="0.92">
          {LAND_PATHS.map((d) => <path key={d} d={d} />)}
        </g>
        {/* latitude grid */}
        <g fill="none" stroke={MTI6_GLOBE_OUTLINE} strokeWidth="2" opacity="0.65">
          <ellipse cx="256" cy="156" rx="150" ry="18" />
          <ellipse cx="256" cy="206" rx="168" ry="22" />
          <ellipse cx="256" cy="256" rx="170" ry="24" />
          <ellipse cx="256" cy="306" rx="168" ry="22" />
          <ellipse cx="256" cy="356" rx="150" ry="18" />
          {/* longitude grid */}
          <ellipse cx="256" cy="256" rx="56" ry="170" />
          <ellipse cx="256" cy="256" rx="112" ry="170" />
          <line x1="256" y1="86" x2="256" y2="426" />
          <line x1="86" y1="256" x2="426" y2="256" />
        </g>
      </g>
      {/* globe outline */}
      <circle cx="256" cy="256" r="170" fill="none"
        stroke={MTI6_GLOBE_OUTLINE} strokeWidth="6" />
      {/* glowing nodes */}
      <g fill="#D8F6FF" stroke={MTI6_GLOBE_OUTLINE} strokeWidth="2">
        {NODES.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" />)}
        <circle cx="476" cy="184" r="7" />
        <circle cx="52" cy="366" r="7" />
      </g>
      {showLabel && (
        <text x="256" y="268" textAnchor="middle"
          fontFamily="Arial, Helvetica, sans-serif" fontWeight="700"
          fontSize="32" letterSpacing="2" fill={MTI6_GLOBE_OUTLINE}
          stroke="#020A16" strokeWidth="5" paintOrder="stroke">
          MTI6 GTADWIY
        </text>
      )}
    </svg>
  );
};
