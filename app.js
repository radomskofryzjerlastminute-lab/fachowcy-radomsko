"use strict";
var $ = function (i) { return document.getElementById(i); }, L = null, JA = null, M = null, ADM = false, AL = [], ZLE = [], EDYCJA = false, T = null, INFO = "";
var N = {}; BRANZE.forEach(function (g) { g.b.forEach(function (b) { N[b[0]] = { n: b[1], g: g }; }); });
var DT = ["pon.", "wt.", "śr.", "czw.", "pt.", "sob.", "niedz."], DP = ["poniedziałek", "wtorek", "środa", "czwartek", "piątek", "sobota", "niedziela"], KIEDY = { pilne: "Pilne, na dziś lub jutro", tydzien: "W ciągu tygodnia", miesiac: "W ciągu miesiąca", elastycznie: "Mogę poczekać" };
var IK = { tel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>', sms: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z"/></svg>' };
function e(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
function telT(t) { return String(t).replace(/(\d{3})(?=\d)/g, "$1 "); }
function teraz() { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date()).slice(0, 5); }
function dt(d) { return (new Date(d + "T12:00Z").getUTCDay() + 6) % 7; }
function dd(d) { return +d.slice(8, 10) + "." + d.slice(5, 7); }
function dzienT(d) { return d === DZIEN(0) ? "dziś" : d === DZIEN(1) ? "jutro" : DT[dt(d)] + " " + dd(d); }
function dataT(d) { return new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(d + "T12:00Z")); }
function gz(t) { return t.replace(/^0/, ""); }
function min(t) { return +t.slice(0, 2) * 60 + +t.slice(3, 5); }
function hm(m) { return ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); }
function lb(n, a, b, c) { return n + " " + (n === 1 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? b : c); }
function wolne(x) { var t = DZIEN(0) + teraz(); return (x.terminy || []).filter(function (y) { return y.data + y.do > t; }); }
var PAS = POKAZ ? '<p class="uw"><b>Wersja pokazowa.</b> Fachowcy są przykładowi, nic nie zostanie wysłane ani zapisane.</p>' : "";

