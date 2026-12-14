/* Winterpool Norditalien – Liste, Filter, Karte, Merkliste, Vergleich, Fotos. Daten: window.NI_TEILE aus daten/*.js
   (0-kopf.js + je Gebiet eine Datei, siehe alltag/norditalien_seite.py). Keine Konten, keine Zaehler.
   Zurueck-Taste: jedes offene Blatt, die Galerie und die Handy-Karte haben einen eigenen Verlaufseintrag (STAPEL). */
(function () {
'use strict';

var $ = function (s, w) { return (w || document).querySelector(s); };
var $$ = function (s, w) { return [].slice.call((w || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
function zahl(x, st) { return Number(x).toLocaleString('de-DE', {maximumFractionDigits: st || 0}); }
function lsLesen(k, w) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? w : v; } catch (e) { return w; } }
function lsSchreiben(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
var WENIG = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------- feste Tabellen
var REGION = {
 'Südtirol: Vinschgau': ['Vinschgau', '#f3a35f', '#6b3fa0', 'berg'],
 'Südtirol: Wipptal & Eisacktal': ['Wipptal & Eisacktal', '#86b9ff', '#2b4c9b', 'berg'],
 'Südtirol: Gröden, Seiser Alm & Bozen': ['Gröden & Bozen', '#ffc89a', '#8a3b5f', 'berg'],
 'Südtirol: Pustertal & Ahrntal': ['Pustertal', '#ffb08a', '#b8406b', 'berg'],
 'Südtirol: Gadertal (Alta Badia)': ['Gadertal', '#ffd08a', '#c45a2a', 'berg'],
 'Dolomiten: Cortina & Sappada': ['Cortina', '#f7bfd3', '#6a4c93', 'berg'],
 'Friaul: Tarvis & Kanaltal': ['Tarvis', '#9ee6c5', '#1f6f78', 'berg'],
 'Friaul: Udine, Collio & Triest': ['Friaul & Triest', '#a6e1ff', '#2465a8', 'meer'],
 'Livigno & Bormio': ['Livigno & Bormio', '#c6b6ff', '#3a2f8f', 'berg'],
 'Veltlin': ['Veltlin', '#ffcf9e', '#a0442a', 'berg'],
 'Valchiavenna': ['Valchiavenna', '#b6f0d8', '#2c7a5c', 'berg'],
 'Comer See': ['Comer See', '#9fd8ff', '#1e4f8f', 'see'],
 'Luganer See & Varese': ['Luganer See', '#c8f0ff', '#2a6f9a', 'see'],
 'Lago Maggiore (Italien)': ['Lago Maggiore', '#ffe0a8', '#3f6db5', 'see'],
 'Ossola & Ossolatäler': ['Ossola', '#d4f0b0', '#3d7a3a', 'berg'],
 'Aostatal': ['Aostatal', '#e3d0ff', '#47307a', 'berg'],
 'Piemont: Susatal & Via Lattea': ['Susatal', '#ffd6c2', '#8a3b5f', 'berg'],
 'Piemont: Cuneo & Seealpen': ['Cuneo', '#ffe6a8', '#9a5b1a', 'berg'],
 'Ligurien: Riviera di Ponente': ['Riviera', '#ffd9a0', '#e2574c', 'meer']
};
var IKON = {
 berg: '<path d="M2 20 9 7l4 7 3-4 6 10z"/><path d="M7.5 10.5 9 7l1.6 2.8"/>',
 see: '<path d="M3 14 9 5l4 6 2-3 6 6"/><path class="w" d="M2 18c2 1.4 4 1.4 6 0s4-1.4 6 0 4 1.4 6 0"/>',
 meer: '<circle cx="17" cy="7" r="3"/><path class="w" d="M2 15c2 1.4 4 1.4 6 0s4-1.4 6 0 4 1.4 6 0"/><path class="w" d="M2 19c2 1.4 4 1.4 6 0s4-1.4 6 0 4 1.4 6 0"/>'
};
var LAND = {AT: 'Österreich', CH: 'Schweiz', SI: 'Slowenien', FR: 'Frankreich'};
var POOL = {hallenbad: 'Hallenbad', aussen_beheizt: 'Außenpool beheizt', innen_und_aussen: 'Hallen- + Außenpool'};
var AUSST = {sauna: 'Sauna', dampfbad: 'Dampfbad', whirlpool: 'Whirlpool', spa: 'Spa / Wellness', massage: 'Massage', fitness: 'Fitnessraum',
 halbpension: 'Halbpension', fruehstueck: 'Frühstück', restaurant: 'Restaurant', kueche: 'Eigene Küche', parken: 'Parkplatz', garage: 'Garage',
 ladestation: 'E-Ladestation', hunde: 'Hunde erlaubt', adults_only: 'Nur Erwachsene', familie: 'Familienfreundlich', skipiste_nah: 'Piste nah',
 skibus: 'Skibus', shuttle: 'Shuttle', wlan: 'WLAN', barrierefrei: 'Barrierefrei'};
// Grenzuebergaenge (Lage ungefaehr, fuer Karte und Routenlinks); erster passender Eintrag gewinnt
var UEBERGANG = [
 ['Reschen', /reschen|nauders/i, 46.8495, 10.5085],
 ['Brenner', /brenner/i, 47.0024, 11.5058],
 ['Winnebach / Sillian', /winnebach|sillian|arnbach/i, 46.7421, 12.3962],
 ['Thörl-Maglern / Tarvis', /maglern|arnoldstein|th[öo]e?rl|coccau|tarvis/i, 46.5547, 13.6408],
 ['Rateče / Fusine', /rate[cč]e|fusine/i, 46.4983, 13.7133],
 ['Gorizia / Nova Gorica', /gorizia|gorica|vrtojba/i, 45.9195, 13.6303],
 ['Fernetti', /fernett|fernetič/i, 45.7045, 13.8385],
 ['Müstair / Taufers', /m[üu]e?stair|m[üu]e?nstertal|taufers im m|tubre/i, 46.6299, 10.4602],
 ['Livigno (Munt-la-Schera-Tunnel)', /schera|drossa|forcola|livigno/i, 46.6215, 10.1888],
 ['Campocologno / Tirano', /campocologno|piattamala|tirano/i, 46.2316, 10.1477],
 ['Castasegna', /castasegna/i, 46.3366, 9.5139],
 ['Chiasso / Brogeda', /chiasso|brogeda/i, 45.8435, 9.0305],
 ['Gandria / Oria', /gandria|oria\b/i, 46.0110, 9.0215],
 ['Ponte Tresa', /ponte tresa/i, 45.9686, 8.8582],
 ['Brissago / Piaggio Valmara', /brissago|valmara|piaggio/i, 46.1051, 8.6857],
 ['Gondo / Iselle', /gondo|iselle|simplon|sempione/i, 46.1958, 8.1322],
 ['Großer St. Bernhard (Tunnel)', /bernhard|bernard/i, 45.8515, 7.1855],
 ['Mont-Blanc-Tunnel', /mont.?blanc|monte bianco/i, 45.8205, 6.9535],
 ['Fréjus-Tunnel', /fr[ée]jus/i, 45.0868, 6.7050],
 ['Montgenèvre / Claviere', /montgen|claviere/i, 44.9355, 6.7360],
 ['Tenda-Tunnel', /tend/i, 44.1240, 7.5680],
 ['Ventimiglia / Menton', /ventimiglia|menton|ludovico/i, 43.7867, 7.5300],
 ['Colle della Maddalena', /maddalena|larche/i, 44.4194, 6.8916]
];
var GRENZLINIE = [[43.79, 7.53], [44.12, 7.57], [44.42, 6.89], [44.94, 6.74], [45.09, 6.70], [45.84, 6.92], [45.85, 7.19], [45.93, 7.87],
 [46.20, 8.13], [46.11, 8.69], [45.97, 8.86], [45.84, 9.03], [46.50, 9.33], [46.34, 9.51], [46.40, 10.0], [46.23, 10.15], [46.62, 10.19],
 [46.63, 10.46], [46.85, 10.51], [46.91, 11.10], [47.00, 11.51], [47.08, 12.10], [46.74, 12.40], [46.62, 12.94], [46.55, 13.64],
 [46.50, 13.71], [46.35, 13.55], [45.92, 13.63], [45.70, 13.84], [45.59, 13.77]];
var STARTE = {muc: ['München', 48.1402, 11.5600], aug: ['Augsburg', 48.3655, 10.8856], nue: ['Nürnberg', 49.4460, 11.0827],
 str: ['Stuttgart', 48.7840, 9.1829], ka: ['Karlsruhe', 48.9935, 8.4020], fr: ['Freiburg', 47.9977, 7.8421], ffm: ['Frankfurt', 50.1071, 8.6638],
 zh: ['Zürich', 47.3779, 8.5403], ibk: ['Innsbruck', 47.2632, 11.4009]};

// ---------------------------------------------------------------- Zustand
var D, U = [], NACH_ID = {}, KARTEN = {};
var GRUND = {q: '', region: 'alle', beleg: 0, maxMin: 65, land: [], ueb: '', pool: [], art: [], sterne: 0, preisMax: 0, ohnePreis: true,
 bew: 0, bahn: 0, ausst: [], merk: false, geteilt: null};
var F = JSON.parse(JSON.stringify(GRUND));
var MERK = lsLesen('ni-merk', {});
var VERGL = [];
var REISE = lsLesen('ni-reise', {start: '', an: '', naechte: 3});
var START_ZEIT = {}; // id -> Sekunden ab Startort
var SORT = 'empf';
var PREIS_MAX = 0, KOPPELN = false, KARTE = null, KARTE_GRENZEN = null;

function stufe(u) { return u.pool.winter === 'sicher' ? ((u.offen && u.offen.sicher) ? 2 : 1) : 0; }
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function zufall(seed) { return function () { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function uebergangVon(u) {
 var t = (u.grenze && u.grenze.uebergang) || '';
 for (var i = 0; i < UEBERGANG.length; i++) if (UEBERGANG[i][1].test(t)) return UEBERGANG[i];
 return null;
}
function regionKurz(r) { return (REGION[r] || [r])[0]; }
function farben(r) { var x = REGION[r] || ['', '#9fd8ff', '#1e4f8f']; return [x[1], x[2]]; }
function preisMin(u) { return u.preis && typeof u.preis.min === 'number' ? u.preis.min : null; }
function bahnKm(u) { return u.anreise && typeof u.anreise.bahn_km === 'number' ? u.anreise.bahn_km : null; }
function dauerText(s) { var m = Math.round(s / 60), h = Math.floor(m / 60); return h ? h + ' h ' + ('0' + (m % 60)).slice(-2) + ' min' : m + ' min'; }

// ---------------------------------------------------------------- Start
function laden() {
 var teile = window.NI_TEILE || [], kopf = teile.filter(function (t) { return t.titel; })[0];
 if (!kopf) { $('#anzahl').textContent = 'Die Daten konnten nicht geladen werden.'; return; }
 var d = {}; Object.keys(kopf).forEach(function (k) { d[k] = kopf[k]; });
 d.gebiete = teile.filter(function (t) { return t.gebiet; });
 start(d);
}

function start(daten) {
 D = daten;
 // Nach Neuladen mit offenem Blatt im Verlauf: Eintrag als Grundzustand nehmen (sonst braucht Zurueck zwei Tipper)
 if (history.state && history.state.ni) try { history.replaceState(null, ''); } catch (x) {}
 // Zurueck soll nur Ebenen schliessen, nicht die Liste an eine alte Stelle springen lassen
 if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
 D.gebiete.forEach(function (g) { g.eintraege.forEach(function (u) { U.push(u); NACH_ID[u.id] = u; }); });
 // gleiche Ortsmitte -> leicht auseinanderziehen, damit auf der Karte jeder Punkt erreichbar bleibt
 var gruppen = {};
 U.forEach(function (u) { var k = u.lat.toFixed(3) + ',' + u.lon.toFixed(3); (gruppen[k] = gruppen[k] || []).push(u); });
 Object.keys(gruppen).forEach(function (k) {
  var g = gruppen[k]; g.forEach(function (u, i) {
   var r = i ? 0.0016 * Math.sqrt(i) : 0, w = i * 2.4;
   u._lat = u.lat + r * Math.sin(w); u._lon = u.lon + r * Math.cos(w) * 1.4;
  });
 });
 U.forEach(function (u) { u._st = stufe(u); u._ueb = uebergangVon(u); u._suche = [u.name, u.ort, u.region, regionKurz(u.region), u.art,
  u.pool.text, u.grenze.uebergang, (u.ausstattung || []).map(function (a) { return AUSST[a] || a; }).join(' ')].join(' ').toLowerCase(); });
 PREIS_MAX = Math.ceil(Math.max.apply(null, U.map(function (u) { return preisMin(u) || 0; })) / 50) * 50;
 var geteilt = /#merk=([^&]+)/.exec(location.hash);
 if (geteilt) F.geteilt = decodeURIComponent(geteilt[1]).split(',').filter(function (id) { return NACH_ID[id]; });

 kopfBauen(); regionenBauen(); schnellBauen(); filterBlattBauen(); wissenBauen(); kartenBauen();
 $('#stand').textContent = new Date(D.stand).toLocaleDateString('de-DE', {day: '2-digit', month: '2-digit', year: 'numeric'});
 $('#sort').value = SORT;
 if (window.innerWidth >= 1100) document.body.classList.add('mit-karte');
 ereignisse(); zeigen(); geteiltBanner(); leisteMessen();
}

// ---------------------------------------------------------------- Kopf: Zahlen, Sternbild, Schnee, Tiefe
function kopfBauen() {
 var regionen = {}; U.forEach(function (u) { regionen[u.region] = 1; });
 var werte = {alle: U.length, sicher: U.filter(function (u) { return u._st === 2; }).length, regionen: Object.keys(regionen).length,
  schnitt: Math.round(U.reduce(function (s, u) { return s + u.grenze.min; }, 0) / U.length)};
 $$('[data-zahl]').forEach(function (b) {
  var ziel = werte[b.dataset.zahl], t0 = null;
  if (WENIG) { b.textContent = ziel; return; }
  function schritt(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1600); b.textContent = Math.round(ziel * (1 - Math.pow(1 - p, 3)));
   if (p < 1) requestAnimationFrame(schritt); }
  setTimeout(function () { requestAnimationFrame(schritt); }, 350);
 });
 sternbild(); schnee(); tiefe();
}

function projektor() {
 var lon0 = 6.4, lon1 = 14.1, lat0 = 43.55, lat1 = 47.25, k = Math.cos(45.5 * Math.PI / 180);
 var s = Math.min(600 / ((lon1 - lon0) * k), 340 / (lat1 - lat0)), dx = (600 - (lon1 - lon0) * k * s) / 2;
 return function (lat, lon) { return [dx + (lon - lon0) * k * s, (lat1 - lat) * s]; };
}

function sternbild() {
 var p = projektor(), svg = $('#sternbild');
 var linie = GRENZLINIE.map(function (x, i) { var q = p(x[0], x[1]); return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' ');
 var h = '<defs><filter id="leuchten" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="2.2" result="b"/>' +
  '<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
  '<path class="sb-zone" d="' + linie + '"/><path class="sb-grenze sb-zeichnen" d="' + linie + '"/>';
 [['ÖSTERREICH', 47.12, 13.1], ['SCHWEIZ', 46.75, 8.0], ['FRANKREICH', 44.95, 6.45, 1], ['SLOWENIEN', 45.95, 14.03, 1], ['ITALIEN', 45.1, 10.2]].forEach(function (l) {
  var q = p(l[1], l[2]), x = q[0].toFixed(0), y = q[1].toFixed(0);
  h += '<text class="sb-land" x="' + x + '" y="' + y + '" text-anchor="middle" dominant-baseline="middle"' + (l[3] ? ' transform="rotate(-90 ' + x + ' ' + y + ')"' : '') + '>' + l[0] + '</text>';
 });
 U.forEach(function (u, i) {
  var q = p(u._lat, u._lon);
  h += '<circle class="sb-punkt' + (u._st ? '' : ' u') + '" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (u._st === 2 ? 3.4 : 2.6) +
   '" style="animation-delay:' + ((hash(u.id) % 3600) / 1000).toFixed(2) + 's"><title>' + esc(u.name) + '</title></circle>';
 });
 svg.innerHTML = h;
}

function schnee() {
 var c = $('#schnee'), x = c.getContext('2d'), held = $('#held'), flocken = [], sichtbar = true, b = 0, hgt = 0;
 if (WENIG || !x) return;
 function groesse() { var d = Math.min(window.devicePixelRatio || 1, 2); b = held.clientWidth; hgt = held.clientHeight;
  c.width = b * d; c.height = hgt * d; x.setTransform(d, 0, 0, d, 0, 0);
  var n = Math.round(Math.min(140, b / 9)); flocken = [];
  for (var i = 0; i < n; i++) flocken.push({x: Math.random() * b, y: Math.random() * hgt, r: 0.6 + Math.random() * 2.2, v: 0.25 + Math.random() * 0.9, p: Math.random() * 6});
 }
 function malen() {
  if (sichtbar) {
   x.clearRect(0, 0, b, hgt); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath();
   flocken.forEach(function (f) { f.y += f.v; f.p += 0.012; f.x += Math.sin(f.p) * 0.35;
    if (f.y > hgt + 4) { f.y = -4; f.x = Math.random() * b; } x.moveTo(f.x, f.y); x.arc(f.x, f.y, f.r, 0, 6.283); });
   x.fill();
  }
  requestAnimationFrame(malen);
 }
 new IntersectionObserver(function (e) { sichtbar = e[0].isIntersecting; }).observe(held);
 window.addEventListener('resize', groesse); groesse(); requestAnimationFrame(malen);
}

function tiefe() {
 if (WENIG) return;
 var g = $$('.grat'), held = $('#held'), wartet = false;
 window.addEventListener('scroll', function () {
  if (wartet) return; wartet = true;
  requestAnimationFrame(function () { wartet = false; var y = window.scrollY; if (y > held.clientHeight) return;
   g.forEach(function (p, i) { p.style.transform = 'translateY(' + (y * (0.08 + i * 0.07)).toFixed(1) + 'px)'; }); });
 }, {passive: true});
}

// ---------------------------------------------------------------- Leiste: Regionen + Schnellfilter
function regionenBauen() {
 var zahl = {}; U.forEach(function (u) { zahl[u.region] = (zahl[u.region] || 0) + 1; });
 var h = '<button class="reg" type="button" data-region="alle" aria-pressed="true"><svg class="ikon" viewBox="0 0 24 24">' +
  '<path d="M3 20 8 11l3 5 4-8 6 12z"/><path class="w" d="M2 22h20"/></svg><span class="name">Alle</span><span class="n">' + U.length + '</span></button>';
 Object.keys(REGION).forEach(function (r) {
  if (!zahl[r]) return;
  h += '<button class="reg" type="button" data-region="' + esc(r) + '" aria-pressed="false" title="' + esc(r) + '"><svg class="ikon" viewBox="0 0 24 24">' +
   IKON[REGION[r][3]] + '</svg><span class="name">' + esc(REGION[r][0]) + '</span><span class="n">' + zahl[r] + '</span></button>';
 });
 $('#regionen').innerHTML = h;
}

var SCHNELL = [
 ['✓ Doppelt belegt', function () { return F.beleg === 2; }, function () { F.beleg = F.beleg === 2 ? 0 : 2; }],
 ['Hallenbad', function () { return F.pool.indexOf('hallenbad') >= 0; }, function () { umschalten(F.pool, 'hallenbad'); }],
 ['Unter 30 Min. ab Grenze', function () { return F.maxMin === 30; }, function () { F.maxMin = F.maxMin === 30 ? 65 : 30; }],
 ['Bahnhof bis 3 km', function () { return F.bahn === 3; }, function () { F.bahn = F.bahn === 3 ? 0 : 3; }],
 ['Sauna', function () { return F.ausst.indexOf('sauna') >= 0; }, function () { umschalten(F.ausst, 'sauna'); }],
 ['Halbpension', function () { return F.ausst.indexOf('halbpension') >= 0; }, function () { umschalten(F.ausst, 'halbpension'); }],
 ['Nur Erwachsene', function () { return F.ausst.indexOf('adults_only') >= 0; }, function () { umschalten(F.ausst, 'adults_only'); }],
 ['Hunde erlaubt', function () { return F.ausst.indexOf('hunde') >= 0; }, function () { umschalten(F.ausst, 'hunde'); }],
 ['Mit Preisangabe', function () { return !F.ohnePreis; }, function () { F.ohnePreis = !F.ohnePreis; }],
 ['Österreich-Grenze', function () { return F.land.length === 1 && F.land[0] === 'AT'; }, function () { F.land = F.land.length === 1 && F.land[0] === 'AT' ? [] : ['AT']; }],
 ['Schweiz-Grenze', function () { return F.land.length === 1 && F.land[0] === 'CH'; }, function () { F.land = F.land.length === 1 && F.land[0] === 'CH' ? [] : ['CH']; }]
];
function umschalten(liste, w) { var i = liste.indexOf(w); if (i >= 0) liste.splice(i, 1); else liste.push(w); }
function schnellBauen() {
 $('#schnell').innerHTML = SCHNELL.map(function (s, i) { return '<button class="chip" type="button" data-schnell="' + i + '" aria-pressed="false">' + esc(s[0]) + '</button>'; }).join('');
}

// ---------------------------------------------------------------- Filterblatt
function chipsHtml(feld, werte, mehrfach) {
 return '<div class="chips">' + werte.map(function (w) {
  return '<button class="chip" type="button" data-feld="' + feld + '" data-wert="' + esc(w[0]) + '"' + (mehrfach ? ' data-mehr="1"' : '') + ' aria-pressed="false">' +
   esc(w[1]) + (w[2] != null ? ' <span class="n">' + w[2] + '</span>' : '') + '</button>';
 }).join('') + '</div>';
}
function zaehle(fn) { var z = {}; U.forEach(function (u) { [].concat(fn(u)).forEach(function (k) { if (k != null) z[k] = (z[k] || 0) + 1; }); }); return z; }
function filterBlattBauen() {
 var land = zaehle(function (u) { return u.grenze.land; }), pool = zaehle(function (u) { return u.pool.art; }), art = zaehle(function (u) { return u.art; });
 var aus = zaehle(function (u) { return u.ausstattung || []; });
 var uebs = {}; U.forEach(function (u) { var n = u._ueb ? u._ueb[0] : null; if (n) uebs[n] = (uebs[n] || 0) + 1; });
 var startOpt = '<option value="">– kein Startort –</option>' + Object.keys(STARTE).map(function (k) { return '<option value="' + k + '">' + STARTE[k][0] + '</option>'; }).join('');
 var naechte = ''; for (var n = 1; n <= 14; n++) naechte += '<option value="' + n + '">' + n + (n === 1 ? ' Nacht' : ' Nächte') + '</option>';
 $('#filterInhalt').innerHTML =
  '<div class="fg"><h3>Wie gut belegt?</h3><p class="klein">Der Winterpool ist bei allen belegt – Link in den Details. „Doppelt belegt“ heißt: auch die Öffnungstage im Zeitraum stehen an der Quelle.</p>' +
   chipsHtml('beleg', [[0, 'Alle'], [2, 'Doppelt belegt']]) + '</div>' +
  '<div class="fg"><h3>Fahrzeit hinter der Grenze</h3><p class="klein">Ab dem nächsten im Winter offenen Übergang, geschätzt.</p>' +
   '<div class="regler"><input type="range" id="fMin" min="10" max="65" step="5" aria-label="höchstens Minuten"><output id="fMinW"></output></div></div>' +
  '<div class="fg"><h3>Grenze zu</h3>' + chipsHtml('land', Object.keys(LAND).filter(function (k) { return land[k]; }).map(function (k) { return [k, LAND[k], land[k]]; }), true) + '</div>' +
  '<div class="fg"><h3>Grenzübergang</h3><label class="feld"><select id="fUeb"><option value="">alle Übergänge</option>' +
   Object.keys(uebs).sort().map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + ' (' + uebs[k] + ')</option>'; }).join('') + '</select></label></div>' +
  '<div class="fg"><h3>Pool</h3>' + chipsHtml('pool', Object.keys(POOL).filter(function (k) { return pool[k]; }).map(function (k) { return [k, POOL[k], pool[k]]; }), true) + '</div>' +
  '<div class="fg"><h3>Art der Unterkunft</h3>' + chipsHtml('art', Object.keys(art).sort().map(function (k) { return [k, k, art[k]]; }), true) + '</div>' +
  '<div class="fg"><h3>Sterne</h3>' + chipsHtml('sterne', [[0, 'egal'], [3, 'ab 3 ★'], [4, 'ab 4 ★'], [5, '5 ★']]) + '</div>' +
  '<div class="fg"><h3>Preis</h3><p class="klein">„Ab“-Preis laut Quelle – mal pro Person, mal pro Zimmer und Nacht; der genaue Text steht an jeder Unterkunft.</p>' +
   '<div class="regler"><input type="range" id="fPreis" min="50" max="' + PREIS_MAX + '" step="10" aria-label="Preis bis"><output id="fPreisW"></output></div>' +
   '<label class="schalter">Unterkünfte ohne Preisangabe zeigen<input type="checkbox" id="fOhnePreis"></label></div>' +
  '<div class="fg"><h3>Bewertung</h3>' + chipsHtml('bew', [[0, 'egal'], [8, 'ab 8'], [8.5, 'ab 8,5'], [9, 'ab 9']]) + '</div>' +
  '<div class="fg"><h3>Mit der Bahn</h3><p class="klein">Entfernung zum nächsten Bahnhof.</p>' + chipsHtml('bahn', [[0, 'egal'], [1, 'bis 1 km'], [3, 'bis 3 km'], [10, 'bis 10 km']]) + '</div>' +
  '<div class="fg"><h3>Ausstattung</h3><p class="klein">Nur, was an der Quelle steht – fehlt etwas, heißt das nicht, dass es fehlt.</p><div class="raster2">' +
   Object.keys(AUSST).filter(function (k) { return aus[k]; }).map(function (k) {
    return '<label class="schalter"><span>' + AUSST[k] + '<span class="n">' + aus[k] + '</span></span><input type="checkbox" data-ausst="' + k + '"></label>'; }).join('') + '</div></div>' +
  '<div class="fg"><h3>Anreise & Reisedaten</h3><p class="klein">Startort für Routen und Fahrzeit (berechnet über OpenStreetMap, ohne Stau und Wintersperren). ' +
   'Reisedaten landen in den Booking-Links (2 Erwachsene, 1 Zimmer).</p><div class="felder">' +
   '<label class="feld">Startort<select id="fStart">' + startOpt + '</select></label>' +
   '<label class="feld">Anreise<input type="date" id="fAn" min="2026-12-14" max="2027-01-31"></label>' +
   '<label class="feld">Dauer<select id="fNaechte">' + naechte + '</select></label></div>' +
   '<p class="klein" id="startInfo" style="margin-top:10px"></p></div>';
}

function filterBlattSync() {
 $$('#filterInhalt [data-feld]').forEach(function (b) {
  var f = b.dataset.feld, w = b.dataset.wert, an;
  if (b.dataset.mehr) an = F[f].indexOf(w) >= 0; else an = String(F[f]) === w;
  b.setAttribute('aria-pressed', an);
 });
 $('#fMin').value = F.maxMin; $('#fMinW').textContent = 'bis ' + F.maxMin + ' Min.';
 $('#fUeb').value = F.ueb;
 $('#fPreis').value = F.preisMax || PREIS_MAX; $('#fPreisW').textContent = F.preisMax ? 'bis ' + zahl(F.preisMax) + ' €' : 'egal';
 $('#fOhnePreis').checked = F.ohnePreis;
 $$('[data-ausst]').forEach(function (c) { c.checked = F.ausst.indexOf(c.dataset.ausst) >= 0; });
 $('#fStart').value = REISE.start || ''; $('#fAn').value = REISE.an || ''; $('#fNaechte').value = REISE.naechte || 3;
}

function aktiveFilter() {
 var n = 0;
 if (F.beleg) n++; if (F.maxMin !== 65) n++; if (F.land.length) n++; if (F.ueb) n++; if (F.pool.length) n++; if (F.art.length) n++;
 if (F.sterne) n++; if (F.preisMax) n++; if (!F.ohnePreis) n++; if (F.bew) n++; if (F.bahn) n++; n += F.ausst.length;
 return n;
}

// ---------------------------------------------------------------- Filtern + Sortieren
function passt(u) {
 if (F.geteilt && F.geteilt.indexOf(u.id) < 0) return false;
 if (F.merk && !MERK[u.id]) return false;
 if (F.region !== 'alle' && u.region !== F.region) return false;
 if (F.q) { var ws = F.q.toLowerCase().split(/\s+/); for (var i = 0; i < ws.length; i++) if (ws[i] && u._suche.indexOf(ws[i]) < 0) return false; }
 if (u._st < F.beleg) return false;
 if (u.grenze.min > F.maxMin) return false;
 if (F.land.length && F.land.indexOf(u.grenze.land) < 0) return false;
 if (F.ueb && (!u._ueb || u._ueb[0] !== F.ueb)) return false;
 if (F.pool.length && F.pool.indexOf(u.pool.art) < 0) return false;
 if (F.art.length && F.art.indexOf(u.art) < 0) return false;
 if (F.sterne && !(u.sterne >= F.sterne)) return false;
 var p = preisMin(u);
 if (p == null && !F.ohnePreis) return false;
 if (F.preisMax && p != null && p > F.preisMax) return false;
 if (F.bew && !(u.bewertung && u.bewertung.wert / (u.bewertung.skala || 10) * 10 >= F.bew)) return false;
 var b = bahnKm(u); if (F.bahn && !(b != null && b <= F.bahn)) return false;
 for (var j = 0; j < F.ausst.length; j++) if ((u.ausstattung || []).indexOf(F.ausst[j]) < 0) return false;
 if (KOPPELN && KARTE_GRENZEN && !KARTE_GRENZEN.contains([u._lon, u._lat])) return false;
 return true;
}
function bewertung10(u) { return u.bewertung ? u.bewertung.wert / (u.bewertung.skala || 10) * 10 : -1; }
function vergleicher() {
 var leer = function (x) { return x == null ? 1e9 : x; };
 return {
  empf: function (a, b) { return b._st - a._st || a.grenze.min - b.grenze.min; },
  grenze: function (a, b) { return a.grenze.min - b.grenze.min; },
  start: function (a, b) { return leer(START_ZEIT[a.id]) - leer(START_ZEIT[b.id]) || a.grenze.min - b.grenze.min; },
  preis: function (a, b) { return leer(preisMin(a)) - leer(preisMin(b)); },
  preisab: function (a, b) { return (preisMin(b) || -1) - (preisMin(a) || -1); },
  bew: function (a, b) { return bewertung10(b) - bewertung10(a); },
  sterne: function (a, b) { return (b.sterne || 0) - (a.sterne || 0) || b._st - a._st; },
  name: function (a, b) { return a.name.localeCompare(b.name, 'de'); }
 }[SORT];
}

var TREFFER = [];
function zeigen() {
 TREFFER = U.filter(passt).sort(vergleicher());
 var box = $('#karten'), frag = document.createDocumentFragment();
 U.forEach(function (u) { KARTEN[u.id].hidden = true; });
 TREFFER.forEach(function (u) { var k = KARTEN[u.id]; k.hidden = false; frag.appendChild(k); });
 box.appendChild(frag);
 var sicher = TREFFER.filter(function (u) { return u._st === 2; }).length;
 $('#anzahl').innerHTML = TREFFER.length === U.length ? '<b>' + U.length + ' Unterkünfte</b> <small>· ' + sicher + ' doppelt belegt</small>'
  : '<b>' + TREFFER.length + ' von ' + U.length + ' Unterkünften</b> <small>· ' + sicher + ' doppelt belegt</small>';
 $('#leer').hidden = TREFFER.length > 0;
 // Leiste mitziehen
 $$('#regionen .reg').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.region === F.region); });
 $$('#schnell .chip').forEach(function (b) { b.setAttribute('aria-pressed', SCHNELL[+b.dataset.schnell][1]()); });
 var n = aktiveFilter(); $('#filterZahl').hidden = !n; $('#filterZahl').textContent = n;
 $('#filterZeigen').textContent = TREFFER.length + ' anzeigen';
 var m = Object.keys(MERK).length; $('#merkZahl').hidden = !m; $('#merkZahl').textContent = m;
 $('#merkKnopf').setAttribute('aria-pressed', F.merk);
 merkBanner();
 if (KARTE) karteDaten();
}

// ---------------------------------------------------------------- Karten (Unterkunft)
function bergPfad(rnd, basis, hoehe, zacken) {
 var d = 'M0 60 L0 ' + (basis - rnd() * hoehe * 0.4).toFixed(1), x = 0;
 while (x < 200) { x += 200 / zacken * (0.6 + rnd() * 0.8); d += ' L' + Math.min(200, x).toFixed(1) + ' ' + (basis - rnd() * hoehe).toFixed(1); }
 return d + ' L200 60 Z';
}
// Fotos: Bild-URLs der Hausseite/des Portals direkt eingebunden (nicht kopiert). Laedt eines nicht, faellt es weg;
// laedt keines, bleibt die gezeichnete Berg-und-Pool-Grafik darunter als Ersatzbild stehen.
function fotos(u) {
 var fs = (u.bilder || []).filter(function (b) { return /^https:\/\//.test(b.url); });
 if (!FOTO_PROBE) return fs;
 return fs.map(function (b, i) { return {url: FOTO_PROBE + ['insel', 'vulkan', 'hafen', 'kaufhaus'][(hash(u.id) + i) % 4] + '.jpg', quelle: b.quelle, zeigt: b.zeigt}; });
}
// Nur zum Pruefen ohne Netz: ?fotos=<relativer Ordner>/ setzt eigene Platzhalterbilder ein (nur eigene, relative Pfade)
var FOTO_PROBE = (function () { var l = new URLSearchParams(location.search).get('fotos'); return l && /^(\.\.\/)+[\w.\-\/]+\/$/.test(l) && l.indexOf('//') < 0 ? l : ''; })();
function fotoStreifen(u, nur1, gross) {
 var fs = fotos(u); if (nur1) fs = fs.slice(0, 1);
 if (!fs.length) return '';
 return '<div class="foto-streifen" data-foto-id="' + esc(u.id) + '">' + fs.map(function (b, i) {
  return '<figure class="foto"><img src="' + esc(b.url) + '" alt="' + esc(u.name + ' – ' + (b.zeigt || 'Foto')) + '" loading="' + (gross && !i ? 'eager' : 'lazy') +
   '" decoding="async" referrerpolicy="no-referrer" draggable="false"><figcaption>Foto: ' + esc(b.quelle) + '</figcaption></figure>';
 }).join('') + '</div>' + (fs.length > 1 ? '<div class="punkte" aria-hidden="true">' + fs.map(function (b, i) { return '<i' + (i ? '' : ' class="an"') + '></i>'; }).join('') + '</div>' +
  '<button class="bl-pfeil links" type="button" data-blaettern="-1" aria-label="Voriges Foto"></button>' +
  '<button class="bl-pfeil rechts" type="button" data-blaettern="1" aria-label="Nächstes Foto"></button>' : '');
}
function bildHtml(u, klein, gross) {
 var f = farben(u.region), rnd = zufall(hash(u.id)), dampf = '', streifen = fotoStreifen(u, klein && !gross, gross);
 for (var i = 0; i < 4; i++) dampf += '<i style="left:' + (8 + i * 22 + rnd() * 8).toFixed(0) + '%;animation-delay:' + (rnd() * 5).toFixed(2) + 's"></i>';
 var st = u._st === 2 ? '<span class="abzeichen ok">✓ Doppelt belegt</span>' : '<span class="abzeichen ok">✓ Pool belegt</span>';
 return '<div class="bild' + (streifen ? ' mit-foto' : '') + '" style="--a:' + f[0] + ';--b:' + f[1] + '"><div class="himmel"></div>' +
  '<svg class="berge" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path class="h" d="' + bergPfad(rnd, 34, 30, 7) + '"/>' +
  '<path class="v" d="' + bergPfad(rnd, 50, 26, 5) + '"/></svg><div class="dampf">' + dampf + '</div><div class="wasser"></div>' + streifen +
  '<div class="min"><b>' + u.grenze.min + ' Min.</b><small>ab Grenze ' + esc(u._ueb ? u._ueb[0] : u.grenze.uebergang) + '</small></div>' +
  (klein ? '' : '<div class="abz">' + st + '<span class="abzeichen">' + esc(POOL[u.pool.art]) + '</span></div>' +
   '<button class="herz" type="button" data-merk="' + esc(u.id) + '" aria-pressed="' + !!MERK[u.id] + '" aria-label="Merken"><svg viewBox="0 0 24 24">' +
   '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>') + '</div>';
}
function sterneText(u) { return u.sterne ? ' · ' + '★'.repeat(Math.min(5, u.sterne)) : ''; }
function wertungText(u) { return u.bewertung ? '★ ' + zahl(bewertung10(u), 1) : ''; }
function kartenBauen() {
 var box = $('#karten'), frag = document.createDocumentFragment();
 var zeigeAn = 'IntersectionObserver' in window && !WENIG ? new IntersectionObserver(function (es) {
  es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('da'); zeigeAn.unobserve(e.target); } }); }, {rootMargin: '0px 0px -5% 0px'}) : null;
 U.forEach(function (u) {
  var a = document.createElement('article'); a.className = 'ku'; a.tabIndex = 0; a.dataset.id = u.id; a.setAttribute('aria-label', u.name);
  var b = bahnKm(u), aus = (u.ausstattung || []).filter(function (k) { return AUSST[k] && k !== 'wlan'; }).slice(0, 4);
  a.innerHTML = bildHtml(u) +
   '<div class="meta"><h3>' + esc(u.name) + '</h3><span class="wertung">' + esc(wertungText(u)) + '</span></div>' +
   '<p class="zeile">' + esc(u.ort) + ' · ' + esc(regionKurz(u.region)) + esc(sterneText(u)) + '</p>' +
   '<p class="zeile pool">🏊 ' + esc(u.pool.text) + '</p>' +
   (u.preis && u.preis.text ? '<p class="preis"><b>' + esc(u.preis.text) + '</b></p>' : '<p class="preis zeile">Preis: beim Anbieter</p>') +
   (aus.length ? '<div class="ausst">' + aus.map(function (k) { return '<span>' + AUSST[k] + '</span>'; }).join('') + '</div>' : '') +
   '<div class="ku-fuss"><label class="vergl"><input type="checkbox" data-vergl="' + esc(u.id) + '"> Vergleichen</label>' +
   (b != null ? '<span class="zeile">🚆 Bahnhof ' + (b < 1 ? 'im Ort' : zahl(b, 1) + ' km') + '</span>' : '') +
   '<span class="zeile start-zeit" hidden></span></div>';
  KARTEN[u.id] = a; frag.appendChild(a);
  if (zeigeAn) zeigeAn.observe(a); else a.classList.add('da');
 });
 box.appendChild(frag);
}
function startZeitenZeigen() {
 U.forEach(function (u) { var z = KARTEN[u.id].querySelector('.start-zeit'), s = START_ZEIT[u.id];
  z.hidden = s == null; if (s != null) z.textContent = '🚗 ' + dauerText(s) + ' ab ' + STARTE[REISE.start][0]; });
}

