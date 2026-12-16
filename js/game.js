// Der leere Baum – ein kleines Weihnachts-Point-and-Click-Adventure
import { initAudio, setMusic, setSfx, setVoice, startMusic, fire, musicBox, sfx, duckMusic, loadVoice, playVoice, stopVoiceAudio } from './audio.js';

// ================= Einstellungen =================
const params = new URLSearchParams(location.search);
const CONFIG = {
  gruss: params.get('gruss') || 'Frohe Weihnachten!',
  unterzeile: params.get('von') ? `Liebe Grüße von ${params.get('von')}` : 'Danke fürs Schmücken!',
};
const W = 1672, H = 941;
if (params.has('debug')) document.body.classList.add('debug');

// ================= Bilder laden =================
// Jedes Bild wird als .webp, .png oder .jpg gesucht. Fehlt es, erscheint ein Platzhalter.
const EXT = ['webp', 'png', 'jpg'];
const folder = (n) => /^(bg_|closeup_|haus_)/.test(n) ? 'bg' : /^(stern_|nussknacker_|katze_)/.test(n) ? 'figuren' : 'objekte';
const imgCache = new Map();
function loadImg(name) {
  if (imgCache.has(name)) return imgCache.get(name);
  const p = new Promise((res) => {
    let i = 0; const img = new Image();
    const tryNext = () => { if (i >= EXT.length) return res(null); img.src = `assets/img/${folder(name)}/${name}.${EXT[i++]}`; };
    img.onload = () => res(img.src); img.onerror = tryNext; tryNext();
  });
  imgCache.set(name, p); return p;
}
async function loadFirst(names) {
  for (const n of [].concat(names)) { const s = await loadImg(n); if (s) return s; }
  return null;
}

// ================= Sprechertexte =================
const NAMES = { funkel: 'Funkel', nk: 'Hauptmann von Knackwitz', me: '' };
const LINES = {
  stern_intro: ['funkel', '[verzweifelt] Oh nein, oh nein, oh nein! Es ist Heiligabend – und sieh dir diesen Baum an! Kahl! Nackt! Ich bin der einzige Schmuck hier oben. [seufzt] Die Glocke, die Glaskugel, der Strohstern und der Zapfen … alle verschwunden! Bitte hilf mir, sie zu finden. Und wenn du nicht weiterweißt: Tipp mich einfach an.'],
  stern_leerlauf: ['funkel', '[flüstert] Psst. Ich bin noch hier oben. Nur falls du einen Tipp brauchst.'],
  stern_tipp_glocke_1: ['funkel', 'Die Katze liegt da aber sehr gemütlich. Auffällig gemütlich. Liegt sie vielleicht auf etwas Glänzendem?'],
  stern_tipp_glocke_2: ['funkel', 'Katzen kann man nicht wegschieben. Das weiß jeder. Aber sie rennen allem hinterher, was rollt.'],
  stern_tipp_glocke_3: ['funkel', 'Im Nähkorb neben dem Sessel liegt ein Wollknäuel. Wirf es der Katze hin!'],
  stern_tipp_kugel_1: ['funkel', 'Oben auf dem Schrank funkelt etwas! [seufzt] Leider viel zu hoch für dich.'],
  stern_tipp_kugel_2: ['funkel', 'Du brauchst etwas Langes. Mit einem Haken vorne dran. Schau dich mal im Flur um.'],
  stern_tipp_kugel_3: ['funkel', 'Bieg den Kleiderbügel von der Garderobe auf und befestige ihn am Besen aus der Abstellkammer.'],
  stern_tipp_strohstern_1: ['funkel', 'Hast du die Spieluhr mal geschüttelt? Da klappert was drin!'],
  stern_tipp_strohstern_2: ['funkel', 'Ohne Kurbel spielt sie nicht – und ohne Musik geht sie nicht auf. Wer hier im Raum hält sich eigentlich für etwas Besseres?'],
  stern_tipp_strohstern_3: ['funkel', 'Der Nussknacker auf dem Kamin hat die Kurbel. Er ist furchtbar eitel. Sieh dir mal seinen Bart ganz genau an …'],
  stern_tipp_zapfen_1: ['funkel', 'Vorhin hat es unter dem Sofa geklonkt. Ganz deutlich: Klonk.'],
  stern_tipp_zapfen_2: ['funkel', 'Unter dem Sofa ist es dunkel wie im Kohlenkeller. Ein bisschen Licht wäre gut.'],
  stern_tipp_zapfen_3: ['funkel', 'Die Taschenlampe in der Abstellkammer braucht Batterien. Und wer schaut an Heiligabend schon fern?'],
  stern_tipp_aufhaengen: ['funkel', 'Du hast etwas Schönes in der Tasche! Häng es an den Baum, los, los!'],
  stern_glocke: ['funkel', '[begeistert] Klingeling! Hörst du das? Das ist keine Glocke, das ist Musik!'],
  stern_glaskugel: ['funkel', 'Meine Glaskugel! Ich kann mich darin spiegeln. [kichert] Ich sehe fantastisch aus.'],
  stern_strohstern: ['funkel', 'Oh – ein Kollege! Na gut, ein kleiner Kollege. Aus Stroh. Aber herzlich willkommen!'],
  stern_zapfen: ['funkel', 'Der Zapfen! Ein bisschen staubig, aber das macht nichts. Wir sind ja unter uns.'],
  stern_noch_drei: ['funkel', 'Noch drei!'],
  stern_noch_zwei: ['funkel', 'Noch zwei! Wir schaffen das!'],
  stern_noch_einer: ['funkel', '[aufgeregt] Nur noch einer! Ich halte das kaum aus!'],
  stern_finale: ['funkel', '[aufgeregt] Alle da! Alle, alle da! Achtung … Licht … an!'],
  stern_abschied: ['funkel', '[gerührt] Frohe Weihnachten! Und danke. Ohne dich wäre ich heute der traurigste Stern der Welt gewesen.'],
  nk_begruessung: ['nk', '[streng] Halt! Wer wagt es, sich dem Kaminsims zu nähern? Ich bin Hauptmann Kasimir von Knackwitz. Wächter des Kamins. Held der Holzschnitzkunst. Sie dürfen jetzt staunen.'],
  nk_kurbel: ['nk', 'Eine Kurbel? [hüstelt] Vielleicht. Vielleicht auch nicht. Ein Hauptmann händigt seine Schätze nicht an jeden dahergelaufenen Besucher aus. Man müsste sich … meiner schon würdig erweisen.'],
  nk_wache: ['nk', 'Ich wache. Seit dreiundvierzig Jahren. Ohne Urlaub. Ohne Dank. [schnaubt] Ohne auch nur ein einziges Kompliment.'],
  nk_tschuess: ['nk', '[seufzt] Ja, ja. Gehen Sie nur. Alle gehen immer.'],
  nk_hut: ['nk', 'Hut? HUT?! Das ist ein Tschako! Paradeausführung! [schnaubt] Banause.'],
  nk_holzklotz: ['nk', '[empört] Unerhört! Wache! Wache! … [Pause] Ach so. Ich bin ja die Wache.'],
  nk_haus: ['nk', 'Im ganzen Haus? [seufzt] Ich bin der EINZIGE Nussknacker im ganzen Haus. Das ist kein Kompliment, das ist Statistik.'],
  nk_schnurrbart: ['nk', '[gerührt] Sie … Sie haben es bemerkt. Niemand bemerkt je den Schnurrbart. Dreiundvierzig Jahre Pflege! Jeden Morgen gebürstet, jeden Abend gezwirbelt … [räuspert sich] Nun gut. Hier. Nehmen Sie die Kurbel. Und erzählen Sie allen vom Schnurrbart.'],
  nk_danach: ['nk', 'Der Schnurrbart lässt Sie herzlich grüßen.'],
  nk_nein: ['nk', 'Nehmen Sie das sofort weg. Ich bin im Dienst!'],
  nk_strumpf: ['nk', '[verblüfft] Ein Strumpf? Am Kaminsims? … [räuspert sich] Nun. Das ist … korrekt. Sehr korrekt. Das hat seit dreiundvierzig Jahren niemand mehr gemacht. Respekt.'],
  stern_strumpf: ['funkel', 'Ein Strumpf am Kamin! Das hat hier noch keiner entdeckt. Du bist ja ein richtiger Profi!'],
  stern_schwindel_1: ['funkel', 'Hui! Hör auf! Mir wird ganz schwindelig … Dreht sich die Welt, oder bin das ich?'],
  stern_schwindel_2: ['funkel', 'Nicht schon wieder! Ich bin ein Christbaumstern, kein Karussell!'],
};

