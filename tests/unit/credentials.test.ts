import { describe, expect, it } from 'vitest';
import { credlyAssertionUrl, credentialFor, fromCredly, fromObf } from '@/lib/credentials';

const badgeClass = {
  name: 'Google Cloud Computing Foundations Certificate',
  image: { id: 'https://images.credly.com/images/abc/image.png' },
  issuer: { name: 'Google Cloud' },
  tags: ['APIs', 'BigQuery', 'Cloud Computing'],
};

describe('credenciales', () => {
  it('saca la dirección de la aserción Open Badges de un link de Credly', () => {
    expect(credlyAssertionUrl('https://www.credly.com/badges/d8d75362-1ae3-48dc-8a9c-e924233d748d')).toBe(
      'https://api.credly.com/v1/obi/v2/badge_assertions/d8d75362-1ae3-48dc-8a9c-e924233d748d',
    );
    expect(credlyAssertionUrl('https://openbadgefactory.com/obv3/credentials/x')).toBeNull();
  });

  it('arma la credencial de Credly con fecha, emisor, imagen y habilidades', () => {
    expect(fromCredly({ issuedOn: '2026-10-11T22:27:16.000Z' }, badgeClass)).toEqual({
      provider: 'credly',
      name: 'Google Cloud Computing Foundations Certificate',
      issuer: 'Google Cloud',
      issuedOn: '2026-10-11',
      image: 'https://images.credly.com/images/abc/image.png',
      skills: ['APIs', 'BigQuery', 'Cloud Computing'],
    });
  });

  it('arma la credencial de Open Badge Factory (OBv3)', () => {
    const obf = {
      awardedDate: '2026-08-07T15:34:57Z',
      issuer: { name: 'Ministerio de Educación Ciudad Autónoma de Buenos Aires' },
      credentialSubject: { achievement: { name: 'Machine Learning | Talento Tech', image: { id: 'https://openbadgefactory.com/obv3/images/badge/abc' } } },
    };
    expect(fromObf(obf)).toEqual({
      provider: 'obf',
      name: 'Machine Learning | Talento Tech',
      issuer: 'Ministerio de Educación Ciudad Autónoma de Buenos Aires',
      issuedOn: '2026-08-07',
      image: 'https://openbadgefactory.com/obv3/images/badge/abc',
      skills: [],
    });
  });

  it('cada link de verificación del sitio tiene sus datos guardados, con imagen de un host permitido', () => {
    const urls = [
      'https://www.credly.com/badges/d8d75362-1ae3-48dc-8a9c-e924233d748d',
      'https://openbadgefactory.com/obv3/credentials/2adee6a1c3ac065f5e131687eab7551a266c7b4b',
    ];
    for (const url of urls) {
      const data = credentialFor(url);
      expect(data?.name).toBeTruthy();
      expect(new URL(data!.image).hostname).toMatch(/^(images\.credly\.com|openbadgefactory\.com)$/);
    }
    expect(credentialFor('https://example.com/nada')).toBeNull();
  });
});
