# Natural Aromas V9 • sklep B2C i lokalny prototyp administracji

Projekt do dalszego rozwijania w Google AI Studio Build. Źródła V8 oraz 47 grafik są już tutaj. Nie kopiuj działającej aplikacji B2B. Zmiany V9 obejmują testową obsługę zamówień, panel, rezerwacje i kontrakt danych do rozliczeń. Brak płatności, wysyłki, faktur i formularzy klientów. Nie publikuj tego serwera.

## 1. Sprawdzenie na Windows

Rozpakuj ZIP do nowego folderu. Potrzebujesz Node.js 24 z npm, https://nodejs.org/. Uruchom START-WINDOWS.cmd z rozpakowanego folderu. Skrypt jest dołączony dla wygody. Poniższe polecenia w PowerShell dają ten sam rezultat. Pierwsze pobranie zależności wymaga internetu. Przejrzyj skrypt przed uruchomieniem.

```powershell
node --version
node verify-assets.mjs
npm.cmd ci --no-audit --no-fund
npm.cmd run demo
```

Po wyświetleniu adresów pozostaw terminal otwarty. Otwórz http://127.0.0.1:4178/ i dodaj produkt do koszyka. Wybierz Podsumowanie, następnie Zapisz zamówienie testowe. Podsumowanie zachowuje koszyk do dalszych prób. Odświeżenie ekranu tworzy nową próbę. Powtórzenie tego samego żądania z tym samym tokenem nie dubluje zapisu.

Panel http://127.0.0.1:4178/#admin działa przy uruchomionym serwerze. W pasku Eksploratora wklej %USERPROFILE%\.natural-aromas-v9 i otwórz admin.key w Notatniku. Kopiuj klucz tylko do lokalnego panelu. Nie przesyłaj go do GitHuba ani do AI Studio. Po 30 minutach zaloguj się ponownie. Zatrzymanie serwera przez Ctrl+C kończy sesje. W razie utraty klucza po zamknięciu serwera przenieś admin.key w bezpieczne miejsce i uruchom serwer ponownie. Nie usuwaj trial.sqlite. Kopię danych rób po zatrzymaniu serwera.

W panelu wybierz Symuluj wpłatę, sprawdź Rozliczenia i pobierz JSON. Dla drugiego zamówienia wybierz Anuluj próbę. Na ekranie Magazyn sprawdź zwrot ilości. Każdy z 50 wariantów z ceną zaczyna z 10 sztukami demonstracyjnymi. Oba warianty bez ceny zaczynają z zerem i nie mogą stać się zamówieniem. Dane nie opisują magazynu firmy. Kontrola dostępności następuje podczas zapisu próby.

## 2. Przeniesienie do Google AI Studio

Wybierz osobne prywatne repozytorium i nową gałąź roboczą od pierwszego zapisu. Poniższe czynności publikują kod w prywatnym repozytorium dopiero po Twojej decyzji. Nie dawaj dostępu do całego konta, jeżeli możesz wybrać jedno repozytorium. Przed przekazaniem kodu sprawdź zasady przetwarzania danych w wybranym planie Google i usuń niezatwierdzone materiały. Nie dodawaj danych klientów, receptur, dokumentów księgowych ani sekretów.

Najprościej przez GitHub Desktop utwórz lokalne repozytorium natural-aromas-b2c-v9. Skopiuj do jego głównego katalogu zawartość rozpakowanego ZIP, łącznie z .gitignore. package.json musi być na pierwszym poziomie obok src i public. Sprawdź Changes, zrób Commit, wybierz Publish repository i zaznacz Keep this code private. Zapisz identyfikator pierwszego commitu. Nie przesyłaj archiwum jako jednego pliku. Nie umieszczaj w repo node_modules, QA, .env, dist, trial.sqlite, admin.key ani .blend.

W https://aistudio.google.com/ otwórz Build → Add files (+) → Import from GitHub. Wybierz prywatny projekt, sprawdź gałąź i wklej pierwszy blok z docs/PROMPTY.md. Sprawdzaj diff przed synchronizacją. Unikaj jednoczesnych zapisów lokalnie i w Studio. Po każdym etapie wykonaj osobny commit. Wycofuj zmiany przez revert, a przy zmianie bazy stosuj kopię i sprawdzoną procedurę migracji. Przed uruchomieniem płatnych funkcji sprawdź ich warunki i własny budżet.

Domyślne npm run dev pokazuje wyłącznie storefront Vite i wyłączone zamówienia. npm run demo jest przeznaczone tylko dla lokalnego komputera. #admin nie działa w statycznym HTML ani w podglądzie Vite. Przeniesienie panelu do środowiska Studio realizuje etap 02 po imporcie i weryfikacji. Nie usuwaj w tym celu zabezpieczeń hosta, źródła ani klucza. Plik offline.mjs dotyczy tylko podglądu sklepu V8, nie kompletu usług.

## 3. Mapa kodu i testy

- src/Story.tsx, studio.ts, eight.css sterują sceną 3D, tekstami i trybem zastępczym. Etykieta i model są koncepcyjne.
- src/data.ts, Katalog.csv obejmują archiwalne ceny z maja 2025 r. Nie zakładaj poprawności bieżących cen, składów ani opisów.
- src/Admin.tsx, admin.css, server/local.mjs, ledger.mjs obsługują demonstrację. SQLite jest tylko lokalnym zapleczem. Baza i klucz są poza projektem.
- docs/PROMPTY.md zawiera plan rozwoju. docs/V8.md opisuje historyczną wersję. docs/media.json stanowi wzorzec oryginałów.

```sh
node verify-assets.mjs
npm run lint
npm run typecheck
npm test
npm run test:commerce
npm run build
npx playwright install chromium
npm run test:panel
node offline.mjs
node offline-test.mjs
node motion-test.mjs
node shopping-test.mjs
node verify.mjs
node qa.mjs
node gpu-test.mjs
```

Do testów przeglądarkowych można też wskazać ścieżkę własnego Chromium w zmiennej CHROME. Przed osobnym uruchomieniem qa.mjs lub gpu-test.mjs utwórz katalog QA. Dane tests/panel.mjs są tworzone w pamięci, znikają po teście. Wyłączony WebGL w testach zapasowych jest celowy. Oba tryby muszą działać.

## 4. Rozliczenia

Na dziś nie wybrano operatora ani systemu finansowego. Elementy historii billing.test_ready są jedynie lokalnymi zdarzeniami do ręcznego eksportu. Nie są gotową integracją z konkretnym dostawcą, poleceniem księgowania ani potwierdzeniem przelewu. Brak danych podatkowych i podziału VAT jest celowy. W prototypie jedyną walutą jest PLN, ceny jednostkowe cents i kwota grossMinor są w groszach. Nie wysyłaj zdarzeń testowych do produkcji.

Dokumentacja Google użyta przy planowaniu

- https://aistudio.google.com/docs/aistudio-build-mode
- https://aistudio.google.com/docs/models/gemini-nano-banana-3
