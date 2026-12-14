/** Mapeo de ID de programa a su slug de URL */
export const programsMap = {
  CAPACITACION_DOCENTE: 'capacitacion-docente',
  FUNDAMENTOS: 'fundamentos',
  FRANCES: 'frances',
  INGLES_MUNDO: 'ingles-mundo'
} as const;

/** Tipo que representa los IDs válidos de programa */
export type ProgramId = keyof typeof programsMap;

/** Etiquetas legibles para mostrar en la UI por cada programa */
export const PROGRAM_LABELS: Record<ProgramId, string> = {
  INGLES_MUNDO: 'Inglés 360',
  FRANCES: 'Francés',
  CAPACITACION_DOCENTE: 'Capacitación docente',
  FUNDAMENTOS: 'Enseñanza del Inglés en Colombia'
};

/**
 * Mapeo del nombre de sección que devuelve el API
 * al ProgramId correspondiente en el frontend.
 * Las claves deben coincidir exactamente con el name en minúsculas.
 */
export const sectionNameToProgramId: Record<string, ProgramId> = {
  fundamentos: 'FUNDAMENTOS',
  'capacitación docente': 'CAPACITACION_DOCENTE',
  frances: 'FRANCES',
  'inglés en el mundo': 'INGLES_MUNDO',
  'inglés 360': 'INGLES_MUNDO',
  'ingles 360': 'INGLES_MUNDO'
};

/**
 * Programas ocultos: no aparecen en el menú ni en el inicio,
 * y sus páginas redirigen a /404.
 * Para volver a mostrar un programa, quítalo de esta lista.
 */
export const HIDDEN_PROGRAMS: ProgramId[] = ['FRANCES'];

/** Indica si un programa está oculto */
export function isProgramHidden(program: ProgramId): boolean {
  return HIDDEN_PROGRAMS.includes(program);
}

/** Indica si una ruta pertenece a un programa oculto (ej. /programas/frances) */
export function isProgramPathHidden(path: string): boolean {
  return HIDDEN_PROGRAMS.some((program) => {
    const base = `/programas/${programsMap[program]}`;
    return path === base || path.startsWith(`${base}/`);
  });
}

/** Retorna el slug de URL para un programa dado */
export function getProgramSlug(program: ProgramId): string {
  return programsMap[program];
}

/** Retorna la etiqueta legible para un programa dado */
export function getProgramLabel(program: ProgramId): string {
  return PROGRAM_LABELS[program];
}