// ---------------------------------------------------------------- Merken, Teilen, Vergleich
function merken(id) {
 if (MERK[id]) delete MERK[id]; else MERK[id] = 1;
 lsSchreiben('ni-merk', MERK);
 $$('[data-merk="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', !!MERK[id]); });
 toast(MERK[id] ? 'Gemerkt – oben beim Herz findest du alle.' : 'Aus der Merkliste genommen.');
 if (F.merk) zeigen(); else { var m = Object.keys(MERK).length; $('#merkZahl').hidden = !m; $('#merkZahl').textContent = m; }
 if (KARTE) karteDaten();
}
function merkBanner() {
 var b = $('#geteilt');
 if (F.geteilt) return;
 if (!F.merk) { b.hidden = true; return; }
 var n = Object.keys(MERK).length;
 b.hidden = false;
 b.innerHTML = '<span>♥ Deine Merkliste (' + n + ')' + (n ? '' : ' – tippe bei einer Unterkunft aufs Herz.') + '</span>' +
  (n ? '<button class="knopf zweit klein" type="button" data-aktion="merkTeilen">Als Link teilen</button>' : '') +
  '<button class="knopf text klein" type="button" data-aktion="merkAus">Alle zeigen</button>';
}
function geteiltBanner() {
 if (!F.geteilt) return;
 var b = $('#geteilt'); b.hidden = false;
 b.innerHTML = '<span>Geteilte Merkliste mit ' + F.geteilt.length + ' Unterkünften</span>' +
  '<button class="knopf zweit klein" type="button" data-aktion="geteiltUebernehmen">In meine Merkliste</button>' +
  '<button class="knopf text klein" type="button" data-aktion="geteiltAus">Alle zeigen</button>';
}
function kopieren(text, meldung) {
 function zeigen() { window.prompt('Link kopieren:', text); }
 if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(meldung); }, zeigen); else zeigen();
}
function vergleich(id, an) {
 var i = VERGL.indexOf(id);
 if (an && i < 0) { if (VERGL.length >= 4) { toast('Höchstens 4 gleichzeitig vergleichen.'); $$('[data-vergl="' + id + '"]').forEach(function (c) { c.checked = false; }); return; } VERGL.push(id); }
 if (!an && i >= 0) VERGL.splice(i, 1);
 $$('[data-vergl]').forEach(function (c) { c.checked = VERGL.indexOf(c.dataset.vergl) >= 0; });
 var l = $('#vergleichsleiste'); l.hidden = !VERGL.length;
 $('#vergleichText').textContent = VERGL.length + (VERGL.length === 1 ? ' ausgewählt' : ' im Vergleich');
}
function vergleichZeigen() {
 if (VERGL.length < 2) { toast('Wähle mindestens zwei Unterkünfte zum Vergleichen.'); return; }
 var us = VERGL.map(function (id) { return NACH_ID[id]; });
 function zeile(titel, fn) { return '<tr><th>' + titel + '</th>' + us.map(function (u) { return '<td>' + fn(u) + '</td>'; }).join('') + '</tr>'; }
 var alleAus = {}; us.forEach(function (u) { (u.ausstattung || []).forEach(function (a) { alleAus[a] = 1; }); });
 var h = '<div class="vg-rahmen"><table class="vg"><thead><tr><th></th>' + us.map(function (u) { return '<td>' + esc(u.name) + '</td>'; }).join('') + '</tr></thead><tbody>' +
  zeile('Region', function (u) { return esc(regionKurz(u.region)) + '<br>' + esc(u.ort); }) +
  zeile('Art', function (u) { return esc(u.art) + esc(sterneText(u)); }) +
  zeile('Ab Grenze', function (u) { return '<b>' + u.grenze.min + ' Min.</b> · ' + zahl(u.grenze.km) + ' km<br>' + esc(u.grenze.uebergang) + ' (' + esc(LAND[u.grenze.land]) + ')'; }) +
  (REISE.start ? zeile('Ab ' + STARTE[REISE.start][0], function (u) { return START_ZEIT[u.id] != null ? dauerText(START_ZEIT[u.id]) : '–'; }) : '') +
  zeile('Pool', function (u) { return esc(POOL[u.pool.art]) + '<br><span class="nein">' + esc(u.pool.text) + '</span>'; }) +
  zeile('Winterpool', function (u) { return u.pool.winter === 'sicher' ? '<span class="gut">belegt</span>' : 'nicht belegt'; }) +
  zeile('Geöffnet', function (u) { return (u.offen && u.offen.sicher ? '<span class="gut">belegt</span> · ' : 'Tage nicht angegeben · ') + esc(u.offen ? u.offen.text : ''); }) +
  zeile('Preis', function (u) { return u.preis ? esc(u.preis.text) : '<span class="nein">keine Angabe</span>'; }) +
  zeile('Bewertung', function (u) { return u.bewertung ? zahl(bewertung10(u), 1) + ' / 10 (' + esc(u.bewertung.quelle) + ')' : '<span class="nein">–</span>'; }) +
  zeile('Bahnhof', function (u) { return u.anreise && u.anreise.bahnhof ? esc(u.anreise.bahnhof) : '<span class="nein">–</span>'; }) +
  Object.keys(AUSST).filter(function (k) { return alleAus[k]; }).map(function (k) {
   return zeile(AUSST[k], function (u) { return (u.ausstattung || []).indexOf(k) >= 0 ? '<span class="gut">✓</span>' : '<span class="nein">–</span>'; }); }).join('') +
  zeile('', function (u) { return '<button class="knopf zweit klein" type="button" data-details="' + esc(u.id) + '">Details</button>'; }) +
  '</tbody></table></div>';
 $('#vergleichInhalt').innerHTML = h;
 blattAuf('#vergleichBlatt');
}

