# Plan: wtyczka WordPress „Numerologia”

> To jest plan żywy. Po każdym etapie agent uzupełnia dziennik i w razie potrzeby poprawia opisy oraz prompty kolejnych etapów.
> Cele, reguły obliczeń i decyzje są w [CLAUDE.md](../CLAUDE.md). Ten plik opisuje, **jak i w jakiej kolejności** to zrobić.

Utworzono: 2026-12-10 · Ostatnia aktualizacja: 2026-12-10 (etap 3)

## Jak korzystać z planu

1. Każdy etap uruchamiaj w nowej rozmowie Claude Code otwartej w folderze projektu. Wiedza przechodzi między rozmowami przez `CLAUDE.md` i ten plik.
2. Ustaw effort modelu (Opus 5.5) podany przy etapie i wklej prompt etapu.
3. Na końcu etapu agent:
   - pokazuje Ci, jak samemu sprawdzić wynik,
   - uzupełnia dziennik i aktualizuje plan,
   - po Twojej zgodzie robi commit.
4. Kolejny etap zaczynaj dopiero wtedy, gdy poprzedni ma status ✅.

**Effort:**
- `low`: prace mechaniczne,
- `medium`: typowa implementacja,
- `high`: fundament albo logika, od której zależy poprawność wyników.

## Zasady wspólne dla każdego etapu

Agent na każdym etapie:
- na starcie czyta `CLAUDE.md` i ten plik: status, dzienniki poprzednich etapów, „Otwarte pytania”, „Do zbadania”;
- pracuje na gałęzi `wp-plugin`;
- wybiera najprostsze rozwiązanie, które spełnia cel etapu, i nie dodaje niczego spoza zakresu;
- nie zmienia plików w `prototype/`, bo to punkt odniesienia;
- pyta o zgodę przed instalacją oprogramowania i przed commitem;
- pisze do użytkownika po polsku, prosto i zwięźle.

Na koniec etapu agent:
1. Sprawdza punkty „Gotowe, gdy”.
2. Mówi użytkownikowi w 2–3 krokach, jak samemu zobaczyć wynik.
3. Uzupełnia „Dziennik” etapu: co zrobiono, podjęte decyzje, odstępstwa od planu i problemy.
4. Zmienia status w tabeli „Status” i datę „Ostatnia aktualizacja”.
5. Usuwa „Prompt dla agenta” zakończonego etapu, żeby plan był krótszy. Cel, zakres, „Gotowe, gdy” i dziennik zostają.
6. Przegląda kolejne etapy i poprawia ich opisy lub prompty, jeśli coś się zmieniło. Nowe pomysły dopisuje do „Do zbadania”, a nowe pytania do „Otwartych pytań”.
7. Aktualizuje `CLAUDE.md`, jeśli zmieniły się decyzje albo struktura repo.
8. Proponuje jeden commit na etap i robi go po zgodzie użytkownika.

## Docelowa struktura repo

```
numerologia_app/
├── CLAUDE.md               cele, reguły, decyzje (czyta każdy agent)
├── README.md               co gdzie jest i jak to uruchomić
├── .gitignore              node_modules/, dist/, .idea/, .DS_Store, .wp-env.override.json
├── package.json            skrypty: testy, lokalny WordPress, tłumaczenia, paczka .zip
├── .wp-env.json            konfiguracja lokalnego WordPressa
├── docs/
│   └── PLAN.md             ten plik
├── prototype/              dotychczasowa aplikacja HTML, bez zmian
├── numerologia/            wtyczka: dokładnie to, co trafi do .zip
│   ├── numerologia.php     plik główny (nagłówek wtyczki, start)
│   ├── readme.txt          opis wtyczki w formacie WordPressa
│   ├── includes/           PHP: skrypty, shortcode'y, renderowanie narzędzi
│   ├── blocks/             po jednym folderze na narzędzie (block.json, render.php)
│   ├── assets/
│   │   ├── js/core/        obliczenia, bez dostępu do strony (DOM)
│   │   ├── js/tools/       interfejs poszczególnych narzędzi
│   │   ├── css/            wspólne style
│   │   └── vendor/         Chart.js, jsPDF, html2canvas z licencjami
│   ├── data/               letterValues.json, specialNumbers.json
│   └── languages/          tłumaczenia (.pot, pl_PL)
├── tests/                  testy obliczeń (nie trafiają do .zip)
└── dist/                   zbudowana paczka .zip (ignorowana przez git)
```

Dlaczego tak:
- **Nazwa folderu.** Folder `numerologia/` nazywa się tak samo jak wtyczka, więc lokalny WordPress i paczka `.zip` używają go bez przeróbek.
- **Czysta paczka.** Wszystko, co nie jest wtyczką (prototyp, testy, dokumentacja, konfiguracja), leży poza tym folderem, więc do paczki nie trafia nic zbędnego.
- **Bez budowania.** Nie ma kroku budowania ani bundlera: WordPress ładuje zwykłe pliki JS i CSS. Node.js służy tylko do testów i lokalnego WordPressa.
- **Foldery na bieżąco.** Foldery tworzymy dopiero wtedy, gdy są potrzebne.

