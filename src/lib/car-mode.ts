export interface CarEnv {
  reducedMotion: boolean;
  saveData: boolean;
  deviceMemory?: number;
  hardwareConcurrency?: number;
  webgl: boolean;
}

/** ¿Auto 3D o imagen? Imagen ante movimiento reducido, ahorro de datos, equipo de gama baja o sin WebGL. */
export function decideCarMode(env: CarEnv): 'static' | '3d' {
  if (env.reducedMotion || env.saveData || !env.webgl) return 'static';
  if (env.deviceMemory !== undefined && env.deviceMemory <= 4) return 'static';
  if (env.hardwareConcurrency !== undefined && env.hardwareConcurrency <= 4) return 'static';
  return '3d';
}

function hasWebgl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') ?? canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Lee el entorno del navegador. Solo en el cliente. */
export function readCarEnv(): CarEnv {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return {
    reducedMotion: typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: nav.connection?.saveData === true,
    deviceMemory: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined,
    hardwareConcurrency: nav.hardwareConcurrency || undefined,
    webgl: hasWebgl(),
  };
}