// ---------------------------------------------------------------- Details
function osmRoute(a, b) { return 'https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=' + a[0] + '%2C' + a[1] + '%3B' + b[0] + '%2C' + b[1]; }
function bookingLink(u) {
 var p = ['group_adults=2', 'no_rooms=1', 'group_children=0', 'lang=de'];
 if (REISE.an) { var an = new Date(REISE.an + 'T12:00:00'), ab = new Date(an.getTime() + (REISE.naechte || 3) * 864e5);
  p.push('checkin=' + REISE.an, 'checkout=' + ab.toISOString().slice(0, 10)); }
 if (u.buchung && /booking\.com/.test(u.buchung)) return u.buchung + (u.buchung.indexOf('?') >= 0 ? '&' : '?') + p.join('&');
 return 'https://www.booking.com/searchresults.de.html?ss=' + encodeURIComponent(u.name + ' ' + u.ort.replace(/\s*\(.*\)/, '')) + '&' + p.join('&');
}
function linkHtml(url, text) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(text) + '</a>'; }
function hostVon(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; } }
function detailsZeigen(id) {
 var u = NACH_ID[id]; if (!u) return;
 var start = REISE.start ? STARTE[REISE.start] : STARTE.muc, ziel = [u.lat, u.lon];
 var poolOk = u.pool.winter === 'sicher', offenOk = u.offen && u.offen.sicher;
 var h = bildHtml(u, true, true).replace('class="bild', 'class="d-bild bild') +
  '<div class="d-kopf"><div><h3>' + esc(u.name) + '</h3><p class="zeile">' + esc(u.art) + esc(sterneText(u)) + ' · ' + esc(u.ort) + ' · ' + esc(u.region) + '</p></div>' +
  (u.bewertung ? '<div class="wertung" style="font-size:20px;font-weight:700">★ ' + zahl(bewertung10(u), 1) + '<span class="zeile" style="font-size:12px;font-weight:400">&nbsp;' + esc(u.bewertung.quelle) + '</span></div>' : '') + '</div>' +
  '<div class="d-knoepfe">' + '<a class="knopf haupt" href="' + esc(u.link) + '" target="_blank" rel="noopener noreferrer">Zur Unterkunft</a>' +
   '<a class="knopf zweit" href="' + esc(bookingLink(u)) + '" target="_blank" rel="noopener noreferrer">Bei Booking ' + (u.buchung ? 'ansehen' : 'suchen') + '</a>' +
   '<button class="knopf zweit" type="button" data-merk="' + esc(u.id) + '" aria-pressed="' + !!MERK[u.id] + '">' + (MERK[u.id] ? '♥ Gemerkt' : '♡ Merken') + '</button></div>' +
  '<div class="d-raster">' +
   '<div class="kasten ' + (poolOk ? 'ok' : 'frage') + '"><h4>🏊 Pool – ' + (poolOk ? 'im Winter belegt' : 'Winterbetrieb nicht belegt') + '</h4><p><b>' + esc(POOL[u.pool.art]) + ':</b> ' + esc(u.pool.text) + '</p>' +
    (u.pool.beleg_text ? '<p class="zitat">' + esc(u.pool.beleg_text) + '</p>' : '') + '<p>Quelle: ' + linkHtml(u.pool.beleg, hostVon(u.pool.beleg)) + '</p></div>' +
   '<div class="kasten ' + (offenOk ? 'ok' : 'frage') + '"><h4>📅 Geöffnet ' + esc(D.zeitraum) + ' – ' + (offenOk ? 'belegt' : 'Tage beim Haus erfragen') + '</h4><p>' + esc(u.offen ? u.offen.text : 'keine Angabe') + '</p>' +
    (u.offen && u.offen.beleg ? '<p>Quelle: ' + linkHtml(u.offen.beleg, hostVon(u.offen.beleg)) + '</p>' : '') + '</div>' +
   '<div class="kasten"><h4>🛂 Grenze</h4><p><b>' + u.grenze.min + ' Min.</b> · ca. ' + zahl(u.grenze.km) + ' km ab ' + esc(u.grenze.uebergang) + ' (' + esc(LAND[u.grenze.land]) + ')</p>' +
    '<p class="zeile">' + esc(u.grenze.quelle) + '</p>' +
    (u._ueb ? '<p>' + linkHtml(osmRoute([u._ueb[2], u._ueb[3]], ziel), 'Route ab Grenze ansehen') + '</p>' : '') + '</div>' +
   '<div class="kasten"><h4>🚗 Anreise</h4><div class="d-reise">' +
    (u.anreise && u.anreise.ab_muenchen ? '<div><b>Ab München</b><br>' + esc(u.anreise.ab_muenchen) + '</div>' : '') +
    (START_ZEIT[u.id] != null ? '<div><b>Ab ' + esc(start[0]) + '</b><br>ca. ' + dauerText(START_ZEIT[u.id]) + ' (berechnet)</div>' : '') +
    (u.anreise && u.anreise.bahnhof ? '<div><b>🚆 Bahnhof</b><br>' + esc(u.anreise.bahnhof) + '</div>' : '') +
    (u.anreise && u.anreise.flughafen ? '<div><b>✈ Flughafen</b><br>' + esc(u.anreise.flughafen) + '</div>' : '') +
   '</div><p>' + linkHtml(osmRoute([start[1], start[2]], ziel), 'Route ab ' + start[0]) + ' · ' +
    linkHtml('https://www.openstreetmap.org/?mlat=' + u.lat + '&mlon=' + u.lon + '#map=13/' + u.lat + '/' + u.lon, 'Lage auf der Karte') + '</p>' +
    (u.koord_genau ? '' : '<p class="zeile">Lage ungefähr (Ortsmitte).</p>') + '</div>' +
   '<div class="kasten"><h4>💶 Preis</h4><p>' + (u.preis ? esc(u.preis.text) : 'Keine Angabe gefunden – beim Anbieter ansehen.') + '</p>' +
    (u.preis && u.preis.quelle ? '<p>Quelle: ' + linkHtml(u.preis.quelle, hostVon(u.preis.quelle)) + '</p>' : '') +
    '<p class="zeile">Mit Booking-Genius sind Preise in der eigenen, angemeldeten App oft günstiger.</p></div>' +
   ((u.ausstattung || []).length ? '<div class="kasten"><h4>✨ Ausstattung (belegt)</h4><ul class="liste-ok">' +
    u.ausstattung.filter(function (k) { return AUSST[k]; }).map(function (k) { return '<li>' + AUSST[k] + '</li>'; }).join('') + '</ul></div>' : '') +
   (u.hinweis ? '<div class="kasten"><h4>💡 Hinweis</h4><p>' + esc(u.hinweis) + '</p></div>' : '') +
   '<div class="kasten"><h4>🔗 Alle Quellen</h4><ol class="quellen">' + (u.quellen || []).map(function (q) { return '<li>' + linkHtml(q, hostVon(q)) + '</li>'; }).join('') + '</ol></div>' +
  '</div>';
 $('#detailInhalt').innerHTML = h;
 $('#detailTitel').textContent = u.name;
 blattAuf('#detailBlatt');
 $('#detailInhalt').scrollTop = 0;
}