## Status

| Etap | Nazwa | Effort | Status |
|---|---|---|---|
| 0 | Decyzje | — | ✅ 2026-12-10 |
| 1 | Porządek w repo | low | ✅ 2026-12-10 |
| 2 | Lokalny WordPress | medium | ✅ 2026-12-10 |
| 3 | Rdzeń obliczeń i testy | high | ✅ 2026-12-10 |
| 4 | Szkielet wtyczki i kalkulator G-NPS | high | ⬜ |
| 5 | Kwadrat pitagorejski i magiczny | medium | ⬜ |
| 6 | Analiza daty urodzenia i baza wiedzy | medium | ⬜ |
| 7 | Bloki edytora | medium | ⬜ |
| 8 | Kontrola jakości | medium | ⬜ |
| 9 | Paczka i wdrożenie | low | ⬜ |

Legenda: ⬜ do zrobienia · 🔄 w toku · ✅ zrobione

---

## Etap 0: Decyzje ✅

**Dziennik (2026-12-10):** Ustalono:
- cel i zakres: wierne odtworzenie prototypu, a warstwa edukacyjna później,
- poprawki: Й/Ё, apostrof, identyfikatory elementów,
- tłumaczenia od początku,
- nazwę „Numerologia”.

Szczegóły są w `CLAUDE.md`.

---

## Etap 1: Porządek w repo

**Effort:** low
**Cel:** uporządkowana struktura katalogów, zanim powstanie kod wtyczki.

**Zakres:**
- gałąź `wp-plugin` utworzona z `Python-projects`,
- aplikacja przeniesiona do `prototype/` przez `git mv`, co zachowuje historię plików,
- `.gitignore` i `.idea/` usunięte z repo (pliki zostają na dysku),
- nowy, krótki `README.md`,
- ścieżki w `CLAUDE.md` zaktualizowane.

**Gotowe, gdy:**
- w katalogu głównym są tylko `CLAUDE.md`, `README.md`, `.gitignore`, `docs/` i `prototype/`,
- prototyp działa z nowego miejsca: każde z 5 narzędzi wczytuje dane i liczy,
- `git status` nie pokazuje plików z `.idea/`.

**Dziennik (2026-12-10):**
- Utworzono gałąź `wp-plugin` z `Python-projects`. Niezacommitowane `CLAUDE.md` i `docs/` przeszły na nią.
- Przez `git mv` przeniesiono do `prototype/` wszystkie pliki HTML, oba pliki JSON i `sth-logo.png`. Git rozpoznaje je jako zmiany nazwy w 100%, więc zawartość jest bez zmian, a historia zachowana.
- `SGH.jpeg` usunięto z repo na prośbę użytkownika (nie był nigdzie używany; zostaje w historii gita).
- Dodano `.gitignore`, a `.idea/` usunięto z repo (`git rm -r --cached`). Pliki zostały na dysku.
- Stary angielski `README.md` zastąpiono krótkim polskim: opis projektu, foldery (także przyszłe) i uruchomienie prototypu.
- W `CLAUDE.md` zaktualizowano ścieżki na `prototype/...` i wzmiankę o dawnym README w „Źródle prawdy”.
- Prototyp uruchomiono przez `python3 -m http.server 8000` w `prototype/`. Wszystkie pliki odpowiadały kodem 200, a użytkownik potwierdził w przeglądarce, że 5 narzędzi wczytuje dane i liczy. Serwer zatrzymano.
- Odstępstw od planu nie było.

---

## Etap 2: Lokalny WordPress

**Effort:** medium
**Cel:** WordPress działający na komputerze użytkownika, z podpiętą (na razie pustą) wtyczką i motywami testowymi.

**Zakres:**
- Node.js LTS zainstalowany przez Homebrew, po zgodzie użytkownika,
- `package.json` ze skryptami do włączania i wyłączania środowiska,
- `.wp-env.json` z wtyczką, motywami testowymi i trybem debugowania,
- WordPress w języku polskim,
- minimalny plik `numerologia/numerologia.php`.

**Gotowe, gdy:**
- pod `http://localhost:8888` działa WordPress po polsku, a panel otwiera się po zalogowaniu (`admin` / `password`),
- wtyczka „Numerologia” jest na liście i włączona,
- dostępne są motywy Twenty Twenty-Five, Twenty Twenty-One, Astra, GeneratePress i jedna ciemna opcja,
- README opisuje, jak włączyć i wyłączyć środowisko.

