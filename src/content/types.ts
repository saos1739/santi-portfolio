export type Locale = 'es' | 'en';

export type ProjectId =
  | 'rodando'
  | 'radar'
  | 'innova'
  | 'cimientos'
  | 'tc-la-plata'
  | 'retail'
  | 'flask-api'
  | 'chat-sockets';

export interface Project {
  id: ProjectId;
  /** 1..6 en la grilla, 7..8 en "Más vueltas". */
  position: number;
  tier: 'grid' | 'compact';
  kind: 'project' | 'experience';
  /** 'YYYY-MM/YYYY-MM' | 'YYYY-MM' | 'YYYY' */
  period: string;
  /** Nombre propio del equipo (BLP Technologies, Modus…). */
  team?: string;
  /** Ids de `TECHS`. */
  stack: string[];
  links: { repo?: string; demo?: string; demoKind?: 'live' | 'colab' | 'local' };
}
// Los textos de cada proyecto están en messages: projects.items.<id>.{title,context,problem,did,result}

export type CertArea = 'cloud' | 'data' | 'dev' | 'automation' | 'crm';

export interface Certificate {
  id: string;
  title: string;
  titleEn?: string;
  issuer: string;
  area: CertArea;
  /** 'YYYY-MM' | 'YYYY' | 'YYYY/YYYY' | 'YYYY-MM/YYYY-MM' */
  date: string;
  hours?: number;
  /** Ruta en /public (imagen ya revisada, sin datos personales). */
  image?: string;
  /** PDF en /public, solo si no tiene datos personales. */
  file?: string;
  verifyUrl?: string;
  badges?: { title: string; verifyUrl: string }[];
  /** Ids de `TECHS` que acredita (alimenta la sección Stack). */
  stack?: string[];
}

export type StackGroupId = 'frontend' | 'mobile' | 'backend' | 'data' | 'cloud';

export interface TechDef {
  id: string;
  /** Nombre propio, o un texto por idioma cuando hay que traducirlo. */
  label: string | Record<Locale, string>;
  group: StackGroupId;
  /** Se usa en este mismo sitio. */
  site?: boolean;
}

export type SeasonItem =
  | { kind: 'cert'; id: string; /** Entrada propia en la línea de tiempo; si no, se resume por año. */ featured?: boolean }
  | { kind: 'project'; id: ProjectId }
  | { kind: 'milestone'; key: string; date: string; highlight?: boolean };

export interface Season {
  /** 'YYYY' | 'YYYY/YYYY' */
  year: string;
  items: SeasonItem[];
}
