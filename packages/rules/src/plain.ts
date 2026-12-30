import { z } from 'zod';

/** Im Browser verbietet die Inhaltsrichtlinie erzeugten Code. Zod verzichtet dort auf diese Abkürzung. Muss vor dem ersten Schema geladen sein. */
if ('document' in globalThis) z.config({ jitless: true });