// Nur diese Zeilen werden gesprochen (Aufnahme oder Gerätestimme). Alles andere erscheint als Sprechblase.
const VOICED = new Set([
  'stern_intro', 'stern_finale', 'stern_abschied',
  'stern_glocke', 'stern_glaskugel', 'stern_strohstern', 'stern_zapfen', 'stern_noch_drei', 'stern_noch_zwei', 'stern_noch_einer',
  'nk_begruessung', 'nk_schnurrbart', 'nk_kurbel', 'nk_wache', 'nk_tschuess', 'nk_hut', 'nk_holzklotz', 'nk_haus', 'nk_danach', 'nk_nein', 'nk_strumpf',
]);

// ================= Gegenstände =================
const ITEMS = {
  wollknaeuel: { name: 'Wollknäuel', emoji: '🧶', look: 'Ein rotes Wollknäuel. Rollt gern weg. Katzen finden das unwiderstehlich.' },
  kleiderbuegel: { name: 'Kleiderbügel', emoji: '🪝', look: 'Ein Drahtbügel. Schon ziemlich verbogen. Noch ein bisschen mehr fällt nicht auf.' },
  kleiderbuegel_haken: { name: 'Drahthaken', emoji: '🪝', look: 'Ein langer Draht mit Haken. Fast schon eine Angel. Nur viel zu kurz.' },
  besen: { name: 'Besen', emoji: '🧹', look: 'Ein alter Besen. Lang. Sehr lang. Lang genug für etwas Hohes?' },
  besen_haken: { name: 'Hakenbesen', emoji: '🧹', look: 'Mein Meisterwerk: der Hakenbesen. Patent angemeldet.' },
  kurbel: { name: 'Kurbel', emoji: '🔑', look: 'Eine kleine Messingkurbel. Passt bestimmt in etwas Kleines, Musikalisches.' },
  fernbedienung: { name: 'Fernbedienung', emoji: '📺', look: 'Die Fernbedienung. Hinten ist ein Batteriefach.' },
  batterien: { name: 'Batterien', emoji: '🔋', look: 'Zwei Batterien. Noch voll. Hoffentlich.' },
  taschenlampe: { name: 'Taschenlampe (leer)', emoji: '🔦', look: 'Eine Taschenlampe. Ich drücke den Schalter. Nichts. Keine Batterien drin.' },
  taschenlampe_an: { name: 'Taschenlampe', emoji: '🔦', img: 'taschenlampe', look: 'Die Taschenlampe leuchtet! Ich bin bereit für dunkle Ecken.' },
  glocke: { name: 'Glocke', emoji: '🔔', look: 'Die goldene Glocke! Die gehört an den Baum.' },
  glaskugel: { name: 'Glaskugel', emoji: '🔴', look: 'Die rote Glaskugel. Ganz heil geblieben! Ab an den Baum damit.' },
  strohstern: { name: 'Strohstern', emoji: '✴️', look: 'Ein Strohstern. Leicht wie eine Feder. Der gehört an den Baum.' },
  socke: { name: 'Strumpf', emoji: '🧦', look: 'Ein langer, gestreifter Strumpf. Viel zu groß für einen Fuß. Genau richtig für einen Kamin.' },
  zapfen: { name: 'Zapfen', emoji: '🌲', look: 'Ein gläserner Zapfen. Etwas staubig, aber er glänzt noch.' },
};
const ORNAMENTS = ['glocke', 'glaskugel', 'strohstern', 'zapfen'];
const ORN_POS = {
  zapfen: { x: 548, y: 250, w: 46 },
  glocke: { x: 425, y: 330, w: 60 },
  glaskugel: { x: 538, y: 440, w: 62 },
  strohstern: { x: 405, y: 515, w: 74 },
};

// ================= Spielzustand =================
const S = {
  scene: 'titel', inv: [], sel: null, hung: [], busy: false, talking: false,
  sternFace: 'traurig', nkFace: 'neutral', pop: new Set(), newItem: null,
  hint: { glocke: 0, kugel: 0, strohstern: 0, zapfen: 0 },
  f: {}, voice: true,
};
const has = (i) => S.inv.includes(i);
if (params.has('debug')) window.__S = S;

