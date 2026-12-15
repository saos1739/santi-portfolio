/** Paleta del sitio. Los mismos valores viven como variables en `src/app/globals.css`. */
export const COLORS = {
  carbon: '#0B0B0C',
  carbon2: '#141416',
  carbon3: '#1C1C1F',
  asphalt: '#2A2A2E',
  asphalt2: '#3A3A3F',
  bone: '#F2EEE6',
  grey: '#A9A49B',
  red: '#E10600',
  redText: '#FF3B30',
  white: '#FFFFFF',
} as const;

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const raw = hex.replace('#', '');
  const full = raw.length === 3 ? [...raw].map((c) => c + c).join('') : raw;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) throw new Error(`Color inválido: ${hex}`);
  const [r, g, b] = [0, 2, 4].map((i) => channel(parseInt(full.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relación de contraste WCAG 2.x entre dos colores hex (#RGB o #RRGGBB). */
export function contrastRatio(fg: string, bg: string): number {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

const SURFACES = [COLORS.carbon, COLORS.carbon2, COLORS.carbon3] as const;

/** Combinaciones de texto que usa el sitio y el mínimo que deben cumplir. */
export const TEXT_PAIRS: [fg: string, bg: string, min: number][] = [
  ...SURFACES.map((bg): [string, string, number] => [COLORS.bone, bg, 4.5]),
  ...SURFACES.map((bg): [string, string, number] => [COLORS.grey, bg, 4.5]),
  ...SURFACES.map((bg): [string, string, number] => [COLORS.redText, bg, 4.5]),
  // Rojo carrera solo para texto grande (≥ 24 px o ≥ 18,66 px bold) y gráficos.
  [COLORS.red, COLORS.carbon, 3],
  [COLORS.white, COLORS.red, 4.5],
  [COLORS.carbon, COLORS.bone, 4.5],
];