**Dziennik (2026-12-10):**
- Docker Desktop był wyłączony, więc uruchomiono go poleceniem `open -a Docker` (za zgodą użytkownika). Docker 29.7.2.
- Node.js zainstalowano po zgodzie przez `brew install node`. Wersja 26.15.0 to aktualna LTS („Lithium”), npm 11.21.3. Homebrew przy okazji zaktualizował zależności lz4, xz i zstd.
- `package.json` (`private: true`) ma `@wordpress/env` 12.3.0 jako devDependency i skrypty `env:start`, `env:stop` oraz `test`. `npm install` zgłasza 11 podatności (6 moderate, 5 high) w zależnościach wp-env. To narzędzia deweloperskie, które nie trafiają do wtyczki, więc ich nie ruszano. Opcjonalna paczka `fs-ext-extra-prebuilt` (tryb Playground w wp-env) nie dostała zgody na skrypt instalacyjny, co przy Dockerze niczego nie zmienia.
- `.wp-env.json` ma wtyczkę `./numerologia`, motywy Twenty Twenty-One, Astra i GeneratePress (paczki z downloads.wordpress.org bez numeru wersji, czyli zawsze najnowsze) oraz `WP_DEBUG` i `WP_DEBUG_LOG`.
- `numerologia/numerologia.php` zawiera nagłówek i zabezpieczenie `ABSPATH`. Poza polami z promptu są w nim Description, Version 0.1.0, License URI i Domain Path `/languages`. Pole Author pominięto, bo nie było ustalone.
- Środowisko działa: WordPress 7.2 po polsku (`pl_PL` zainstalowany i aktywny przez WP-CLI), wtyczka „Numerologia” włączona. Logowanie `admin` / `password` sprawdzono.
- Wersje motywów: Twenty Twenty-Five 1.6, Twenty Twenty-One 2.9, Astra 4.14.4, GeneratePress 3.6.1. Domyślnym motywem WordPressa 7.2 jest „ipsum”, więc ustawiono Twenty Twenty-Five jako aktywny.
- **Ciemna opcja: Twenty Twenty-Five, wariant stylu „Evening”** (`styles/01-evening.json`: tło `#1B1B1B`, tekst `#F0F0F0`). To neutralny ciemny wariant wbudowany w motyw, więc dodatkowy ciemny motyw nie jest potrzebny. Inne ciemne warianty to Twilight (`#131313`), Sunrise (bordowy) i Midnight (fioletowy).
- Przełączanie wariantu przez WP-CLI sprawdzono i cofnięto. Domyślnie jest włączony jasny styl. Pułapka: wpis `wp_global_styles` utworzony z WP-CLI nie dostaje terminu `wp_theme`, bo WP-CLI działa bez zalogowanego użytkownika, a bez tego terminu WordPress go nie widzi. Trzeba wywołać `wp_set_object_terms( $id, get_stylesheet(), 'wp_theme' )`. Osierocony wpis z pierwszej próby usunięto.
- wp-env 12 przy `start` uruchamia też instancję testową (port 8889) i ostrzega, że to zachowanie jest przestarzałe. Na razie zostawiono je bez zmian, a uwagę dopisano do etapu 9.
- Problemów blokujących nie było.

---

## Etap 3: Rdzeń obliczeń i testy

**Effort:** high
**Cel:** wszystkie obliczenia w jednym pliku JS, z testami, które dowodzą zgodności z prototypem, razem z ustalonymi poprawkami.

**Zakres:**
- `numerologia/assets/js/core/numerology-core.js` z czystymi funkcjami, bez dostępu do strony,
- `numerologia/data/` z danymi liter i liczb specjalnych,
- `tests/reference/prototype.js`: obliczenia skopiowane z prototypu, które służą jako wzorzec,
- `tests/core.test.js`: porównanie nowego rdzenia z wzorcem.

**Gotowe, gdy:**
- `npm test` przechodzi,
- testy obejmują:
  - imiona polskie, greckie (z akcentami) i rosyjskie,
  - Й i Ё,
  - wszystkie odmiany apostrofu,
  - przykłady reguł A/B/C z `CLAUDE.md`,
  - daty,
  - strzały i diady obu kwadratów,
- jedyne różnice względem wzorca to ustalone poprawki, a każda jest opisana w teście.

**Dziennik (2026-12-10):**
- **Decyzje użytkownika na starcie** (wpisane do `CLAUDE.md` jako poprawki 4–6):
  - **Greka przywrócona.** W `prototype/letterValues.json` nie ma żadnej greckiej litery: 59 znaków zniknęło przy rozwiązywaniu konfliktu w merge'u `ac6c22e` (18.12.2025), więc prototyp liczy greckie imiona jako same N/A. `numerologia/data/letterValues.json` to dane prototypu bez zmian i grecka sekcja z `cdd38c2` (identyczna jak w `de19f66`), bez kluczy `_comment`.
  - **Nie-litery pomijane jak apostrof** (myślnik, kropka, cyfry itp.). Litery spoza obsługiwanych alfabetów (łaciński, grecki, rosyjska cyrylica) nadal dają N/A.
  - **NFC przed obliczeniami.** Prototyp przy tekście „litera + znak łączący” wyświetlał przesunięte litery.