/* ---- mieszkaniec ---- */
function klucz(x) { var w = wolne(x); return x.pilne ? "0" : w.length ? "1" + w[0].data + w[0].od : x.wolny_od ? "2" + x.wolny_od : "3" + x.nazwa; }
function poKolei(l) { return l.slice().sort(function (a, b) { return klucz(a) < klucz(b) ? -1 : 1; }); }
function sms(x) { var w = wolne(x)[0]; return "sms:+48" + x.telefon + (/iPhone|iPad|iPod/.test(navigator.userAgent) ? "&" : "?") + "body=" + encodeURIComponent("Dzień dobry, " + (w ? "pytam o wolny termin: " + dzienT(w.data) + ", " + gz(w.od) : "pytam o najbliższy wolny termin") + ". Chodzi o: "); }
function karta(x, b) {
  var w = wolne(x), ile = 4, ko = /^(45|50|51|53|57|60|66|69|72|73|78|79|88)/.test(x.telefon);
  return '<li class="fa"><div class="gora">' + RYSUNEK(b && x.branze.indexOf(b) >= 0 ? b : x.branze[0]) + "<div>" + (x.pilne ? '<span class="zn">Przyjmie dziś pilne zlecenie</span>' : "") + "<h3>" + e(x.nazwa) + "</h3><p>" + x.branze.map(function (k) { return N[k] ? N[k].n : ""; }).join(" · ") + "</p><p>" + e(x.miejsce) + "</p></div></div>" +
    '<div class="ter">' + (w.length ? "<ul>" + w.slice(0, ile).map(function (t) { return "<li><b>" + dzienT(t.data) + '</b><span class="g">' + gz(t.od) + "–" + gz(t.do) + '</span><span class="ce">' + (t.cena ? "od " + t.cena + " zł" : "") + "</span>" + (t.usluga ? '<span class="u">' + e(t.usluga) + "</span>" : "") + "</li>"; }).join("") + "</ul>" + (w.length > ile ? '<p class="c">i ' + lb(w.length - ile, "kolejny termin", "kolejne terminy", "kolejnych terminów") + "</p>" : "") : "") +
    (x.wolny_od && x.wolny_od > DZIEN(0) ? '<p class="wo">Większe prace: <b>wolne od ' + dataT(x.wolny_od) + "</b></p>" : !w.length ? '<p class="wo">Zadzwoń i zapytaj o termin.</p>' : "") + "</div>" + (x.opis ? '<p class="op">' + e(x.opis) + "</p>" : "") +
    '<div class="bil"><a class="btn po" href="tel:+48' + e(x.telefon) + '">' + IK.tel + "Zadzwoń</a>" + (ko ? '<a class="btn dr" href="' + e(sms(x)) + '">' + IK.sms + "SMS</a>" : "") + '</div><details><summary>Telefon i godziny pracy</summary><p><b>' + telT(e(x.telefon)) + '</b></p><div class="gdz">' + (x.godziny || []).map(function (h, i) { return "<span>" + DP[i] + "</span><span>" + (h ? gz(e(h[0])) + "–" + gz(e(h[1])) : "nieczynne") + "</span>"; }).join("") + "</div></details></li>";
}
function start() {
  var l = L || [], z = poKolei(l.filter(function (x) { return x.pilne || wolne(x).length; }));
  $("start").innerHTML = '<div class="hero"><h1>Znajdź fachowca, który ma wolny termin</h1><p>Mechanik, remont, elektryk i inni. Zadzwoń albo opisz zlecenie.</p></div>' + '<div style="margin:16px 0"><minutek-okno tekst="Kogo szukasz?" pole="Zapytaj…" pytania="Mechanik|Hydraulik|Elektryk|Remont" kolor="#16323b"><a href="https://aplikacje.radomskolastminute.pl/#minutek">Zapytaj Minutka</a></minutek-okno></div>' + PAS +
    BRANZE.map(function (g) { return '<div class="grupa"><h3>' + g.g + '</h3><div class="kafle ' + g.k + '">' + g.b.map(function (b) { var n = l.filter(function (x) { return x.branze.indexOf(b[0]) >= 0 && (x.pilne || wolne(x).length); }).length; return '<a href="#b=' + b[0] + '">' + RYSUNEK(b[0]) + "<span>" + b[1] + "</span>" + (n ? "<small>wolny termin</small>" : "") + "</a>"; }).join("") + "</div></div>"; }).join("") +
    '<div class="pas"><h2>Nie chcesz dzwonić po kolei?</h2><p>Napisz, co jest do zrobienia. Fachowcy z tej branży oddzwonią.</p><a class="btn sz" href="#zlecenie">Opisz zlecenie</a></div>' +
    (z.length ? "<h2>Najbliższe wolne terminy</h2>" + '<ul class="lista">' + z.slice(0, 4).map(function (x) { return karta(x); }).join("") + "</ul>" : "") +
    '<div class="karta"><h3>Jesteś fachowcem?</h3><p>Wpisz wolny termin, a klient zadzwoni prosto do Ciebie. Bez opłat i prowizji.</p><a class="btn dr" href="#konto">Dodaj się</a></div>';
}
function lista(k) {
  var g = N[k].g, l = poKolei((L || []).filter(function (x) { return x.branze.indexOf(k) >= 0; }));
  $("lista").innerHTML = '<a class="wroc" href="#start">‹ Wszystkie branże</a><div class="nag">' + RYSUNEK(k) + "<div><h2>" + N[k].n + '</h2><p class="c">' + (L ? lb(l.length, "fachowiec", "fachowców", "fachowców") : "Wczytuję…") + '</p></div></div><div class="filtr" aria-label="Podobne branże">' + g.b.map(function (b) { return '<a href="#b=' + b[0] + '"' + (b[0] === k ? ' aria-current="page"' : "") + ">" + b[1] + "</a>"; }).join("") + "</div>" + PAS +
    (L === false ? '<p class="uw">Nie udało się wczytać listy. Sprawdź internet.</p><button type="button" class="btn" data-odsw>Spróbuj ponownie</button>' : l.length ? '<ul class="lista">' + l.map(function (x) { return karta(x, k); }).join("") + "</ul>" : L ? '<div class="karta"><h3>Nikogo tu jeszcze nie ma</h3><p>Fachowcy dopiero się dopisują. Znasz kogoś dobrego? Wyślij mu tę aplikację.</p><button type="button" class="btn dr" data-zapros>Zaproś fachowca</button></div>' : "") +
    '<div class="pas"><h2>Żaden termin nie pasuje?</h2><a class="btn sz" href="#zlecenie=' + k + '">Opisz zlecenie</a></div>';
  var a = document.querySelector("#lista [aria-current]"); if (a) a.parentNode.scrollLeft = a.offsetLeft - 60;
}
function wybor(typ, zazn) { return BRANZE.map(function (g) { return '<fieldset><legend class="c">' + g.g + '</legend><div class="wyb">' + g.b.map(function (b) { return '<label><input type="' + typ + '" name="br" value="' + b[0] + '"' + (zazn.indexOf(b[0]) >= 0 ? " checked" : "") + ">" + RYSUNEK(b[0]) + "<span>" + b[1] + "</span></label>"; }).join("") + "</div></fieldset>"; }).join(""); }
function zazn() { return [].map.call(document.querySelectorAll("section:not([hidden]) [name=br]:checked"), function (x) { return x.value; }); }
function zlecenie(k) {
  $("zlecenie").innerHTML = "<h2>Opisz zlecenie</h2>" + PAS + '<form id="fz" novalidate><details' + (k ? "" : " open") + '><summary id="ktoT">Kogo szukasz?' + (k ? " " + N[k].n : "") + "</summary>" + wybor("radio", [k]) + '</details><label>Co jest do zrobienia?<small>Napisz jak najdokładniej: marka auta, wymiary, co się dzieje.</small><textarea id="z-op" maxlength="500"></textarea></label><label>Gdzie?<input id="z-gd" maxlength="80" placeholder="np. Radomsko, ul. Piastowska"></label><label>Na kiedy?<select id="z-ki">' + Object.keys(KIEDY).map(function (x) { return '<option value="' + x + '"' + (x === "tydzien" ? " selected" : "") + ">" + KIEDY[x] + "</option>"; }).join("") + '</select></label><div class="dwa"><label>Imię<input id="z-im" maxlength="40" autocomplete="given-name"></label><label>Telefon<input id="z-te" type="tel" inputmode="tel" autocomplete="tel" maxlength="16"></label></div><label class="zg"><input type="checkbox" id="z-zg"><span>Zgadzam się, żeby sprawdzeni fachowcy z tej branży widzieli moje zlecenie, imię i telefon przez 14 dni.</span></label><p class="info zle" id="info" role="alert"></p><button class="btn po sz">Wyślij zlecenie</button><p class="c">Na stronie nikt obcy nie zobaczy Twojego numeru.</p></form>';
  $("fz").addEventListener("change", function (x) { if (x.target.name === "br") $("ktoT").textContent = "Kogo szukasz? " + N[x.target.value].n; });
  forma($("fz"), async function () {
    var b = zazn()[0], d = { branza: b, opis: $("z-op").value.trim(), gdzie: $("z-gd").value.trim(), kiedy: $("z-ki").value, imie: $("z-im").value.trim(), telefon: numer($("z-te").value) };
    if (!b) { document.querySelector("#fz details").open = true; zle("Wybierz, kogo szukasz."); } if (d.opis.length < 10) zle("Opisz zlecenie: co najmniej 10 znaków.", "z-op"); if (d.gdzie.length < 2) zle("Napisz, gdzie to jest.", "z-gd"); if (!/^[1-9]\d{8}$/.test(d.telefon)) zle("Podaj 9 cyfr telefonu.", "z-te"); if (!$("z-zg").checked) zle("Zaznacz zgodę.", "z-zg");
    var o = await Z.zlecenie(d), u = location.origin + location.pathname + "#moje=" + o.id + "." + o.klucz, n = (L || []).filter(function (x) { return x.branze.indexOf(b) >= 0; }).length;
    $("zlecenie").innerHTML = '<div class="karta"><h2>Wysłane</h2><p>' + (n ? "Zobaczy je " + lb(n, "fachowiec", "fachowców", "fachowców") + " z branży " + N[b].n + ". Czekaj na telefon." : "W tej branży nie ma jeszcze nikogo. Zlecenie poczeka 14 dni, ale lepiej szukaj też gdzie indziej.") + '</p><p><b>Zachowaj swój link.</b> Gdy sprawa będzie załatwiona, usuniesz nim zlecenie.</p><div class="bil"><button type="button" class="btn" data-kop="' + e(u) + '">Kopiuj link</button><a class="btn dr" href="' + e(u.slice(u.indexOf("#"))) + '">Moje zlecenie</a></div></div>'; scrollTo(0, 0);
  });
}
function moje(id, k) {
  var s = $("moje"); s.innerHTML = "<p>Wczytuję…</p>";
  function rys(o) { s.innerHTML = "<h2>Moje zlecenie</h2>" + PAS + '<div class="karta">' + (!o ? "<p>Tego zlecenia już nie ma.</p>" : o.usuniete ? "<p>Zlecenie i Twój numer zostały usunięte.</p>" : "<h3>" + (N[o.branza] || {}).n + '</h3><p style="white-space:pre-line">' + e(o.opis) + '</p><p class="c">Widoczne do ' + dataT(o.wygasa.slice(0, 10)) + '.</p><button type="button" class="btn us" id="m-us">Załatwione, usuń zlecenie</button>') + "</div>"; pewne($("m-us"), function () { return Z.autor(id, k, true).then(rys); }); }
  Z.autor(id, k).then(rys).catch(function () { s.innerHTML = '<p class="uw">Nie udało się połączyć. Sprawdź internet.</p>'; });
}

