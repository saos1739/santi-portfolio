'use client';

import NextError from 'next/error';

// Solo se usa para rutas fuera de /es y /en (el proxy redirige casi todo).
export default function GlobalNotFound() {
  return (
    <html lang="es">
      <body>
        <NextError statusCode={404} />
      </body>
    </html>
  );
}