- **Rdzeń** `numerologia/assets/js/core/numerology-core.js` udostępnia:
  - `parseWords`,
  - `gnpsTable`, `vowelAnalysis`, `somaChart`,
  - `square` i `SQUARES`,
  - `analyzeDate`, `validateDate`, `daysInMonth`,
  - reguły `reduceStopAtSpecial` (A), `reduceStopAtMaster` (B) i `reduceToDigit` (C),
  - pomocnicze `lookupLetter`, `letterRows`, `normalize`, `specialCategory`, `sumDigits`, `FIELDS`, `MAX_WORDS`.

  Formaty wyników opisują komentarze w pliku. Komentarze w kodzie wtyczki są po angielsku (jak teksty źródłowe), a w testach po polsku, bo wynik `npm test` czyta użytkownik.
- **Poprawka Й/Ё** działa tak: jeśli oryginalny znak ma inne wartości niż znormalizowany, liczymy oryginał. Wartości są te same co przy opisie „najpierw oryginał”. Dosłowne „najpierw oryginał” zmieniłoby jednak analizę samogłosek: Ä, Ö i Ü stałyby się spółgłoskami, a zamiast „o” pokazywałoby się „ó”. Test sprawdza, że zmiana dotyczy tylko Й, й, Ё i ё. Opis w `CLAUDE.md` doprecyzowano.
- **Dane:** `specialNumbers.json` ma pole `category` (`master`, `perfect`, `fatal`) zamiast klas Tailwinda.
- **Wzorzec** `tests/reference/prototype.js`: miejsca wyodrębnione z DOM mają komentarz „ZMIANA:”. Skrypt potwierdził, że fragmenty kopiowane bez zmian są dosłownie takie jak w prototypie.
- **Testy** (`tests/core.test.js`, 183 testy, wszystkie przechodzą) obejmują:
  - 87 imion porównanych ze wzorcem we wszystkich narzędziach: 26 polskich, 22 greckie (z akcentami, także politoniczne), 21 rosyjskich i 18 mieszanych lub z innymi literami,
  - każdy znak danych jako osobne słowo,
  - 30 dat,
  - reguły A, B i C dla liczb 0–20000,
  - osobny blok „Różnica względem prototypu” dla każdej poprawki.

  Testy sprawdzono, psując celowo rdzeń na 10 sposobów. Wykryły 9 zepsuć. Dziesiąte, czyli usunięcie grawisu z listy apostrofów, niczego nie zmienia, bo grawis i tak nie jest literą. Z całej listy apostrofów tylko ʼ jest w Unicode literą, a jego usunięcie testy wykrywają.
- **Pułapka narzędzia:** Write zamienia sekwencje `\uXXXX` w zapisywanym tekście na dosłowne znaki. Po zapisie przywrócono je skryptem. W kolejnych etapach po zapisie pliku z `\u` sprawdzaj go `grep`.
- **Dwa zachowania prototypu wyglądały na błąd.** Użytkownik zdecydował je poprawić (`CLAUDE.md`, poprawki 7 i 8):
  - ß w analizie samogłosek liczone jako jedna spółgłoska zamiast „SS”: wdrożone w rdzeniu, z 4 testami (razem 183 testy),
  - czyszczenie daty przy nieistniejącym dniu w listach dla Safari: do wdrożenia w etapie 6, bo to zachowanie interfejsu.
- **Inne obserwacje bez wpływu na wyniki:**
  - `lifePath` w analizie daty jest liczona, ale nigdzie niepokazywana i zawsze równa liczbie daty (test to potwierdza), więc rdzeń jej nie liczy,
  - sprawdzanie daty z przyszłości jest w prototypie wykomentowane, więc takie daty przechodzą; zostawione.