/* ---- wspólne dla formularzy ---- */
function numer(t) { return t.replace(/\D/g, "").replace(/^(0048|48)(?=\d{9}$)/, ""); }
function zle(t, id) { if (id) { var p = $(id), d = p.closest("details"); if (d) d.open = true; p.focus(); } throw new Error(t); }
function blad(t, dobrze) { var i = $("info"); if (!i) return; i.textContent = t || ""; i.classList.toggle("zle", !dobrze); }
function opis(x) { return /fetch|network/i.test(x.message) ? "Brak internetu. Spróbuj ponownie. Wpisane dane zostały." : x.message; }
async function rob(b, f) { if (b.disabled) return; b.disabled = true; blad(""); try { await f(); } catch (x) { blad(opis(x)); } b.disabled = false; }
function forma(f, w) { f.addEventListener("submit", function (x) { x.preventDefault(); rob(f.querySelector("button:not([type=button])"), w); }); }
function klik(b, f) { if (b) b.addEventListener("click", function () { rob(b, f); }); }
function pewne(b, f) { if (!b) return; var t = b.textContent, z = 0; b.addEventListener("click", function () { if (z) return rob(b, f); z = 1; b.textContent = "Na pewno? Dotknij jeszcze raz"; setTimeout(function () { z = 0; b.textContent = t; }, 4000); }); }

