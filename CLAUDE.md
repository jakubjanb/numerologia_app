# Numerologia — wtyczka WordPress

To repozytorium zawiera prototyp aplikacji numerologicznej (statyczne pliki HTML/JS). Docelowo zastąpi go wtyczka WordPress **„Numerologia”**.

## Cel

Przenieść logikę i funkcje prototypu do wtyczki WordPress, która:
- da się łatwo dodać na dowolną stronę WordPress (blok w edytorze albo shortcode),
- przejmuje typografię i styl motywu strony,
- ma profesjonalny interfejs zgodny z dobrymi praktykami, łącznie z dostępnością,
- jest od początku przygotowana na tłumaczenia na inne języki.

Strona docelowa już istnieje i działa na WordPressie.

## Zakres obecnego etapu: wierne odtworzenie

- Odtwarzamy 1:1 funkcje prototypu (lista niżej). Zmieniamy tylko to, co wynika z ustalonych poprawek i wymagań WordPressa.
- **Nie dodajemy** warstwy edukacyjnej, czyli objaśnień „jak to policzono”, znaczeń liczb przy wynikach i słowniczka. Przyjdzie na nią czas później, po uzgodnieniu z użytkownikiem.
- Reguły obliczeń zostają takie jak w prototypie, także tam, gdzie każde narzędzie liczy inaczej. Zmieniamy je tylko na wyraźną prośbę.
- Każdą różnicę względem prototypu zgłaszaj użytkownikowi.

## Źródło prawdy

- Obowiązują obliczenia z plików HTML prototypu (w `prototype/`, takie same jak na gałęzi `Python-projects`). Gałąź `numerologia_new_ui_2` zmienia tylko wygląd, nie obliczenia.
- Kod ma pierwszeństwo przed opisami. Na przykład dawny `README.md` (zastąpiony w etapie 1) wymieniał PDF w analizie daty, ale w kodzie go nie ma.
- Plików prototypu nie zmieniamy, bo służą jako punkt odniesienia.

| Plik | Zawartość |
|---|---|
| `prototype/kalkulator_numerologiczny.html` | Kalkulator G-NPS |
| `prototype/kwadrat_pitagorejski.html` | Kwadrat pitagorejski |
| `prototype/kwadrat_magiczny.html` | Kwadrat magiczny |
| `prototype/analiza_daty_urodzenia.html` | Analiza daty urodzenia |
| `prototype/baza_wiedzy.html` | Baza wiedzy |
| `prototype/letterValues.json` | Wartości liter: Gematrikon, Nous, Psyche, Soma (alfabet łaciński z polskimi i kilkoma innymi znakami oraz cyrylica). Greki tu nie ma, bo zniknęła przy merge'u `ac6c22e`. Wtyczka ma ją przywróconą (poprawka 6). |
| `prototype/specialNumbers.json` | Liczby specjalne: mistrzowskie (zielone), doskonałe (fioletowe), fatalne (czerwone) |

`prototype/index.html` (strona z przyciskami do narzędzi) i logo `prototype/sth-logo.png` nie trafiają do wtyczki. Każde narzędzie będzie na osobnej podstronie, a nawigację zapewni menu strony.

## Funkcje do odtworzenia

### Kalkulator G-NPS
- Wejście: do 5 słów (imion) rozdzielonych spacjami. Enter uruchamia obliczenie. Osobne komunikaty dla pustego pola i dla więcej niż 5 słów.
- Dla każdego słowa tabela z kolumnami Gematrikon, Litera, Nous, Psyche i Soma. Pod nią wiersz sumy i wiersze redukcji według reguły A. Liczby specjalne są w kolorze swojej kategorii.
- Rozwijana sekcja „Analiza samogłosek i spółgłosek”: litery, wartości Soma i suma według reguły B, osobno dla spółgłosek i samogłosek.
- „Wykres”: wykres liniowy Somy kolejnych liter (oś 0–9) i opis cyklu, który porównuje Somę pierwszej i ostatniej litery:
  - ostatnia większa: „Cykl wzrostowy a → b” (zielony),
  - ostatnia mniejsza: „Cykl upadkowy a → b” (czerwony),
  - równe: „Cykl stagnacyjny a → b” (szary).
- „Zapisz PDF” osobno dla każdego słowa. PDF zawiera tabelę i te sekcje, które są w danej chwili rozwinięte (analiza, wykres). Nazwa pliku: `numerologia_{słowo}.pdf`.