// ---------------------------------------------------------------- Blaetter + Toast
// STAPEL: was gerade offen ist (Blatt, Galerie, Handy-Karte), je Ebene ein Verlaufseintrag. Zurueck-Taste und ✕
// gehen beide ueber history.back() -> popstate schliesst die oberste Ebene; erst ohne offene Ebene verlaesst man die Seite.
var STAPEL = [], VORHER = null;
function ebeneAuf(e) { STAPEL.push(e); try { history.pushState({ni: STAPEL.length}, ''); } catch (x) {} }
function zurueck() { if (STAPEL.length) history.back(); }
function obenBlatt() { for (var i = STAPEL.length - 1; i >= 0; i--) if (STAPEL[i].blatt) return STAPEL[i].blatt; return null; }
function ebeneZu() {
 var e = STAPEL.pop(); if (!e) return;
 if (e.blatt) {
  e.blatt.hidden = true;
  var drunter = obenBlatt();
  if (drunter) drunter.hidden = false;
  else { $('#schleier').hidden = true; document.body.style.overflow = ''; if (e.vorher && e.vorher.focus) e.vorher.focus({preventScroll: true}); }
 } else if (e.karte) ansicht(false, true);
}
function blattAuf(sel) {
 var b = $(sel), oben = STAPEL.length ? STAPEL[STAPEL.length - 1] : null;
 if (oben && oben.blatt === b) return;                 // schon offen (z. B. Details neu gefuellt)
 var alt = obenBlatt(); if (alt) alt.hidden = true;    // darunterliegendes Blatt ruht, kommt mit Zurueck wieder
 ebeneAuf({blatt: b, vorher: alt ? null : document.activeElement});
 b.hidden = false; $('#schleier').hidden = false; document.body.style.overflow = 'hidden';
 var zu = b.querySelector('.zu'); if (zu) zu.focus({preventScroll: true});
}
function blattZu() { if (obenBlatt()) zurueck(); }
var TOAST_UHR;
function toast(t) { var e = $('#toast'); e.textContent = t; e.classList.add('zeigen'); clearTimeout(TOAST_UHR); TOAST_UHR = setTimeout(function () { e.classList.remove('zeigen'); }, 2600); }

