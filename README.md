# Numerologia

Narzędzia numerologiczne: kalkulator G-NPS, kwadrat pitagorejski, kwadrat magiczny, analiza daty urodzenia i baza wiedzy.

Obecnie to prototyp w postaci statycznych stron HTML. Powstaje z niego wtyczka WordPress „Numerologia”. Cele i reguły są w [CLAUDE.md](CLAUDE.md), a plan prac w [docs/PLAN.md](docs/PLAN.md).

## Co gdzie jest

| Folder / plik | Zawartość |
|---|---|
| `prototype/` | prototyp: strony HTML narzędzi, dane liter (`letterValues.json`) i liczb specjalnych (`specialNumbers.json`). Punkt odniesienia, nie zmieniamy go. |
| `docs/` | plan prac i dzienniki etapów |
| `CLAUDE.md` | cele, reguły obliczeń i decyzje projektu |
| `numerologia/` | kod wtyczki, czyli dokładnie to, co trafi do paczki `.zip`: rdzeń obliczeń, bloki edytora (w wyszukiwarce bloków wpisz „Numerologia”) i shortcode'y wszystkich narzędzi: `[numerologia_kalkulator]`, `[numerologia_kwadrat_pitagorejski]`, `[numerologia_kwadrat_magiczny]`, `[numerologia_data_urodzenia]` i `[numerologia_baza_wiedzy]` |
| `package.json`, `.wp-env.json` | skrypty i konfiguracja lokalnego WordPressa |
| `tests/` | automatyczne testy obliczeń, które porównują rdzeń z prototypem; uruchamiasz je poleceniem `npm test` |
| `dist/` | *(powstanie)* gotowa paczka `.zip`, ignorowana przez git |

## Jak uruchomić prototyp

Prototyp wczytuje pliki JSON, więc nie zadziała po otwarciu pliku HTML bezpośrednio z dysku. Potrzebny jest lokalny serwer:

```sh
cd prototype
python3 -m http.server 8000
```

Następnie otwórz w przeglądarce http://localhost:8000. Serwer zatrzymasz klawiszami `Ctrl+C`.

## Lokalny WordPress

Wtyczkę sprawdzamy na lokalnym WordPressie uruchamianym przez [wp-env](https://developer.wordpress.org/block-editor/reference-guides/packages/packages-env/), czyli narzędzie, które stawia WordPressa w kontenerach Dockera.

Wymagania: Node.js (wersja LTS) i działający Docker Desktop.

Za pierwszym razem zainstaluj zależności:

```sh
npm install
```

Włączanie i wyłączanie (najpierw uruchom Docker Desktop):

```sh
npm run env:start   # włącza WordPressa
npm run env:stop    # wyłącza go; treści i ustawienia zostają
```

- Strona: http://localhost:8888
- Panel: http://localhost:8888/wp-admin, login `admin`, hasło `password`

Wtyczka z folderu `numerologia/` jest podpięta bezpośrednio, więc zmiany w plikach widać po odświeżeniu strony. Polecenia WP-CLI uruchamiasz tak: `npx wp-env run cli wp <polecenie>`, np. `npx wp-env run cli wp plugin list`.

Strony testowe (na stronach z shortcode'ami narzędzia mają po dwa egzemplarze, baza wiedzy jeden):

- http://localhost:8888/kalkulator/
- http://localhost:8888/kwadrat-pitagorejski/
- http://localhost:8888/kwadrat-magiczny/
- http://localhost:8888/analiza-daty-urodzenia/
- http://localhost:8888/baza-wiedzy/
- http://localhost:8888/bloki/ (wszystkie pięć narzędzi jako bloki edytora)

## Tłumaczenia

Teksty wtyczki są po angielsku, a polskie tłumaczenie leży w `numerologia/languages/numerologia-pl_PL.po`. Po zmianie tekstów w kodzie (przy włączonym WordPressie):

```sh
npm run i18n
```

Polecenie przez WP-CLI w wp-env tworzy szablon `numerologia.pot`, dopisuje nowe teksty do pliku `.po` i odświeża pliki `.mo` (PHP) oraz `.json` (JavaScript). Nowe teksty tłumaczysz w pliku `.po` (pole `msgstr`), a potem uruchamiasz `npm run i18n` jeszcze raz.
