# Asset-Liste

> Planungsliste aus Phase 1. Was tatsächlich gezeichnet ist, steht in [07-landschaft.md](07-landschaft.md) und [nachtbericht.md](nachtbericht.md).

Kachel 32 × 32 Pixel, im Spiel zweifach vergrößert. Blick frontal von schräg oben.

**Stand:** *umstellen* = Modell ist da und wird mit der neuen Kamera ausgegeben, meist mit angepassten Proportionen. *neu* = muss erst entstehen.

## Boden und Landschaft

| Asset | Umfang | Stand |
|---|---|---|
| Gras, je Jahreszeit | 4 × 8 Varianten | umstellen |
| Übergangskacheln Gras zu Erde, Sand, Stein, Kies | je 47 Kacheln × 4 Jahreszeiten | neu |
| Acker trocken, nass, gedüngt | je 16 Verbindungen | neu |
| Pflaster für Dorf und Marktplatz, Stege, Holzböden | je 16 Verbindungen | neu |
| Meer, Fluss, See mit Ufer, Strömung und Eis | 4 Bilder je Animation | neu |
| Klippen, Hänge, Treppen, Wasserfall | rund 60 Kacheln | neu |
| Höhlenboden und Wände | 4 Zonen | neu |

## Natur

| Asset | Umfang | Stand |
|---|---|---|
| Eiche, Birke, Tanne, Obstbäume | je Jahreszeit, mit Windbewegung | umstellen |
| Wachstumsstufen der Bäume | 4 je Art | Setzling umstellen, Rest neu |
| Fünf weitere Obstbäume | je Jahreszeit | neu |
| Büsche, Blumen, Schilf, Seerosen, Steine, Stümpfe | rund 40 | umstellen |
| Palmen, Strandgut, Muscheln | rund 10 | umstellen |
| Pflanzen im Zauberhain und Hochmoor | rund 15 | neu |

## Nutzpflanzen

| Asset | Umfang | Stand |
|---|---|---|
| Vorhandene Sorten | 21 × 5 Stadien × 2 Windbilder | umstellen |
| Weitere Sorten | 19 × 5 × 2 | neu |
| Riesenpflanzen | 3 | umstellen |

## Gebäude

| Asset | Umfang | Stand |
|---|---|---|
| Wohnhaus | 3 Stufen, dazu Winterdach | umstellen, neue Proportionen |
| Dorfgebäude: Rathaus, Bäckerei, Schmiede, Post, Tierarzt, Wirtshaus, Werkstatt, Labor, Gärtnerei, Hütten | rund 11 | umstellen, neue Proportionen |
| Marktstände, Festbühne, Sternwarte, Glashaus | rund 10 | umstellen |
| Häuser im Wohnviertel | 6 | neu |
| Hafen: Lagerhaus, Kran, Fischmarkt, Leuchtturm, Fähre | 5 | Kutter umstellen, Rest neu |
| Ställe für Geflügel, Großtiere, Pferde, Strauße | je 3 Stufen | teils umstellen |
| Werkstätten | 12 × 3 Stufen, Ruhe und Betrieb | 5 Grundformen umstellen, Rest neu |
| Bauzustände der wachsenden Stadt | rund 12 Orte, je vorher und nachher | neu |
| Innenräume | rund 25 | Möbel umstellen, Räume neu |

## Figuren

Stand 30.12.2026: Alle 20 Bewohner und die Spielfigur (20 Frisuren, 23 Schnitte, 15 Hüte, 12 Zubehörteile) sind im groben Raster der Landschaft neu gezeichnet und im Spiel eingebaut. Quellen: `figuren/grob/`. Dazu kommen ein neu gezeichnetes Pferd mit Reitbildern (`landschaft/pferd.mjs`), die Verkaufskiste (`landschaft/kiste.mjs`) und das bewegte Titelbild (`tools/assets/titel.mjs`).

| Asset | Umfang | Stand |
|---|---|---|
| Grundfigur mit Animationen | 4 Richtungen, 12 Bewegungen | neu, im Stil des Figurenblatts |
| Neue Bewegungen: Axt, Spitzhacke, Waffe, Treffer, Tragen, Reiten, Essen, Tanzen, Schlafen | 4 Richtungen | neu |
| Frisuren | 20 | fertig |
| Kleidung, Hüte, Zubehör | Ziel 50 | neu, Farben und Ideen übernehmen |
| Bewohner mit eigenen Kopf- und Kleidungsteilen | 20 | Vorderansicht als Entwurf fertig, 3 Richtungen und Bewegungen neu |
| Gesprächsporträts mit Mimik | 20 × 6 Ausdrücke | alle 6 bei allen 20 gezeichnet, noch nicht im Spiel eingebaut |
| Besondere Charaktere (in den 20 enthalten) | 4, mit eigenem Auftritt | neu |
| Elfen | 24 Aussehen, 4 Richtungen | neu, im Stil des Figurenblatts |

## Tiere

Alle mit vier Richtungen: stehen, laufen, fressen, schlafen, freuen.

| Asset | Stand |
|---|---|
| Kuh, Schaf, Ziege, Huhn, Schwein | umstellen, größer |
| Jungtiere | fertig, 10 Arten |
| Hund, Katze, Pferd | umstellen, dazu je 3 bis 4 Fellfarben neu |
| Ente, Strauß | neu |
| Besondere Arten: Alpaka, Seidenraupen, Bienen | Bienenstock umstellen, Rest neu |
| Wildtiere: Schmetterlinge, Libelle, Vögel, Eichhörnchen, Frösche, Glühwürmchen | fertig |

## Mine

| Asset | Umfang | Stand |
|---|---|---|
| Erz- und Edelsteinadern | 10 | 4 umstellen, Rest neu |
| Kreaturen mit Laufen, Angriff, Treffer | 12 (3 je Zone) | 3 als Vorlage, 9 neu |
| Waffen | 6 | neu |
| Aufzug, Leitern, Truhen, Rätselobjekte | rund 15 | neu |

## Feste

Je Fest: eigener Platz, Dekoration, Aktivität, Belohnung. 14 Feste mit je 8 bis 12 Objekten. Rund 25 Festobjekte lassen sich umstellen, der größere Teil ist neu.

## Oberfläche

| Asset | Umfang | Stand |
|---|---|---|
| Symbole für Gegenstände | rund 230 vorhanden, Ziel 400 | vorhandene weiter nutzbar |
| Fensterrahmen, Knöpfe, Werkzeugleiste | 1 Satz | neu gestaltet |
| Kalender, Uhr, Wetter, Energie, Dialogfenster | 1 Satz | neu |

## Ton

| Asset | Umfang | Stand |
|---|---|---|
| Musikstücke | 11 im Spiel, Ziel 24 (Jahreszeiten, Orte, Feste) | freie Stücke, siehe 10-musik.md |
| Effekte | Werkzeuge, Tiere, Schritte je Boden, Wetter | teils übernehmen |

## Reihenfolge

1. Boden, Übergänge, Wasser, Grundfigur
2. Farm, zehn Pflanzen, Werkzeuge, Oberfläche
3. Dorf, erste zehn Bewohner, Porträts
4. Tiere, Werkstätten
5. Wald, Strand, Hafen, Berge, Mine
6. Feste, geheime Gebiete, wachsende Stadt
