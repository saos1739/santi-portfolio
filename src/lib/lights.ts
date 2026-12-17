export const LIGHTS_KEY = 'santi:lights-seen';

type Reader = Pick<Storage, 'getItem'> | null;
type Writer = Pick<Storage, 'setItem'> | null;

/** El semáforo se reproduce solo en la primera visita y nunca con movimiento reducido. */
export function shouldPlayLights({ reducedMotion, storage }: { reducedMotion: boolean; storage: Reader }): boolean {
  if (reducedMotion) return false;
  try {
    return storage?.getItem(LIGHTS_KEY) !== '1';
  } catch {
    // Safari privado o cookies bloqueadas: mejor mostrarlo que romper la página.
    return true;
  }
}

export function markLightsSeen(storage: Writer): void {
  try {
    storage?.setItem(LIGHTS_KEY, '1');
  } catch {
    // Sin storage: la próxima visita lo vuelve a mostrar, no pasa nada.
  }
}

/** localStorage, o null si el navegador lo bloquea (Safari privado, cookies bloqueadas). */
export function safeStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
