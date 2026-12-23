---
title: Dienste & Routing
description: Optionale Dienste (Routing-Engines, Overpass, Straßenfotos) im Admin-Bereich freischalten und konfigurieren.
---

Die User-Version bringt mehrere **optionale Dienste** mit, die du im Admin-Bereich
unter **„Dienste/Integrationen"** einzeln freischaltest. Sie sind standardmäßig
aus; nur was du aktivierst, erscheint im Editor. Alle beziehen ihre Daten aus
freien Quellen des **OpenStreetMap-Ökosystems** (OpenStreetMap, Wikipedia,
Panoramax u. a.) — ein großartiges, gemeinschaftlich gepflegtes Angebot, das vom
Mitmachen und Selbstbetreiben lebt. Eine **eigene Instanz** (OSRM, Overpass,
Vektorkacheln …) ist meist die zuverlässigste und fairste Lösung und entlastet
die öffentlichen Demo-Server.

:::danger[Lizenzen & Fair-Use — ohne Gewähr]
Alle Lizenz-, Quellen- und Fair-Use-Angaben in dieser Dokumentation **und** im
Admin-Bereich sind nur eine **unverbindliche Orientierung ohne jede Gewähr**. Sie
können unvollständig oder veraltet sein, und die Bedingungen der Anbieter können
sich jederzeit ändern. **Du als Betreiber bist allein dafür verantwortlich**, vor
der Nutzung die aktuellen Nutzungsbedingungen, Lizenzen und Fair-Use-/Rate-Limits
jeder Quelle **selbst zu prüfen** — auch, ob das Einbetten in exportierte Dateien
(GeoJSON/GPX/HTML/ZIP) für deinen Einsatz erlaubt ist. Tourlocate übernimmt dafür
**keine Haftung**.
:::

## Routing (Straßenroute)

Die Verbindungsart **„Route"** berechnet eine echte Strecke über eine
Routing-Engine. Standard ist die **FOSSGIS-OSRM-Demo** (key-los) — ohne
Konfiguration funktioniert das Routing sofort.

Unter **„Routing (Straßenroute)"** kannst du die Engine wechseln:

- **Eigener OSRM-Server** — Basis-URL z. B. `https://host/routed-{profile}/route/v1`
  (`{profile}` wird durch `car`/`bike`/`foot` ersetzt).
- **GraphHopper** — Basis-URL vor `/route` (z. B. `https://graphhopper.com/api/1`)
  + API-Key.
- **Valhalla** — Basis-URL vor `/route`.
- **Kein Routing** — blendet die Option „Route" aus.

:::tip[GraphHopper-Key schützen]
Aktiviere **„Server-Proxy für den Key verwenden"**. Dann läuft GraphHopper über
`app/api/route.php`, und der Key bleibt **serverseitig** — er steht nicht im
Editor-Quelltext. Ohne Proxy wäre ein hier eingetragener Key im Browser sichtbar.
:::

**Lizenz/Fair-Use** jeder Engine selbst prüfen. Die FOSSGIS-Demo und
GraphHoppers Free-Tarif sind ratenbegrenzt.

### GraphHopper einrichten (Schritt für Schritt)

