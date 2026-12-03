# Video's bij het AI-robot lespakket

Per les een map met:
- `lesN.mp4`: schermopname zonder geluid, 1920x1080, 25 beelden per seconde.
- `lesN.srt` en `lesN.vtt`: ondertiteling als los bestand (voor Vimeo).
- `lesN-voorleestekst.txt`: de tekst per fragment, met de starttijd in de video. Maak per fragment een geluidsbestand met de AI-stem en zet het in DaVinci op die starttijd.
- `lesN-alleen-tekst.txt`: dezelfde tekst zonder tijden.
- `lesN-tijdlijst.csv`: alle fragmenten met start en geschatte eindtijd.

De ruimte per fragment is gemeten met een Nederlandse computerstem (macOS, Xander) plus 18% en 0,8 seconde. Is jouw stem langzamer, schuif het fragment dan iets op of rek het beeld.

Goed om te weten
- De opnames zijn gemaakt met een geautomatiseerde Chrome: echte MakeCode, echte Teachable Machine en de echte AI-afstandsbediening.
- De camera is nagebootst met een getekend gezicht en de pijlkaarten. Er staat dus geen echte leerling in beeld.
- Les 2: het model wordt in de video niet echt geüpload. De knop Upload mijn model wordt aangewezen, er wordt niet op geklikt.
- Les 3: de USB-verbinding met de micro:bit is nagebootst. Het venster "Dit zie je op de micro:bit" is een hulpje voor de video en staat niet op de echte pagina. Het model komt uit `opname-scripts/model/` en is niet online gezet.
- De wachttijd tijdens het trainen (les 2) is uit de video geknipt.

`opname-scripts/` bevat de scripts waarmee de video's zijn gemaakt (Node, Chrome en een klein Swift-programma voor de mp4).
