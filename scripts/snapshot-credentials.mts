// Guarda los datos públicos (Open Badges) de cada credencial verificable en src/content/credenciales-snapshot.json.
// La ventana "Verificar" del sitio los muestra sin salir de la página; el link oficial sigue en la ventana.
// Uso: npm run snapshot:credentials
import { writeFileSync } from 'node:fs';
import { CERTIFICATES } from '../src/content/certificados';
import { type Credential, credlyAssertionUrl, fromCredly, fromObf } from '../src/lib/credentials';

const get = async (url: string) => {
  const response = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!response.ok) throw new Error(`${response.status} en ${url}`);
  return response.json();
};

async function read(verifyUrl: string): Promise<Credential> {
  const assertion = credlyAssertionUrl(verifyUrl);
  if (assertion) {
    const data = await get(assertion);
    return fromCredly(data, await get(data.badge));
  }
  if (new URL(verifyUrl).hostname === 'openbadgefactory.com') return fromObf(await get(verifyUrl));
  throw new Error(`No sé leer ${verifyUrl}`);
}

const urls = CERTIFICATES.flatMap((cert) => [cert.verifyUrl, ...(cert.badges ?? []).map((badge) => badge.verifyUrl)]).filter(
  (url): url is string => Boolean(url),
);

const out: Record<string, Credential> = {};
for (const url of urls) {
  const credential = await read(url);
  if (!credential.name || !credential.image) throw new Error(`Faltan datos en ${url}`);
  out[url] = credential;
  console.log(`${credential.issuedOn}  ${credential.name}`);
}
writeFileSync('src/content/credenciales-snapshot.json', JSON.stringify(out, null, 2) + '\n');
console.log(`Guardadas ${urls.length} credenciales.`);
