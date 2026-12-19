import Link from 'next/link';

// Solo se usa para rutas fuera de /es y /en que el proxy no redirige (por ejemplo, un archivo que no existe).
// No tiene el layout del sitio, así que lleva sus propios estilos mínimos con la paleta.
export default function GlobalNotFound() {
  return (
    <html lang="es">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'grid',
          placeItems: 'center',
          background: '#0B0B0C',
          color: '#F2EEE6',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        <main style={{ padding: '2rem', maxWidth: '36rem' }}>
          <h1 style={{ fontSize: '3rem', margin: 0, textTransform: 'uppercase' }}>Fuera de pista</h1>
          <p style={{ color: '#A9A49B', fontSize: '1.125rem' }}>Esta página no existe.</p>
          <Link
            href="/es"
            style={{ display: 'inline-block', marginTop: '1.5rem', padding: '0.75rem 1.5rem', background: '#E10600', color: '#fff', textDecoration: 'none', fontWeight: 500 }}
          >
            Volver al inicio
          </Link>
        </main>
      </body>
    </html>
  );
}