Nach dem Anlegen eines [GraphHopper-Accounts](https://www.graphhopper.com/)
findest du den API-Key im GraphHopper-Dashboard. Im Tourlocate-Admin-Bereich
unter **„Dienste/Integrationen" → „Routing (Straßenroute)"**:

1. **Engine** von „Standard (FOSSGIS-OSRM-Demo)" auf **„GraphHopper"** umstellen.
2. **Basis-URL** eintragen: `https://graphhopper.com/api/1`
   (die Basis **vor** `/route`, ohne `/route` am Ende).
3. **API-Key** aus deinem GraphHopper-Dashboard einfügen.
4. **„Server-Proxy für den Key verwenden"** anhaken (empfohlen — s. u.).
5. **Speichern**. Im Editor eine Tour mit der Verbindungsart **„Route"** bauen;
   nach dem Speichern den Browser **hart neu laden** (Strg/Cmd + Umschalt + R),
   damit die neue Konfiguration geladen wird.

![Admin-Bereich: Routing auf GraphHopper gestellt — Engine „GraphHopper", Basis-URL https://graphhopper.com/api/1, API-Key und aktivierter Server-Proxy.](../../../assets/graphhopper-admin.png)

:::danger[Häufiger Fehler: Engine bleibt auf „Standard"]
Es reicht **nicht**, nur URL und Key einzutragen. Solange die **Engine** auf
„Standard (FOSSGIS-OSRM-Demo)" steht, routet die App weiter über **OSRM** und
ignoriert deine GraphHopper-Angaben — im GraphHopper-Dashboard erscheinen dann
**0 Vorgänge/Credits**. Stell zuerst die **Engine** auf „GraphHopper".
:::

Ob es greift, siehst du im GraphHopper-Dashboard unter **Analytics/Usage**:
Nach ein paar Routenberechnungen steigt dort die Zahl der Anfragen. (Es zählt
**jede Anfrage** — je nach Blockgröße deckt eine Anfrage mehrere Abschnitte ab,
s. u.)

## Abschnittsweises Routing & Bündelung (automatisch)

Du musst dafür nichts einstellen — es läuft im Hintergrund. Die Route wird
**pro Abschnitt** (von Station zu Station) berechnet, zwischengespeichert und
beim Routen **gebündelt** abgefragt:

- Verschiebst oder ergänzt du eine Station, werden **nur die angrenzenden
  Abschnitte** neu berechnet — nicht die ganze Tour.
- Mehrere zusammenhängende, noch nicht gespeicherte Abschnitte werden zu **einer
  einzigen Mehrpunkt-Anfrage gebündelt** und die Antwort danach wieder pro
  Abschnitt zerlegt. So kostet die **erste Vollberechnung nur einen Bruchteil der
  Anfragen** (statt einer pro Abschnitt), während das Bearbeiten günstig bleibt.
- Beim Proxy-Betrieb cacht der Server erfolgreiche Antworten
  (`route_cache`, 30 Tage) **über Nutzer hinweg** → weniger API-Aufrufe.
- Der Editor speichert die Routen-Geometrie mit der Präsentation: Öffnet man sie
  erneut, wird nichts neu geroutet (solange Engine/Profil gleich bleiben).

### Blockgröße (Anfragen bündeln)

Wie viele Abschnitte maximal in **eine** Anfrage wandern, steuert **„Max.
Wegpunkte pro Routing-Anfrage"**. **Leer = automatisch** je Engine
(GraphHopper-Free **5**, eigener OSRM/Valhalla deutlich mehr).

- **Höher** = weniger Anfragen = weniger Rechenlast/Credits — ideal, wenn an der
  Tour kaum noch etwas geändert wird.
- Ein fehlgeschlagener Block betrifft dafür **mehr Abschnitte auf einmal**.
- **GraphHopper-Free erlaubt maximal 5 Wegpunkte** — trage dort nichts Höheres
  ein (eigene Instanzen vertragen mehr).

Das Bearbeiten bleibt in jedem Fall günstig: Dank der Zerlegung je Abschnitt
müssen auch bei großer Blockgröße nur **geänderte** Abschnitte neu geroutet werden.

### Verhalten bei Fehler / erschöpftem Kontingent

Lehnt die Engine einen Abschnitt ab (z. B. Tages-Kontingent aufgebraucht,
kurzzeitiges Rate-Limit), steuert **„Verhalten bei Fehler / erschöpftem
Kontingent"**, was passiert:

- **Luftlinie (Standard):** die betroffenen Abschnitte werden **gerade**
  gezeichnet — transparent, und es wird **kein anderer Dienst ungefragt belastet**.
  Bereits berechnete Abschnitte bleiben als echte Route erhalten; nach dem
  Kontingent-Reset wird automatisch wieder normal geroutet. In der Routen-Anzeige
  erscheint ein kurzer Hinweis.
- **Fallback-Engine:** die betroffenen Abschnitte werden über die unter
  **„Hybrid-Routing"** konfigurierte **Fallback-Engine** versucht (üblich:
  FOSSGIS-OSRM, key-los). So bleibt eine echte Straßenroute erhalten, auch wenn
  das Kontingent der Primär-Engine erschöpft ist.

:::note
„Luftlinie" ist bewusst der Standard: Es ist das ehrlichste Verhalten und
verbraucht keine fremden Kontingente. „Fallback-Engine" ist opt-in — prüfe die
Fair-Use-Bedingungen der Fallback-Engine selbst.
:::

## Hybrid-Routing (Region + Fallback)

Betreibst du einen **eigenen Routing-Server nur für eine Region** (z. B. ein
Bundesland), kannst du ihn mit einer **globalen Fallback-Engine** kombinieren.
Unter **„Hybrid-Routing (Region + Fallback)"**:

1. **Abdeckungsbereich** als Bounding-Box (Nord/Süd/Ost/West) eintragen. Ein
   Routen-Abschnitt nutzt die oben gewählte (Primär-)Engine nur, wenn **beide
   Enden darin liegen**; alle anderen Abschnitte gehen an die Fallback-Engine.
   Alle vier Felder leer = **kein** Hybrid.
2. **Fallback-Engine** wählen (Standard FOSSGIS-OSRM, eigener OSRM, GraphHopper
   oder Valhalla) + ggf. URL/Key.

:::note
Der Fallback läuft **ohne** den Server-Proxy — ein GraphHopper-Fallback-Key
wäre im Editor-Quelltext sichtbar. Üblicher (und empfohlener) Fallback ist der
**FOSSGIS-OSRM-Standard** (key-los, weltweit).
:::

## Suche (Geocoder)

Das Suchfeld (oben links) findet Adressen und Orte. Die Suchmaschine ist unter
**„Dienste/Integrationen" → „Suche (Geocoder)"** wählbar:

- **Nominatim** (Standard): präzise Adress- und Ortssuche; Treffer erscheinen,
  sobald man **Enter** drückt.
- **Photon** (Komoot): auf **Tippvervollständigung** ausgelegt — Vorschläge
  erscheinen schon **beim Tippen**, tippfehlertolerant und flüssig (so wie es
  osmapp macht). Angenehm für die schnelle Adresssuche mit Straße und Hausnummer.

Beide sind key-los. **Leer lassen** = öffentliche Instanz
(`nominatim.openstreetmap.org` bzw. `photon.komoot.io`); für eine eigene Instanz
die Basis-URL eintragen (bei Photon **ohne** `/api` am Ende).

:::caution[Fair-Use]
Die öffentlichen Endpunkte haben Nutzungsgrenzen. Für intensiven Betrieb eine
**eigene Instanz** aufsetzen. Lizenz/Nutzungsbedingungen selbst prüfen — ohne Gewähr.
:::

## Orte in der Nähe (Overpass)

Overpass fragt die **OpenStreetMap-Datenbank** ab und findet Orte/Objekte nach
Kategorie oder frei eingegebenem **OSM-Tag** (Museen, Aussichtspunkte,
Defibrillatoren …), die man als Stationen übernehmen kann. Unter **„Orte in der
Nähe (OSM)"** freischalten und optional einen **Endpunkt** eintragen.

Zwei Einstiege im Editor (beide nur bei freigeschaltetem Overpass):

- Der Knopf **📍 „Orte entdecken"** (rechts oben auf der Karte): Kategorie wählen
  (oder eigenes Tag) → Treffer im sichtbaren Ausschnitt.
- Das **Suchfeld**: Tippt man einen Kategoriebegriff („Defibrillator", „Café" …),
  erscheint neben den Adressen ein Kategorie-Eintrag „— im Ausschnitt".

Die Treffer erscheinen **als Liste und zugleich als anklickbare Marker auf der
Karte** (Liste und Karte sind verknüpft) — so sieht man, *wo* sie liegen, und
pickt gezielt die gewünschten für die Tour heraus. Auch **unbenannte** Objekte
werden gefunden: Defibrillatoren, Bänke, Trinkwasser u. Ä. haben in OSM selten
einen `name`-Tag — sie bekommen den Kategorienamen plus ein Detail (z. B.
Betreiber oder Adresse), statt wie früher ganz unter den Tisch zu fallen. Über
**„Mehr Infos"** an einem Treffer öffnet sich ein Detail-Panel mit weiteren
Angaben (Öffnungszeiten, Kontakt, Foto/Kurztext aus Wikipedia/Wikidata …) — dasselbe
Panel erreicht man auch per Klick auf ein Objekt der Basiskarte **„OSM interaktiv"**.

:::caution[Eigenen Endpunkt empfohlen]
Die öffentliche Instanz `overpass-api.de` ist häufig überlastet (Fehler
„nicht erreichbar"/502). Für zuverlässigen Betrieb einen eigenen Overpass-Server
aufsetzen (z. B. Docker-Image `wiktorn/overpass-api` mit einem regionalen
OSM-Auszug) und dessen URL hier eintragen. Der Endpunkt muss **CORS** erlauben
(die Abfrage läuft direkt aus dem Browser).
:::

:::note[Automatisches Failover (EU)]
Tourlocate fragt die Instanzen **der Reihe nach** ab: zuerst deinen Endpunkt
(falls gesetzt), dann eingebaute öffentliche **EU-Instanzen** (`overpass-api.de`
und `overpass.private.coffee` — beide key-los, mit weltweiten Daten). Ist eine
überlastet (429/5xx) oder nicht erreichbar, wird automatisch die nächste versucht.
„Overpass nicht erreichbar" tritt dadurch kaum noch auf — ein **eigener** Server
bleibt aber die schnellste Variante und steht in der Kette an erster Stelle.
:::

## Straßenfotos & Wikipedia

- **Panoramax** (key-los, CC-BY-SA) und optional **Mapillary** (Token
  erforderlich, nur Live-Anzeige) bieten einschaltbare Kartenebenen mit
  Kamera-Markern. Unter „Straßenfotos" freischalten.
- **Wikipedia/Commons in der Nähe** ist key-los und immer verfügbar — im
  POI-Dialog Artikel/Fotos finden und als Link bzw. Bild übernehmen (mit
  Quellen-/Lizenzangabe).

Welche optionalen **Basiskarten** (Topo, Satellit) der Editor anbietet, legst du
ebenfalls im Abschnitt „Dienste/Integrationen" fest.