### Kwadrat pitagorejski
- Do 5 słów, dla każdego osobny kwadrat 3×3. Układ komórek, wiersze od góry: `3 6 9 / 2 5 8 / 1 4 7`.
- Litera trafia do komórki o numerze równym jej Somie. Wyświetlamy oryginalny znak, a kilka liter w komórce rozdzielamy przecinkami. Przy wielu literach czcionka się zmniejsza.
- Kolory komórek: z literami jasnozielona, należąca do pełnej linii mocniej zielona, pusta jasnoczerwona.
- „Podsumowanie”: tabela z kolumnami Liczba, Litery i Suma (liczba liter) dla 1–9. Tło zależy od liczby liter: 0 czerwone, przy większej liczbie coraz mocniej zielone.
- „Analiza Strzał i Diad”: strzały `123 456 789 147 258 369 159 357` i diady `26 68 48 24`. Gdy wszystkie cyfry strzały lub diady mają litery, wynik to ✓ na zielono, w przeciwnym razie ✗ na czerwono.
- „Zapisz PDF” osobno dla każdego kwadratu.

### Kwadrat magiczny
- Działa jak pitagorejski, ale z układem `4 9 2 / 3 5 7 / 8 1 6` i bez podsumowania.
- Strzały `816 357 492 834 159 672 852 654`, diady `39 97 71 13`.
- „Zapisz PDF” osobno dla każdego kwadratu.

### Analiza daty urodzenia
- Pole daty. W Safari (także we wszystkich przeglądarkach na iPhonie i iPadzie) i w przeglądarkach bez pola daty zamiast niego są trzy listy: dzień, miesiąc, rok. Użytkownik zdecydował w etapie 6, że listy zostają, choć obecne Safari ma pole daty. Walidacja wykrywa brak daty i nieprawidłową datę.
- Wykres SVG: okrąg i trójkąt z animacją rysowania. Przy bokach trójkąta są podpisy DZIEŃ, MIESIĄC, ROK i kolejne kroki redukcji według reguły C. W środku jest suma wszystkich cyfr daty i jej redukcja.
- „Pokaż Cykle życia”:
  - I: liczba miesiąca, lata życia 1–27,
  - II: liczba dnia, 28–54,
  - III: liczba roku, 55–81,
  - IV: liczba daty (zredukowana suma cyfr), 82–108.
- To narzędzie nie ma PDF.

### Baza wiedzy
- Trzy rozwijane sekcje: „Czym jest numerologia?”, „Prawo Wibracji” (z podsekcją „Trzy cykle liczb”) oraz „Znaczenia liczb (1–9, 11, 22)” w formie tabeli: aspekt dodatni, punkt środkowy, aspekt ujemny.
- Treść jest opracowaniem (parafrazą). Zachowujemy notę o prawach do tekstu.

## Reguły obliczeń

**Wartości liter** pochodzą z `letterValues.json`. Spacje są pomijane, a każde słowo liczymy osobno.

**Alfabety:** obsługujemy alfabet łaciński (z polskimi i kilkoma innymi znakami), grecki i rosyjską cyrylicę. Innych alfabetów na razie nie obsługujemy.

**Normalizacja w prototypie:** rozkład NFD, usunięcie znaków łączących U+0300–U+036F oraz zamiany `ς→σ`, `Ϊ→Ι`, `Ϋ→Υ`. Polskie litery mają te same wartości co ich odpowiedniki bez znaków diakrytycznych, więc normalizacja nie zmienia ich wyniku.

**Samogłoski** w analizie samogłosek i spółgłosek (wszystkie pozostałe litery to spółgłoski):
- polskie: A Ą E Ę I O Ó U Y
- greckie: Α Ε Η Ι Ο Υ Ω
- rosyjskie: А Е Ё И О У Ы Э Ю Я

**Redukcja: trzy różne reguły, zachować dokładnie**
- **A. Tabela G-NPS.** Jeśli suma jest liczbą specjalną ze `specialNumbers.json`, nie redukujemy jej. W przeciwnym razie sumujemy cyfry, dopóki wynik jest większy niż 9, i zatrzymujemy się na pierwszej napotkanej liczbie specjalnej. Przykłady: 89 → 17 (stop); 199 → 19 → 10 → 1.
- **B. Samogłoski i spółgłoski.** Sumujemy cyfry, dopóki wynik jest większy niż 9. Zatrzymujemy się tylko na 11, 22, 33 i 44.
- **C. Data urodzenia.** Zawsze redukujemy do 1–9 i pokazujemy wszystkie kroki. Przykłady: 29 → 11 → 2; 1985 → 23 → 5.