- **Wskazówki dla etapów 4–6:**
  - `gnpsTable`: `values: null` oznacza wiersz „N/A”. W prototypie nagłówek kolumny liter to „Litery” (w `CLAUDE.md` „Litera”), a wiersz sumy ma podpis „Total”.
  - `vowelAnalysis` zwraca wielkie litery, a prototyp pokazuje je małymi. Gdy brak liter, pokazuje „Brak” i sumę 0.
  - `somaChart` zwraca `cycle: null` dla słowa bez liter (np. „123”). Interfejs nie pokazuje wtedy opisu cyklu.
  - Komunikaty błędów różnią się między narzędziami:
    - kalkulator: „Proszę wpisać imię.” i „Zbyt wiele imion. Maksymalnie 5.”,
    - kwadrat pitagorejski: „Proszę wpisać tekst.” i „Zbyt wiele słów. Maksymalnie 5.”,
    - kwadrat magiczny: „Proszę wpisać tekst.” i „Można przetworzyć maksymalnie 5 słów.”
  - Kwadraty:
    - tekst komórki to litery rozdzielone „, ”,
    - czcionka zależy od długości tego tekstu: powyżej 25 znaków 0.65rem (pitagorejski) lub 0.7rem (magiczny), powyżej 18 – 0.8rem, powyżej 12 – 0.9rem, powyżej 6 – 1rem, w pozostałych przypadkach 1.1rem,
    - strzały w tabeli: „1 2 3” w pitagorejskim i „816” w magicznym,
    - tło wiersza podsumowania zależy od liczby liter (6 i więcej ma ten sam kolor).
  - Data:
    - w środku trójkąta jest `total.steps[0]` i `total.final`,
    - komunikaty: „Proszę wybrać datę urodzenia.”, „Wprowadzona data jest nieprawidłowa.” i „Wybrany miesiąc ma tylko N dni.”.
  - Nazwy plików PDF: `numerologia_{słowo}.pdf`, `kwadrat_{słowo}.pdf` i `kwadrat_magiczny_{słowo}.pdf`.

---

## Etap 4: Szkielet wtyczki i kalkulator G-NPS

**Effort:** high
**Cel:** pierwsze narzędzie działa na lokalnym WordPressie przez shortcode, wygląda jak część motywu i mówi po polsku. Etap ustala wzorce (ładowanie skryptów, dane, tłumaczenia, style), które powtórzą kolejne narzędzia.

**Zakres:**
- `numerologia.php` i `includes/`: rejestracja zasobów, dane przekazywane z PHP, shortcode `[numerologia_kalkulator]`,
- formularz renderowany przez PHP, a JS dodaje do niego działanie i wyniki (dzięki temu blok w etapie 7 pokaże podgląd),
- `assets/css/numerologia.css`: wspólne style przejmujące wygląd motywu,
- `assets/js/tools/calculator.js`: interfejs 1:1 z prototypem,
- `assets/vendor/`: Chart.js, jsPDF i html2canvas,
- tłumaczenia: teksty po angielsku, pliki pl_PL i skrypt `npm run i18n`.

**Gotowe, gdy:**
- na stronie testowej kalkulator działa jak w prototypie: tabela, redukcje, kolory, analiza samogłosek, wykres z opisem cyklu i PDF,
- na polskiej stronie wszystkie teksty są po polsku,
- kalkulator wygląda poprawnie na Twenty Twenty-Five, Twenty Twenty-One, Astrze i w ciemnej opcji,
- dwa kalkulatory na jednej stronie działają niezależnie,
- w konsoli przeglądarki i w `debug.log` nie ma błędów.

**Prompt dla agenta:**
```
Wykonaj Etap 4 („Szkielet wtyczki i kalkulator G-NPS”) z docs/PLAN.md. Najpierw
przeczytaj CLAUDE.md (zwłaszcza „Założenia techniczne”) i docs/PLAN.md, w tym
dziennik etapu 3 ze wskazówkami do rdzenia. Jeśli pytanie o nagłówek przy
apostrofie jest wciąż otwarte, zadaj je użytkownikowi na początku.

Ten etap ustala wzorce, które powtórzą kolejne narzędzia, więc trzymaj je proste.
1. PHP (numerologia.php i includes/):
   - zarejestruj core, CSS, biblioteki i skrypt kalkulatora,
   - dane z numerologia/data/ przekaż przez wp_add_inline_script,
   - shortcode [numerologia_kalkulator] wypisuje formularz (etykieta, pole,
     przycisk) i dopiero wtedy dołącza zasoby (enqueue),
   - funkcje mają prefiks numerologia_, a wyjście jest escapowane.
2. Biblioteki: pobierz do numerologia/assets/vendor/ Chart.js (aktualna 4.x),
   jsPDF 2.5.1 i html2canvas 1.4.1, w wersjach .min i z plikami licencji.
   Wersje zapisz w vendor/README.md. Ładuj je zwykłym enqueue ze strategią defer.
3. CSS (assets/css/numerologia.css): zasady z CLAUDE.md, czyli inherit,
   currentColor, color-mix, wp-element-button, prefiks nmr- i :where().
   Bez Tailwinda.
4. JS (assets/js/tools/calculator.js): interfejs 1:1 z
   prototype/kalkulator_numerologiczny.html, obliczenia wyłącznie z core
   (parseWords, gnpsTable, vowelAnalysis, somaChart).
   Każdy egzemplarz działa tylko w swoim kontenerze, bez globalnych ID, a dane
   użytkownika wstawia przez textContent.
5. Tłumaczenia:
   - teksty źródłowe po angielsku: __() w PHP, wp.i18n w JS,
     wp_set_script_translations,
   - skrypt `npm run i18n` przez WP-CLI w wp-env tworzy .pot i odświeża
     pliki pl_PL (.po, .mo, .json),
   - polskie teksty mają brzmieć tak jak w prototypie.
6. Przez WP-CLI utwórz stronę testową „Kalkulator” z dwoma shortcode'ami.
7. Sprawdź stronę na motywach testowych, przełączając je przez WP-CLI. Ciemna opcja
   to Twenty Twenty-Five z wariantem „Evening”: Wygląd → Edytor → Style albo
   WP-CLI (pułapka z terminem wp_theme opisana w dzienniku etapu 2). Po sprawdzeniu
   przywróć styl domyślny. Jeśli możesz, zrób zrzuty ekranu. Jeśli nie, poproś użytkownika o obejrzenie strony i napisz,
   na co ma zwrócić uwagę.
Zakończ zgodnie z „Zasadami wspólnymi”. W dzienniku opisz ustalone wzorce, z których
mają korzystać etapy 5–7.
```