// ================= DOM & Skalierung =================
const $ = (s) => document.querySelector(s);
const stage = $('#stage'), sceneEl = $('#scene'), layer = $('#layer');
const sayEl = $('#say'), menuEl = $('#menu'), choicesEl = $('#choices'), labelEl = $('#label');
const invItems = $('#invItems'), invActions = $('#invActions'), darkEl = $('#dark');
let scale = 1;
function fit() {
  scale = Math.min(innerWidth / W, innerHeight / H);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
addEventListener('resize', fit); fit();
function toBase(ev) {
  const r = stage.getBoundingClientRect();
  return { x: (ev.clientX - r.left) / scale, y: (ev.clientY - r.top) / scale };
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (a) => a[Math.floor(Math.random() * a.length)];

// ================= Sprechen =================
let skipFn = null, curAudio = null, skipAt = 0;
const justSkipped = () => Date.now() - skipAt < 450;
const missingVoice = new Set();
let deVoice = null;
function pickVoice() {
  const vs = window.speechSynthesis?.getVoices() || [];
  deVoice = vs.find((v) => /^de[-_]DE/i.test(v.lang)) || vs.find((v) => v.lang?.startsWith('de')) || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

function stopVoice() {
  stopVoiceAudio();
  if (curAudio) { curAudio.pause(); curAudio = null; }
  if (window.speechSynthesis) speechSynthesis.cancel();
}
function playVoiceFile(id) {
  return new Promise((res) => {
    if (!id || missingVoice.has(id)) return res('fail');
    const a = new Audio(`assets/audio/stimmen/${id}.mp3`);
    let started = false;
    a.oncanplaythrough = () => { if (started) return; started = true; curAudio = a; a.play().catch(() => res('fail')); };
    a.onended = () => res('done');
    a.onerror = () => { missingVoice.add(id); res('fail'); };
    setTimeout(() => { if (!started) { missingVoice.add(id); res('fail'); } }, 2500);
  });
}
function speakTTS(text, who) {
  return new Promise((res) => {
    if (!window.speechSynthesis) return res('fail');
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; if (deVoice) u.voice = deVoice;
    if (who === 'funkel') { u.pitch = 1.7; u.rate = 1.08; } else { u.pitch = 0.45; u.rate = 0.88; }
    u.onend = () => res('done'); u.onerror = () => res('fail');
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    setTimeout(() => res('done'), Math.max(4000, text.length * 110)); // falls onend nie kommt
  });
}
async function voice(id, text, who) {
  if (!S.voice || who === 'me' || !VOICED.has(id)) return 'off';
  const buf = await Promise.race([loadVoice(id), wait(8000).then(() => null)]);
  if (buf) return playVoice(buf);
  return speakTTS(text, who);
}
async function say(who, text, id) {
  hideMenu();
  const clean = text.replace(/\[[^\]]*\]\s*/g, '');
  // Sprechblase am Sprecher, wenn er im Bild ist
  const bubble = S.scene === 'wohnzimmer' && !document.body.classList.contains('hide-ui') && (who === 'funkel' || who === 'nk');
  sayEl.className = who + (bubble ? ' bubble ' + who + '-pos' : '');
  sayEl.querySelector('b').textContent = NAMES[who] || '';
  sayEl.querySelector('span').textContent = clean;
  sayEl.style.display = 'block';
  S.talking = true;
  if (who !== 'me') duckMusic(true);
  await new Promise((resolve) => {
    let done = false;
    const finish = () => { if (done) return; done = true; stopVoice(); resolve(); };
    skipFn = finish;
    const t0 = Date.now(), minT = Math.max(2000, clean.length * 65);
    voice(id, clean, who).then((r) => {
      const rest = r === 'done' ? 350 : Math.max(0, minT - (Date.now() - t0));
      setTimeout(finish, rest);
    });
  });
  if (who !== 'me') duckMusic(false);
  sayEl.style.display = 'none'; S.talking = false; skipFn = null;
}
const me = (t) => say('me', t);
const line = (id) => say(LINES[id][0], LINES[id][1], id);
async function nk(id, face = 'neutral') { S.nkFace = face; render(); await line(id); }

// Klick überspringt laufenden Text
stage.addEventListener('pointerdown', (e) => {
  if (S.talking && skipFn && !e.target.closest('#hud')) { e.stopPropagation(); e.preventDefault(); skipAt = Date.now(); skipFn(); }
}, true);

// ================= Szenen =================
const SCENES = {
  wohnzimmer: {
    bg: 'bg_wohnzimmer',
    rects: [
      ['kamin', 0, 350, 330, 340], ['baum', 330, 100, 300, 545], ['fenster', 690, 110, 300, 320],
      ['kommode', 645, 470, 200, 165], ['sofa', 840, 435, 385, 170], ['unter_sofa', 860, 600, 340, 55],
      ['couchtisch', 720, 650, 400, 140], ['lampe', 1120, 230, 140, 440], ['schrank', 1215, 170, 220, 440],
      ['sessel', 1235, 440, 190, 320], ['naehkorb', 1355, 615, 160, 140], ['teppich', 120, 690, 570, 170],
      ['tuer_flur', 1490, 130, 182, 620],
    ],
    sprites: () => [
      { hs: 'nussknacker', img: ['nussknacker_' + S.nkFace, 'nussknacker_neutral'], x: 168, y: 344, h: 195, emoji: '💂' },
      S.f.strumpf && { hs: 'strumpf', id: 'strumpf', img: 'socke', x: 268, y: 352, h: 150, emoji: '🧦', top: true },
      { hs: 'stern', img: ['stern_' + S.sternFace, 'stern_normal'], x: 482, y: 124, w: 122, emoji: '⭐', cls: 'stern' },
      ...S.hung.map((o) => ({ hs: 'baum', id: 'orn_' + o, img: o, ...ORN_POS[o], emoji: ITEMS[o].emoji, top: true })),
      S.f.spieluhrOffen
        ? { hs: 'spieluhr', img: ['spieluhr_offen', 'spieluhr_zu'], x: 745, y: 468, w: 125, emoji: '🎶' }
        : { hs: 'spieluhr', id: 'spieluhr', img: 'spieluhr_zu', x: 745, y: 468, w: 125, emoji: '🎁' },
      S.f.spieluhrOffen && !S.f.strohstern && { hs: 'strohstern_box', id: 'strohstern_box', img: 'strohstern', x: 745, y: 440, w: 64, emoji: '✴️' },
      !S.f.fernbedienung && { hs: 'fernbedienung', img: 'fernbedienung', x: 940, y: 672, w: 100, emoji: '📺' },
      !S.f.kugel && { hs: 'kugel_oben', img: 'glaskugel', x: 1300, y: 172, w: 64, emoji: '🔴' },
      S.f.katzeRennt && { hs: 'katze', img: ['katze_rennend', 'katze_schlafend_glocke'], x: 405, y: 805, w: 240, emoji: '🐈', cls: 'run' },
      !S.f.katzeWeg && !S.f.katzeRennt && { hs: 'katze', img: 'katze_schlafend_glocke', x: 405, y: 805, w: 240, emoji: '🐈' },
      S.f.katzeWeg && { hs: 'katze2', id: 'katze2', img: ['katze_spielt', 'katze_schlafend_glocke'], x: 225, y: 812, w: 190, emoji: '🐈' },
      S.f.katzeWeg && !S.f.glocke && { hs: 'glocke_boden', id: 'glocke_boden', img: 'glocke', x: 405, y: 790, w: 64, emoji: '🔔' },
    ],
  },
  flur: {
    bg: 'bg_flur',
    rects: [
      ['tuer_wohnzimmer', 0, 40, 330, 790], ['laeufer', 230, 780, 1250, 140], ['wandlampe', 350, 100, 160, 170],
      ['bild', 525, 100, 230, 240], ['tischchen', 360, 500, 250, 250], ['vase', 405, 340, 110, 150],
      ['dose', 500, 460, 85, 60], ['garderobe', 780, 180, 420, 80], ['mantel', 730, 240, 225, 390],
      ['schal', 940, 225, 115, 340], ['kammer', 1235, 90, 300, 660], ['glaeser', 1275, 100, 250, 200],
      ['kisten', 1275, 465, 255, 95], ['kammertuer', 1530, 20, 142, 850],
    ],
    sprites: () => [
      !S.f.buegel && { hs: 'buegel', img: 'kleiderbuegel', x: 1112, y: 212, w: 125, emoji: '🪝', top: true },
      !S.f.besen && { hs: 'besen_hs', img: 'besen', x: 1305, y: 742, h: 400, emoji: '🧹' },
      !S.f.lampe && { hs: 'lampe_hs', img: 'taschenlampe', x: 1405, y: 444, w: 150, emoji: '🔦' },
    ],
  },
  sofa: {
    bg: 'closeup_sofa', bgAlt: () => S.f.socke ? 'closeup_sofa_leer' : null, back: 'wohnzimmer',
    rects: [
      ['sofaunten', 0, 0, 1672, 330], ['socke', 1160, 335, 350, 190], ['papier', 95, 490, 215, 150],
      ['knopf', 1370, 655, 100, 65], ['staub', 185, 415, 140, 75], ['staub', 1090, 390, 110, 60],
      ['staub', 1430, 505, 140, 80], ['staub', 0, 690, 170, 90], ['staub', 1460, 640, 190, 110],
    ],
    sprites: () => [!S.f.zapfen && { hs: 'zapfen_hs', img: 'zapfen', x: 830, y: 640, w: 100, emoji: '🌲' }],
  },
};

// ================= Hotspots =================
const DEFAULTS = {
  look: ['Nichts Besonderes.', 'Sieht ganz normal aus.'],
  take: ['Das bleibt lieber, wo es ist.', 'Das brauche ich nicht.', 'Nö.'],
  use: ['Ich wüsste nicht, wie.', 'Da passiert nichts.'],
  item: ['Das bringt nichts.', 'Das funktioniert so nicht.', 'Nein, das passt nicht zusammen.'],
};
const HS = {
  // --- Wohnzimmer ---
  kamin: { name: 'Kamin', look: () => S.f.strumpf ? 'Ein knisterndes Kaminfeuer. Am Sims hängt jetzt ein Strumpf. Wie es sich gehört.' : 'Ein knisterndes Kaminfeuer. Gemütlich. Und heiß – meine Finger bleiben bei mir. Am Sims fehlt irgendwas …', take: 'Autsch. Nein.', use: 'Mir ist schon warm genug.',
    item: (i) => i === 'socke' ? hangStocking() : i === 'wollknaeuel' ? 'Die Wolle verbrennen? Niemals! Die hat noch eine Aufgabe.' : null },
  strumpf: { name: 'Strumpf', look: 'Ein Strumpf am Kaminsims. Vielleicht ist morgen früh etwas drin.', take: 'Der bleibt hängen. Das ist Tradition.' },
  baum: { name: 'Weihnachtsbaum',
    look: () => S.hung.length ? `Schon ${S.hung.length} von 4 Schmuckstücken hängen dran. Es wird!` : 'Ein Weihnachtsbaum ganz ohne Schmuck. Wie eine Geschichte ohne Ende.',
    take: 'Den ganzen Baum? Der passt nicht in meine Tasche.', use: 'Zum Schmücken brauche ich erst mal Schmuck. Logisch.',
    item: (i) => ORNAMENTS.includes(i) ? hang(i) : 'Das ist kein Christbaumschmuck. Auch wenn es kreativ wäre.' },
  stern: { name: 'Funkel', look: 'Funkel, der Stern an der Spitze. Er ist der einzige Schmuck am Baum und sehr unglücklich darüber.',
    take: 'Funkel bleibt da oben. Da gehört er hin.', use: () => hint(), talk: () => hint(),
    item: (i) => ORNAMENTS.includes(i) ? hang(i) : 'Funkel schaut mich verwirrt an.' },
  nussknacker: { name: 'Nussknacker', look: 'Ein Nussknacker in Paradeuniform. Er schaut auf mich herab. Wörtlich.',
    take: 'Lieber nicht. Er hat sehr kräftige Zähne.', use: () => talkNK(), talk: () => talkNK(), item: (i) => i === 'socke' ? hangStocking() : nk('nk_nein', 'empoert').then(() => { S.nkFace = 'neutral'; render(); }) },
  fenster: { name: 'Fenster', look: 'Draußen schneit es dicke Flocken. Perfektes Wetter, um drinnen Rätsel zu lösen.', take: 'Das Fenster bleibt, wo es ist.', use: 'Aufmachen? Dann wird es kalt, und Funkel bekommt Schnupfen.' },
  kommode: { name: 'Kommode', look: 'Eine alte Kommode mit Messingknöpfen.', take: 'Viel zu schwer.', use: 'Ich wühle in den Schubladen. Tischdecken, Kerzenstummel und ein kaputtes Gummiband. Nichts Brauchbares.' },
  spieluhr: { name: 'Spieluhr',
    look: () => !S.f.spieluhrOffen ? 'Eine Spieluhr mit Winterbild auf dem Deckel. Seitlich ist ein Loch für eine Kurbel. Die Kurbel selbst fehlt.'
      : !S.f.strohstern ? 'Die Spieluhr ist offen. Drin liegt ein Strohstern!' : 'Eine hübsche Spieluhr. Leer, aber hübsch.',
    take: async () => {
      if (S.f.spieluhrOffen) return S.f.strohstern ? 'Die bleibt auf der Kommode.' : takeStrohstern();
      wobble('spieluhr'); sfx.click(); await wait(150); sfx.click(); await wait(150); sfx.click();
      return 'Ich schüttle sie. Klapper, klapper. Da ist etwas drin! Aber der Deckel klemmt.';
    },
    use: async () => {
      if (!S.f.spieluhrOffen) return 'Ohne Kurbel lässt sie sich nicht aufziehen. Und der Deckel geht nicht auf.';
      sfx.ratchet(); await wait(1100); await wait(musicBox() * 1000); return 'Schöne Melodie.';
    },
    item: (i) => i === 'kurbel' ? openMusicBox() : null },
  strohstern_box: { name: 'Strohstern', look: 'Ein Strohstern! Der gehört an den Baum.', take: () => takeStrohstern(), use: () => takeStrohstern() },
  sofa: { name: 'Sofa', look: 'Ein grünes Sofa. Sieht sehr bequem aus. Darunter ist es auffällig dunkel.', take: 'Das Sofa? Ich habe keinen Möbelwagen dabei.', use: 'Ich lasse mich kurz in die Polster fallen. Herrlich. Aber der Baum wartet.' },
  unter_sofa: { name: 'Unter dem Sofa',
    look: () => S.f.zapfen ? 'Da unten ist nur noch Staub.' : 'Unter dem Sofa ist es stockdunkel. Ich glaube, da hat vorhin etwas geklonkt.',
    take: () => underSofa(), use: () => underSofa(),
    item: (i) => i === 'taschenlampe_an' ? goTo('sofa') : i === 'taschenlampe' ? 'Mit einer leeren Taschenlampe sehe ich da genauso wenig.'
      : (i === 'besen' || i === 'besen_haken') ? 'Ich stochere mit dem Besen herum. Es klonkt, aber es kommt nichts raus. Ich muss sehen, was da liegt.' : null },
  couchtisch: { name: 'Couchtisch', look: 'Ein Couchtisch. Ohne Untersetzer. Wer benutzt heute noch Untersetzer?', take: 'Zu sperrig.' },
  fernbedienung: { name: 'Fernbedienung', look: 'Die Fernbedienung. Heute Abend wird nicht ferngesehen, heute wird geschmückt.', take: () => pick('fernbedienung', 'fernbedienung'), use: 'Klick. Der Fernseher ist woanders. Hier passiert nichts.' },
  lampe: { name: 'Stehlampe', look: 'Eine Stehlampe mit Fransen. Sehr stilvoll. Sehr Siebziger.', take: 'Die ist hier festgewachsen. Glaube ich.', use: async () => { sfx.click(); await wait(300); sfx.click(); return 'Klick. Klick. Ich lasse sie lieber an.'; } },
  schrank: { name: 'Schrank',
    look: () => S.f.kugel ? 'Ein hoher Kleiderschrank. Oben ist jetzt nur noch Staub.' : 'Ein hoher Kleiderschrank. Oben drauf funkelt etwas Rotes!',
    take: () => S.f.kugel ? 'Zu schwer.' : 'Ich strecke mich, so weit ich kann. Keine Chance. Viel zu hoch.',
    use: 'Ich öffne den Schrank. Mäntel, Pullover, ein Hut. Kein Schmuck. Ich mache ihn wieder zu.',
    item: (i) => schrankItem(i) },
  kugel_oben: { name: 'Glaskugel', look: 'Eine rote Glaskugel! Ganz oben auf dem Schrank. Viel zu hoch für mich.', take: 'Ich springe. Ich strecke mich. Ich springe noch mal. Nein. Zu hoch.', use: 'Da komme ich nicht ran.', item: (i) => schrankItem(i) },
  sessel: { name: 'Ohrensessel', look: 'Ein Ohrensessel. Er riecht nach Büchern und Mittagsschlaf.', take: 'Zu schwer.', use: 'Ich setze mich kurz … Nein! Keine Zeit. Der Baum!' },
  naehkorb: { name: 'Nähkorb',
    look: () => 'Ein Nähkorb voller Garn, Nadeln und Knöpfe.' + (S.f.wolle ? '' : ' Obenauf liegt ein rotes Wollknäuel.'),
    take: () => S.f.wolle ? 'Den Rest lasse ich drin. Nadeln in der Hosentasche sind keine gute Idee.' : pick('wollknaeuel', 'wolle', 'Ein Wollknäuel. Kann man immer gebrauchen.'),
    use: () => HS.naehkorb.take() },
  teppich: { name: 'Teppich', look: () => S.f.katzeWeg ? 'Ein runder Flickenteppich.' : 'Ein runder Flickenteppich. Sehr gemütlich, findet auch die Katze.', take: 'Da müsste erst mal alles runter.' },
  katze: { name: 'Katze', look: 'Eine Katze schläft auf dem Teppich. Zwischen ihren Pfoten glänzt etwas Goldenes!',
    take: async () => { sfx.hiss(); wobble('katze'); return 'Die Katze faucht. Verstanden: kein Anfassen.'; },
    use: async () => { sfx.hiss(); return 'Ich will sie sanft wegschieben. Sie faucht. Sie hat gewonnen.'; },
    talk: async () => { sfx.purr(); return 'Miez, miez? Sie schnurrt im Schlaf, bewegt sich aber keinen Millimeter.'; },
    item: (i) => i === 'wollknaeuel' ? catRun() : 'Die Katze ist nicht interessiert. Sie schläft lieber.' },
  katze2: { name: 'Katze', look: 'Die Katze hat jetzt das Wollknäuel. Wir sind beide glücklich.', take: 'Sie ist beschäftigt. Sehr beschäftigt.',
    talk: async () => { sfx.meow(); return 'Miau, sagt sie. Ich glaube, das heißt Danke.'; } },
  glocke_boden: { name: 'Glocke', look: 'Die goldene Glocke! Endlich frei.', take: () => pick('glocke', 'glocke'), use: () => pick('glocke', 'glocke') },
  tuer_flur: { name: 'Zum Flur', go: 'flur' },

  // --- Flur ---
  tuer_wohnzimmer: { name: 'Zum Wohnzimmer', go: 'wohnzimmer' },
  wandlampe: { name: 'Wandlampe', look: 'Eine Wandlampe aus Messing. Sie brummt leise. Ich brumme zurück.' },
  bild: { name: 'Gemälde', look: 'Ein gemaltes Winterdorf. Da sucht bestimmt auch gerade jemand seinen Christbaumschmuck.', take: 'Das hängt da gut.' },
  vase: { name: 'Vase', look: 'Tannenzweige in einer Messingvase. Riecht nach Wald.', take: 'Die Zweige? Der Baum hat genug eigene.' },
  dose: { name: 'Blechdose', look: 'Eine Blechdose voller Knöpfe. Wer sammelt bitte so viele Knöpfe?', take: 'Knöpfe brauche ich gerade nicht.' },
  tischchen: { name: 'Tischchen', look: 'Ein kleines Tischchen mit Spitzendeckchen. Sehr ordentlich.', use: 'Die Schublade ist leer. Fast schon verdächtig leer.' },
  garderobe: { name: 'Garderobe', look: () => S.f.buegel ? 'Die Garderobe. Ein Haken ist frei.' : 'Die Garderobe. An einem Haken hängt ein leerer Kleiderbügel.' },
  mantel: { name: 'Mantel', look: 'Ein roter Mantel mit Fellkragen. Wem der wohl gehört?', take: 'Drinnen ist es warm genug.', use: 'Ich durchsuche die Taschen. Ein Taschentuch. Benutzt. Schnell zurück damit.' },
  schal: { name: 'Schal', look: 'Ein gestreifter Schal, mindestens drei Meter lang. Da hat jemand sehr viel gestrickt.', take: 'Der Schal bleibt hier. Mir ist warm genug.' },
  buegel: { name: 'Kleiderbügel', look: 'Ein leerer Drahtbügel.', take: () => pick('kleiderbuegel', 'buegel'), use: () => pick('kleiderbuegel', 'buegel') },
  kammer: { name: 'Abstellkammer', look: 'Die Abstellkammer. Hier landet alles, was man irgendwann mal brauchen könnte.' },
  glaeser: { name: 'Regal', look: 'Alte Krüge, Kisten und Flaschen. Alles beschriftet, in einer Handschrift, die niemand lesen kann.', take: 'Da ist nichts für mich dabei.' },
  kisten: { name: 'Kisten', look: 'Kisten und Dosen. In einer liegt Geschenkpapier. Aber kein Christbaumschmuck.', use: 'Ich wühle. Geschenkpapier, Schleifen, Klebeband. Kein Schmuck.' },
  besen_hs: { name: 'Besen', look: 'Ein alter Strohbesen mit langem Stiel.', take: () => pick('besen', 'besen'), use: 'Ich fege ein bisschen. Sauberer. Aber kein Schmuck in Sicht.' },
  lampe_hs: { name: 'Taschenlampe', look: 'Eine Taschenlampe.', take: () => pick('taschenlampe', 'lampe'), use: () => pick('taschenlampe', 'lampe') },
  kammertuer: { name: 'Tür', look: 'Die Tür der Abstellkammer. Sie quietscht. Wie alle Türen in alten Häusern.' },
  laeufer: { name: 'Läufer', look: 'Ein langer Läufer. Hier wurde schon viel hin und her gelaufen. Heute auch von mir.' },

  // --- Unter dem Sofa ---
  zapfen_hs: { name: 'Zapfen', look: 'Da liegt ein gläserner Zapfen! Etwas staubig, aber heil.', take: () => pick('zapfen', 'zapfen', 'Hab ihn! Jetzt aber schnell zurück zum Baum.'), use: () => HS.zapfen_hs.take() },
  socke: { name: 'Socke',
    look: () => {
      if (S.f.socke) return 'Da lag mal ein Strumpf. Jetzt nur noch Staub.';
      S.f.sockeBlick = (S.f.sockeBlick || 0) + 1;
      if (S.f.sockeBlick === 1) return 'Eine einzelne Socke. Ihr Zwilling ist seit Jahren verschollen. Ein Rätsel für ein anderes Weihnachten.';
      S.f.sockeErkannt = true;
      return 'Moment … die ist viel zu lang für eine Socke. Das ist ein Strumpf! Ein richtiger Weihnachtsstrumpf!';
    },
    take: () => S.f.socke ? 'Da ist nichts mehr.' : S.f.sockeErkannt ? pick('socke', 'socke', 'Den Strumpf nehme ich mit. Ich weiß auch schon, wo er hingehört.') : 'Die gehört mir nicht. Hoffe ich.' },
  papier: { name: 'Zettel', look: 'Ein zerknüllter Zettel. Darauf steht: „Nicht vergessen: Batterien kaufen!“ Zu spät.', take: 'Nur Altpapier.' },
  knopf: { name: 'Knopf', look: 'Ein Knopf. Der fehlt garantiert an irgendeiner Strickjacke.', take: 'Knöpfe gibt es im Flur genug.' },
  staub: { name: 'Wollmaus', look: 'Wollmäuse. Ziemlich große Wollmäuse. Eine hat mich gerade angeguckt.', take: 'Bäh. Nein.' },
  sofaunten: { name: 'Sofa', look: 'Die Unterseite des Sofas. Fransen. Sehr viele Fransen.' },
};

// ================= Rendern =================
function spriteEl(sp) {
  const el = document.createElement('div');
  el.className = 'sprite' + (sp.top ? ' top' : '') + (sp.cls ? ' ' + sp.cls : '') + (sp.h ? ' fixh' : '');
  el.style.left = sp.x + 'px'; el.style.top = sp.y + 'px';
  if (sp.h) el.style.height = sp.h + 'px'; else el.style.width = sp.w + 'px';
  el.dataset.hs = sp.hs; el.dataset.id = sp.id || sp.hs;
  if (S.pop.has(sp.id)) el.classList.add('pop');
  loadFirst(sp.img).then((src) => {
    if (src) { const im = new Image(); im.src = src; im.draggable = false; el.appendChild(im); }
    else {
      el.classList.add('ph'); el.classList.remove('fixh');
      const sz = sp.w || Math.round(sp.h * 0.6);
      el.style.width = sz + 'px'; el.style.height = (sp.h || sz) + 'px';
      el.innerHTML = `<span>${sp.emoji || '❓'}</span><small>${[].concat(sp.img)[0]}</small>`;
    }
  });
  bindHs(el, sp.hs);
  return el;
}
function bindHs(el, id) {
  el.addEventListener('click', (e) => onHotspot(id, e));
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showLabel(id, e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') showLabel(id, e); });
  el.addEventListener('pointerleave', () => { labelEl.style.display = 'none'; });
}
function render() {
  const sc = SCENES[S.scene]; if (!sc) return;
  sceneEl.innerHTML = '';
  const bg = new Image(); bg.className = 'bg'; bg.draggable = false;
  loadFirst([sc.bgAlt?.(), sc.bg].filter(Boolean)).then((s) => { if (s) bg.src = s; });
  sceneEl.appendChild(bg);
  for (const [id, x, y, w, h] of sc.rects) {
    const d = document.createElement('div');
    d.className = 'hs' + (HS[id].go ? ' exit' : '');
    Object.assign(d.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
    bindHs(d, id); sceneEl.appendChild(d);
  }
  for (const sp of sc.sprites().filter(Boolean)) sceneEl.appendChild(spriteEl(sp));
  S.pop.clear();
  $('#btnBack').style.display = sc.back ? 'block' : 'none';
  $('#winsnow').style.display = S.scene === 'wohnzimmer' ? 'block' : 'none';
  darkEl.style.display = S.scene === 'sofa' ? 'block' : 'none';
  if (S.scene === 'sofa') drawDark();
  renderInv();
}
function renderInv() {
  invItems.innerHTML = '';
  for (const id of S.inv) {
    const it = ITEMS[id], d = document.createElement('div');
    d.className = 'item' + (S.sel === id ? ' sel' : '') + (S.newItem === id ? ' new' : '');
    d.title = it.name;
    loadImg(it.img || id).then((src) => { d.innerHTML = src ? `<img src="${src}" alt="">` : `<span class="ph">${it.emoji}</span>`; });
    d.addEventListener('click', () => onItem(id));
    d.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showLabelText(it.name, e); });
    d.addEventListener('pointerleave', () => { labelEl.style.display = 'none'; });
    invItems.appendChild(d);
  }
  S.newItem = null;
  invActions.classList.toggle('on', !!S.sel);
}
function wobble(id) {
  const el = sceneEl.querySelector(`[data-id="${id}"]`);
  if (el) { el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble'); }
}
function showLabel(id, e) {
  const n = HS[id].name;
  showLabelText(S.sel ? `${ITEMS[S.sel].name} → ${n}` : n, e);
}
function showLabelText(t, e) {
  const p = toBase(e);
  labelEl.textContent = t; labelEl.style.left = p.x + 'px'; labelEl.style.top = p.y + 'px'; labelEl.style.display = 'block';
}

// ================= Bedienung =================
async function run(fn) {
  if (S.busy) return;
  S.busy = true;
  try { await fn(); } catch (err) { console.error(err); } finally { S.busy = false; }
}
async function result(r) {
  r = await r;
  if (typeof r === 'string') await me(r);
}
function onHotspot(id, e) {
  if (S.busy || S.talking || justSkipped()) return;
  e.stopPropagation();
  if (S.scene === 'sofa' && !litAt(prevLight, toBase(e))) return; // erst hinleuchten
  const h = HS[id];
  if (id === 'stern' && !S.sel && starTapped()) return;
  if (h.go) { hideMenu(); goTo(h.go); return; }
  if (S.sel) { const it = S.sel; deselect(); run(() => useItemOn(it, id)); return; }
  showMenu(id, toBase(e));
}
function showMenu(id, p) {
  const h = HS[id];
  const verbs = [['look', 'Ansehen'], ['take', 'Nehmen'], ['use', 'Benutzen']];
  if (h.talk) verbs.push(['talk', 'Reden']);
  menuEl.innerHTML = `<h4>${h.name}</h4>`;
  for (const [v, label] of verbs) {
    const b = document.createElement('button'); b.textContent = label;
    b.addEventListener('click', (e) => { e.stopPropagation(); hideMenu(); run(() => doVerb(id, v)); });
    menuEl.appendChild(b);
  }
  menuEl.style.display = 'block';
  const mw = menuEl.offsetWidth, mh = menuEl.offsetHeight;
  menuEl.style.left = Math.max(10, Math.min(W - mw - 10, p.x + 20)) + 'px';
  menuEl.style.top = Math.max(10, Math.min(H - 140 - mh, p.y - mh / 2)) + 'px';
}
function hideMenu() { menuEl.style.display = 'none'; }
async function doVerb(id, v) {
  const h = HS[id], handler = h[v];
  if (handler === undefined) return me(rnd(DEFAULTS[v] || DEFAULTS.use));
  await result(typeof handler === 'function' ? handler() : handler);
}
// Rückgabe null = passt nicht, undefined = erledigt, Text = Kommentar
async function useItemOn(item, id) {
  const h = HS[id];
  const r = h.item ? await h.item(item) : null;
  if (r === null) { sfx.wrong(); return me(rnd(DEFAULTS.item)); }
  if (typeof r === 'string') await me(r);
}
stage.addEventListener('click', (e) => { if (!e.target.closest('#menu')) hideMenu(); });

// Inventar
function onItem(id) {
  if (S.busy || S.talking || justSkipped()) return;
  hideMenu();
  if (!S.sel) { S.sel = id; renderInv(); return; }
  if (S.sel === id) { deselect(); return; }
  const a = S.sel; deselect(); run(() => combine(a, id));
}
function deselect() { S.sel = null; renderInv(); }
invActions.addEventListener('click', (e) => {
  const a = e.target.dataset.a; if (!a || !S.sel) return;
  e.stopPropagation();
  const it = S.sel;
  if (a === 'drop') return deselect();
  deselect();
  if (a === 'look') run(() => me(ITEMS[it].look));
  if (a === 'use') run(() => useAlone(it));
});
function give(id) { S.inv.push(id); S.newItem = id; sfx.pickup(); }
function take(id) { S.inv = S.inv.filter((x) => x !== id); if (S.sel === id) S.sel = null; }
async function pick(item, flag, text) {
  S.f[flag] = true; give(item); render();
  return text || `${ITEMS[item].name} eingesteckt.`;
}

const COMBOS = {
  'besen+kleiderbuegel_haken': async () => { take('besen'); take('kleiderbuegel_haken'); sfx.combine(); give('besen_haken'); renderInv(); return 'Ich binde den Haken an den Besenstiel. Ein Hakenbesen! Patent angemeldet.'; },
  'besen+kleiderbuegel': 'Der Bügel ist noch zu krumm. Erst mal aufbiegen.',
  'batterien+taschenlampe': async () => { take('batterien'); take('taschenlampe'); sfx.click(); give('taschenlampe_an'); renderInv(); return 'Batterien rein, Klappe zu, Klick: Licht!'; },
  'fernbedienung+taschenlampe': 'Die Batterien müssen erst aus der Fernbedienung raus.',
};
async function combine(a, b) {
  const c = COMBOS[[a, b].sort().join('+')];
  if (!c) { sfx.wrong(); return me('Das passt nicht zusammen.'); }
  await result(typeof c === 'function' ? c() : c);
}
async function useAlone(it) {
  if (it === 'kleiderbuegel') { take(it); sfx.combine(); give('kleiderbuegel_haken'); renderInv(); return me('Ich biege den Bügel auf. Jetzt ist er ein langer Draht mit Haken.'); }
  if (it === 'fernbedienung') { take(it); sfx.click(); give('batterien'); renderInv(); return me('Ich öffne das Batteriefach. Zwei Batterien! Fernsehen fällt heute aus.'); }
  if (it === 'taschenlampe') { sfx.click(); return me('Klick. Nichts. Keine Batterien drin.'); }
  if (it === 'taschenlampe_an') { sfx.click(); return me(S.scene === 'wohnzimmer' && !S.f.zapfen ? 'Licht! Jetzt noch die dunkle Ecke. Unter dem Sofa vielleicht?' : 'Klick. Licht! Fehlt nur noch eine dunkle Ecke.'); }
  if (ORNAMENTS.includes(it)) return S.scene === 'wohnzimmer' ? hang(it) : me(`${ITEMS[it].name} gehört an den Baum. Der steht im Wohnzimmer.`);
  if (it === 'socke') return me('Den Strumpf muss man irgendwo aufhängen. Am besten da, wo es warm ist.');
  if (it === 'besen' || it === 'besen_haken') return me('Ich fege ein bisschen. Sauberer. Aber kein Schmuck in Sicht.');
  if (it === 'wollknaeuel') return me('Ich werfe das Knäuel hoch und fange es wieder. Spaßig. Aber wer würde dem hinterherjagen?');
  return me('Damit allein kann ich nichts anfangen.');
}

// ================= Rätsel =================
async function catRun() {
  take('wollknaeuel'); renderInv();
  sfx.whoosh(); await wait(300);
  S.f.katzeRennt = true; render(); sfx.meow();
  await wait(1350);
  S.f.katzeRennt = false; S.f.katzeWeg = true;
  S.pop.add('glocke_boden'); S.pop.add('katze2'); render(); sfx.bell();
  return 'Die Katze jagt dem Wollknäuel hinterher. Und da liegt … die Glocke!';
}
async function schrankItem(i) {
  if (S.f.kugel) return 'Da oben ist nichts mehr.';
  if (i === 'besen_haken') {
    take('besen_haken'); sfx.scrape(); await wait(700);
    S.f.kugel = true; give('glaskugel'); render();
    return 'Vorsichtig angle ich die Kugel vom Schrank. Geschafft – ohne Scherben!';
  }
  if (i === 'besen') return 'Mit dem Besen schubse ich die Kugel nur hin und her. Gleich fällt sie runter! Ich brauche etwas, das sie festhält.';
  if (i === 'kleiderbuegel' || i === 'kleiderbuegel_haken') return 'Viel zu kurz. Ich brauche etwas Längeres.';
  return null;
}
async function openMusicBox() {
  take('kurbel'); renderInv();
  sfx.ratchet(); await wait(1200);
  await wait(musicBox() * 1000 + 200);
  sfx.lid(); await wait(500);
  S.f.spieluhrOffen = true; S.pop.add('strohstern_box'); render(); sfx.sparkle();
  return 'Der Deckel springt auf! Darin liegt ein Strohstern.';
}
async function takeStrohstern() { return pick('strohstern', 'strohstern', 'Der Strohstern! Leicht wie eine Feder.'); }
async function underSofa() {
  if (S.f.zapfen) return 'Da unten gibt es nichts mehr zu holen.';
  if (has('taschenlampe_an')) return goTo('sofa');
  if (has('taschenlampe')) return 'Mit einer leeren Taschenlampe sehe ich da genauso wenig.';
  return 'Ich taste im Dunkeln herum. Staub, Staub, noch mehr Staub. Ich brauche Licht.';
}
async function hang(item) {
  if (S.scene !== 'wohnzimmer') return;
  take(item); S.hung.push(item);
  sfx.sparkle(); if (item === 'glocke') sfx.bell();
  S.pop.add('orn_' + item); S.sternFace = 'jubelnd'; render();
  await line('stern_' + item);
  const left = 4 - S.hung.length;
  if (left > 0) {
    await line(['', 'stern_noch_einer', 'stern_noch_zwei', 'stern_noch_drei'][left]);
    S.sternFace = 'normal'; render();
  } else {
    await finale();
  }
}

// Easter Egg 1: der geheime Strumpf
async function hangStocking() {
  if (S.scene !== 'wohnzimmer') return;
  take('socke'); S.f.strumpf = true; S.pop.add('strumpf'); sfx.sparkle(); render();
  await nk('nk_strumpf', 'geschmeichelt');
  S.nkFace = 'neutral'; S.sternFace = 'jubelnd'; render();
  await line('stern_strumpf');
  S.sternFace = S.hung.length ? 'normal' : 'traurig'; render();
}
// Easter Egg 3: zehnmal schnell auf Funkel tippen
let starTaps = [];
function starTapped() {
  const now = Date.now();
  starTaps = starTaps.filter((t) => now - t < 4000); starTaps.push(now);
  if (starTaps.length < 10) return false;
  starTaps = []; hideMenu();
  run(async () => {
    S.f.schwindel = (S.f.schwindel || 0) + 1;
    const el = sceneEl.querySelector('[data-id="stern"]');
    el?.classList.add('dizzy'); sfx.whoosh();
    await wait(1600);
    await line(S.f.schwindel === 1 ? 'stern_schwindel_1' : 'stern_schwindel_2');
    el?.classList.remove('dizzy');
  });
  return true;
}

// Nussknacker-Dialog
function choose(options) {
  return new Promise((res) => {
    choicesEl.innerHTML = '';
    options.forEach(([text], i) => {
      const b = document.createElement('button'); b.textContent = text;
      b.addEventListener('click', (e) => { e.stopPropagation(); choicesEl.style.display = 'none'; res(i); });
      choicesEl.appendChild(b);
    });
    choicesEl.style.display = 'block';
  });
}
async function talkNK() {
  if (S.f.nkFertig) return nk('nk_danach', 'geschmeichelt');
  if (!S.f.nkGegruesst) { S.f.nkGegruesst = true; await nk('nk_begruessung'); }
  let menu = 1;
  while (menu) {
    const opts = menu === 1 ? [
      ['Hast du vielleicht eine Kurbel?', async () => { await nk('nk_kurbel'); return 2; }],
      ['Was machst du eigentlich hier oben?', async () => { await nk('nk_wache'); return 1; }],
      ['Tschüss!', async () => { await nk('nk_tschuess'); return 0; }],
    ] : [
      ['Hübscher Hut!', async () => { await nk('nk_hut', 'empoert'); return 2; }],
      ['Du siehst aus wie ein Holzklotz mit Zähnen.', async () => { await nk('nk_holzklotz', 'empoert'); return 2; }],
      ['Du bist bestimmt der eleganteste Nussknacker im ganzen Haus.', async () => { await nk('nk_haus'); return 2; }],
      ['Dieser Schnurrbart! Wie lange pflegst du den schon?', async () => {
        await nk('nk_schnurrbart', 'geschmeichelt'); S.f.nkFertig = true; give('kurbel'); renderInv(); return 0;
      }],
      ['Ach, vergiss es.', async () => 1],
    ];
    const i = await choose(opts);
    await say('me', opts[i][0]);
    menu = await opts[i][1]();
    if (!S.f.nkFertig) { S.nkFace = 'neutral'; render(); }
  }
}

// Tipps von Funkel
async function hint() {
  hideMenu();
  if (S.inv.some((i) => ORNAMENTS.includes(i))) return line('stern_tipp_aufhaengen');
  const done = { glocke: 'glocke', kugel: 'glaskugel', strohstern: 'strohstern', zapfen: 'zapfen' };
  const open = Object.keys(done).find((k) => !S.hung.includes(done[k]));
  if (!open) return;
  S.hint[open] = Math.min(3, S.hint[open] + 1);
  return line(`stern_tipp_${open}_${S.hint[open]}`);
}

// ================= Unter dem Sofa: Taschenlampe =================
const R = 230;
let light = { x: 300, y: 560 }, prevLight = { ...light };
const litAt = (l, p) => Math.hypot(l.x - p.x, l.y - p.y) < R * 0.85;
function drawDark() {
  const c = darkEl.getContext('2d');
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,0,0,0.96)'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'destination-out';
  const g = c.createRadialGradient(light.x, light.y, 50, light.x, light.y, R);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.beginPath(); c.arc(light.x, light.y, R, 0, Math.PI * 2); c.fill();
}
stage.addEventListener('pointermove', (e) => {
  if (S.scene !== 'sofa' || e.pointerType !== 'mouse') return;
  light = toBase(e); prevLight = light; drawDark();
});
stage.addEventListener('pointerdown', (e) => {
  if (S.scene !== 'sofa' || e.target.closest('#hud, #inv, #btnBack, #menu, #say')) return;
  prevLight = { ...light }; light = toBase(e); drawDark();
}, true);

// ================= Szenenwechsel =================
async function goTo(scene) {
  hideMenu(); labelEl.style.display = 'none';
  sfx.steps();
  S.scene = scene;
  if (scene === 'sofa') { light = { x: 300, y: 560 }; prevLight = { ...light }; }
  fire(scene === 'wohnzimmer');
  render();
  if (scene === 'sofa' && !S.f.sofaInfo) { S.f.sofaInfo = true; await me('Ich leuchte unter das Sofa. Mal sehen, was hier so liegt …'); }
}
$('#btnBack').addEventListener('click', (e) => { e.stopPropagation(); if (!S.busy && !S.talking) goTo(SCENES[S.scene].back); });

// ================= HUD =================
$('#btnHint').addEventListener('click', (e) => { e.stopPropagation(); if (S.scene !== 'titel' && !S.talking) run(hint); });
function toggleBtn(sel, key, setter, onIcon, offIcon) {
  const btn = $(sel);
  btn.addEventListener('click', (e) => {
    e.stopPropagation(); S[key] = !S[key]; setter(S[key]);
    if (key === 'voice' && !S.voice) stopVoice();
    btn.textContent = S[key] ? onIcon : offIcon; btn.classList.toggle('off', !S[key]);
  });
}
S.music = true; S.sfx = true;
toggleBtn('#btnMusic', 'music', setMusic, '🎵', '🎵');
toggleBtn('#btnSound', 'sfx', setSfx, '🔊', '🔇');
toggleBtn('#btnVoice', 'voice', setVoice, '🗣️', '🗣️');

// ================= Schnee (three.js) =================
let snowFull = null, snowWin = null;
async function snow(which, on) {
  try {
    const { createSnow } = await import('./snow.js');
    if (which === 'full') {
      if (on && !snowFull) { $('#snow').style.display = 'block'; snowFull = createSnow($('#snow'), { count: 650 }); }
      if (!on && snowFull) { snowFull.stop(); snowFull = null; $('#snow').style.display = 'none'; }
    } else if (on && !snowWin) {
      snowWin = createSnow($('#winsnow'), { count: 90, speed: 0.8, size: 0.7 });
    }
  } catch (err) { console.warn('Schnee nicht verfügbar', err); }
}

// ================= Videos & Overlays =================
function overlay(html = '') {
  const d = document.createElement('div'); d.className = 'full'; d.innerHTML = html;
  layer.appendChild(d); return d;
}
function playVideo(name) {
  return new Promise((res) => {
    const d = overlay();
    const v = document.createElement('video');
    Object.assign(v, { muted: true, playsInline: true, autoplay: true, preload: 'auto' });
    v.setAttribute('playsinline', ''); v.src = `assets/video/${name}.mp4`;
    let started = false;
    const fail = () => { if (!started) { d.remove(); res(null); } };
    v.addEventListener('playing', () => { started = true; });
    v.addEventListener('ended', () => res(d));
    v.addEventListener('error', fail);
    setTimeout(fail, 9000);
    d.appendChild(v);
    v.play().catch(() => {});
  });
}

// ================= Intro =================
async function titleScreen() {
  document.body.classList.add('hide-ui');
  const src = await loadFirst(['haus_aussen_dunkel']);
  const t = overlay(`${src ? `<img src="${src}" alt="">` : ''}
    <div class="title">Der leere Baum</div>
    <div class="subtitle">Ein kleines Weihnachtsabenteuer</div>
    <button class="startbtn">Spielen</button>
    <div class="loading">Tippe auf Dinge, um sie anzusehen, zu nehmen oder zu benutzen.</div>`);
  snow('full', true);
  preload();
  t.querySelector('.startbtn').addEventListener('click', (e) => { e.stopPropagation(); startGame(t); }, { once: true });
}
function preload() {
  ['bg_wohnzimmer', 'bg_flur', 'closeup_sofa', 'haus_aussen_hell', 'bg_wohnzimmer_finale',
    'stern_normal', 'stern_traurig', 'stern_jubelnd', 'nussknacker_neutral', 'nussknacker_empoert', 'nussknacker_geschmeichelt',
    'katze_schlafend_glocke', 'katze_rennend', 'katze_spielt', 'spieluhr_zu', 'spieluhr_offen',
    ...Object.keys(ITEMS)].forEach((n) => loadImg(n));
}
async function startGame(t) {
  initAudio(); startMusic();
  VOICED.forEach((id) => loadVoice(id));
  setTimeout(() => fetch('assets/video/video_finale_innen.mp4').catch(() => {}), 8000); // Video vorab laden
  if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); }
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch {}
  try { await screen.orientation?.lock?.('landscape'); } catch {}
  fit();
  t.querySelector('.startbtn').remove(); t.querySelector('.loading')?.remove();
  t.querySelectorAll('.title, .subtitle').forEach((el) => { el.style.transition = 'opacity 1s'; el.style.opacity = 0; });
  S.busy = true;
  const vid = await playVideo('video_intro');
  if (!vid) { t.querySelector('img')?.classList.add('kb-in'); await wait(4200); }
  S.scene = 'wohnzimmer'; render(); fire(true); snow('win', true);
  t.style.transition = 'opacity 1.2s'; t.style.opacity = 0; if (vid) { vid.style.transition = 'opacity 1.2s'; vid.style.opacity = 0; }
  snow('full', false);
  await wait(1200); t.remove(); vid?.remove();
  document.body.classList.remove('hide-ui');
  await line('stern_intro');
  S.busy = false; S.startTime = Date.now();
  idleHint();
}
// Nach 75 Sekunden ohne Fortschritt meldet sich Funkel leise
let lastProgress = Date.now(), idleSaid = false;
function idleHint() {
  setInterval(() => {
    const p = S.inv.length + S.hung.length * 10 + Object.keys(S.f).length;
    if (p !== idleHint.p) { idleHint.p = p; lastProgress = Date.now(); idleSaid = false; }
    if (!idleSaid && !S.busy && !S.talking && S.scene !== 'titel' && Date.now() - lastProgress > 75000 && S.hung.length < 4) {
      idleSaid = true; run(() => line('stern_leerlauf'));
    }
  }, 5000);
}