## Ustalone poprawki względem prototypu

1. **Й i Ё.** Normalizacja zamienia je na И i Е, przez co dostają złe wartości (Gematrikon 20 → 10 i 7 → 6). Poprawka: jeśli oryginalny znak ma w `letterValues.json` inne wartości niż znormalizowany, liczymy oryginał. Dotyczy to tylko Й, й, Ё i ё, a pozostałe litery (np. polskie) liczymy i pokazujemy w analizie samogłosek tak jak prototyp. Po poprawce Й jest spółgłoską z Somą 2, a Ё samogłoską z Somą 7.
2. **Apostrof.** Przy liczeniu pomijamy każdą odmianę apostrofu: ' ’ ʼ ´ oraz grawis (U+0060). „O'Connor” liczymy jak „OConnor”. W tabeli nie ma wtedy wiersza „N/A”, a na wykresie punktu 0. Nagłówki i tytuły (nad tabelą, kwadratem, analizą i wykresem, także w PDF) pokazują imię tak, jak je wpisano, np. „O'Connor” albo „Anna-Maria”. Tabela i wykres pokazują tylko liczone litery. Potwierdził to użytkownik.
3. **Identyfikatory elementów.** Nie budujemy ich z wpisanego tekstu, bo właśnie przez to apostrof zawiesza dziś kwadraty. Dane użytkownika wstawiamy przez `textContent`, nigdy przez `innerHTML`.
4. **Znaki, które nie są literami** (myślnik, kropka, cyfry itp.), pomijamy tak jak apostrof. „Anna-Maria” liczymy jak „AnnaMaria”, czyli jako jedno słowo. Litery spoza obsługiwanych alfabetów (np. Ї, Ø) nadal dają w tabeli wiersz „N/A” i punkt 0 na wykresie.
5. **Zapis znaków.** Przed obliczeniami ujednolicamy tekst do postaci Unicode NFC. Dzięki temu tekst wklejony jako „litera + osobny znak diakrytyczny” liczy się i wyświetla tak samo jak wpisany z klawiatury.
6. **Greka w danych.** `numerologia/data/letterValues.json` to dane prototypu bez zmian oraz 59 greckich znaków z commita `cdd38c2` (24 litery wielkie i małe, ς oraz archaiczne Ϛ Ϝ Ϙ Ϟ Ϡ), które zniknęły przy merge'u `ac6c22e`.
7. **ß w analizie samogłosek.** Prototyp zamieniał tekst na wielkie litery, a „ß” dawało wtedy „SS”, więc w analizie liczyło się dwa razy, a w tabeli raz. Teraz w analizie jest jedną spółgłoską (wartości ma takie same jak S). Przykład „Strauß”: Soma spółgłosek 13 zamiast 14.
8. **Listy dzień/miesiąc/rok w analizie daty.** Gdy wybrany dzień nie istnieje w miesiącu (np. 31 lutego), prototyp pokazywał błąd, ale liczył poprzednio wybraną datę. Teraz przy tym błędzie data jest czyszczona, więc „Analizuj” pokazuje komunikat o braku daty. Wdrożone w etapie 6.

## Założenia techniczne wtyczki

