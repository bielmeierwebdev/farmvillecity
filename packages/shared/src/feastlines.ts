import { FOLK_FEASTS } from './folk';
import type { FeastKind } from './feasts';
import type { Line } from './lines';
import type { NpcId } from './npcs';

const l = (face: Line['face'], text: string): Line => ({ face, text });
/** Begrüßung während eines Stadtfests, je Person und Art des Fests. */
export const FEAST_LINES: Record<NpcId, Record<FeastKind, Line>> = {
  martha: { hunt: l('laugh', 'Ich habe schon dreimal unter demselben Stein nachgesehen, {name}!'), dance: l('laugh', 'Komm, {name}! Meine Füße wollen, bevor meine Knie es sich anders überlegen.'), pot: l('smile', 'Riechst du das? Wirf etwas hinein, {name}. Jede Zutat macht es besser.'), catch: l('surprised', 'Meiner hat das Brot gefressen und ist gegangen. Ohne Danke!') },
  ben: { hunt: l('smile', 'Suchen ist wie Angeln. Nur ohne Wasser.'), dance: l('neutral', 'Ich tanze nicht. Ich schwanke. Wie ein Boot.'), pot: l('smile', 'Gute Suppe. Mehr muss man dazu nicht sagen.'), catch: l('smile', 'Leise, {name}. Heute zeige ich ihnen, wie das geht.') },
  clara: { hunt: l('smile', 'Es sind genau acht. Ich habe sie natürlich gezählt.'), dance: l('laugh', 'Links, rechts, Drehung. Ich habe mir Notizen gemacht!'), pot: l('laugh', 'Alle da, alle satt, niemand streitet. So liebe ich mein Amt, {name}.'), catch: l('neutral', 'Laut Anleitung müsste jetzt etwas beißen. Jetzt. Oder jetzt.') },
  oskar: { hunt: l('laugh', 'Ich finde nichts! Aber ich habe einen Regenwurm kennengelernt.'), dance: l('laugh', 'Haha! Pass auf deine Zehen auf, {name}, ich habe Stahlkappen an!'), pot: l('laugh', 'Ich bin beim vierten Teller. Oder beim fünften. Wer zählt schon!'), catch: l('surprised', 'Mein Haken ist selbst geschmiedet. Vielleicht eine Spur zu groß.') },
  finn: { hunt: l('laugh', 'Da drüben! Nein. Da! Nein. Ach, irgendwo ganz bestimmt!'), dance: l('laugh', 'Noch schneller! Die Musik kommt ja kaum hinterher!'), pot: l('smile', 'Ich habe allen Bescheid gesagt. Zweimal. Damit auch wirklich alle kommen!'), catch: l('sad', 'Stillhalten ist so schwer, {name}. Wie macht Ben das nur?') },
  emma: { hunt: l('smile', 'Psst, dort schläft ein Igel. Such lieber auf der anderen Seite.'), dance: l('smile', 'Sogar die Hühner wippen mit, wenn diese Musik spielt.'), pot: l('smile', 'So voll war es hier lange nicht. Schön, dass du dabei bist, {name}.'), catch: l('laugh', 'Ich entschuldige mich bei jedem Fisch. Das dauert ein bisschen.') },
  ...FOLK_FEASTS,
};