// ================= Finale =================
async function finale() {
  S.endTime = Date.now();
  S.sternFace = 'jubelnd'; render();
  await line('stern_finale');
  sfx.lightsOn();
  const fin = await loadFirst(['bg_wohnzimmer_finale']);
  if (fin) {
    const d = overlay(`<img src="${fin}" alt="">`); d.classList.add('fade');
  } else {
    const glow = document.createElement('div'); glow.className = 'treeglow'; sceneEl.appendChild(glow);
    const cols = ['#ffd56b', '#ff6b6b', '#7bd3ff', '#9dff8a', '#ffb3f0'];
    for (let i = 0; i < 48; i++) {
      const ty = 150 + Math.random() * 450, half = 25 + (ty - 120) * 0.27;
      const b = document.createElement('div'); b.className = 'bulb';
      const c = cols[i % cols.length];
      Object.assign(b.style, { left: 482 + (Math.random() * 2 - 1) * half + 'px', top: ty + 'px', background: c, boxShadow: `0 0 18px 6px ${c}`, animationDelay: Math.random() * 1.6 + 's' });
      sceneEl.appendChild(b);
    }
  }
  await wait(2500);
  document.body.classList.add('hide-ui'); fire(false);
  const v1 = await playVideo('video_finale_innen');
  // Außenansicht mit Gruß
  const v2 = await playVideo('video_finale_aussen');
  let out = v2;
  if (!out) {
    const outSrc = await loadFirst(['haus_aussen_hell', 'haus_aussen_dunkel']);
    out = overlay(outSrc ? `<img src="${outSrc}" alt="" class="kb-out">` : '');
    out.classList.add('fade');
    snow('full', true);
    await wait(1300); v1?.remove();
    await wait(5500);
  } else { v1?.remove(); snow('full', true); }
  const card = document.createElement('div'); card.className = 'endcard';
  card.innerHTML = '<h1></h1><p></p><p class="extra"></p>';
  const sec = Math.round(((S.endTime || Date.now()) - (S.startTime || Date.now())) / 1000);
  const extra = [`Deine Zeit: ${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`];
  if (sec < 180) extra.push('🏅 Meisterdetektiv!');
  if (S.f.strumpf) extra.push('★ Geheimer Strumpf gefunden');
  card.querySelector('.extra').textContent = extra.join('   ·   ');
  card.querySelector('h1').textContent = CONFIG.gruss;
  card.querySelector('p').textContent = CONFIG.unterzeile;
  out.appendChild(card); void card.offsetWidth;
  card.classList.add('on');
  await wait(1500);
  await line('stern_abschied');
  const again = document.createElement('button'); again.className = 'startbtn'; again.textContent = 'Nochmal spielen';
  again.addEventListener('click', () => location.reload());
  out.appendChild(again);
}

titleScreen();