**Dziennik:** —

---

## Etap 5: Kwadrat pitagorejski i magiczny

**Effort:** medium
**Cel:** oba kwadraty jako shortcode'y, zbudowane według wzorców z etapu 4.

**Zakres:**
- jeden wspólny plik `assets/js/tools/squares.js` z dwiema konfiguracjami (układ, strzały, diady, czy jest podsumowanie), bo kwadraty różnią się tylko tym,
- shortcode'y `[numerologia_kwadrat_pitagorejski]` i `[numerologia_kwadrat_magiczny]`,
- uzupełnione tłumaczenia.

**Gotowe, gdy:**
- oba kwadraty działają 1:1 z prototypem: układy, kolory komórek, podsumowanie (tylko pitagorejski), strzały i diady oraz PDF,
- „O'Connor”, „Anna-Maria” i inne znaki, które nie są literami, nie psują kwadratów,
- działają dwa egzemplarze na jednej stronie, polskie teksty i motywy testowe.

**Prompt dla agenta:**
```
Wykonaj Etap 5 („Kwadrat pitagorejski i magiczny”) z docs/PLAN.md. Najpierw
przeczytaj CLAUDE.md i docs/PLAN.md, zwłaszcza dziennik etapu 4 z ustalonymi
wzorcami, i trzymaj się ich.

1. Napisz numerologia/assets/js/tools/squares.js: jeden kod dla obu kwadratów
   i dwie konfiguracje (układ komórek, strzały, diady, czy jest podsumowanie)
   zgodne z prototype/kwadrat_pitagorejski.html i prototype/kwadrat_magiczny.html.
   Obliczenia bierz wyłącznie z core (square, a układ, strzały i diady z SQUARES).
   Szczegóły interfejsu prototypu są we wskazówkach w dzienniku etapu 3.
2. Dodaj shortcode'y [numerologia_kwadrat_pitagorejski] i
   [numerologia_kwadrat_magiczny] według wzorca kalkulatora.
3. Odtwórz 1:1 kolory komórek, podsumowanie, tabele strzał i diad,
   zmniejszanie czcionki przy wielu literach i PDF.
4. Odśwież tłumaczenia (npm run i18n) i uzupełnij polskie teksty.
5. Przez WP-CLI utwórz strony testowe (po dwa shortcode'y na stronę) i sprawdź je
   na motywach testowych, także z imionami „O'Connor” i „Anna-Maria”.
Zakończ zgodnie z „Zasadami wspólnymi”.
```

**Dziennik:** —

---

## Etap 6: Analiza daty urodzenia i baza wiedzy

**Effort:** medium
**Cel:** dwa ostatnie narzędzia jako shortcode'y.

**Zakres:**
- `assets/js/tools/birth-date.js`: pole daty z zapasowymi listami, trójkąt SVG z animacją, cykle życia,
- baza wiedzy jako shortcode, którego treść renderuje PHP w szablonie z tłumaczalnymi tekstami i rozwijanymi sekcjami (`<details>`),
- shortcode'y `[numerologia_data_urodzenia]` i `[numerologia_baza_wiedzy]`.

**Gotowe, gdy:**
- analiza daty działa 1:1 z prototypem: wykres, kroki redukcji, środek trójkąta, cykle życia i walidacja (z poprawką 8 dla list dzień/miesiąc/rok),
- baza wiedzy ma tę samą treść i sekcje co prototyp, razem z notą o prawach,
- polskie teksty, motywy testowe i dwa egzemplarze na stronie działają poprawnie.