// ---------------------------------------------------------------- Gut zu wissen
function wissenBauen() {
 var tipps = [
  ['📅', 'Stand der Daten', 'Geprüft am ' + new Date(D.stand).toLocaleDateString('de-DE') + ' für den Zeitraum ' + D.zeitraum + '. Preise, Öffnung und freie Zimmer ändern sich – vor dem Buchen beim Anbieter nachsehen.'],
  ['✅', 'Was „belegt“ heißt', 'Bei jeder Unterkunft hier ist belegt, dass der Pool im Winter nutzbar ist – auf der Seite des Hauses, einem Portal oder in Gästebewertungen aus dem Winter. Der Link steht in den Details. Fehlen nur die genauen Öffnungstage, steht das dort; dann kurz beim Haus nachfragen. Häuser, bei denen sich der Winterbetrieb nicht klären ließ, stehen ganz unten extra.'],
  ['📷', 'Fotos', 'Die Fotos kommen direkt von der Seite des Hauses oder dem genannten Portal („Foto: …“). Sie zeigen nicht immer den Winter.'],
  ['🛂', 'Nur offene Übergänge', 'Gerechnet wird ab dem nächsten Grenzübergang, der im Winter offen ist. Im Winter zu: Timmelsjoch, Staller Sattel, Stilfser Joch, Umbrail, Splügen, Gavia, Nufenen, Kleiner St. Bernhard. Die Minuten sind aus Straßenkilometern geschätzt.'],
  ['💶', 'Preise lesen', 'Meist „ab“-Preise laut Quelle – mal pro Person, mal pro Zimmer, oft mit Halbpension. Über Weihnachten und Silvester verlangen viele Häuser Mindestaufenthalte.'],
  ['🏷️', 'Booking-Genius', 'Wer bei Booking angemeldet ist und Genius-Stufe hat, sieht in der eigenen App oft günstigere Preise als ohne Anmeldung. Reisedaten im Filter eintragen, dann öffnen die Booking-Links gleich mit Datum und 2 Personen.'],
  ['❄️', 'Winterausrüstung', 'Italien: auf vielen Straßen vom 15. November bis 15. April Winterreifen- oder Schneekettenpflicht (Schilder beachten). Österreich: situative Winterreifenpflicht vom 1. November bis 15. April. Schneeketten im Kofferraum schaden nie.'],
  ['🛣️', 'Maut & Vignette', 'Österreich: Vignette plus Sondermaut (z. B. Brenner). Schweiz: Autobahnvignette Pflicht. Italien: Autobahnmaut an der Schranke. Mont-Blanc-, Fréjus- und St.-Bernhard-Tunnel kosten extra.'],
  ['🩱', 'Badekappe einpacken', 'In vielen italienischen Hotelpools ist eine Badekappe Pflicht. Bademantel und Schlappen gibt es meist im Zimmer – bei Ferienwohnungen lieber nachfragen.'],
  ['🗺️', 'Karte und Lage', 'Viele Punkte stehen in der Ortsmitte, weil die genaue Lage nicht auf der Quelle stand. Für die echte Adresse in den Details auf „Zur Unterkunft“ tippen.']
 ];
 $('#tipps').innerHTML = tipps.map(function (t) { return '<div class="tipp"><div class="gross">' + t[0] + '</div><b>' + esc(t[1]) + '</b>' + esc(t[2]) + '</div>'; }).join('');
 var unklar = []; D.gebiete.forEach(function (g) { (g.unklar || []).forEach(function (u) { unklar.push(u); }); });
 var un = $('#unklar');
 un.hidden = !unklar.length;
 un.querySelector('summary').textContent = 'Nicht sicher klärbar (' + unklar.length + ') – Pool vorhanden, Winterbetrieb aber nirgends belegt';
 un.querySelector('p').textContent = 'Diese Häuser haben laut Quelle einen Pool. Ob er jetzt im Winter offen ist, stand nirgends – deshalb nicht in der Liste oben. Wer eins davon mag: vorher beim Haus nachfragen.';
 un.querySelector('ul').innerHTML = unklar.sort(function (a, b) { return a.name.localeCompare(b.name, 'de'); }).map(function (u) {
  return '<li><b>' + linkHtml(u.link, u.name) + '</b> · ' + esc(u.ort) + ' · ' + esc(POOL[u.pool.art] || '') + ' – ' + esc(u.grund_unklar) + '</li>'; }).join('');
 var weg = []; D.gebiete.forEach(function (g) { (g.abgelehnt || []).forEach(function (a) { weg.push(a); }); });
 var det = $('#aussortiert');
 det.querySelector('summary').textContent = 'Geprüft und aussortiert (' + weg.length + ') – warum diese nicht auf der Liste stehen';
 det.querySelector('ul').innerHTML = weg.map(function (a) { return '<li><b>' + esc(a.name) + '</b> – ' + esc(a.grund) + '</li>'; }).join('');
}

