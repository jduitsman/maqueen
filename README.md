# AI-robot met de Maqueen Plus V2.1

Lespakket voor de brugklas: leerlingen trainen een eigen beeldherkenningsmodel in Teachable Machine
en laten daarmee een Maqueen Plus V2.1 rijden.

**AI-afstandsbediening (koppelpagina):** https://jduitsman.github.io/maqueen/
**Digitaal leerlingenboekje (knoppen per les):** https://jduitsman.github.io/maqueen/digitaal/
Gebruik Chrome of Edge op een laptop of Chromebook. De pagina kan als app worden geïnstalleerd.

## Inhoud
- `index.html`, `manifest.json`, `sw.js`, `icons/`: de koppelpagina als webapp (PWA)
- `digitaal/`: het leerlingenboekje als webpagina met een knop per les, invulvelden en vinkjes die in de browser bewaard blijven
- `lespakket/AI-robot-leerlingenboekje.pdf`: leerlingenboekje (5 lessen, 42 bladzijden). Les 6 (camera) staat bewaard in `lespakket/bron/archief-les6/`
- `lespakket/AI-robot-docentenhandleiding.pdf`: docentenhandleiding (bevat antwoorden)
- `kaarten/een-set/`: de vier pijlkaarten (vooruit groen, links blauw, rechts geel, stop rood). Print `pijlkaarten-een-set-A4.pdf`, één A4 per team.
- `kaarten/achtergronden/` en `kaarten/pijlkaarten-kleur-A4.pdf`: elke kaart in zes kleuren, als het model te veel op kleur let
- `kaarten/wit/`: de kaarten met een witte achtergrond
- `lespakket/bron/`: de HTML-bronbestanden en afbeeldingen van beide documenten

## Aanpassen
- Wijzig `index.html` en push. GitHub Pages zet de nieuwe versie na ongeveer een minuut online.
- Verhoog bij een grote wijziging het getal in `sw.js` (`ai-afstandsbediening-v1` wordt `v2`).
- Digitale versie opnieuw maken na een wijziging in het boekje: `python3 lespakket/bron/maak-digitaal.py` (draai in de projectmap met `bron/`).
- PDF maken: open een bestand uit `lespakket/bron/` in Chrome en kies Afdrukken, Opslaan als PDF
  (of Chrome headless met `--print-to-pdf --no-pdf-header-footer`).
- Lokaal testen: `python3 -m http.server 8000` in deze map en open http://localhost:8000.

## Goed om te weten
- De pagina haalt twee scripts op van cdn.jsdelivr.net en het model van teachablemachine.withgoogle.com.
- Er wordt niets van leerlingen opgeslagen. Camerabeelden blijven in de browser. In het digitale boekje blijven ingevulde antwoorden alleen in de browser van die leerling (localStorage).