**Prompt dla agenta:**
```
Wykonaj Etap 6 („Analiza daty urodzenia i baza wiedzy”) z docs/PLAN.md. Najpierw
przeczytaj CLAUDE.md i docs/PLAN.md, w tym dzienniki etapów 4–5, i trzymaj się
ustalonych wzorców.

1. Analiza daty (assets/js/tools/birth-date.js i shortcode [numerologia_data_urodzenia]):
   odtwórz 1:1 prototype/analiza_daty_urodzenia.html, czyli pole daty, walidację,
   trójkąt SVG z animacją rysowania, kroki redukcji i cykle życia. Obliczenia bierz
   z core (analyzeDate, validateDate, daysInMonth). Zapasowe listy (dzień, miesiąc,
   rok) prototyp włącza dla każdego Safari. Zapytaj użytkownika, czy je zachować,
   skoro obecne Safari obsługuje pole daty. Domyślnie zachowaj. W listach wdróż
   poprawkę 8 z CLAUDE.md (czyszczenie daty przy nieistniejącym dniu).
2. Baza wiedzy (shortcode [numerologia_baza_wiedzy]): treść z prototype/baza_wiedzy.html
   w szablonie PHP. Teksty mają być tłumaczalne, sekcje rozwijane przez <details>,
   a nota o prawach do tekstu musi zostać.
3. Odśwież tłumaczenia i uzupełnij polskie teksty. Długie akapity bazy wiedzy
   przenieś do .po dokładnie w brzmieniu z prototypu.
4. Utwórz strony testowe przez WP-CLI i sprawdź je na motywach testowych.
Zakończ zgodnie z „Zasadami wspólnymi”.
```

**Dziennik:** —

---

## Etap 7: Bloki edytora

**Effort:** medium
**Cel:** każde narzędzie da się wstawić jako blok w edytorze WordPressa, a nie tylko shortcode'em.

**Zakres:**
- `blocks/<narzędzie>/block.json` i `render.php`, który wywołuje ten sam kod co shortcode,
- skrypt edytora bez kroku budowania (`wp.element.createElement`) z podglądem przez ServerSideRender,
- przetłumaczone nazwy i opisy bloków.

**Gotowe, gdy:**
- w wyszukiwarce bloków po wpisaniu „Numerologia” pojawia się 5 bloków z polskimi nazwami,
- edytor pokazuje podgląd, a na stronie narzędzia działają tak samo jak przez shortcode,
- bloki działają na motywie blokowym (Twenty Twenty-Five) i klasycznym (Twenty Twenty-One).

**Prompt dla agenta:**
```
Wykonaj Etap 7 („Bloki edytora”) z docs/PLAN.md. Najpierw przeczytaj CLAUDE.md
i docs/PLAN.md, w tym dzienniki etapów 4–6.

1. Dla każdego z 5 narzędzi utwórz numerologia/blocks/<narzędzie>/block.json
   (apiVersion 3, textdomain numerologia, "render": "file:./render.php").
   render.php ma wywoływać tę samą funkcję PHP co shortcode, bez duplikowania
   kodu. Bloki zarejestruj w PHP przez register_block_type.
2. Napisz jeden prosty skrypt edytora bez kroku budowania: wp.element.createElement
   i podgląd przez wp.serverSideRender. Jeśli podgląd sprawia problemy, użyj
   wp.components.Placeholder z nazwą narzędzia i opisz to w dzienniku.
   Bez opcji w panelu bocznym, bo w tym etapie odtwarzamy prototyp 1:1.
3. Odśwież tłumaczenia, w tym nazwy i opisy z block.json.
4. Przez WP-CLI utwórz stronę z pięcioma blokami. Sprawdź edytor i stronę
   na Twenty Twenty-Five oraz Twenty Twenty-One.
Zakończ zgodnie z „Zasadami wspólnymi”.
```

**Dziennik:** —

---

## Etap 8: Kontrola jakości

**Effort:** medium
**Cel:** wtyczka spełnia standardy WordPressa, jest dostępna dla osób z niepełnosprawnościami i działa w typowych konfiguracjach stron.

**Zakres:**
- Plugin Check (oficjalne narzędzie do sprawdzania wtyczek) i poprawa zgłoszeń,
- dostępność:
  - etykiety pól,
  - ogłaszanie wyników czytnikom ekranu,
  - obsługa klawiaturą i widoczny fokus,
  - wyłączanie animacji przy `prefers-reduced-motion`,
  - kontrast,
- zgodność z Elementorem (widżet „Shortcode”), z wtyczką cache i z ekranem telefonu,
- kompletne polskie tłumaczenia.

**Gotowe, gdy:**
- Plugin Check nie zgłasza błędów,
- lista kontrolna dostępności jest odhaczona na 4 motywach,
- narzędzia działają w Elementorze, z włączonym cache i na wąskim ekranie,
- na polskiej stronie nie ma angielskich tekstów.

