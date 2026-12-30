/** Was man auf dem eigenen Land am Stück verlegt: Wege zum Drüberlaufen, Zäune und Mauern als Grenze. */
export const PATHS = ['weg', 'kiesweg', 'holzweg', 'pflaster', 'ziegelweg'] as const;
export const FENCES = ['holzzaun', 'steinmauer', 'eisenzaun', 'gartentor'] as const;
export const isPath = (id: string) => (PATHS as readonly string[]).includes(id);
export const isFence = (id: string) => (FENCES as readonly string[]).includes(id);
export const isLaid = (id: string) => isPath(id) || isFence(id);
