type Props = { className?: string };

/** Tira de piano como separador decorativo. */
export function Kerb({ className = '' }: Props) {
  return <div aria-hidden="true" className={`kerb-stripes h-2 w-full ${className}`} />;
}
