import type { ReactNode } from 'react';

type Props = {
  id: string;
  /** Nombre de la sección, el mismo que en la barra superior. */
  title: string;
  children?: ReactNode;
  className?: string;
};

export function Section({ id, title, children, className = '' }: Props) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`border-t border-asphalt py-20 md:py-28 ${className}`}>
      <div className="wrap">
        <h2 id={`${id}-title`} className="mb-10 text-5xl font-extrabold uppercase md:mb-14 md:text-7xl">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
