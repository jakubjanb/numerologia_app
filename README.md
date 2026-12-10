# Numerologia

Narzędzia numerologiczne: kalkulator G-NPS, kwadrat pitagorejski, kwadrat magiczny, analiza daty urodzenia i baza wiedzy.

Obecnie to prototyp w postaci statycznych stron HTML. Powstaje z niego wtyczka WordPress „Numerologia”. Cele i reguły są w [CLAUDE.md](CLAUDE.md), a plan prac w [docs/PLAN.md](docs/PLAN.md).

## Co gdzie jest

| Folder / plik | Zawartość |
|---|---|
| `prototype/` | prototyp: strony HTML narzędzi, dane liter (`letterValues.json`) i liczb specjalnych (`specialNumbers.json`). Punkt odniesienia, nie zmieniamy go. |
| `docs/` | plan prac i dzienniki etapów |
| `CLAUDE.md` | cele, reguły obliczeń i decyzje projektu |
| `numerologia/` | *(powstanie)* kod wtyczki, czyli dokładnie to, co trafi do paczki `.zip` |
| `tests/` | *(powstanie)* automatyczne testy obliczeń |
| `dist/` | *(powstanie)* gotowa paczka `.zip`, ignorowana przez git |

## Jak uruchomić prototyp

Prototyp wczytuje pliki JSON, więc nie zadziała po otwarciu pliku HTML bezpośrednio z dysku. Potrzebny jest lokalny serwer:

```sh
cd prototype
python3 -m http.server 8000
```

Następnie otwórz w przeglądarce http://localhost:8000. Serwer zatrzymasz klawiszami `Ctrl+C`.
