# Fachowcy – Radomsko i okolice
Adres: https://fachowcy.radomskolastminute.pl (GitHub Pages, `CNAME` – nie usuwać).
Umówione prace: wolne terminy fachowców i zlecenia od klientów. Nagłe awarie obsługuje osobna aplikacja „Mam awarię!”.
- Baza: ten sam projekt Supabase i te same konta co „Mam awarię!” (`baza.sql` tamtej aplikacji), nowe tabele i funkcje `uslugi_*`. Nie ruszać `loginDomain`.
- `ikony.js`: branże i rysunki. Nową branżę dopisać też w funkcji `uslugi_branze()` w bazie.
- `baza.js`: dane na żywo i wersja pokazowa (gdy `url` w `config.js` jest puste).
- Administrator loguje się w „Dla fachowca”; zatwierdza wpis dopiero po telefonie. `czeka.yml` zakłada zgłoszenie, gdy wpis czeka.
- `config.js`: tylko klucz publiczny. Pole `admin`: administrator danych.
- Po zmianie plików podnieść `?v=` w `index.html` i `sw.js` oraz `CACHE` w `sw.js`.