- **Miejsce w repo:** kod wtyczki trafi do folderu `numerologia/` (to dokładnie to, co pójdzie do paczki `.zip`), testy do `tests/`, a prototyp leży w `prototype/`. Prototyp uruchamia się przez lokalny serwer (instrukcja w `README.md`). Pracujemy na gałęzi `wp-plugin`. Pełna docelowa struktura jest w `docs/PLAN.md`. Slug i text domain: `numerologia`.
- **Osadzanie:** każde narzędzie jest dostępne jako blok edytora i jako shortcode (roboczo `[numerologia_kalkulator]`). Oba korzystają z tego samego kodu renderującego w PHP.
- **Obliczenia:** w przeglądarce, w jednym module JS bez odwołań do DOM, oddzielonym od warstwy interfejsu: `numerologia/assets/js/core/numerology-core.js` (w przeglądarce `window.Numerologia.core`, w Node przez `require`). Do modułu są testy automatyczne (`npm test`), które porównują wyniki z prototypem na imionach polskich, greckich i rosyjskich oraz na datach. Wzorzec, czyli funkcje skopiowane z prototypu, leży w `tests/reference/prototype.js`.
- **Kilka egzemplarzy na jednej stronie** musi działać, więc kod nie może używać globalnych ID.
- **Wygląd przejmowany z motywu:**
  - bez Tailwinda i Google Fonts,
  - `font-family: inherit` i rozmiary w `em`,
  - ramki i tła liczone z `currentColor` przez `color-mix()`,
  - przyciski z klasą `wp-element-button` w motywach blokowych; w klasycznych zwykły `button`, bo tam ta klasa zastępuje kolory motywu domyślnym szarym WordPressa (np. w Astrze). Klasę wybiera PHP (`numerologia_button_class()`), a JS ją kopiuje,
  - klasy z prefiksem `nmr-` i niska specyficzność selektorów (`:where()`).

  Kolory znaczeniowe (zielony, czerwony, fioletowy) zostają, zmieszane w 25% z kolorem tekstu, żeby były czytelne także na ciemnym tle. Zielone tła kwadratów mają na stronie przezroczystości z prototypu, ale z ciemniejszej zieleni (`#16a34a`), z tego samego powodu. PDF ma zawsze jasne, stałe kolory jak w prototypie, niezależnie od motywu.
- **Biblioteki:** Chart.js, jsPDF i html2canvas jak w prototypie, ale dołączone do wtyczki zamiast ładowane z CDN. Ładujemy je tylko tam, gdzie są potrzebne.
- **Dane:** `letterValues.json` i `specialNumbers.json` leżą w folderze wtyczki i trafiają do skryptu z PHP, bez `fetch`. W `specialNumbers.json` zamiast klas Tailwinda są kategorie `master`, `perfect` i `fatal`.
- **Tłumaczenia:** teksty źródłowe po angielsku, przez funkcje tłumaczeń WordPressa (`__()` w PHP, `wp.i18n` w JS), oraz polskie tłumaczenie `pl_PL` w `numerologia/languages/`. Pliki `.pot`, `.mo` i `.json` odświeża `npm run i18n`.
- **Zasoby** (skrypty i style) ładują się tylko na stronach, na których jest narzędzie.
- **Prywatność:** imiona i daty nie są wysyłane na serwer ani nigdzie zapisywane.
- **Bezpieczeństwo:** w PHP escapowanie wyjścia (`esc_html`, `esc_attr`) i sanityzacja atrybutów shortcode'ów.
- **Standardy:** WordPress Coding Standards. Wtyczka Plugin Check nie może zgłaszać błędów.

## Środowisko

- Lokalny WordPress (7.2, po polsku) przez `wp-env` w Dockerze pod adresem `http://localhost:8888`, login `admin`, hasło `password`. Włączanie i wyłączanie: `npm run env:start` i `npm run env:stop` (najpierw Docker Desktop). WP-CLI: `npx wp-env run cli wp ...`.
- Node.js 26 LTS z Homebrew.
- Motywy testowe: Twenty Twenty-Five, Twenty Twenty-One, Astra, GeneratePress. Ciemna opcja to Twenty Twenty-Five z wariantem stylu „Evening”.

## Plan prac

Etapy, ich status, prompty dla agentów, dzienniki, otwarte pytania i pomysły na później są w [docs/PLAN.md](docs/PLAN.md). Na początku pracy przeczytaj ten plik i postępuj według jego sekcji „Zasady wspólne dla każdego etapu”.

## Zasady współpracy

- Pisz po polsku: prosto, zwięźle, krok po kroku, najważniejsze na początku. Terminy techniczne objaśniaj jednym zdaniem.
- Prowadź użytkownika przez kolejne etapy i po każdym pokaż, jak sprawdzić wynik.
- Przed instalacją oprogramowania albo zmianą konfiguracji systemu zapytaj o zgodę. Commituj tylko na prośbę.
- Nie dodawaj funkcji spoza prototypu bez pytania.
- Po każdym zakończonym etapie zaktualizuj `docs/PLAN.md`: dziennik, status i kolejne etapy. Ten plik (`CLAUDE.md`) zmieniaj tylko wtedy, gdy zmienią się cele, reguły, decyzje albo struktura repo.
