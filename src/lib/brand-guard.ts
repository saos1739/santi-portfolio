/**
 * Regla de marca del sitio: nada de categorías, entes, fabricantes, pilotos ni el número 86.
 * Se aplica a lo que el sitio no escribe (descripciones de repos y commits que llegan de GitHub)
 * y lo usa el test de contenido para lo que sí escribe.
 */
export const BANNED_TERMS: readonly RegExp[] = [
  /(?<![\d.])86(?![\d.])/,
  /turismo\s+carretera/i,
  /\bACTC\b/i,
  /\bTC\s*2000\b/i,
  /f[oó]rmula\s*(1|uno)\b/i,
  /\bF1\b/,
  /\bFIA\b/,
  /chevrolet/i,
  /camaro/i,
  /\bford\b/i,
  /mustang/i,
  /\bdodge\b/i,
  /toyota/i,
  /\btorino\b/i,
  // pilotos que aparecen en datos del propio Santiago (repos, notebooks)
  /canapino/i,
  /fritzler/i,
  /verstappen/i,
];

export function isBrandSafe(text: string): boolean {
  return !BANNED_TERMS.some((pattern) => pattern.test(text));
}

/** El texto si cumple la regla de marca; si no, null (la vista ya sabe mostrar "sin descripción"). */
export function brandSafeOrNull(text: string | null | undefined): string | null {
  return text && isBrandSafe(text) ? text : null;
}