**Prompt dla agenta:**
```
Wykonaj Etap 8 („Kontrola jakości”) z docs/PLAN.md. Najpierw przeczytaj CLAUDE.md
i docs/PLAN.md.

1. Zainstaluj w wp-env wtyczkę Plugin Check, uruchom ją dla wtyczki numerologia
   (WP-CLI: wp plugin check numerologia) i popraw wszystkie błędy. Ostrzeżenia
   popraw, jeśli to proste, a pozostałe opisz w dzienniku.
2. Dostępność: przejdź po każdym narzędziu listę z „Zakresu” etapu 8 i popraw braki.
   Są to usprawnienia niewidoczne dla funkcji, więc nie zmieniaj działania narzędzi.
   Jeśli nie masz przeglądarki, poproś użytkownika o audyt Lighthouse (zakładka
   Accessibility w Chrome) i popraw to, co zgłosi.
3. Zainstaluj w wp-env Elementor i jedną popularną wtyczkę cache. Sprawdź narzędzia
   w widżecie „Shortcode” i przy włączonym cache.
4. Sprawdź polskie tłumaczenia: na polskiej stronie nie może być angielskich tekstów.
5. Po sprawdzeniu usuń z wp-env Elementor i wtyczkę cache, chyba że użytkownik
   zdecyduje inaczej.
Zakończ zgodnie z „Zasadami wspólnymi”.
```

**Dziennik:** —

---

## Etap 9: Paczka i wdrożenie

**Effort:** low
**Cel:** gotowa paczka `.zip` zainstalowana na stronie użytkownika, najpierw na kopii testowej.

**Zakres:**
- skrypt `npm run zip`, który tworzy `dist/numerologia.zip` z folderu `numerologia/`,
- test instalacji paczki na czystym WordPressie,
- uzupełniony `readme.txt` (opis i lista zmian) oraz numer wersji 1.0.0,
- instrukcja instalacji dla użytkownika,
- scalenie `wp-plugin` z `Python-projects` po zgodzie użytkownika.

**Gotowe, gdy:**
- paczka instaluje się na czystym WordPressie i wszystkie narzędzia działają,
- użytkownik zainstalował wtyczkę na swojej stronie (najpierw na kopii testowej, jeśli ją ma) i utworzył strony z narzędziami.

**Prompt dla agenta:**
```
Wykonaj Etap 9 („Paczka i wdrożenie”) z docs/PLAN.md. Najpierw przeczytaj CLAUDE.md
i docs/PLAN.md.

1. Dodaj skrypt `npm run zip`, który tworzy dist/numerologia.zip z folderem
   numerologia/ w środku. Pomiń w paczce .DS_Store i inne pliki systemowe.
2. Uzupełnij numerologia/readme.txt (opis, instalacja, lista zmian) i ustaw
   wersję 1.0.0 w nagłówku wtyczki.
3. Przetestuj paczkę: zainstaluj ją przez WP-CLI w osobnej, czystej instancji
   WordPressa i sprawdź, że wszystkie narzędzia działają. Instancja testowa wp-env
   (port 8889) jest w wp-env 12 przestarzała. Jeśli już jej nie ma, użyj osobnego
   pliku konfiguracji przez `wp-env --config`.
4. Napisz użytkownikowi krótką instrukcję instalacji na jego stronie:
   Wtyczki → Dodaj nową → Wyślij wtyczkę na serwer, potem utworzenie stron
   z blokami i dodanie ich do menu. Doradź, żeby najpierw użył kopii testowej
   strony, jeśli ją ma.
5. Zaproponuj scalenie gałęzi wp-plugin z Python-projects i oznaczenie wersji
   tagiem v1.0.0. Zrób to dopiero po zgodzie. Wypychanie na GitHuba również
   tylko po zgodzie.
Zakończ zgodnie z „Zasadami wspólnymi”. W „Do zbadania” zaznacz, co jest
naturalnym następnym krokiem.
```

**Dziennik:** —

---

## Otwarte pytania

| Pytanie | Propozycja | Rozstrzygnąć przed |
|---|---|---|
| Co pokazywać w nagłówku przy imieniu z apostrofem? | „O'Connor”, czyli tak, jak wpisano | Etapem 4 |

## Do zbadania (później, po uzgodnieniu)

- **Warstwa edukacyjna:** „jak to policzono”, znaczenia liczb przy wynikach, słowniczek pojęć, legenda kolorów liczb specjalnych.
- **Baza wiedzy jako wzorzec bloków,** którego treść właściciel strony edytuje sam.
- **Opcje bloków,** np. domyślnie rozwinięty wykres albo inny limit słów.
- **Biblioteki PDF ładowane dopiero po kliknięciu „Zapisz PDF”,** czyli lżejsza strona.
- **Ujednolicenie reguł redukcji,** tylko na prośbę użytkownika.
- **Automatyczne sprawdzanie stylu kodu** według WordPress Coding Standards: ESLint z `@wordpress/eslint-plugin` dla JS i PHPCS z WPCS dla PHP, np. w etapie 8. Wymaga instalacji paczek, więc najpierw zgoda użytkownika.
- **Publikacja** w katalogu wordpress.org albo demo w WordPress Playground.
- **Nazwa głównej gałęzi `Python-projects`** nie pasuje do projektu. Ewentualną zmianę robimy tylko na prośbę, bo dotyczy też GitHuba.
