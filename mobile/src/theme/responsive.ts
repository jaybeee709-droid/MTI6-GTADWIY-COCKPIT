/**
 * Responsive bands — one setup for phone, phone-landscape,
 * tablet and large tablet (Daniel 2026-12-12: mobile and tablet
 * get the same setup as the web cockpit). Pure logic, no React
 * Native import, so the parity harness can prove every band.
 *
 * Bands follow the web A–E form-factor direction:
 *  phone   < 600dp   portrait phone: bottom tabs, bottom STAR sheet
 *  compact 600–839   phone landscape / small tablet: 2-col deck
 *  tablet  840–1199  tablet: left tab rail, right STAR sheet
 *  large   >= 1200   large tablet: wider content, 4-col deck
 */
export type ResponsiveBand = 'phone' | 'compact' | 'tablet' | 'large';

export interface ResponsiveLayout {
  band: ResponsiveBand;
  width: number;
  height: number;
  isLandscape: boolean;
  isTablet: boolean;
  /** Command-deck / card grid columns. */
  columns: number;
  /** Centered content cap so tablet lines stay readable. */
  contentMaxWidth: number | undefined;
  contentPadding: number;
  /** Globe diameter for the home surface. */
  globeSize: number;
  /** Bottom tabs on phone, left rail on tablet (web left-rail law). */
  tabPosition: 'bottom' | 'left';
  /** STAR conversation: bottom sheet phone, right sheet tablet. */
  starSheet: 'bottom' | 'right';
  starSheetWidth: number | undefined;
  /** Edge tabs: horizontal strip phone, vertical rails tablet. */
  edgeTabs: 'strip' | 'rails';
}

export function bandForWidth(width: number): ResponsiveBand {
  if (width >= 1200) return 'large';
  if (width >= 840) return 'tablet';
  if (width >= 600) return 'compact';
  return 'phone';
}

export function layoutFor(width: number, height: number): ResponsiveLayout {
  const band = bandForWidth(width);
  const isTablet = band === 'tablet' || band === 'large';
  const columns = band === 'large' ? 4 : band === 'tablet' ? 3 : band === 'compact' ? 2 : 1;
  return {
    band,
    width,
    height,
    isLandscape: width > height,
    isTablet,
    columns,
    contentMaxWidth:
      band === 'large' ? 1180 : band === 'tablet' ? 960 : band === 'compact' ? 720 : undefined,
    contentPadding: isTablet ? 24 : 16,
    globeSize: Math.round(
      Math.min(
        band === 'large' ? 560 : isTablet ? 500 : band === 'compact' ? 320 : 300,
        width * 0.78,
        height * 0.58,
      ),
    ),
    tabPosition: isTablet ? 'left' : 'bottom',
    starSheet: isTablet ? 'right' : 'bottom',
    starSheetWidth: isTablet ? Math.min(480, Math.round(width * 0.46)) : undefined,
    edgeTabs: isTablet ? 'rails' : 'strip',
  };
}

/** Width of one grid cell given layout + gap, for deck cards. */
export function cellWidth(layout: ResponsiveLayout, gap: number): number {
  const usable = Math.min(layout.width, layout.contentMaxWidth ?? layout.width);
  const inner = usable - layout.contentPadding * 2;
  return Math.floor((inner - gap * (layout.columns - 1)) / layout.columns);
}
