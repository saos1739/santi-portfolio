export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#contenido"
      className="sr-only z-50 bg-red px-4 py-3 font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
    >
      {label}
    </a>
  );
}
