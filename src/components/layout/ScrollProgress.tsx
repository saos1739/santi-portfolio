/** Línea roja que avanza con el scroll (CSS scroll-driven; ver globals.css). */
export function ScrollProgress() {
  return <div aria-hidden="true" className="scroll-progress absolute inset-x-0 bottom-0 h-0.5 bg-red" />;
}
