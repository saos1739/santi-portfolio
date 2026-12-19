import snapshot from '@/content/credenciales-snapshot.json';

/** Lo que muestra la ventana de una credencial. Sale de los datos públicos Open Badges del emisor. */
export type Credential = {
  provider: 'credly' | 'obf';
  name: string;
  issuer: string;
  /** AAAA-MM-DD */
  issuedOn: string;
  image: string;
  skills: string[];
};

type Named = { name?: string };
type WithImage = { image?: string | { id?: string } };

const day = (iso?: string) => (iso ?? '').slice(0, 10);
const imageUrl = (image: WithImage['image']) => (typeof image === 'string' ? image : (image?.id ?? ''));

/** Link público de Credly → aserción Open Badges 2.0 (JSON con fecha y enlace a la clase de insignia). */
export function credlyAssertionUrl(verifyUrl: string): string | null {
  const match = /^https:\/\/(?:www\.)?credly\.com\/badges\/([0-9a-f-]{36})/i.exec(verifyUrl);
  return match ? `https://api.credly.com/v1/obi/v2/badge_assertions/${match[1]}` : null;
}

export function fromCredly(
  assertion: { issuedOn?: string },
  badgeClass: Named & WithImage & { issuer?: Named | string; tags?: string[] },
): Credential {
  return {
    provider: 'credly',
    name: badgeClass.name ?? '',
    issuer: typeof badgeClass.issuer === 'string' ? '' : (badgeClass.issuer?.name ?? ''),
    issuedOn: day(assertion.issuedOn),
    image: imageUrl(badgeClass.image),
    skills: badgeClass.tags ?? [],
  };
}

/** Credencial Open Badges 3.0 de Open Badge Factory. */
export function fromObf(json: {
  awardedDate?: string;
  validFrom?: string;
  issuer?: Named;
  credentialSubject?: { achievement?: Named & WithImage };
}): Credential {
  const achievement = json.credentialSubject?.achievement;
  return {
    provider: 'obf',
    name: achievement?.name ?? '',
    issuer: json.issuer?.name ?? '',
    issuedOn: day(json.awardedDate ?? json.validFrom),
    image: imageUrl(achievement?.image),
    skills: [],
  };
}

const saved = snapshot as Record<string, Credential>;

/** Datos guardados de la credencial (npm run snapshot:credentials), o null si no hay. */
export function credentialFor(verifyUrl: string): Credential | null {
  return saved[verifyUrl] ?? null;
}