/* ---- fachowiec ---- */
async function stan() { JA = await Z.kto(); M = JA ? await Z.moje() : null; ADM = JA ? !!(await Z.admin()) : false; ZLE = JA && (M || ADM) ? (await Z.zlecenia()) || [] : []; AL = ADM ? (await Z.alista()) || [] : []; licz(); }
function licz() { var n = ADM ? AL.filter(function (x) { return x.status === "czeka"; }).length : ZLE.length; $("ile").hidden = !n; $("ile").textContent = n; }
async function konto() { var s = $("konto"); if (!s.innerHTML) s.innerHTML = "<p>Wczytuję…</p>"; try { await stan(); } catch (x) { s.innerHTML = '<p class="uw">Nie udało się połączyć. Sprawdź internet.</p><button type="button" class="btn" data-kontopon>Spróbuj ponownie</button>'; return; } rysKonto(); }
function rysKonto() { if (!JA) return wejscie(true); if ((!M && !ADM) || EDYCJA) return profil(); panel(); }
function wejscie(nowe) {
  $("konto").innerHTML = (nowe ? '<h2>Puste okienko w grafiku?</h2><p>Wpisz wolny termin. Klient z okolicy zobaczy go i zadzwoni prosto do Ciebie. Bez opłat, prowizji i umów.</p>' : "<h2>Zaloguj się</h2>") + PAS + '<div class="karta"><h3>' + (nowe ? "Załóż konto" : "Twoje konto") + '</h3><form id="fw"><label>Login' + (nowe ? "<small>3–30 znaków: małe litery bez ogonków, cyfry, kropka, myślnik</small>" : "") + '<input id="k-l" autocomplete="username" autocapitalize="none" spellcheck="false" required></label><label>Hasło' + (nowe ? "<small>Co najmniej 8 znaków. Zapisz je sobie.</small>" : "") + '<input id="k-h" type="password" autocomplete="' + (nowe ? "new" : "current") + '-password" required></label><p class="info zle" id="info" role="alert"></p><button class="btn po sz">' + (nowe ? "Załóż konto" : "Zaloguj się") + '</button></form><button type="button" class="link" id="k-z">' + (nowe ? "Mam już konto. Zaloguj się" : "Nie mam konta. Załóż") + '</button><p class="c">' + (nowe ? "Masz konto w aplikacji „Mam awarię!”? Zaloguj się tym samym loginem i hasłem." : "Nie pamiętasz hasła? Napisz: kontakt@radomskolastminute.pl. Zadzwonimy pod numer z Twojego wpisu.") + "</p></div>";
  $("k-z").addEventListener("click", function () { wejscie(!nowe); });
  forma($("fw"), async function () { var l = $("k-l").value.trim().toLowerCase(), h = $("k-h").value; if (!/^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/.test(l)) zle("Sprawdź login: 3–30 znaków, małe litery bez ogonków, cyfry, kropka lub myślnik.", "k-l"); if (nowe && h.length < 8) zle("Hasło musi mieć co najmniej 8 znaków.", "k-h"); await (nowe ? Z.zaloz(l, h) : Z.wejdz(l, h)); await konto(); scrollTo(0, 0); });
}
async function profil() {
  var m = M || {}, g = m.godziny && m.godziny.length === 7 ? m.godziny : [["08:00", "16:00"], ["08:00", "16:00"], ["08:00", "16:00"], ["08:00", "16:00"], ["08:00", "16:00"], null, null];
  if (!M) { var p = await Z.podpowiedz(); if (p) m = { nazwa: p.nazwa, telefon: p.telefon, miejsce: p.zasieg, opis: p.opis, branze: (p.branze || []).filter(function (b) { return N[b]; }) }; }
  $("konto").innerHTML = "<h2>" + (M ? "Zmień wpis" : "Twój wpis") + "</h2>" + PAS + '<form id="fp" novalidate><label>Nazwa firmy albo imię i nazwisko<input id="p-n" maxlength="60" value="' + e(m.nazwa) + '"></label><label>Telefon dla klientów<input id="p-t" type="tel" inputmode="tel" maxlength="16" value="' + e(m.telefon) + '"></label><label>Gdzie pracujesz?<small>Adres warsztatu albo miejscowości, do których dojeżdżasz</small><input id="p-m" maxlength="80" placeholder="np. Radomsko i 20 km" value="' + e(m.miejsce) + '"></label><div><p><b>Co robisz?</b> <span class="c">Wybierz od 1 do 5.</span></p>' + wybor("checkbox", m.branze || []) + '</div><label>Krótki opis<small>Niekoniecznie</small><textarea id="p-o" maxlength="300">' + e(m.opis) + '</textarea></label><fieldset><legend>Godziny pracy</legend><div class="pola">' + g.map(function (h, i) { return '<div class="dz" style="margin-bottom:8px"><label><input type="checkbox" data-d="' + i + '"' + (h ? " checked" : "") + ">" + DT[i] + '</label><input type="time" step="900" data-o="' + i + '" aria-label="' + DP[i] + ' od" value="' + (h ? e(h[0]) : "08:00") + '"' + (h ? "" : " disabled") + '><input type="time" step="900" data-k="' + i + '" aria-label="' + DP[i] + ' do" value="' + (h ? e(h[1]) : "16:00") + '"' + (h ? "" : " disabled") + "></div>"; }).join("") + '</div></fieldset><label class="zg"><input type="checkbox" id="p-z"' + (M ? " checked" : "") + '><span>Wpisuję siebie lub swoją firmę. Zgadzam się, żeby te dane były widoczne publicznie.</span></label><p class="info zle" id="info" role="alert"></p><button class="btn po sz">Zapisz</button>' + (M ? '<button type="button" class="btn dr sz" id="p-a">Anuluj</button>' : '<button type="button" class="link" id="p-w">Wyloguj</button>') + "</form>";
  $("fp").addEventListener("change", function (x) { var i = x.target.dataset.d; if (i !== undefined) document.querySelectorAll('[data-o="' + i + '"],[data-k="' + i + '"]').forEach(function (y) { y.disabled = !x.target.checked; }); });
  klik($("p-a"), async function () { EDYCJA = false; rysKonto(); scrollTo(0, 0); }); klik($("p-w"), async function () { await Z.wyjdz(); await konto(); });
  forma($("fp"), async function () {
    var d = { nazwa: $("p-n").value.trim(), telefon: numer($("p-t").value), miejsce: $("p-m").value.trim(), opis: $("p-o").value.trim(), branze: zazn(), godziny: [] }, i, a, b;
    if (d.nazwa.length < 3) zle("Podaj nazwę: co najmniej 3 znaki.", "p-n"); if (!/^[1-9]\d{8}$/.test(d.telefon)) zle("Podaj 9 cyfr telefonu.", "p-t"); if (d.miejsce.length < 2) zle("Napisz, gdzie pracujesz.", "p-m"); if (!d.branze.length || d.branze.length > 5) zle("Wybierz od 1 do 5 branż."); 
    for (i = 0; i < 7; i++) { if (!document.querySelector('[data-d="' + i + '"]').checked) { d.godziny.push(null); continue; } a = document.querySelector('[data-o="' + i + '"]').value; b = document.querySelector('[data-k="' + i + '"]').value; if (!a || !b || a >= b) zle("Sprawdź godziny: " + DP[i] + "."); d.godziny.push([a, b]); }
    if (!$("p-z").checked) zle("Zaznacz zgodę.", "p-z");
    var s = await Z.zapisz(d); EDYCJA = false; INFO = s === "ok" ? "Zapisane." : "Zapisane. Zadzwonimy, żeby sprawdzić numer, i wtedy pokażemy wpis klientom."; await stan(); rysKonto(); scrollTo(0, 0); wczytaj();
  });
}
/* podpowiadany czas: w godzinach pracy, dziś najwcześniej za godzinę, z pominięciem dodanych terminów */
function podp(d) {
  var h = (M.godziny || [])[dt(d)], a = h ? min(h[0]) : 480, b = h ? min(h[1]) : 960; if (d === DZIEN(0)) a = Math.max(a, Math.ceil((min(teraz()) + 60) / 30) * 30);
  wolne(M).filter(function (t) { return t.data === d; }).forEach(function (t) { if (a < min(t.do) && min(t.od) < a + 60) a = Math.ceil(min(t.do) / 30) * 30; });
  if (a + 30 > b) b = Math.min(a + 120, 1410); a = Math.min(a, 1380); return [hm(a), hm(Math.min(a + 120, Math.max(b, a + 30)))];
}
function pracuje(d) { var h = (M.godziny || [])[dt(d)]; return !!h && (d !== DZIEN(0) || min(teraz()) + 60 <= min(h[1])); }
function godz(id, w) { var o = "", m; for (m = 300; m <= 1410; m += 30) o += "<option" + (hm(m) === w ? " selected" : "") + ">" + hm(m) + "</option>"; if (o.indexOf("selected") < 0) o = "<option selected>" + w + "</option>" + o; return '<select id="' + id + '">' + o + "</select>"; }
function panel() {
  var h = "", w = M ? wolne(M) : [], i; if (M && (!T || T.d < DZIEN(0))) { for (i = 0; i < 14 && !pracuje(DZIEN(i)); i++); T = { d: DZIEN(i % 14) }; }
  h = '<p class="info" id="info" role="status">' + e(INFO) + "</p>" + PAS; INFO = "";
  if (ADM) h += admin();
  if (M) {
    var p = podp(T.d);
    h += "<h2>" + e(M.nazwa) + "</h2>" + (M.status === "czeka" ? '<p class="uw">Wpis czeka na sprawdzenie. Zadzwonimy pod ' + telT(e(M.telefon)) + ". Terminy możesz dodawać już teraz.</p>" : M.status === "odrzucony" ? '<p class="uw">Wpis nie został przyjęty. Napisz: kontakt@radomskolastminute.pl</p>' : "") +
      '<div class="karta"><h3>Dodaj wolny termin</h3><form id="ft"><div class="dni">' + Array.from({ length: 14 }, function (_, k) { var d = DZIEN(k); return '<label class="' + (pracuje(d) ? "" : "nie") + '"><input type="radio" name="dn" value="' + d + '"' + (d === T.d ? " checked" : "") + "><small>" + (k ? k === 1 ? "jutro" : DT[dt(d)] : "dziś") + "</small><b>" + dd(d) + "</b></label>"; }).join("") + '</div><div class="dwa"><label>Od' + godz("t-o", p[0]) + "</label><label>Do" + godz("t-d", p[1]) + '</label></div><div class="dwa"><label>Usługa<small>niekoniecznie</small><input id="t-u" maxlength="60" placeholder="np. Wymiana opon"></label><label>Cena od (zł)<small>niekoniecznie</small><input id="t-c" inputmode="numeric" maxlength="5"></label></div><button class="btn po sz">Opublikuj termin</button></form></div>' +
      '<div class="karta"><h3>Twoje wolne terminy</h3>' + (w.length ? w.map(function (t) { return '<div class="wier"><span><b>' + dzienT(t.data) + "</b> " + gz(t.od) + "–" + gz(t.do) + (t.usluga ? '<br><span class="c">' + e(t.usluga) + (t.cena ? ", od " + t.cena + " zł" : "") + "</span>" : t.cena ? '<br><span class="c">od ' + t.cena + " zł</span>" : "") + '</span><button type="button" class="btn dr" data-tu="' + e(t.id) + '">Zajęty</button></div>'; }).join("") : '<p class="c">Nie masz teraz żadnych.</p>') + "</div>" +
      prz("pilne", M.pilne, "Przyjmę dziś pilne zlecenie", "Wyłącza się samo o północy") + prz("aktywny", M.aktywny, "Widoczny dla klientów", "Wyłącz na czas urlopu") +
      '<div class="karta"><h3>Większe prace</h3><label>Od kiedy masz wolne?<small>Na przykład na remont. Zostaw puste, jeśli nie dotyczy.</small><input type="date" id="wo" min="' + DZIEN(0) + '" value="' + e(M.wolny_od) + '"></label></div>';
  }
  h += "<h2>Zlecenia od klientów</h2>" + (ZLE.length ? '<ul class="zl">' + ZLE.map(function (z) { return '<li><span class="zn' + (z.kiedy === "pilne" ? "" : " zo") + '">' + KIEDY[z.kiedy] + "</span><h3>" + (N[z.branza] || {}).n + ", " + e(z.gdzie) + '</h3><p style="white-space:pre-line">' + e(z.opis) + '</p><p class="c">' + (z.imie ? e(z.imie) + ", " : "") + "dodano " + dzienT(new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(new Date(z.utworzono))) + '</p><div class="bil"><a class="btn" href="tel:+48' + e(z.telefon) + '">' + IK.tel + telT(e(z.telefon)) + "</a>" + (ADM ? '<button type="button" class="btn dr" data-au="' + e(z.id) + '" data-co="zlecenie">Usuń</button>' : "") + "</div></li>"; }).join("") + "</ul>" : '<p class="karta">' + (M && M.status !== "ok" ? "Zobaczysz je po sprawdzeniu wpisu." : "Teraz nie ma zleceń z Twojej branży.") + "</p>");
  h += '<div class="bil"><button type="button" class="btn dr" id="p-e">' + (M ? "Zmień wpis" : "Dodaj swój wpis") + '</button><button type="button" class="btn dr" id="p-w">Wyloguj</button></div>' + (M ? '<button type="button" class="link" id="p-u">Usuń mój wpis</button>' : "");
  $("konto").innerHTML = h;
  klik($("p-e"), async function () { EDYCJA = true; await profil(); scrollTo(0, 0); }); klik($("p-w"), async function () { await Z.wyjdz(); T = null; await konto(); scrollTo(0, 0); }); pewne($("p-u"), async function () { await Z.ustaw("usun", ""); T = null; await konto(); scrollTo(0, 0); wczytaj(); });
  if (M) {
    $("ft").addEventListener("change", function (x) {
      if (x.target.name === "dn") { T.d = x.target.value; if (!T.r) { var q = podp(T.d); $("t-o").outerHTML = godz("t-o", q[0]); $("t-d").outerHTML = godz("t-d", q[1]); } }
      if (x.target.id === "t-o") { T.r = 1; if (min($("t-d").value) <= min(x.target.value)) $("t-d").outerHTML = godz("t-d", hm(Math.min(min(x.target.value) + 60, 1410))); } if (x.target.id === "t-d") T.r = 1;
    });
    forma($("ft"), async function () {
      var c = $("t-c").value.replace(/\D/g, ""), t = { data: T.d, od: $("t-o").value, do: $("t-d").value, usluga: $("t-u").value.trim(), cena: +c || null }; if (min(t.do) <= min(t.od)) { scrollTo(0, 0); zle("Godzina „do” musi być późniejsza niż „od”."); }
      try { await Z.termin(t); } catch (x) { scrollTo(0, 0); throw x; } INFO = "Opublikowano: " + dzienT(t.data) + ", " + gz(t.od) + "–" + gz(t.do) + (M.status === "ok" ? "." : ". Klienci zobaczą termin po sprawdzeniu wpisu."); T = { d: t.data }; await stan(); panel(); scrollTo(0, 0); wczytaj();
    });
    $("wo").addEventListener("change", async function () { try { await Z.ustaw("wolny_od", this.value); M.wolny_od = this.value; blad("Zapisane.", 1); wczytaj(); } catch (x) { blad(opis(x)); } });
  }
  document.querySelectorAll("#konto [data-tu]").forEach(function (b) { klik(b, async function () { await Z.terminUsun(b.dataset.tu); await stan(); INFO = "Termin zniknął z listy."; panel(); wczytaj(); }); });
  document.querySelectorAll("#konto [data-pr]").forEach(function (b) { klik(b, async function () { var k = b.dataset.pr, v = b.getAttribute("aria-checked") !== "true"; await Z.ustaw(k, String(v)); M[k] = v; b.setAttribute("aria-checked", v); wczytaj(); }); });
  document.querySelectorAll("#konto [data-au]").forEach(function (b) { var f = async function () { await Z.astatus(b.dataset.au, b.dataset.co, b.dataset.zm); await stan(); INFO = "Zrobione."; panel(); scrollTo(0, 0); wczytaj(); }; if (b.dataset.co === "ok") klik(b, f); else pewne(b, f); });
}
function prz(k, v, t, o) { return '<button type="button" class="prz" role="switch" data-pr="' + k + '" aria-checked="' + !!v + '"><span><b>' + t + "</b><span>" + o + "</span></span><i></i></button>"; }
function admin() {
  var c = AL.filter(function (x) { return x.status === "czeka"; }), p = AL.filter(function (x) { return x.status !== "czeka"; });
  function w(x) { var a = ' data-au="' + e(x.id) + '" data-zm="' + e(x.zmieniono) + '"'; return "<li><h3>" + e(x.nazwa) + "</h3><p>" + x.branze.map(function (b) { return (N[b] || {}).n; }).join(", ") + "<br>" + e(x.miejsce) + "</p>" + (x.opis ? "<p>" + e(x.opis) + "</p>" : "") + '<p class="c">' + { czeka: "Czeka", ok: "Widoczny", odrzucony: "Odrzucony" }[x.status] + '</p><div class="bil"><a class="btn" href="tel:+48' + e(x.telefon) + '">' + IK.tel + telT(e(x.telefon)) + "</a>" + (x.status !== "ok" ? '<button type="button" class="btn po" data-co="ok"' + a + ">Zatwierdź</button>" : "") + (x.status === "czeka" ? '<button type="button" class="btn dr" data-co="odrzucony"' + a + ">Odrzuć</button>" : "") + '<button type="button" class="btn dr" data-co="usun"' + a + ">Usuń wpis</button></div></li>"; }
  return "<h2>Do sprawdzenia: " + c.length + '</h2><p class="c">Zadzwoń pod numer i upewnij się, że to ta osoba.</p>' + (c.length ? '<ul class="zl">' + c.map(w).join("") + "</ul>" : "") + (p.length ? "<details><summary>Pozostałe wpisy (" + p.length + ')</summary><ul class="zl">' + p.map(w).join("") + "</ul></details>" : "");
}

