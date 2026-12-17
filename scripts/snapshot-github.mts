// Guarda los datos actuales de GitHub como red de seguridad (src/content/github-snapshot.json).
// Uso: npm run snapshot:github   (GITHUB_TOKEN opcional)
import { writeFileSync } from 'node:fs';
import { getGithubTelemetry } from '../src/lib/github';

const data = await getGithubTelemetry();
if (data.source !== 'live') {
  console.error('No se pudo leer GitHub en vivo; el snapshot no se tocó.');
  process.exit(1);
}
writeFileSync('src/content/github-snapshot.json', JSON.stringify({ ...data, source: 'snapshot' }, null, 2) + '\n');
console.log(`Snapshot guardado: ${data.repos.length} repos, ${data.languages.length} lenguajes, último commit: ${data.lastCommit?.repo ?? 'ninguno'}`);