// ---------------------------------------------------------------- Karte (MapLibre + OpenFreeMap)
var KARTE_LAEDT = false, MARKER = {}, UEB_MARKER = [];
var LIB = 'https://unpkg.com/maplibre-gl@4.7.1/dist/', LIB_CSS = LIB, STIL ='https://tiles.openfreemap.org/styles/positron';
// Nur zum Pruefen ohne Netz: ?lib=<relativer Ordner>/ (nur eigene, relative Pfade) und ?stil=schlicht
(function () {
 var q = new URLSearchParams(location.search), ok = function (l) { return l && /^(\.\.\/)+[\w.\-\/]+\/$/.test(l) && l.indexOf('//') < 0; };
 if (ok(q.get('lib'))) { LIB = q.get('lib'); LIB_CSS = ok(q.get('libcss')) ? q.get('libcss') : LIB; }
 if (q.get('stil') === 'schlicht') STIL = null;
})();
// Rueckfall, wenn der Kacheldienst nicht antwortet: schlichte Flaeche, Punkte und Grenzlinie bleiben
var STIL_SCHLICHT = {version: 8, sources: {}, layers: [{id: 'grund', type: 'background', paint: {'background-color': '#e9eef2'}}]};
function karteLaden() {
 if (KARTE || KARTE_LAEDT) return; KARTE_LAEDT = true;
 var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = LIB_CSS + 'maplibre-gl.css'; document.head.appendChild(css);
 var s = document.createElement('script'); s.src = LIB + 'maplibre-gl.js';
 s.onload = function () {
  if (!STIL) return karteStarten(STIL_SCHLICHT);
  fetch(STIL).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(karteStarten)
   .catch(function () { karteStarten(STIL_SCHLICHT); toast('Kartenhintergrund gerade nicht erreichbar – Punkte werden trotzdem gezeigt.'); });
 };
 s.onerror = function () { $('#karteHinweis').textContent = 'Karte gerade nicht erreichbar – die Liste funktioniert trotzdem.'; KARTE_LAEDT = false; };
 document.head.appendChild(s);
}
function karteStarten(stil) {
 if (!window.maplibregl) return;
 var m = new maplibregl.Map({container: 'karte', style: stil, center: [10.4, 45.9], zoom: 5.6,
  attributionControl: {compact: true}, cooperativeGestures: false, dragRotate: false, pitchWithRotate: false});
 m.touchZoomRotate.disableRotation();
 m.addControl(new maplibregl.NavigationControl({showCompass: false}), 'top-right');
 m.on('error', function () {});
 m.on('load', function () {
  KARTE = m; $('#karteHinweis').hidden = true;
  m.addSource('u', {type: 'geojson', data: geo(), cluster: true, clusterRadius: 44, clusterMaxZoom: 12});
  m.addLayer({id: 'u-unsichtbar', type: 'circle', source: 'u', paint: {'circle-radius': 1, 'circle-opacity': 0}});
  m.addSource('grenze', {type: 'geojson', data: {type: 'Feature', geometry: {type: 'LineString', coordinates: GRENZLINIE.map(function (p) { return [p[1], p[0]]; })}}});
  m.addLayer({id: 'grenze', type: 'line', source: 'grenze', paint: {'line-color': '#ff4f3a', 'line-width': 1.5, 'line-dasharray': [2, 2], 'line-opacity': 0.45}}, 'u-unsichtbar');
  UEBERGANG.forEach(function (x) {
   var e = document.createElement('div'); e.className = 'ueb-m'; e.title = 'Grenzübergang ' + x[0] + ' (Lage ungefähr)';
   e.innerHTML = '<span>' + esc(x[0].split(' (')[0]) + '</span>';
   UEB_MARKER.push(new maplibregl.Marker({element: e}).setLngLat([x[3], x[2]]).addTo(m));
  });
  m.on('render', markerZeichnen);
  m.on('zoomend', function () { document.getElementById('karte').classList.toggle('nah', m.getZoom() >= 7.5); });
  m.on('moveend', function () { KARTE_GRENZEN = m.getBounds(); if (KOPPELN) zeigen(); });
  rahmen(true);
 });
}
function geo() {
 return {type: 'FeatureCollection', features: TREFFER.map(function (u) {
  return {type: 'Feature', geometry: {type: 'Point', coordinates: [u._lon, u._lat]}, properties: {id: u.id, st: u._st}}; })};
}
function karteDaten() { if (!KARTE || !KARTE.getSource('u')) return; KARTE.getSource('u').setData(geo()); MARKER_ALT = null; }
var MARKER_ALT = null;
function markerZeichnen() {
 if (!KARTE || !KARTE.isSourceLoaded('u')) return;
 var neu = {}, fs = KARTE.querySourceFeatures('u');
 fs.forEach(function (f) {
  var p = f.properties, k = p.cluster ? 'c' + p.cluster_id : p.id;
  if (neu[k]) return;
  var mk = MARKER[k];
  if (!mk) {
   var e = document.createElement('button'); e.type = 'button';
   if (p.cluster) {
    e.className = 'kl-m'; e.textContent = p.point_count;
    var g = Math.min(56, 30 + Math.sqrt(p.point_count) * 4); e.style.width = e.style.height = g + 'px';
    e.addEventListener('click', function () { klusterAuf(p.cluster_id, f.geometry.coordinates); });
   } else {
    var u = NACH_ID[p.id];
    e.className = 'pt-m st' + u._st; e.dataset.id = u.id;
    e.innerHTML = (MERK[u.id] ? '♥ ' : '') + u.grenze.min + '′';
    e.title = u.name;
    e.addEventListener('click', function (ev) { ev.stopPropagation(); popupZeigen(u); });
   }
   mk = MARKER[k] = new maplibregl.Marker({element: e}).setLngLat(f.geometry.coordinates);
  } else if (!p.cluster) {
   var uu = NACH_ID[p.id]; mk.getElement().innerHTML = (MERK[uu.id] ? '♥ ' : '') + uu.grenze.min + '′';
  }
  neu[k] = mk;
  if (!mk._drauf) { mk.addTo(KARTE); mk._drauf = true; }
 });
 Object.keys(MARKER).forEach(function (k) { if (!neu[k] && MARKER[k]._drauf) { MARKER[k].remove(); MARKER[k]._drauf = false; } });
}
function klusterAuf(id, mitte) {
 var src = KARTE.getSource('u'), weiter = function (z) { KARTE.easeTo({center: mitte, zoom: Math.min(z + 0.3, 14)}); };
 var r = src.getClusterExpansionZoom(id, function (err, z) { if (!err) weiter(z); });
 if (r && r.then) r.then(weiter).catch(function () {});
}
var POPUP = null;
function popupZeigen(u) {
 if (POPUP) POPUP.remove();
 var e = document.createElement('div'); e.className = 'pop';
 e.innerHTML = bildHtml(u, true) + '<div class="pop-in"><b>' + esc(u.name) + '</b>' + esc(u.ort) + ' · ' + esc(POOL[u.pool.art]) +
  '<br>' + (u._st === 2 ? '✓ Winterpool und Öffnung belegt' : '✓ Winterpool belegt') +
  '<button class="knopf haupt klein" type="button" data-details="' + esc(u.id) + '">Details</button></div>';
 POPUP = new maplibregl.Popup({offset: 14, maxWidth: '260px', closeButton: true}).setLngLat([u._lon, u._lat]).setDOMContent(e).addTo(KARTE);
}
function rahmen(alles) {
 if (!KARTE) return;
 var liste = alles || !TREFFER.length ? U : TREFFER;
 var b = new maplibregl.LngLatBounds();
 liste.forEach(function (u) { b.extend([u._lon, u._lat]); });
 KARTE.fitBounds(b, {padding: 40, maxZoom: 11, duration: alles ? 0 : 700});
}
function karteHervor(id, an) {
 var k = MARKER[id]; if (k && k._drauf) k.getElement().classList.toggle('hervor', an);
}

