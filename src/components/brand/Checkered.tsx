type Props = { className?: string };

/** Bandera a cuadros (solo en el cierre de la página). */
export function Checkered({ className = '' }: Props) {
  return <div aria-hidden="true" className={`checkered ${className}`} />;
}
