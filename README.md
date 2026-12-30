# Planner łazienki

Planner małej łazienki w 3D, który działa w przeglądarce na telefonie i komputerze.

**Otwórz:** https://przemas230.github.io/planner-lazienki/

- gotowe projekty i pięć układów mebli, każdy z miejscem na pralkę i suszarkę
- przeciąganie mebli palcem; ruch, który się nie mieści, jest cofany
- osobne płytki na każdej ścianie, podłodze i suficie
- wnętrze szafek, rzut i widoki ścian z wymiarami, koszty materiałów
- przycisk „Wyślij ten projekt linkiem” pakuje cały projekt w adres

Projekty zapisują się w przeglądarce urządzenia. Nic nie trafia na serwer.

## Pliki

| Plik | Za co odpowiada |
| --- | --- |
| `js/data.js` | wymiary pomieszczenia (`ROOM0`), katalog mebli, układy i projekty |
| `js/cost.js` | ceny materiałów |
| `js/check.js` | reguły: kolizje, przejścia, odpływy |
| `js/build.js`, `js/tex.js` | bryły 3D i wzory płytek |
| `js/draw.js`, `js/search.js` | rysunki techniczne, wyszukiwanie w Google |
| `js/app.js` | obsługa ekranu |

Strona nie wymaga budowania. Lokalnie uruchom `python3 -m http.server` w tym folderze.

Położenie odpływów i wysokość pomieszczenia są przyjęte, więc przed remontem trzeba je zmierzyć.
