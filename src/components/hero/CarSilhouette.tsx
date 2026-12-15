import { Number3 } from '@/components/brand/Number3';

/**
 * Perfil lateral del auto (rojo y negro, con el 3 en la puerta). Es el respaldo sin WebGL
 * mientras no exista la captura del modelo 3D.
 */
export function CarSilhouette({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 250" className={className} aria-hidden="true" focusable="false">
      <defs>
        <pattern id="car-kerb" width="16" height="6" patternUnits="userSpaceOnUse">
          <rect width="8" height="6" fill="#E10600" />
          <rect x="8" width="8" height="6" fill="#F2EEE6" />
        </pattern>
      </defs>
      {/* sombra */}
      <ellipse cx="330" cy="222" rx="290" ry="10" fill="#000" opacity="0.6" />
      {/* carrocería */}
      <path
        d="M34 196V162l18-16 70-14 160-12 66-40 98-2 76 40 54 8 22 20v50H546a46 46 0 0 0-92 0H198a46 46 0 0 0-92 0z"
        fill="#E10600"
      />
      {/* capó y techo negros */}
      <path d="M52 146l70-14 160-12-6 14-154 12-62 10z" fill="#0B0B0C" />
      <path d="M348 80l98-2 20 10-116 2z" fill="#0B0B0C" />
      {/* vidrios */}
      <path d="M296 120l56-34 28-1-10 35z" fill="#1C1C1F" />
      <path d="M388 85l56-1 58 34-120 2z" fill="#1C1C1F" />
      {/* zócalo con piano */}
      <path d="M198 186h256v10H198z" fill="#0B0B0C" />
      <path d="M210 196h232v6H210z" fill="url(#car-kerb)" />
      {/* alerón */}
      <path d="M548 110h74l-4 10h-72z" fill="#0B0B0C" />
      <path d="M576 120h6v14h-6zm26 0h6v16h-6z" fill="#0B0B0C" />
      {/* splitter */}
      <path d="M26 196h90v6H22z" fill="#0B0B0C" />
      {/* panel blanco con el 3 */}
      <rect x="318" y="128" width="78" height="54" fill="#F2EEE6" />
      <Number3 x="336" y="131" width="42" height="48" />
      {/* ruedas */}
      {[152, 500].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="196" r="38" fill="#0B0B0C" />
          <circle cx={cx} cy="196" r="22" fill="#2A2A2E" />
          <circle cx={cx} cy="196" r="9" fill="#E10600" />
        </g>
      ))}
    </svg>
  );
}

