import { type SVGProps, useId } from 'react';

type Props = Pick<SVGProps<SVGSVGElement>, 'x' | 'y' | 'width' | 'height'> & {
  className?: string;
  /** Si se pasa, el SVG se anuncia como imagen con ese nombre; si no, es decorativo. */
  title?: string;
};

/** El número 3 propio (variante A · Piano): itálica condensada con un corte de piano en diagonal. */
export function Number3({ className, title, ...box }: Props) {
  const id = useId().replace(/:/g, '');
  const maskId = `n3-mask-${id}`;
  const kerbId = `n3-kerb-${id}`;
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };

  return (
    <svg viewBox="0 0 210 244" className={className} focusable="false" {...box} {...a11y}>
      <defs>
        <pattern id={kerbId} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
          <rect width="8" height="16" fill="#E10600" />
          <rect x="8" width="8" height="16" fill="#F2EEE6" />
        </pattern>
        <mask id={maskId}>
          <g transform="translate(52 0) skewX(-12)">
            <path
              d="M22 34H92A40 40 0 0 1 92 114H58M58 114H98A47 47 0 0 1 98 208H18"
              fill="none"
              stroke="#fff"
              strokeWidth="34"
            />
          </g>
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <rect width="210" height="244" fill="#E10600" />
        <polygon points="-80,184 280,40 280,76 -80,220" fill={`url(#${kerbId})`} />
        <path d="M-80 184L280 40M-80 220L280 76" stroke="#0B0B0C" strokeWidth="5" />
      </g>
    </svg>
  );
}
