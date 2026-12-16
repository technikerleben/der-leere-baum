# Der leere Baum

Ein kleines Weihnachts-Point-and-Click-Adventure (5–10 Minuten) für Handy und Computer.
Es läuft als statische Seite ohne Build-Schritt und lässt sich direkt mit Vercel veröffentlichen.

## Ordner

```text
index.html            Startseite
css/style.css         Gestaltung
js/game.js            Spiellogik, Räume, Texte, Dialoge
js/audio.js           Musik und Geräusche (im Browser erzeugt, keine Dateien)
js/snow.js            Schneefall (three.js)
js/vendor/            three.js (MIT-Lizenz)
assets/img/bg/        Hintergründe
assets/img/figuren/   Stern, Nussknacker, Katze
assets/img/objekte/   Gegenstände
assets/audio/stimmen/ optionale Sprachaufnahmen (z. B. stern_intro.mp3)
assets/video/         optionale Videos (video_intro.mp4, video_finale_innen.mp4, video_finale_aussen.mp4)
```

## Medien ergänzen

Dateien einfach unter ihrem Namen in den passenden Ordner legen. Bilder dürfen `.webp`, `.png` oder `.jpg` sein.
Fehlt ein Bild, zeigt das Spiel einen Platzhalter. Fehlt ein Video, gibt es eine Kamerafahrt über das Standbild.
Fehlt eine Sprachaufnahme, liest der Browser den Text vor (Sprachausgabe des Geräts), der Text steht immer zusätzlich im Bild.

## Ton

Musik („Stille Nacht“ und „O Tannenbaum“, beide gemeinfrei) und alle Geräusche werden mit der Web Audio API
im Browser erzeugt. Es gibt also keine Audiodateien mit Lizenzfragen.

## Adressen-Parameter

- `?von=Christoph` ändert die Unterzeile im Abspann zu „Liebe Grüße von Christoph“
- `?gruss=Frohes%20Fest!` ändert die Überschrift im Abspann
- `?debug` zeigt die Klickflächen gelb umrandet
