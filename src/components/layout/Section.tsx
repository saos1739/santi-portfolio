import type { ReactNode } from 'react';

type Props = {
  id: string;
  /** Número de sección, solo visual (tablero de boxes). */
  index: string;
  /** Nombre llano de la sección (lo que busca un reclutador). */
  label: string;
  /** Título temático. */
  title: string;
  children?: ReactNode;
  className?: string;
};

export function Section({ id, index, label, title, children, className = '' }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`border-t border-asphalt py-20 md:py-28 ${className}`}>
      <div className="wrap">
        <h2 id={`${id}-title`} className="mb-10 flex flex-col gap-4 md:mb-14">
          <span className="flex items-center gap-3 font-mono text-sm font-normal text-grey">
            <span aria-hidden="true" className="border border-red px-1.5 py-0.5 text-red-text">
              {index}
            </span>
            {label}
          </span>
          <span className="text-5xl font-extrabold uppercase md:text-7xl">{title}</span>
        </h2>
        {children}
      </div>
    </section>
  );
}