// ---------------------------------------------------------------- Ansicht Liste/Karte
function handy() { return window.innerWidth < 1100; }
function karteEbene() { for (var i = 0; i < STAPEL.length; i++) if (STAPEL[i].karte) return true; return false; }
function ansicht(mitKarte, ausVerlauf) {
 // Am Handy ist die Karte eine eigene Ansicht ueber der Liste -> eigener Verlaufseintrag
 if (!ausVerlauf && handy()) {
  if (mitKarte && !karteEbene()) ebeneAuf({karte: true});
  else if (!mitKarte && karteEbene()) { zurueck(); return; }
 }
 document.body.classList.toggle('mit-karte', mitKarte);
 $('#umschalterText').textContent = mitKarte ? (window.innerWidth >= 1100 ? 'Karte ausblenden' : 'Liste') : 'Karte';
 $('#koppelnFeld').hidden = !mitKarte || window.innerWidth < 1100;
 if (mitKarte) { karteLaden(); setTimeout(function () { if (KARTE) KARTE.resize(); }, 60); }
}
function leisteMessen() { document.documentElement.style.setProperty('--leiste-h', $('#leiste').offsetHeight + 'px'); }

// ---------------------------------------------------------------- Fahrzeiten ab Startort (OSRM, oeffentlicher Dienst)
function startZeitenHolen() {
 var s = STARTE[REISE.start], info = $('#startInfo');
 START_ZEIT = {}; startZeitenZeigen();
 if (!s) { info.textContent = ''; return; }
 info.textContent = 'Berechne Fahrzeiten ab ' + s[0] + ' …';
 var punkte = [[s[2], s[1]]].concat(U.map(function (u) { return [u.lon, u.lat]; }));
 var url = 'https://router.project-osrm.org/table/v1/driving/' + punkte.map(function (p) { return p[0].toFixed(4) + ',' + p[1].toFixed(4); }).join(';') +
  '?sources=0&annotations=duration';
 fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
  var d = j.durations && j.durations[0]; if (!d) throw new Error('leer');
  U.forEach(function (u, i) { if (d[i + 1] != null) START_ZEIT[u.id] = d[i + 1]; });
  info.textContent = 'Fahrzeiten ab ' + s[0] + ' berechnet (ohne Stau, Pausen und Wintersperren – eher knapp). Sortieren: „Fahrzeit ab Startort“.';
  startZeitenZeigen(); if (SORT === 'start') zeigen();
 }).catch(function () { info.textContent = 'Der Routendienst antwortet gerade nicht – Routen-Links in den Details gehen trotzdem.'; });
}

