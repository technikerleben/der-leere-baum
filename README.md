# Der leere Baum

Ein kleines Weihnachts-Point-and-Click-Adventure (5–10 Minuten) für Handy und Computer.
Es läuft als statische Seite ohne Build-Schritt und lässt sich direkt mit Vercel veröffentlichen.

## Ordner

```text
index.html            Startseite
css/style.css         Gestaltung
js/game.js            Spiellogik, Räume, Klickflächen, Rätsel
js/texte.js           Sprechertexte, gesprochene Zeilen, Gegenstände
js/audio.js           Musik, Geräusche (im Browser erzeugt) und Wiedergabe der Stimmen
js/snow.js            Schneefall (three.js)
js/vendor/            three.js (MIT-Lizenz)
assets/img/bg/        Hintergründe
assets/img/figuren/   Stern, Nussknacker, Katze
assets/img/objekte/   Gegenstände
assets/fonts/         Schriften Alegreya und Berkshire Swash (SIL OFL), lokal statt Google Fonts
assets/audio/stimmen/ Sprachaufnahmen (Dateiname = Zeilen-ID in js/texte.js)
assets/video/         Videos (aktuell video_finale_innen.mp4)
tools/playtest.py     automatischer Durchlauf des ganzen Spiels (Playwright)
```

## Medien ergänzen

Dateien einfach unter ihrem Namen in den passenden Ordner legen. Bilder dürfen `.webp`, `.png` oder `.jpg` sein.
Fehlt ein Bild, zeigt das Spiel einen Platzhalter.
Neue Videos zusätzlich in `VIDEOS` oben in `js/game.js` eintragen, neue Sprachaufnahmen in `VOICED` in `js/texte.js`.
Alles andere erscheint als Sprechblase.

## Ton

Katzengeräusche (`assets/audio/sfx/`) und alle Stimmen sind mit ElevenLabs erzeugt. Fehlt eine Geräuschdatei, wird der Klang synthetisch erzeugt.

Musik („Stille Nacht“ und „O Tannenbaum“, beide gemeinfrei) und alle Geräusche werden mit der Web Audio API
im Browser erzeugt. Es gibt also keine Audiodateien mit Lizenzfragen.

Oben rechts lassen sich Musik, Geräusche und Stimmen getrennt an- und ausschalten.

## Adressen-Parameter

- `?von=Oma%20und%20Opa` ändert die Unterzeile im Abspann zu „wünscht Oma und Opa“ (Standard: Familie Wegemann)
- `?gruss=Frohes%20Fest!` ändert die Überschrift im Abspann
- `?debug` zeigt die Klickflächen gelb umrandet