/* ---- nawigacja ---- */
function kopiuj(t, b) { var s = b.textContent; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Skopiowane"; setTimeout(function () { b.textContent = s; }, 2500); }).catch(function () { prompt("Skopiuj:", t); }); }
document.addEventListener("click", function (x) {
  var b = x.target.closest("button"); if (!b) return;
  if (b.dataset.odsw !== undefined) wczytaj(); else if (b.dataset.kontopon !== undefined) konto(); else if (b.dataset.kop) kopiuj(b.dataset.kop, b);
  else if (b.dataset.zapros !== undefined) { var t = "Dzień dobry! W aplikacji „Fachowcy Radomsko” można za darmo wpisać swoje wolne terminy. Klient dzwoni prosto do fachowca, bez prowizji.", u = "https://fachowcy.radomskolastminute.pl/#konto"; if (navigator.share) navigator.share({ text: t, url: u }).catch(function () { }); else kopiuj(t + " " + u, b); }
});
function pokaz() {
  var h = location.hash.slice(1), v = h.split("=")[0], a = h.slice(v.length + 1), m;
  if (v === "b" && N[a]) { v = "lista"; lista(a); } else if (v === "zlecenie") zlecenie(N[a] ? a : ""); else if (v === "moje" && (m = a.match(/^([\w-]+)\.(\w+)$/))) moje(m[1], m[2]); else if (v === "konto") konto(); else if (v !== "pomoc") { v = "start"; start(); }
  ["start", "lista", "zlecenie", "konto", "moje", "pomoc"].forEach(function (x) { $(x).hidden = x !== v; });
  var ak = v === "lista" ? "start" : v === "moje" ? "zlecenie" : v; document.querySelectorAll("nav a").forEach(function (n) { if (n.getAttribute("href") === "#" + ak) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current"); });
}
function wczytaj() { return Z.lista().then(function (l) { L = l || []; }).catch(function () { if (!L) L = false; }).then(function () { var h = location.hash; if (!h || h === "#start") start(); else if (/^#b=/.test(h) && N[h.slice(3)]) lista(h.slice(3)); }); }
addEventListener("hashchange", function () { pokaz(); scrollTo(0, 0); });
$("admin").innerHTML = "<b>Administrator danych:</b> " + (FA.admin ? e(FA.admin) + ", " : "") + '<a href="mailto:' + FA.kontakt + '">' + FA.kontakt + "</a>.";
pokaz(); wczytaj(); var ost = Date.now(); document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - ost > 12e4) { ost = Date.now(); wczytaj(); } });
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
