# Plan: wtyczka WordPress „Numerologia”

> To jest plan żywy. Po każdym etapie agent uzupełnia dziennik i w razie potrzeby poprawia opisy oraz prompty kolejnych etapów.
> Cele, reguły obliczeń i decyzje są w [CLAUDE.md](../CLAUDE.md). Ten plik opisuje, **jak i w jakiej kolejności** to zrobić.

Utworzono: 2026-12-10 · Ostatnia aktualizacja: 2026-12-11 (etap 7)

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
│   ├── includes/           PHP: assets.php (skrypty, style, dane), shortcodes.php,
│   │                       blocks.php, tools/<narzędzie>.php (renderowanie formularza)
│   ├── blocks/             po jednym folderze na narzędzie (block.json, render.php)
│   │                       i editor.js (wspólny widok bloków w edytorze)
│   ├── assets/
│   │   ├── js/core/        obliczenia, bez dostępu do strony (DOM)
│   │   ├── js/tools/       interfejs narzędzi i ui.js (wspólne funkcje interfejsu)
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
| 4 | Szkielet wtyczki i kalkulator G-NPS | high | ✅ 2026-12-10 |
| 5 | Kwadrat pitagorejski i magiczny | medium | ✅ 2026-12-10 |
| 6 | Analiza daty urodzenia i baza wiedzy | medium | ✅ 2026-12-11 |
| 7 | Bloki edytora | medium | ✅ 2026-12-11 |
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
- **Po commicie etapu** użytkownik potwierdził: nagłówki pokazują imię tak, jak je wpisano (np. „O'Connor”). Otwartych pytań nie ma.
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

**Dziennik (2026-12-10):**
- **Zrobione:**
  - `numerologia.php` (stałe, `require_once`, `load_plugin_textdomain`), `includes/assets.php`, `includes/shortcodes.php`, `includes/tools/calculator.php`,
  - `assets/css/numerologia.css`, `assets/js/tools/ui.js` (wspólne funkcje interfejsu), `assets/js/tools/calculator.js`,
  - `assets/vendor/`: Chart.js **4.6.3**, jsPDF 2.5.1 i html2canvas 1.4.1 z paczek npm (`npm pack`), bez zmian, z licencjami; wersje w `vendor/README.md`,
  - tłumaczenia w `languages/` (`.pot`, `.po`, `.mo`, `.json`) i skrypt `npm run i18n`,
  - strona testowa „Kalkulator” (ID 12, http://localhost:8888/kalkulator/) z dwoma shortcode'ami w blokach „Shortcode”.
- **Sprawdzone** w Chrome bez okna, sterowanym skryptem przez DevTools Protocol (Node ma wbudowany WebSocket, więc nic nie instalowano), na Twenty Twenty-Five, wariancie Evening, Twenty Twenty-One, Astrze i GeneratePress:
  - tabela, redukcje i kolory 3 kategorii (Krzysztof: 22 zielone, 166 czerwone; Michał: 28 fioletowe),
  - analiza samogłosek, wykres z opisem cyklu, PDF (plik `numerologia_Krzysztof.pdf`, z rozwiniętą analizą i wykresem),
  - O'Connor (nagłówek z apostrofem, bez wiersza N/A) i Ølga (wiersz N/A),
  - Enter i przycisk, oba komunikaty błędów, dwa kalkulatory działające niezależnie.

  Na wszystkich motywach w konsoli nie było błędów. Były tylko 2 ostrzeżenia wydajnościowe Chrome z html2canvas (`willReadFrequently`) przy PDF; prototyp ma je tak samo. W `debug.log` nie ma błędów. Po teście przywrócono Twenty Twenty-Five z domyślnym stylem.
- **Ustalone wzorce (etapy 5–7 mają się ich trzymać):**
  - **PHP:**
    - Wszystkie skrypty i style rejestruje `numerologia_register_assets()` na `init`, ze strategią `defer` i w stopce. Skrypt narzędzia ma uchwyt `numerologia-<narzędzie>`, zależy od `wp-i18n`, `numerologia-core`, `numerologia-ui` i tylko od potrzebnych bibliotek (`numerologia-chartjs`, `numerologia-jspdf`, `numerologia-html2canvas`). Zaraz po rejestracji: `wp_set_script_translations( $handle, 'numerologia', NUMEROLOGIA_DIR . 'languages' )`.
    - Formularz renderuje `numerologia_render_<narzędzie>()` w `includes/tools/<narzędzie>.php`: zwraca HTML (bufor `ob_start`), na początku woła `numerologia_enqueue_tool( $handle )`, id pola tworzy `wp_unique_id()`, teksty idą przez `esc_html_e()` / `esc_attr_e()`, a klasy przycisku daje `numerologia_button_class()`. Pole tekstowe nie ma atrybutu `name`, więc nawet wysłany formularz nie przekaże imion serwerowi. Shortcode w `includes/shortcodes.php` wskazuje wprost tę funkcję. W etapie 7 `render.php` bloku woła tę samą funkcję.
    - `numerologia_enqueue_tool()` dołącza styl i skrypt, a przy pierwszym wywołaniu dodaje dane jako `window.Numerologia.data` (`wp_add_inline_script( 'numerologia-core', …, 'before' )`). Musi to być `before`: skrypt z kodem `after` traci `defer`.
  - **JS:**
    - Plik narzędzia to funkcja wywoływana od razu (IIFE): `const { __, sprintf } = window.wp.i18n; const { core, data, ui } = window.Numerologia;`, a na końcu `document.querySelectorAll( '.nmr-<narzędzie>' ).forEach( init )`. Wszystko szuka elementów tylko w swoim kontenerze. Obliczenie uruchamia zdarzenie `submit` formularza (`preventDefault`), więc działa Enter i przycisk.
    - `ui.js` (`window.Numerologia.ui`): `el( tag, klasa, tekst )` (zawsze `textContent`), `button( wzór, tekst )` (kopiuje klasy przycisku z PHP), `uniqueId()`, `toggle( przycisk, panel, { show, hide }, onToggle )` (atrybut `hidden`, tekst, `aria-expanded`, `aria-controls`), `error()` (komunikat z `role="alert"`), `delay()`, `capture()`.
    - Komentarz dla tłumaczy stawiamy tuż przed `__()`, także wewnątrz `sprintf(…)`: `/* translators: %s: name as typed. */`.
  - **CSS:**
    - Układ w `:where()` (specyficzność 0, więc motyw wygrywa). Pojedyncza klasa tylko tam, gdzie chodzi o znaczenie: `.nmr-green`, `.nmr-red`, `.nmr-purple`, `.nmr-muted` i `[hidden]`.
    - Kolory to zmienne na `.nmr-tool` (`--nmr-green`, `--nmr-border`, `--nmr-fill`… z `color-mix()` i `currentColor`). Nowy kolor wymaga też stałej wartości w bloku `.nmr-pdf`.
    - Odstępy ustawiamy na własnych elementach `div` z klasą `nmr-`, a nie na `p`, `table` czy nagłówkach, bo motywy (GeneratePress, Astra) nadpisują ich marginesy. Dlatego opis cyklu jest w `div`, a tabelę samogłosek centruje układ karty (`flex`), a nie `margin: auto`.
  - **PDF:**
    - Zdjęcia elementów robi `ui.capture()`. html2canvas 1.4.1 nie rozumie `color-mix()` (przeglądarka zwraca kolory jako `color(srgb …)`, a on zgłasza błąd), więc kopia fotografowanego elementu dostaje klasę `nmr-pdf` ze stałymi jasnymi kolorami jak w prototypie. PDF wygląda tak samo na każdym motywie, także ciemnym.
    - Płótno wykresu html2canvas kopiuje jako obraz, więc na czas zdjęcia wykres dostaje kolory Chart.js z prototypu, a potem wraca do kolorów motywu.
  - **Tłumaczenia:** `npm run i18n` (make-pot → update-po → make-mo → make-json). Nowe teksty tłumaczymy w `numerologia-pl_PL.po` i uruchamiamy skrypt jeszcze raz. Nazwa pliku `.json` to skrót MD5 ścieżki `assets/js/tools/<plik>.js`, więc zmiana nazwy pliku JS wymaga odświeżenia tłumaczeń.
- **Decyzje i odstępstwa od planu:**
  - **Przyciski:** klasa `wp-element-button` tylko w motywach blokowych (`CLAUDE.md` zaktualizowany). W Astrze ta klasa zmieniała niebieski przycisk motywu na domyślny szary WordPressa (`#32373c`). W GeneratePress i TT1 nic nie zmieniała, a w TT5 jest konieczna.
  - **Wspólny plik `ui.js`**, którego plan nie przewidywał: kalkulator i kwadraty potrzebują tego samego zdjęcia do PDF i tych samych przełączników.
  - **Kolory znaczeniowe na stronie** są zmieszane w 25% z kolorem tekstu: na jasnym tle są nieco ciemniejsze niż w prototypie, na ciemnym jaśniejsze. W PDF są dokładnie jak w prototypie.
  - **Wykres** bierze krój i kolor tekstu z motywu i ma najwyżej ok. 52em szerokości. W Astrze treść ma 1200 px, a wykres o proporcjach 2:1 był wtedy bardzo wysoki.
  - **WP-CLI 3.0:** `make-json` nie ma już opcji `--no-purge` i domyślnie nie usuwa tekstów JS z `.po`.
- **Różnice względem prototypu** (zgłoszone użytkownikowi):
  - nie ma nagłówka „Kalkulator Numerologiczny” ani linku „Powrót do strony głównej”, bo tę rolę pełnią tytuł strony i menu,
  - pole ma widoczną etykietę „Wpisz imię lub imiona” (w prototypie etykieta była pusta); użytkownik zdecydował, że zostaje,
  - wiersz sumy w tabeli G-NPS ma po polsku podpis „Razem” zamiast angielskiego „Total” z prototypu (decyzja użytkownika; tekst źródłowy nadal „Total”),
  - przyciski mają kolory motywu zamiast niebieskiego, fioletowego i zielonego,
  - nagłówki tabel są wyśrodkowane (w prototypie do lewej), litery nie są pisane krojem o stałej szerokości, a oba komunikaty błędów mają tę samą grubość,
  - przycisk „Wykres” ma `aria-expanded`, a komunikaty błędów `role="alert"`; animacja tabeli samogłosek wyłącza się przy `prefers-reduced-motion`,
  - pole ma `autocomplete="off"` i `spellcheck="false"`, więc przeglądarka nie zapamiętuje imion,
  - nie ma komunikatu o błędzie ładowania danych, bo dane są w stronie,
  - poprawki 2 i 4 z `CLAUDE.md`: apostrofy i inne znaki, które nie są literami, są pomijane.
- **Problemy i pułapki:**
  - **Zrzuty wykresu w Chrome bez okna:** przy `captureBeyondViewport` Chrome na chwilę zmienia rozmiar widoku, Chart.js zaczyna animację zmiany rozmiaru, a zrzut łapie jej pierwszą klatkę. Wykres wygląda wtedy na „ściśnięty”, choć bitmapa płótna (`toDataURL`) jest poprawna. Rozwiązanie: ustawić wysokość widoku na całą stronę, odczekać ok. 1,5 s i dopiero zrobić zrzut.
  - **Wariant Evening przez WP-CLI:** treść `styles/01-evening.json` wpisana do istniejącego wpisu `wp_global_styles` (ID 7, `wp-global-styles-twentytwentyfive-2`, ma termin `wp_theme`) przez `wp --user=admin eval`. Przywrócenie: treść `{"version":3,"isGlobalStylesUserThemeJSON":true}`.
  - **Telefon (390 px):** tabela G-NPS i tabela samogłosek wychodzą poza ekran (nagłówek „GEMATRIKON” jest szeroki). Do poprawy w etapie 8.
  - **Nagłówki wyników** mają rozmiar `h2` i `h3` z motywu. W Twenty Twenty-One są duże.
  - **Zmiany w `CLAUDE.md` i `PLAN.md` po etapie 3** (potwierdzenie nagłówków przy apostrofie, poprawka 2) wejdą do commitu tego etapu.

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

**Dziennik (2026-12-10):**
- **Zrobione:**
  - `includes/tools/squares.php`: `numerologia_render_square( $type )` (typ `pythagorean` lub `magic`, inny zamieniany na `pythagorean`) i dwie krótkie funkcje dla shortcode'ów: `numerologia_render_pythagorean_square()` i `numerologia_render_magic_square()`. Formularz ma `data-type`, na podstawie którego JS wybiera ustawienia,
  - shortcode'y `[numerologia_kwadrat_pitagorejski]` i `[numerologia_kwadrat_magiczny]`, uchwyt `numerologia-squares` (wp-i18n, core, ui, jsPDF, html2canvas; bez Chart.js),
  - `assets/js/tools/squares.js`: jeden kod i obiekt `TYPES` z różnicami (podsumowanie, separator cyfr „1 2 3” / „816”, najmniejsza czcionka 0.65 / 0.7, nazwa pliku PDF, komunikat o zbyt wielu słowach, tytuł PDF). Układ, strzały i diady biorą się z `core.SQUARES`, a litery i stan komórek z `core.square()`,
  - style kwadratów w `numerologia.css`, polskie tłumaczenia (21 nowych tekstów),
  - strony testowe „Kwadrat pitagorejski” (ID 15, http://localhost:8888/kwadrat-pitagorejski/) i „Kwadrat magiczny” (ID 16, http://localhost:8888/kwadrat-magiczny/), każda z dwoma shortcode'ami w blokach „Shortcode”.
- **Sprawdzone** w Chrome bez okna (DevTools Protocol, jak w etapie 4):
  - **Porównanie z prototypem:** ten sam tekst wpisany w prototyp i we wtyczkę, 25 słów na kwadrat (polskie, rosyjskie, z ß i Ü, długie, z jedną literą wiele razy). Zgadzają się: kolejność komórek, litery, stan komórki (pusta, z literami, w pełnej linii), rozmiar czcionki, wiersze i kolory podsumowania oraz tabele strzał i diad. Różnią się tylko słowa z Ё, które dzięki poprawce 1 trafia do komórki 7 zamiast 6.
  - **Zachowanie (38 sprawdzeń na obu stronach):** polskie teksty, Enter, oba komunikaty błędów, O'Connor, O’Neil, Anna-Maria (nagłówek jak wpisano, bez apostrofu i myślnika w komórkach), Ølga (Ø pominięte), brak id z tekstu użytkownika i brak powtórzonych id, `aria-expanded`, przenoszenie przycisku PDF pod sekcje i z powrotem, dwa niezależne egzemplarze, mniejsza czcionka w zatłoczonej komórce.
  - **Motywy:** Twenty Twenty-Five, wariant Evening, Twenty Twenty-One, Astra i GeneratePress; na każdym zrzuty obu stron i PDF-y. W konsoli i w `debug.log` nie ma błędów. Po teście przywrócono Twenty Twenty-Five z domyślnym stylem.
  - **PDF:** nazwy `kwadrat_{słowo}.pdf` i `kwadrat_magiczny_{słowo}.pdf`. Pitagorejski przy otwartym podsumowaniu i analizie ma 2 strony (analiza na drugiej, z własnym tytułem), jak prototyp. Kolory są jak w prototypie na każdym motywie, także ciemnym.
  - **Telefon (390 px):** siatka mieści się na ekranie, ale nagłówek z bardzo długim słowem wychodzi poza ekran (dopisane do etapu 8).
  - `npm test`: 183 testy przechodzą.
- **Decyzje:**
  - **Tła na stronie:** te same przezroczystości co w prototypie, ale z zieleni `#16a34a` (podstawa `--nmr-green`) zamiast jasnej `rgb(152 251 152)`. Jasna zieleń przy 45–80% daje na ciemnym motywie jasne tło pod jasnym tekstem: kontrast cyfr w podsumowaniu spadał do 1,7:1. Z ciemniejszą zielenią wynosi co najmniej ok. 4:1 na ciemnym i 7:1 na jasnym motywie. Czerwone tła są jak w prototypie, bo działają na obu. W PDF wszystkie kolory są dokładnie z prototypu, także jaśniejsza zieleń kwadratu magicznego (`rgb(134 239 172)`). Użytkownik zaakceptował ciemniejszą zieleń (2026-12-10).
  - **Zmienne kolorów teł** mają postać „r, g, b” (`--nmr-fill-green`, `--nmr-fill-ok`, `--nmr-fill-red`), a reguły używają `rgba(var(…), alfa)` z przezroczystościami prototypu. Przeglądarka zwraca wtedy zwykłe `rgba()`, które html2canvas rozumie, więc blok `.nmr-pdf` podmienia tylko trzy wartości zamiast kilkunastu kolorów. Kwadrat magiczny ma własne wartości w `.nmr-squares[data-type="magic"] .nmr-pdf`.
  - **Strony PDF** buduje JS poza ekranem (`.nmr-pdf-page`, 800 px, czcionka 16 px, jak w prototypie) wewnątrz narzędzia, żeby dostały jego style, i fotografuje je `ui.capture()`. Ręczne przesunięcia cyfr i liter z prototypu nie były potrzebne: PDF wygląda tak samo bez nich.
  - **Odstęp nad siatką** jest na `div` siatki, bo Twenty Twenty-One zeruje dolny margines nagłówka (wzorzec z etapu 4).
  - **Etykieta pola** „Wpisz tekst” jest widoczna w obu kwadratach, jak w kalkulatorze. Kwadrat magiczny w prototypie miał ją tylko dla czytników ekranu, a pitagorejski nie miał wcale.
  - **„Generowanie...”** na przycisku PDF jak w prototypie kwadratów (kalkulator ma „Generowanie PDF...”), więc to osobny tekst `Generating…`.
  - **Komunikat kwadratu magicznego** korzysta z form liczby mnogiej (`_n()`): „Można przetworzyć maksymalnie 5 słów.” będzie poprawny także przy innym limicie.
- **Różnice względem prototypu** (zgłoszone użytkownikowi):
  - brak nagłówka „Kwadrat Pitagorejski” / „Kwadrat Magiczny” i linku powrotu (tak jak w kalkulatorze), przyciski w kolorach motywu,
  - ciemniejsza zieleń teł na stronie (opis wyżej); cyfry komórek, ramki i kolory ✓/✗ wynikają na stronie z koloru tekstu motywu,
  - siatka ma 18,75em, czyli 300 px przy czcionce 16 px, więc rośnie z czcionką motywu (np. 375 px w TT1), a na wąskim ekranie się zmniejsza,
  - nagłówki „Strzały” i „Diady” mają styl `h3` motywu (np. w TT5 nie są pogrubione); tabele mają krój motywu, a TT1 rozciąga je na szerokość treści (jego reguła `table { width: 100%; min-width: 240px }` wygrywa z `:where()`), także w PDF,
  - w PDF ramki komórek obu kwadratów mają ten sam szary (`#d1d5db`, w prototypie `#cbd5e0` i `#e5e7eb`), a tekst w tabelach PDF jest wyśrodkowany w pionie (w prototypie html2canvas przesuwał go w dół),
  - przyciski sekcji mają `aria-expanded`, a komunikaty `role="alert"`; pole ma `autocomplete="off"` i `spellcheck="false"`,
  - poprawki 1, 2 i 4 z `CLAUDE.md`. W prototypie apostrof w słowie wieszał kwadrat (błąd selektora z id budowanym z tekstu), a tu działa.
- **Problemy i pułapki:**
  - Chrome bez okna przy pobieraniu pliku tworzy też w folderze pobierania plik `downloads.html`. To artefakt narzędzia, nie wtyczki.
  - Skrypt zrzutów (DevTools Protocol) trzeba było napisać od nowa; wciąż w „Do zbadania”.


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

**Dziennik (2026-12-11):**
- **Decyzja użytkownika na starcie:** zapasowe listy dzień/miesiąc/rok zostają jak w prototypie, czyli w Safari, we wszystkich przeglądarkach na iPhonie i iPadzie (przedstawiają się jako Safari) oraz tam, gdzie nie ma pola daty.
- **Zrobione:**
  - `includes/tools/birth-date.php`: `numerologia_render_birth_date()`, czyli etykieta, pole daty (bez `name`, `max="9999-12-31"`, `aria-describedby` do miejsca na komunikat), miejsce na komunikat, przycisk; formularz ma `novalidate`, bo prototyp nie miał walidacji przeglądarki i liczył też daty po `max`,
  - `assets/js/tools/birth-date.js` (uchwyt `numerologia-birth-date`: wp-i18n, core, ui): ustawianie `max` na dzisiaj, listy w trybie Safari, walidacja przy zmianie i przy „Analizuj”, trójkąt SVG budowany przez `createElementNS` (pozycje i odstępy jak w prototypie), cykle życia z przełącznikiem `ui.toggle()`, 100 ms stanu „Analizuję...”, komunikat dla czytników ekranu i przewinięcie do wyników,
  - `includes/tools/knowledge-base.php`: `numerologia_render_knowledge_base()` dołącza tylko styl (strona nie ładuje żadnego skryptu wtyczki); 3 sekcje `<details>`, nota o prawach (`wp_kses` przepuszcza tylko `<strong>`), stopka „Źródła / autorstwo”,
  - shortcode'y `[numerologia_data_urodzenia]` i `[numerologia_baza_wiedzy]`, style obu narzędzi w `numerologia.css`, klasa `.nmr-sr-only`,
  - `numerologia_enqueue_tool( $handle, $needs_data = true )`: analiza daty podaje `false`, więc jej strona nie dostaje 16 KB danych liter,
  - tłumaczenia: 88 nowych tekstów. Skrypt sprawdził, że każdy polski tekst bazy wiedzy i analizy daty występuje dosłownie w prototypie,
  - strony testowe „Analiza daty urodzenia” (ID 19, http://localhost:8888/analiza-daty-urodzenia/, dwa shortcode'y) i „Baza wiedzy” (ID 20, http://localhost:8888/baza-wiedzy/).
- **Sprawdzone** w Chrome bez okna (DevTools Protocol):
  - **Porównanie z prototypem na 60 datach** (m.in. 0001-01-01, 9999-12-31, 29.02.2024, dni 11/22/29, 40 losowych): wszystkie elementy SVG (okręgi, punkty trójkąta, położenie i treść każdego tekstu) i cała tabela cykli są identyczne, 120/120.
  - **Zachowanie (57 sprawdzeń):** polskie teksty, pusta data (komunikat, fokus na polu), Enter, „Analizuję...”, komunikat dla czytników, przełącznik cykli z `aria-expanded`, dwa niezależne egzemplarze, tryb Safari i Chrome na iPhonie (listy: 31 dni, polskie miesiące, 101 lat, strzałki między listami), **poprawka 8** (31.01.2023 → zmiana na luty → „Wybrany miesiąc ma tylko 28 dni.” → „Analizuj” pokazuje „Proszę wybrać datę urodzenia.”, a nie wynik z 31 stycznia), 29 lutego w roku przestępnym, `prefers-reduced-motion` (wszystko widoczne od razu), baza wiedzy (treść, nota, otwieranie myszą i klawiaturą, brak skryptów).
  - **Pokrycie treści bazy:** z 80 tekstów prototypu we wtyczce brakuje tylko „Baza wiedzy” (tytuł strony) i „← Powrót”.
  - **Motywy:** Twenty Twenty-Five, wariant Evening, Twenty Twenty-One, Astra, GeneratePress, telefon 390 px. Konsola i `debug.log` bez błędów, `npm test` 183/183. Po teście przywrócono Twenty Twenty-Five z domyślnym stylem.
- **Decyzje:**
  - **Akapity bazy wiedzy to `div` z odstępem**, a „Trzy cykle liczb” siedzi w `div` z górnym odstępem (wzorzec z etapu 4). Twenty Twenty-One zeruje marginesy `p`, a Astra i GeneratePress dają duże.
  - **Strzałka ▾ w `summary` jest ustawiona absolutnie.** Wiele motywów ma z normalize.css `summary { display: list-item }`, które wygrywa z `:where()`. W Twenty Twenty-One strzałka stała przez to za opisem.
  - **Tabela znaczeń** ma `box-sizing: border-box` w polu przewijanym w bok. Bez tego ramka motywu wystawała o 1 px i w systemach z widocznymi paskami (Windows) pojawiłby się pasek przewijania.
  - **Komórki tabeli znaczeń** mają odstęp 0.5em (w TT5 tabela mieści się wtedy bez przewijania). Na telefonie tabela przewija się w swoim polu, jak w prototypie.
  - **Rozmiary w SVG** są w jednostkach `viewBox` (jak w prototypie) i skalują się z wykresem; wykres ma najwyżej 31,25em, czyli 500 px przy 16 px.
  - **Komunikat „Wyniki analizy są gotowe.”** trafia do stałego obszaru `aria-live` w narzędziu. Prototyp za każdym razem tworzył nowy element w `body`, a czytniki ekranu często takiego nie odczytują.
- **Różnice względem prototypu** (zgłoszone użytkownikowi):
  - **Analiza daty:**
    - brak nagłówka i linku powrotu, przyciski w kolorach motywu, wykres w odcieniach koloru tekstu motywu,
    - brak podpowiedzi „DD-MM-RRRR”, bo w prototypie była zawsze niewidoczna (CSS ją ukrywał), a czytnik ekranu czytał ją jako opis pola,
    - brak ikony kalendarza dla Firefoksa (`@-moz-document` dawno nie działa), a szara ikona w Chrome i Safari zostaje,
    - pole nazywa widoczna etykieta zamiast `aria-label="Data urodzenia"`, a grupa list nazywa się tą samą etykietą,
    - po błędzie w trybie list fokus trafia na listę dni (prototyp próbował ustawić go na ukrytym polu),
    - przewijanie do wyników jest natychmiastowe, a animacje wyłączone przy `prefers-reduced-motion`,
    - poprawka 8.
  - **Baza wiedzy:**
    - brak nagłówka „Baza wiedzy” (tytuł strony), linku „← Powrót” i logo STH,
    - tytuły sekcji mają rozmiar i marginesy `h2` motywu (w prototypie mały pogrubiony tekst; w TT1 i Astrze są duże), a akapity rozmiar tekstu motywu (w prototypie mniejszy),
    - nota ma neutralne tło z koloru tekstu zamiast indygo, a kolumny tabeli zielony, szary i czerwony zmieszane z kolorem tekstu,
    - karty „Trzech cykli” układają się w 3 kolumny, gdy jest miejsce (w prototypie od 640 px szerokości okna),
    - nagłówki tabeli mają `scope="col"`.
- **Problemy i pułapki:**
  - **Enter przez DevTools Protocol:** `Input.dispatchKeyEvent` z samym `keyDown` nie wysyła formularza. Potrzebny jest `text: '\r'`, bo dopiero wtedy przeglądarka generuje znak.
  - **Tryb Safari w Chrome:** `Emulation.setUserAgentOverride` z identyfikatorem Safari przed wczytaniem strony.
  - **Wariant Evening:** tym razem włączony przez `wp --user=admin eval`. Odczyt `styles/01-evening.json` z folderu motywu, usunięcie pól `title` i `slug`, zapis do wpisu ID 7. Przywrócenie jak w etapie 4.
  - Skrypt zrzutów znów trzeba było napisać od nowa (trzeci raz), więc warto go wreszcie przenieść do repo (punkt w „Do zbadania”).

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

**Dziennik (2026-12-11):**
- **Zrobione:**
  - `blocks/<narzędzie>/block.json` dla 5 bloków: `numerologia/calculator`, `numerologia/pythagorean-square`, `numerologia/magic-square`, `numerologia/birth-date` i `numerologia/knowledge-base` (apiVersion 3, kategoria „Widżety”, ikony Dashicons, słowo kluczowe „numerology”, po polsku „numerologia”),
  - `blocks/<narzędzie>/render.php`: jedna linia `echo numerologia_render_…();` z `phpcs:ignore`, bo wynik escapuje funkcja renderująca,
  - `includes/blocks.php`: rejestracja skryptu edytora `numerologia-blocks` i pięciu bloków (`register_block_type`) na `init` z priorytetem 20,
  - `blocks/editor.js`, bez budowania: `registerBlockType` z samym `edit`, czyli `useBlockProps()` → `Disabled` → `ServerSideRender`,
  - tłumaczenia: 11 nowych tekstów (5 nazw, 5 opisów i słowo kluczowe),
  - strona testowa „Bloki” (ID 23, http://localhost:8888/bloki/) z pięcioma blokami, utworzona przez WP-CLI; README ją wymienia.
- **Sprawdzone** w Chrome bez okna (DevTools Protocol, z logowaniem do panelu) na Twenty Twenty-Five i Twenty Twenty-One:
  - **Edytor:**
    - wyszukiwarka bloków po wpisaniu „Numerologia” pokazuje 5 bloków z polskimi nazwami,
    - podgląd wszystkich 5 bloków jest bez błędów: styl wtyczki jest w ramce edytora, a przyciski mają klasę zależną od motywu,
    - karta bloku w panelu bocznym ma polską nazwę i opis,
    - blok wstawiony z wyszukiwarki od razu pokazuje podgląd.
  - **Strona:**
    - te same dane wpisane na stronie z blokami i na stronach z shortcode'ami dają identyczny HTML wyników we wszystkich 5 narzędziach (kalkulator z rozwiniętą analizą i wykresem, oba kwadraty z podsumowaniem i analizą, data z cyklami, baza wiedzy),
    - PDF kalkulatora się pobiera, na stronie nie ma angielskich tekstów.
  - **WP-CLI:**
    - HTML bloku jest taki sam jak HTML shortcode'u (poza numerami id) dla każdego narzędzia,
    - sam blok bazy wiedzy dołącza tylko styl, bez skryptów,
    - strona bez narzędzi (Sample Page) nie ładuje żadnego pliku wtyczki na obu motywach.
  - **Konsola i log:**
    - na stronie są tylko znane ostrzeżenia html2canvas (`willReadFrequently`) przy PDF,
    - w edytorze jest jedno ostrzeżenie WordPressa o `global-styles-css-custom-properties-inline-css`, które pojawia się też przy wyłączonej wtyczce,
    - `debug.log` bez nowych wpisów, `npm test` 183/183, `php -l` bez błędów. Po teście przywrócono Twenty Twenty-Five.
- **Decyzje:**
  - **Podgląd przez ServerSideRender działa**, więc zapasowy `Placeholder` nie był potrzebny. Podgląd siedzi w `Disabled` (atrybut `inert`): pola i przyciski w edytorze nie reagują, a wysłanie formularza nie przeładuje ramki edytora. Kliknięcie w podgląd zaznacza blok.
  - **Styl w edytorze przez `editorStyle`, nie `style`.** Pole `style` w motywach klasycznych może ładować arkusz bloku na każdej stronie. Na stronie styl i skrypty dołącza funkcja renderująca, tak jak przy shortcodzie, więc `block.json` nie ma `style` ani `viewScript`.
  - **Priorytet 20 na `init`.** `register_block_type()` tłumaczy teksty z `block.json` w chwili rejestracji, a ścieżkę tłumaczeń wtyczki ustawiamy na priorytecie 10. Przy tym samym priorytecie nazwy byłyby po angielsku.
  - **`supports`:**
    - `html: false`, bo edycja jako HTML nie ma sensu w bloku generowanym przez serwer,
    - `customClassName: false`, bo pole „Dodatkowe klasy CSS” nie zadziałałoby na stronie: funkcje renderujące nie używają `get_block_wrapper_attributes()`,
    - nowe pole WordPressa „Dodatkowy CSS” (panel „Zaawansowane”) zostaje, bo działa: WordPress dodaje swoją klasę do pierwszego znacznika wyniku, czyli do `.nmr-tool`.
  - **Nazwy bloków są po angielsku** (`numerologia/calculator` itd.), tak jak foldery i funkcje. Zapisują się w treści stron, więc później ich nie zmieniamy. Shortcode'y zostają polskie.
  - **Nazwa w wyszukiwarce** to „Kalkulator G-NPS” (jak w `CLAUDE.md` i opisie wtyczki), a nie „Kalkulator Numerologiczny” z prototypu. Bloki są w kategorii „Widżety”, bez własnej kategorii.
  - **Lista 5 bloków** jest w dwóch miejscach: `includes/blocks.php` i `blocks/editor.js`.
- **Różnice względem prototypu:** brak nowych, bo bloki dają ten sam HTML co shortcode'y.
- **Problemy i pułapki:**
  - **Podgląd w Twenty Twenty-One:** przyciski mają w edytorze domyślny wygląd przeglądarki, a tytuły sekcji bazy wiedzy większe odstępy, bo arkusz edytora TT1 styluje mniej elementów niż strona. Na stronie wszystko wygląda jak przy shortcodzie. W TT5 podgląd zgadza się ze stroną.
  - **Zrzut całej strony dłuższej niż ok. 16 000 px** (strona „Bloki” po uruchomieniu wszystkich narzędzi) w Chrome bez okna powtarza na dole początek strony. To ograniczenie zrzutu, a nie błąd strony.
  - **Edytor przez DevTools Protocol:**
    - logowanie przez formularz `wp-login.php`,
    - okno powitalne wyłącza `wp.data.dispatch('core/preferences').set('core/edit-post','welcomeGuide',false)`,
    - podgląd jest w ramce `iframe[name="editor-canvas"]`,
    - przy wyjściu z edytora z niezapisanymi zmianami trzeba zaakceptować okno `beforeunload` (`Page.handleJavaScriptDialog`).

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
- zgodność z Elementorem (widżet „Shortcode”), z wtyczką cache i z ekranem telefonu (z etapu 4: na 390 px tabela G-NPS i tabela samogłosek wychodzą poza ekran; z etapu 5: nagłówek z bardzo długim słowem, np. „Kwadrat dla: "Konstantynopolitańczykówna"”, też wychodzi poza ekran, w kalkulatorze zapewne tak samo),
- z etapu 5: pusta komórka nagłówka w tabelach strzał i diad (jak w prototypie), siatka kwadratu z samych `div` (czytnik czyta „3, l, c, 6…”), kontrast ✓/✗ na tłach (ok. 3,6–4,4:1) i szarych cyfr komórek,
- z etapu 6:
  - wykres daty (SVG) nie ma opisu dla czytników ekranu, które czytają tylko kolejne liczby i podpisy,
  - w bazie wiedzy nagłówek `h2` w `summary` może przestać być nagłówkiem dla czytnika, bo `summary` jest przyciskiem,
  - strzałka ▾ jest drobna (ten sam znak co w prototypie),
  - tytuły sekcji mają rozmiar `h2` motywu (duże w TT1 i Astrze), więc trzeba ocenić je razem z nagłówkami wyników z etapu 4,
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
- paczka instaluje się na czystym WordPressie i wszystkie narzędzia działają jako bloki i jako shortcode'y,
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
   WordPressa i sprawdź, że wszystkie narzędzia działają jako bloki i jako
   shortcode'y. Instancja testowa wp-env (port 8889) jest w wp-env 12
   przestarzała. Jeśli już jej nie ma, użyj osobnego pliku konfiguracji przez
   `wp-env --config`.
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

Obecnie brak otwartych pytań. Nowe dopisuj w tabeli:

| Pytanie | Propozycja | Rozstrzygnąć przed |
|---|---|---|

## Do zbadania (później, po uzgodnieniu)

- **Warstwa edukacyjna:** „jak to policzono”, znaczenia liczb przy wynikach, słowniczek pojęć, legenda kolorów liczb specjalnych.
- **Baza wiedzy jako wzorzec bloków,** którego treść właściciel strony edytuje sam.
- **Opcje bloków,** np. domyślnie rozwinięty wykres albo inny limit słów.
- **Podgląd bloku w okienku wyszukiwarki** (pole `example` w `block.json`). Teraz okienko po najechaniu na blok nie pokazuje podglądu.
- **Podgląd bloków w edytorze motywów klasycznych** (z etapu 7): w Twenty Twenty-One przyciski mają tam wygląd przeglądarki. Na stronie wszystko jest w porządku.
- **Biblioteki PDF ładowane dopiero po kliknięciu „Zapisz PDF”,** czyli lżejsza strona.
- **Ujednolicenie reguł redukcji,** tylko na prośbę użytkownika.
- **Automatyczne sprawdzanie stylu kodu** według WordPress Coding Standards: ESLint z `@wordpress/eslint-plugin` dla JS i PHPCS z WPCS dla PHP, np. w etapie 8. Wymaga instalacji paczek, więc najpierw zgoda użytkownika.
- **Skrypt do zrzutów ekranu w repo** (Chrome bez okna przez DevTools Protocol, bez instalowania paczek), żeby kolejne etapy i testy wyglądu nie pisały go od nowa. W etapach 4–7 powstawał cztery razy, więc dobrze byłoby zrobić to najpóźniej w etapie 8. Powinien umieć: otworzyć stronę z wybranym identyfikatorem przeglądarki (tryb Safari), wcisnąć Enter z `text: '\r'`, zrobić zrzut całej strony, zebrać błędy konsoli, zalogować się do panelu i otworzyć edytor (pułapki w dzienniku etapu 7). Porównanie z prototypem wymaga serwera `python3 -m http.server` w `prototype/`.
- **Publikacja** w katalogu wordpress.org albo demo w WordPress Playground.
- **Nazwa głównej gałęzi `Python-projects`** nie pasuje do projektu. Ewentualną zmianę robimy tylko na prośbę, bo dotyczy też GitHuba.
