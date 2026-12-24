"use strict";
/* Warstwa danych. window.Z ma te same funkcje w wersji pokazowej (dane w pamięci strony) i na żywo (Supabase). */
(function () {
  var C = window.FA, sb = null, WID = null;
  function rzuc(t) { throw new Error(t); }
  function dzien(n) { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(new Date(Date.now() + n * 864e5)); }
  /* ---- wersja pokazowa ---- */
  var H = [["08:00", "17:00"], ["08:00", "17:00"], ["08:00", "17:00"], ["08:00", "17:00"], ["08:00", "17:00"], ["08:00", "13:00"], null], nr = 9, U = null, KONTA = {}, ZL = [
    { id: "z1", branza: "opony", opis: "PRZYKŁAD: wymiana opon na zimowe, auto osobowe, opony mam ze sobą.", gdzie: "Radomsko", kiedy: "tydzien", imie: "Ania", telefon: "500000000", utworzono: new Date(Date.now() - 36e5).toISOString() }];
  function w(id, nazwa, branze, miejsce, opis, terminy, x) { return Object.assign({ id: id, nazwa: nazwa, telefon: "500000000", branze: branze, miejsce: miejsce, opis: opis, godziny: H, wolny_od: null, pilne: false, aktywny: true, status: "ok", zmieniono: "1", terminy: terminy.map(function (t, i) { return { id: id + i, data: dzien(t[0]), od: t[1], do: t[2], usluga: t[3] || "", cena: t[4] || null }; }) }, x); }
  var W = [
    w("a", "PRZYKŁAD: Warsztat przy torach", ["mechanik", "opony"], "Radomsko", "Przeglądy, hamulce, zawieszenie. Auto można zostawić rano i odebrać po pracy.", [[1, "10:00", "12:00", "Wymiana opon", 120], [2, "08:00", "11:00"], [5, "13:00", "15:00", "Wymiana oleju"]]),
    w("b", "PRZYKŁAD: Remonty Nowak", ["remont", "plytki", "malarz"], "Radomsko i 20 km", "Łazienki, gładzie, malowanie. Przed wyceną oglądam mieszkanie.", [], { wolny_od: dzien(26) }),
    w("c", "PRZYKŁAD: Elektryk Jan", ["elektryk"], "Gidle, Radomsko", "Gniazdka, oświetlenie, pomiary.", [[1, "16:00", "18:00", "Drobne prace"]], { pilne: true }),
    w("d", "PRZYKŁAD: Zielony ogród", ["ogrod"], "Kamieńsk i okolice", "Przycinanie drzew, koszenie, wywóz gałęzi.", [[3, "09:00", "14:00", "Przycinanie", 200]])];
  function moj() { return W.filter(function (x) { return x.id === U; })[0] || null; }
  var proba = {
    lista: async function () { return W.filter(function (x) { return x.status === "ok" && x.aktywny; }); },
    zlecenie: async function (d) { ZL.unshift(Object.assign({ id: "z" + (++nr), utworzono: new Date().toISOString() }, d)); return { id: ZL[0].id, klucz: "pokaz" }; },
    autor: async function (id, k, usun) { var z = ZL.filter(function (x) { return x.id === id; })[0]; if (!z) return null; if (usun) { ZL.splice(ZL.indexOf(z), 1); return { usuniete: true }; } return { branza: z.branza, opis: z.opis, wygasa: dzien(14) }; },
    kto: async function () { return U; }, zaloz: async function (l, h) { if (KONTA[l]) rzuc("Ten login jest zajęty."); KONTA[l] = h; U = l; }, wejdz: async function (l, h) { if (KONTA[l] !== h) rzuc("Zły login lub hasło."); U = l; }, wyjdz: async function () { U = null; },
    moje: async function () { return moj(); }, admin: async function () { return false; }, podpowiedz: async function () { return null; },
    zapisz: async function (d) { var m = moj(); if (m) Object.assign(m, d); else W.push(Object.assign(w(U, "", [], "", "", []), d, { status: "ok" })); return "ok"; },
    ustaw: async function (co, v) { var m = moj(); if (co === "usun") W.splice(W.indexOf(m), 1); else m[co] = co === "wolny_od" ? v || null : v === "true"; },
    termin: async function (t) { var m = moj(); if (m.terminy.some(function (x) { return x.data === t.data && x.od < t.do && x.do > t.od; })) rzuc("Ten czas nachodzi na inny Twój termin"); m.terminy.push(Object.assign({ id: "t" + (++nr) }, t)); m.terminy.sort(function (a, b) { return a.data + a.od < b.data + b.od ? -1 : 1; }); },
    terminUsun: async function (id) { var m = moj(); m.terminy = m.terminy.filter(function (x) { return x.id !== id; }); },
    zlecenia: async function () { var m = moj(); return ZL.filter(function (z) { return m && m.branze.indexOf(z.branza) >= 0; }); }, alista: async function () { return []; }, astatus: async function () { }
  };
  /* ---- Supabase ---- */
  function skrypt(u) { return new Promise(function (ok, zle) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = function () { zle(new Error("Brak internetu. Spróbuj ponownie.")); }; document.head.append(s); }); }
  async function klient() { if (sb) return sb; if (!window.supabase) await skrypt("supabase.js"); if (!sb) sb = window.supabase.createClient(C.url, C.key); return sb; }
  async function robot() { // „nie jestem robotem” (Cloudflare Turnstile)
    if (!C.turnstile) return undefined;
    if (!window.turnstile) await new Promise(function (ok, zle) { window.faCap = ok; skrypt("https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=faCap").catch(zle); });
    return new Promise(function (ok, zle) {
      var h = document.getElementById("robot"), z = setTimeout(function () { kon(1); }, 90000);
      function kon(e, t) { clearTimeout(z); if (WID !== null) { try { window.turnstile.remove(WID); } catch (x) { } WID = null; } h.replaceChildren(); if (e) zle(new Error("Nie udało się potwierdzić, że nie jesteś robotem. Spróbuj ponownie.")); else ok(t); }
      WID = window.turnstile.render(h, { sitekey: C.turnstile, language: "pl", appearance: "interaction-only", callback: function (t) { kon(0, t); }, "error-callback": function () { kon(1); return true; } });
    });
  }
  async function pub(n, a) { // bez logowania, bez dużej biblioteki
    var r = await fetch(C.url + "/rest/v1/rpc/" + n, { method: "POST", headers: { apikey: C.key, "Content-Type": "application/json" }, body: JSON.stringify(a || {}) }), t = await r.text(), j = null; try { j = JSON.parse(t); } catch (x) { }
    if (!r.ok) rzuc(j && j.message || "Nie udało się połączyć"); return j;
  }
  async function r(n, a) { var o = await (await klient()).rpc(n, a || {}); if (o.error) throw o.error; return o.data; }
  function mail(l) { return l + "@" + C.loginDomain; }
  function sesja() { try { return Object.keys(localStorage).some(function (k) { return /^sb-.*-auth-token$/.test(k); }); } catch (x) { return false; } }
  var zywa = {
    lista: function () { return pub("uslugi_lista"); }, zlecenie: function (d) { return pub("uslugi_zlecenie", { p_branza: d.branza, p_opis: d.opis, p_gdzie: d.gdzie, p_kiedy: d.kiedy, p_imie: d.imie, p_telefon: d.telefon, p_zgoda: true }); }, autor: function (id, k, u) { return pub("uslugi_zlecenie_autor", { p_id: id, p_klucz: k, p_usun: !!u }); },
    kto: async function () { if (!sb && !sesja()) return null; var o = await (await klient()).auth.getSession(), s = o.data.session; return s ? s.user.email.split("@")[0] : null; },
    zaloz: async function (l, h) { var s = await klient(), o = await s.auth.signUp({ email: mail(l), password: h, options: { captchaToken: await robot() } }); if (o.error) rzuc(/registered|exists/i.test(o.error.message) ? "Ten login jest zajęty. Masz konto w „Mam awarię!”? Zaloguj się tym samym loginem." : o.error.message); if (!o.data.session) rzuc("Ten login jest zajęty."); },
    wejdz: async function (l, h) { var s = await klient(), o = await s.auth.signInWithPassword({ email: mail(l), password: h, options: { captchaToken: await robot() } }); if (o.error) rzuc(/invalid/i.test(o.error.message) ? "Zły login lub hasło." : o.error.message); },
    wyjdz: async function () { await (await klient()).auth.signOut({ scope: "local" }); }, moje: function () { return r("uslugi_moje"); }, admin: function () { return r("jestem_adminem"); }, podpowiedz: async function () { try { return ((await r("moj_wpis")) || [])[0] || null; } catch (x) { return null; } },
    zapisz: function (d) { return r("uslugi_zapisz", { p_nazwa: d.nazwa, p_telefon: d.telefon, p_branze: d.branze, p_miejsce: d.miejsce, p_opis: d.opis, p_godziny: d.godziny, p_zgoda: true }); }, ustaw: function (co, v) { return r("uslugi_ustaw", { p_co: co, p_wartosc: v }); },
    termin: function (t) { return r("uslugi_termin", { p_data: t.data, p_od: t.od, p_do: t.do, p_usluga: t.usluga, p_cena: t.cena }); }, terminUsun: function (id) { return r("uslugi_termin_usun", { p_id: id }); }, zlecenia: function () { return r("uslugi_zlecenia_lista"); },
    alista: function () { return r("uslugi_admin_lista"); }, astatus: function (id, co, z) { return r("uslugi_admin", { p_id: id, p_co: co, p_zmieniono: z || null }); }
  };
  window.POKAZ = !C.url; window.Z = window.POKAZ ? proba : zywa; window.DZIEN = dzien;
})();
