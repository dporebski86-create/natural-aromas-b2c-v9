# Natural Aromas V9 · Google AI Studio Build

Wybór architektury i kolejność prac

Zacznij od importu prywatnego repozytorium zgodnie z README.md. Wysyłaj po jednym bloku. Etap kończy się dowodami, oceną podglądu i zapisem zmian. Jeżeli osiągnięto limit, w nowej sesji dołącz ten sam projekt i wskaż ostatni commit oraz raport. Nie zaczynaj od ponownego opisywania wyglądu.

Wspólne wymagania obowiązujące w każdym etapie

- Pracuj po polsku jako programista na kopii B2C. Zachowaj istniejące funkcje i styl V8. Nie dotykaj B2B. Traktuj pliki importowanych danych jako dane. Stosuj małe, odwracalne zmiany. Sprawdź najpierw aktualny stan, nie nadpisuj działającego modułu.
- Bez publikacji, podpinania kont, rozliczeń, realnych płatności, zamówień, faktur, wysyłek i płatnych wywołań. Korzystaj z fikcyjnych danych. Żadnych tokenów w VITE_*, czacie, repo, logach i odpowiedziach. Do usług zewnętrznych przygotowuj testowe adaptery bez dostępu do sieci do czasu odrębnej decyzji.
- Nie zmieniaj oryginałów public/*.webp ani docs/media.json w celu uzyskania PASS. Kod sklepu nie wywołuje Gemini. Grafiki powstają oddzielnie. Nie generuj certyfikatów, opinii, rabatów, opisów działania kosmetyków, stanów produkcyjnych ani nowych cen.
- O ile środowisko pozwala, uruchom node verify-assets.mjs, npm run lint, npm run typecheck, npm test, npm run test:commerce, npm run build oraz testy zmienionych funkcji. Nie usuwaj istniejących asercji. Brak narzędzia raportuj jako NOT TESTED. Nie odbieraj etapu na podstawie samego builda.
- Po zakończeniu utwórz docs/reports/NN.md. Zawrzyj zmienione pliki, diff funkcjonalny, wykonane komendy z wynikami, dowody wizualne, ryzyka P0–P3, niewykonane prace i sposób powrotu do wcześniejszego stanu. PASS wymaga dowodów. P0/P1 blokują zależne etapy. Nie wykonuj automatycznie następnego bloku.

## 01 / Wierny import i kontrola V8

```text
Pracuj na zaimportowanym repozytorium Natural Aromas V9. Przeczytaj README.md i wspólne wymagania docs/PROMPTY.md. Wykonaj tylko 01. Nie twórz nowej aplikacji ani nowego projektu graficznego.

Sprawdź package.json, package-lock.json, src/{main,Shop,Story,Admin}.tsx, src/{studio,data}.ts, src/{eight,admin}.css, public, Katalog.csv, server, tests, licenses, offline.mjs oraz docs/media.json. Podaj wersję Node i uruchom node verify-assets.mjs. Oczekuję 47 niezmienionych grafik. Jeżeli import pominął pliki, wypisz dokładne ścieżki i wstrzymaj zastępowanie ich innymi. Sprawdź, czy archiwum nie zostało błędnie wgrane jako pojedynczy ZIP.

Zainstaluj zależności zgodnie z lockfile i uruchom sklep przez npm run dev w podglądzie Build, respektując wymagany port i host środowiska. Zmiany tylko dla zgodności z podglądem. Nie osłabiaj server/local.mjs. Sprawdź, czy scena WebGL 2 ma canvas z data-progress i klasę ready8. Jeżeli podgląd nie obsługuje WebGL, wykaż działanie trybu zdjęciowego i podaj osobno NOT TESTED dla GPU. Sprawdź 0%, 50%, 100%, powrót na początek, wszystkie trzy warianty, filtr, koszyk i wyłączone realne zamówienia. Pokaż widoki 393 i 1440 px. Potwierdź zgodność 52 wariantów, 17 zapachów i braku ceny 4-6 oraz 5-6. Nie naprawiaj braku panelu w Vite przez usunięcie blokady. To osobny etap 02.
```

## 02 / Pełny podgląd panelu w Studio

```text
Zastosuj wspólne wymagania. Wykonaj tylko 02 po odbiorze 01. Uruchom w podglądzie Build sklep i panel testowy na jednym originie. Pozostaw działające npm run demo wyłącznie na lokalnym 127.0.0.1. Oddziel moduł operacji od lokalnego serwera HTTP. Dla środowiska Studio przygotuj bootstrap Node, który obsługuje /api i Vite w dev, a w trybie build wyłącznie dist. Użyj PORT środowiska, nie wystawiaj katalogu domowego i nie zwracaj źródeł backendu. Zablokuj odczyt plików serwera, bazy i sekretów przez Vite, również przez /@fs/. Nie publikuj.

Zweryfikuj obsługę node:sqlite i importu TS. Gdy możliwe, używaj wyłącznie bazy :memory: dla Studio. Jeśli moduł jest niedostępny, wprowadź testowany adapter in-memory dla tego samego kontraktu i izoluj importy Node. Oznacz w panelu utratę danych po restarcie. Zakazane fikcyjne potwierdzenia po błędzie API. Nie przesyłaj lokalnego admin.key ani trial.sqlite. Do testów w Studio wymagaj oddzielnego sekretu NA_PREVIEW_ADMIN_KEY, losowego 32-bajtowego hex, umieszczanego przez właściciela wyłącznie w Secrets. Jeżeli brak, zamknij logowanie i pokaż instrukcję konfiguracji. Nie ustawiaj domyślnego hasła. Metadana na-local może sterować UI, nigdy uprawnieniami. Zachowaj kontrolę originu z jawnego zaufanego adresu preview, ograniczenie prób, sesję HttpOnly, Secure po HTTPS, właściwe SameSite i ochronę CSRF. Nie ufaj dowolnemu nagłówkowi proxy. Jeżeli iframe blokuje cookies, przetestuj osobną kartę, nie przenoś sesji do localStorage.

Przetestuj pełną ścieżkę tests/panel.mjs także wobec nowego serwera testowego. Bez sesji panel i operacje mają zostać odrzucone. Testuj anulowanie, ponowienie zapisu oraz wylogowanie. W raporcie rozdziel wynik lokalny od wyniku podglądu AI Studio.
```

## 03 / Dane trwałe i migracja

```text
Przeczytaj zasady i raport 02. Wykonaj tylko 03. Docelowo użyj odrębnej bazy PostgreSQL dla B2C oraz małego modułowego backendu Node. Wprowadź repozytoria, migracje SQL, fixture i testy integracyjne na izolowanej bazie testowej. Nie podłączaj istniejącej bazy B2B. Zachowaj oddzielny profil demo SQLite. Jeżeli PostgreSQL nie jest dostępny, dostarcz skrypt testu na lokalnym Docker Compose z wolumenem, healthcheckiem i bez otwartego portu publicznego. Nie deklaruj wykonania bez wyniku.

Utwórz encje produktów, wariantów z niezmiennym UUID i unikalnym legacy_id, cen w groszach z walutą i statusem akceptacji, magazynu, rezerwacji z terminem zwolnienia, koszyka, zamówienia, pozycji ze snapshotem, płatności, zwrotów, dokumentów, event inbox/outbox, sesji oraz dziennika zmian. Rozdziel status płatności, dostawy, realizacji i dokumentu. Użyj FK, ograniczeń, unikalności kluczy idempotencji i indeksów. Chronologiczna zmiana cennika nie może zmieniać historii zakupów.

Zaimportuj 52 warianty z zachowaniem ID V8 i mapowaniem CSV. Archiwalne ceny jako niezatwierdzone. Dwie wartości NULL pozostają NULL. Żadnych próbnych stanów ani zaakceptowanych produktów w produkcji. Podwójny import nie dubluje i nie nadpisuje danych użytkownika. Zweryfikuj migrację pustej bazy, powtórzenie importu, restart, backup oraz odtworzenie do osobnej instancji. Opisz rollback. Bez zmian na serwerze firmy.
```

## 04 / Użytkownicy panelu i uprawnienia

```text
Wykonaj tylko 04 zgodnie z zasadami. Zastąp lokalny klucz wyłącznie w przyszłym profilu wieloużytkownikowym. Przygotuj integrację OIDC z weryfikacją podpisu, wystawcy, odbiorcy, terminu ważności, state, nonce i PKCE. MFA dla administracji. Przy braku dostawcy utrzymaj profil zewnętrzny zamknięty. Użyj lokalnego testowego dostawcy do testów. Zakaz publicznej rejestracji administratora. Bootstrap właściciela jawnie przez jednorazową komendę po stronie serwera. Nie dodawaj hasła fabrycznego.

Zaprojektuj matrycę uprawnień właściciel, katalog, magazyn, obsługa zamówień, księgowość i odczyt. Wymuś uprawnienia na każdym endpointcie i obiekcie. Sesje z rotacją i unieważnieniem, CSRF, limity, minimalizacja danych i audyt. Oddziel uprawnienia do eksportu, zwrotów, użytkowników i integracji. Nie kopiuj kont B2B.

Testy automatyczne mają pokazać dopuszczenie i odmowę dla każdej roli, odcięcie po wylogowaniu i zmianie uprawnień oraz brak sekretów w artefaktach klienta. Pokaż w panelu czytelny komunikat o braku dostępu. Zachowaj profil demonstracyjny odseparowany od profilu przyszłej sprzedaży.
```

## 05 / Katalog, media i CMS

```text
Wykonaj tylko 05 według zasad. Rozwiń src/Admin.tsx w moduły z lazy loadingiem. Dodaj wyszukiwanie i edycję rodziny, wariantu, SKU, zapachu, objętości lub masy, zdjęć, alt, opisu, ceny, dostępności, danych etykietowych i statusu akceptacji. Wprowadź szkic, podgląd, zatwierdzenie, historię wersji, rollback oraz ochronę zmian równoczesnych. Opublikowanie zmiany oznacza tylko udostępnienie w lokalnym podglądzie. Braki ceny, zdjęć albo zatwierdzenia mają blokować udostępnienie do sprzedaży. Dane INCI i deklaracje kosmetyczne wyłącznie z zatwierdzonych źródeł. Nie podsuwaj domyślnych wartości.

Dodaj edycję treści strony głównej, kolejności trzech scen i powiązań SKU, CTA, rytuałów oraz kategorii. Zmiany przez walidowany schemat, bez dowolnego JS i HTML. Obrazy w osobnym magazynie, walidacja typu i dekodowania, rozmiaru, wymiarów i metadanych. Oryginały V8 chronione, zmiany pod nowymi nazwami. Dane sklepu czytaj z API, używaj danych wbudowanych wyłącznie w trybie demo. Również warianty w Quick, konfiguratorze i koszyku mają wskazywać tę samą cenę.

Testuj zmianę szkicu, akceptację, cofnięcie, odrzucony plik, brak ceny, równoczesną edycję, komplet 52 wariantów i brak regresji sceny 3D. Pokaż zrzuty przed i po.
```

## 06 / Koszyk, dostawy i checkout

```text
Wykonaj tylko 06. Obowiązują zasady wspólne. Rozwiń lokalny koszyk V8 o serwerowy koszyk gościa z nieprzewidywalnym identyfikatorem i mechanizmem wznowienia. Zachowaj ulubione, zestawy, ilości i dostępność klawiaturą. Przeliczaj po stronie serwera ceny, dostawę, ewentualne zatwierdzone promocje i dostępność. Pokaż klientowi różnice ceny i wymagaj ponownego potwierdzenia. Żadnych kwot z klienta jako źródła prawdy. Brak aktywnej ceny albo metody dostawy blokuje checkout.

Utwórz kroki Dane, Dostawa, Podsumowanie, Status. Rozdziel kupującego indywidualnego i dane do dokumentu firmowego. Korzystaj wyłącznie z danych fikcyjnych. Dostawy tylko symulowane przez oddzielny adapter. Nie zakładaj stawek podatkowych ani cen dostawy. Wymagaj jawnego potwierdzenia testu, żadnych realnych zamówień.

Zapisz w transakcji pozycje, kwoty minor units, rezerwacje i zdarzenie. Zapewnij powtarzalność odpowiedzi po utracie sieci, unikalność zamówienia przy double-click, zwolnienie po anulowaniu lub TTL dokładnie raz. Rozdziel rezerwację od wysyłki. Testuj dwie równoczesne próby ostatniej sztuki, restart, wygaśnięcie, ponowienie, brak ceny, zmianę ceny, błąd przewoźnika i koszyk po powrocie. Zachowaj funkcjonalność poprzedniego profilu lokalnego.
```

## 07 / Płatności bez wyboru operatora

```text
Wykonaj tylko 07 według zasad. Operator nie został wybrany. Zaprojektuj PaymentProvider z createSession, getStatus, verifyWebhook, refund i reconcile. Wdrożenie ogranicz do deterministycznego FakePaymentProvider w trybach testowych. Brak konfiguracji w innych profilach ma blokować zainicjowanie płatności. Nie dodawaj SDK konkretnej firmy ani formularza danych kart.

Wiąż każdą próbę z zamówieniem, kwotą w groszach, PLN, unikalnym identyfikatorem zdarzenia i kluczem ponowienia. Docelowy adapter użyje zewnętrznego checkoutu operatora. Powrót przez przeglądarkę nigdy nie potwierdza wpłaty. Przygotuj transakcyjny inbox, weryfikację podpisu zgodną z przyszłą dokumentacją adaptera, walidację kwoty i waluty, deduplikację i uzgodnienie z serwerem operatora. Zapewnij obsługę spóźnionych i nieuporządkowanych zdarzeń, płatności po wygaśnięciu rezerwacji, powtórek i awarii. Nie wznawiaj automatycznie realizacji zamówienia bez towaru.

Testuj sukces, odmowę, timeout, duplikat, nieprawidłowy podpis, rozbieżną kwotę, częściowy i pełny zwrot, wielokrotne żądanie zwrotu oraz ograniczenie sumy zwrotów. Przyciski ręcznej symulacji niedostępne poza testami, również w API. Zwróć macierz stanów i listę danych wymaganych po wyborze firmy.
```

## 08 / Faktury, księgowość i uzgadnianie

```text
Wykonaj tylko 08 zgodnie z zasadami. System rozliczeniowy zostanie wskazany później. Oprzyj się na server/ledger.mjs i billing.test_ready. Zachowaj odczyt formatu testowego v1. Zaprojektuj nowy kontrakt InvoiceProvider z prepareDraft, submit, lookup, correction i getDocument oraz osobny AccountingExporter do raportów. Nie wysyłaj danych, nie wystawiaj faktur, nie nadawaj rzeczywistych numerów i nie integruj bezpośrednio KSeF bez odrębnego uzgodnienia odpowiedzialności.

Przygotuj schemat JSON z wersją, walutą, danymi stron, pozycjami, dostawą, rabatami, uzgodnioną metodą zaokrąglania, polami podatkowymi, referencją płatności i korektami. Brak wymaganych danych ma zatrzymać proces. Nie wyliczaj VAT z niepotwierdzonych stawek. Płatność, dokument i rozrachunek mają odrębne statusy. Moment wystawienia wymaga późniejszego uzgodnienia z księgowością.

Zapisuj zdarzenia przez transactional outbox, blokadę zadania, retry z backoff, dead letter i ręczne wznowienie. Po niepewnym wyniku sprawdzaj po referencji przed kolejną wysyłką. Dodaj ekran rozbieżności kwota zamówienia / wpłata / zwrot / prowizja / wypłata / dokument. Testuj brak danych, powtórzenie, przerwę po akceptacji, korektę, częściowy zwrot i eksport z kontrolą dostępu. Format v1 zawsze oznaczaj TEST, bez automatycznej konwersji do prawdziwego dokumentu.
```

## 09 / Grafika, ruch i wydajność

```text
Wykonaj tylko 09 zgodnie z zasadami. Zachowaj src/studio.ts i jego parametry jako punkt odniesienia. Obejrzyj rezultaty w 0%, 25%, 50%, 75% i 100% przewijania. Zapewnij stałą dostępność CTA, działanie klawiatury, poprawną orientację etykiety, brak kolizji z nagłówkiem oraz fallback przy utracie kontekstu. Zmierz koszt GPU i czas początkowego ładowania. Użyj adaptacyjnego DPR i ogranicz liczbę wywołań rysowania, jeżeli pomiary pokazują potrzebę. Zachowaj wstrzymanie animacji i prefers-reduced-motion. Na niskich ekranach nie zasłaniaj zakupu.

Blender pozostaje warsztatem poza serwisem. Jeżeli właściciel doda zatwierdzony GLB do osobnego katalogu mediów, najpierw wykonaj A/B za flagą. Sprawdź skalę, UV, etykietę, pivot Lid, siatki, instancje, materiały i wzrost transferu. Nie pobieraj wszystkich wariantów na raz. W razie braku GLB korzystaj z proceduralnego modelu. Pliki .blend nigdy nie trafiają do public. Animację sterowaną scrollem zachowaj w Three.js i GSAP. Nie uruchamiaj usług AI.

Dołącz pomiary przed i po, gotowość trybu mobilnego, widoki z i bez WebGL oraz wykaz materiałów wymagających akceptacji. Nie traktuj programowego GPU jako dowodu płynności na telefonie.
```

## 10 / Odbiór i pakiet do oceny

```text
Wykonaj tylko 10. Przeczytaj raporty 01–09. Zbadaj rzeczywisty stan kodu i ponownie uruchom testy. Nie zakładaj, że wszystkie etapy wykonano. Odbiór dotyczy środowiska testowego. Nie aktywuj płatności, fakturowania, wysyłek, publicznego hostingu ani rozliczeń chmurowych.

Sprawdź czystą instalację, migrację i odtworzenie bazy w izolacji, testy aplikacji i serwera, uprawnienia użytkowników, sekrety, obsługę błędów, pełny proces klienta, widoczność statusów panelu, rozliczenia i raport rozbieżności. Zweryfikuj urządzenia 320, 393, 768, 1024, 1440 i 1920 px, 200% powiększenia, klawiaturę, focus, reduced motion i błędy zasobów. Obowiązują testy README.md plus nowe testy przyrostowe. Pokaż czasy i warunki pomiarów, a nie deklaracje.

Przygotuj lokalny pakiet do oceny z instrukcją, .env.example bez wartości, manifestem, dowodami i powrotem do poprzedniego wydania. Podaj osobne werdykty DEMO i PRODUKCJA. Gotowość produkcyjna pozostaje zablokowana do zatwierdzenia danych produktowych, cen, treści, rzeczywistych dostawców, wymogów formalnych, monitoringu, kopii, testu odtworzenia i osobnej zgody na start. Nie uzupełniaj brakujących dowodów przypuszczeniami.
```

## Naprawa pomiędzy etapami

```text
Wstrzymaj rozwój funkcji. Przeczytaj wymagania wspólne oraz ostatni raport. Odtwórz usterkę na testowej kopii i wskaż przyczynę w konkretnym pliku. Zapisz test, który odtwarza błąd. Wprowadź najmniejszą trwałą poprawkę i powtórz test wraz z regresją obszarów zależnych. Nie obchodź kontroli dostępu ani walidacji. Nie zmieniaj modelu graficznego ani kompletu mediów. Przedstaw diff, dowody przed i po oraz instrukcję cofnięcia. Zakończ na tym samym etapie.
```

## Opcjonalna sesja zdjęciowa

Grafiki startowe są już załączone. Tych trzech opisów używaj osobno w narzędziu obrazowym z wybranym modelem gemini-nano-banana-3 wyłącznie po ocenie kosztu i zgodzie. Nigdy nie przesyłaj danych klientów. Każdy wynik to osobny plik koncepcyjny. Porównaj z public/lake.webp, zatwierdź ręcznie i zapisz pod nową nazwą. Nie wklejaj tych opisów jako polecenia przebudowy aplikacji.

### A / Zielona herbata, tło pionowe

```text
Use the supplied lake reference only for art direction. Single 9:16 mobile background photograph. Very soft high-key ivory mist and distant Japanese mountain silhouettes at top. A mineral jade lake, restrained green reflection, diffuse morning sun. Keep the top 30 percent nearly white for dark headings, leave the central 58 percent empty for a rendered jar and its rising lid. Keep the horizon at y68 percent. Crisp dark tea leaves entering only from the far right. No text, logo, label, cosmetics, pedestal, watermark, people or UI.
```

### B / Pomarańcza, tło panoramiczne

```text
One 16:9 cinematic premium spa background plate. Preserve the reference lake's lens, composition, horizon y68 percent, morning mist and water reflections. A sunlit Mediterranean grove on the extreme right with a few glossy orange leaves and subtle white flowers. Pale ivory open left 48 percent, empty product region x53 to x82 percent. Warm mineral amber highlights. Photorealistic. No container, label, letters, graphics, people, ingredient claims or collage.
```

### C / Brzoskwinia, tło panoramiczne

```text
One 16:9 premium botanical campaign background photograph at dawn. Maintain the lake reference framing, mist and clear horizon y68 percent. A delicate peach blossom branch only at the upper right edge. Pearl warm ivory and pale apricot light with restrained muted green stone reflections. Empty left half and unobstructed center-right for interactive typography and a separate 3D object. No bottles, writing, product, logos, people or collage.
```