// ---------------------------------------------------------------- Ereignisse
function ereignisse() {
 var suchUhr;
 $('#suche').addEventListener('input', function (e) { clearTimeout(suchUhr); suchUhr = setTimeout(function () { F.q = e.target.value.trim(); zeigen(); }, 120); });
 $('#suche').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.target.blur(); $('#liste').scrollIntoView(); } });
 $('#sort').addEventListener('change', function (e) {
  SORT = e.target.value;
  if (SORT === 'start' && !REISE.start) { toast('Erst im Filter unter „Anreise“ einen Startort wählen.'); blattAufFilter(); }
  zeigen();
 });
 $('#filterKnopf').addEventListener('click', blattAufFilter);
 $('#merkKnopf').addEventListener('click', function () { F.merk = !F.merk; F.geteilt = null; zeigen(); $('#liste').scrollIntoView(); });
 $('#regionen').addEventListener('click', function (e) {
  var b = e.target.closest('.reg'); if (!b) return; F.region = b.dataset.region; zeigen(); rahmen(F.region === 'alle');
  b.scrollIntoView({block: 'nearest', inline: 'center', behavior: WENIG ? 'auto' : 'smooth'});
 });
 $('#schnell').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; SCHNELL[+b.dataset.schnell][2](); zeigen(); });
 $('#filterInhalt').addEventListener('click', function (e) {
  var b = e.target.closest('[data-feld]'); if (!b) return;
  var f = b.dataset.feld, w = b.dataset.wert;
  if (b.dataset.mehr) umschalten(F[f], w); else F[f] = isNaN(parseFloat(w)) ? w : parseFloat(w);
  filterBlattSync(); zeigen();
 });
 $('#filterInhalt').addEventListener('input', function (e) {
  var t = e.target;
  if (t.id === 'fMin') F.maxMin = +t.value;
  else if (t.id === 'fPreis') F.preisMax = +t.value >= PREIS_MAX ? 0 : +t.value;
  else return;
  filterBlattSync(); zeigen();
 });
 $('#filterInhalt').addEventListener('change', function (e) {
  var t = e.target;
  if (t.id === 'fUeb') F.ueb = t.value;
  else if (t.id === 'fOhnePreis') F.ohnePreis = t.checked;
  else if (t.dataset.ausst) umschalten(F.ausst, t.dataset.ausst);
  else if (t.id === 'fStart') { REISE.start = t.value; lsSchreiben('ni-reise', REISE); startZeitenHolen(); }
  else if (t.id === 'fAn') { REISE.an = t.value; lsSchreiben('ni-reise', REISE); }
  else if (t.id === 'fNaechte') { REISE.naechte = +t.value; lsSchreiben('ni-reise', REISE); }
  else return;
  filterBlattSync(); zeigen();
 });
 $('#karten').addEventListener('click', function (e) {
  if (e.target.closest('[data-blaettern]')) return;   // Foto-Pfeile blaettern nur, oeffnen nichts
  var h = e.target.closest('[data-merk]'); if (h) { e.stopPropagation(); merken(h.dataset.merk); return; }
  if (e.target.closest('.vergl')) return;
  var k = e.target.closest('.ku'); if (k) detailsZeigen(k.dataset.id);
 });
 $('#karten').addEventListener('change', function (e) { var c = e.target.closest('[data-vergl]'); if (c) vergleich(c.dataset.vergl, c.checked); });
 $('#karten').addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.classList.contains('ku')) detailsZeigen(e.target.dataset.id); });
 $('#karten').addEventListener('mouseover', function (e) { var k = e.target.closest('.ku'); if (k) karteHervor(k.dataset.id, true); });
 $('#karten').addEventListener('mouseout', function (e) { var k = e.target.closest('.ku'); if (k) karteHervor(k.dataset.id, false); });
 document.addEventListener('click', function (e) {
  var bl = e.target.closest('[data-blaettern]'); if (bl) { e.stopPropagation(); blaettern(bl.parentNode.querySelector('.foto-streifen, .galerie-streifen'), +bl.dataset.blaettern); return; }
  var gf = e.target.closest('#detailInhalt .foto'); if (gf) { galerieZeigen(gf.parentNode.dataset.fotoId, [].indexOf.call(gf.parentNode.children, gf)); return; }
  var d = e.target.closest('[data-details]'); if (d) { detailsZeigen(d.dataset.details); return; }
  var m = e.target.closest('#detailInhalt [data-merk]'); if (m) { merken(m.dataset.merk); m.textContent = MERK[m.dataset.merk] ? '♥ Gemerkt' : '♡ Merken'; return; }
  var a = e.target.closest('[data-aktion]'); if (!a) return;
  var was = a.dataset.aktion;
  if (was === 'schliessen') blattZu();
  else if (was === 'zuruecksetzen') { var g = F.geteilt, mk = F.merk; F = JSON.parse(JSON.stringify(GRUND)); F.geteilt = g; F.merk = mk; $('#suche').value = ''; if (!$('#filterBlatt').hidden) filterBlattSync(); zeigen(); }
  else if (was === 'vergleichen') vergleichZeigen();
  else if (was === 'vergleichLeeren') { VERGL = []; vergleich('', false); }
  else if (was === 'merkTeilen') kopieren(location.href.split('#')[0] + '#merk=' + encodeURIComponent(Object.keys(MERK).join(',')), 'Link kopiert – einfach im Chat einfügen.');
  else if (was === 'merkAus') { F.merk = false; zeigen(); }
  else if (was === 'geteiltUebernehmen') { F.geteilt.forEach(function (id) { MERK[id] = 1; }); lsSchreiben('ni-merk', MERK); toast('In deine Merkliste übernommen.'); F.geteilt = null; F.merk = true; history.replaceState(null, '', location.pathname); zeigen(); }
  else if (was === 'geteiltAus') { F.geteilt = null; history.replaceState(null, '', location.pathname); $('#geteilt').hidden = true; zeigen(); }
 });
 $('#schleier').addEventListener('click', function () { blattZu(); });
 document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') blattZu();
  else if (!$('#galerieBlatt').hidden && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) blaettern($('#galerieStreifen'), e.key === 'ArrowRight' ? 1 : -1);
 });
 window.addEventListener('popstate', function (e) {
  var ziel = (e.state && e.state.ni) || 0;
  while (STAPEL.length > ziel) ebeneZu();
 });
 // Foto laedt nicht -> raus; keins mehr da -> gezeichnetes Ersatzbild bleibt
 document.addEventListener('error', function (e) {
  var img = e.target; if (!img || img.tagName !== 'IMG' || !img.closest('.foto') || img.closest('#galerieBlatt')) return;
  var fig = img.closest('.foto'), streifen = fig.parentNode, rahmen = streifen.parentNode;
  fig.remove();
  var punkte = rahmen.querySelector('.punkte'); if (punkte && punkte.lastElementChild) punkte.lastElementChild.remove();
  var n = streifen.children.length;
  if (n < 2) $$('.punkte, .bl-pfeil', rahmen).forEach(function (x) { if (x.parentNode === rahmen) x.remove(); });
  if (!n) { streifen.remove(); rahmen.classList.remove('mit-foto'); }
  fotoPunkte(streifen);
 }, true);
 document.addEventListener('scroll', function (e) {
  var s = e.target; if (s.classList && (s.classList.contains('foto-streifen') || s.classList.contains('galerie-streifen'))) fotoPunkte(s);
 }, true);
 $('#umschalter').addEventListener('click', function () {
  var an = !document.body.classList.contains('mit-karte'); ansicht(an);
  if (handy()) window.scrollTo({top: $('#liste').offsetTop - $('#leiste').offsetHeight, behavior: 'auto'});
 });
 $('#heldKarte').addEventListener('click', function () { ansicht(true); $('#liste').scrollIntoView({behavior: WENIG ? 'auto' : 'smooth'}); });
 $('#koppeln').addEventListener('change', function (e) { KOPPELN = e.target.checked; if (KARTE) KARTE_GRENZEN = KARTE.getBounds(); zeigen(); });
 // Umschalter erst nach dem Kopf zeigen; Karte laden, sobald die Liste naht (Desktop: geteilte Ansicht)
 new IntersectionObserver(function (es) {
  var weg = !es[0].isIntersecting;
  $('#umschalter').classList.toggle('zeigen', weg); $('#leiste').classList.toggle('schwebt', weg);
  if (weg && document.body.classList.contains('mit-karte')) karteLaden();
 }, {threshold: 0}).observe($('#held'));
 if (document.body.classList.contains('mit-karte')) ansicht(true);
 window.addEventListener('resize', function () { leisteMessen(); if (KARTE) KARTE.resize(); });
 if (REISE.start) startZeitenHolen();
}
function blattAufFilter() { filterBlattSync(); blattAuf('#filterBlatt'); }

// ---------------------------------------------------------------- Fotos blaettern + Galerie
function blaettern(streifen, r) {
 if (!streifen) return;
 var b = streifen.clientWidth, i = Math.round(streifen.scrollLeft / b) + r, n = streifen.children.length;
 i = (i + n) % n;   // am Ende wieder zum ersten
 streifen.scrollTo({left: i * b, behavior: WENIG ? 'auto' : 'smooth'});
}
function fotoPunkte(streifen) {
 if (!streifen || !streifen.parentNode) return;
 var i = Math.round(streifen.scrollLeft / Math.max(1, streifen.clientWidth));
 var p = streifen.parentNode.querySelector('.punkte');
 if (p) [].forEach.call(p.children, function (x, j) { x.classList.toggle('an', j === i); });
 if (streifen.id === 'galerieStreifen') $('#galerieZahl').textContent = (i + 1) + ' / ' + streifen.children.length;
}
function galerieZeigen(id, start) {
 var u = NACH_ID[id]; if (!u) return;
 // nur die Fotos, die im Detail-Streifen geladen haben (kaputte sind dort schon raus)
 var da = $$('#detailInhalt .foto img').map(function (i) { return i.getAttribute('src'); });
 var fs = fotos(u).filter(function (b) { return da.indexOf(b.url) >= 0; });
 if (!fs.length) return;
 var s = $('#galerieStreifen');
 s.innerHTML = fs.map(function (b) {
  return '<figure class="g-foto"><img src="' + esc(b.url) + '" alt="' + esc(u.name + ' – ' + (b.zeigt || 'Foto')) + '" referrerpolicy="no-referrer" decoding="async">' +
   '<figcaption>' + esc(b.zeigt || '') + (b.zeigt ? ' · ' : '') + 'Foto: ' + esc(b.quelle) + '</figcaption></figure>'; }).join('');
 $('#galerieTitel').textContent = u.name;
 $$('#galerieBlatt .bl-pfeil').forEach(function (x) { x.hidden = fs.length < 2; });
 blattAuf('#galerieBlatt');
 s.scrollLeft = (start || 0) * s.clientWidth; fotoPunkte(s);
}

laden();
})();
