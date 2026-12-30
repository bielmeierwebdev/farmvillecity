/** Kinder der Spielfigur. Zahlen sind Plätze in LOOKS.skin und LOOKS.hairColor. */
export const PARENT_COLORS: Record<string, readonly [skin: number, hair: number]> = { levke: [1, 4], tarek: [2, 1], ines: [1, 7], jaro: [0, 3], noor: [3, 1], valentin: [1, 1], lior: [0, 6], juna: [0, 4], eska: [0, 6], fenn: [1, 0] };
export const KID_HAIR = [['kurz', 'Kurz'], ['zopf', 'Pferdeschwanz'], ['locken', 'Locken']] as const;
/** Tage bis zur Ankunft, Alter beim Krabbeln und beim Laufen */
export const KID_WAIT = 14, KID_CRAWLS = 14, KID_WALKS = 28;
/** Was jemand sagt, wenn du über ein Kind sprechen möchtest */
export const KID_TALK: Record<string, { ask: string; yes: string }> = {
  levke: { ask: 'Ein Kind? Ich kann Knoten, Gezeiten und Sturmwarnungen. Windeln müsste ich nachschlagen.', yes: 'Dann räume ich die Seekarten vom Fensterbrett. Da ist es hell, da kommt die Wiege hin.' },
  tarek: { ask: 'Ich habe schon Kälber mit der Flasche großgezogen. Ein Kind beißt weniger. Meistens.', yes: 'Gut. Ich hänge die Wärmelampe wieder ab, die ist für Küken. Aber die Decke behalten wir.' },
  ines: { ask: 'Ein Kind. In einem Haus mit meinem Werkzeug. Dann brauchen wir höhere Haken.', yes: 'Ich baue die Wiege. Nieten statt Nägel. Hält.' },
  jaro: { ask: 'Ich habe neulich eine Rassel geschnitzt. Einfach so. Ich wollte nichts damit sagen. Wollte ich doch?', yes: 'Dann war sie also doch für jemanden. Ich fange gleich mit der Wiege an!' },
  noor: { ask: 'Über Kinder gibt es vierzehn Bücher bei uns, und keine zwei sind einer Meinung. Das macht mir Mut.', yes: 'Ich lese abends vor. Jeden Abend. Das ist keine Bitte, das ist ein Plan.' },
  valentin: { ask: 'Eine neue Hauptrolle in diesem Haus? Und wir beide nur noch Bühnenbild?', yes: 'Ich gebe meinen Platz im Licht gern her. Diesmal wirklich.' },
  lior: { ask: 'Ich habe zwanzig Jahre lang zugesehen, wie andere Kinder über den Platz rennen. Ich wusste nicht, dass man fragen darf.', yes: 'Dann halte ich nachts Wache an der Wiege. Darin habe ich Übung.' },
  juna: { ask: 'Im Moor sagen sie, ein Kind muss man rufen, dann findet es einen. Ich habe noch nie gerufen.', yes: 'Dann rufen wir zusammen. Leise genügt.' },
  eska: { ask: 'Bei mir wird es kalt an den Fingern. Aber Kinder mögen Schnee. Oder?', yes: 'Ich stricke Handschuhe. Für das Kind. Und welche für mich.' },
  fenn: { ask: 'Unter dem Baum passen alle auf alle auf. Hier wären wir zu zweit. Reicht das?', yes: 'Dann erzähle ich es den Wurzeln. Die sagen es weiter.' },
};
