/**
 * Wzorzec do testów: funkcje obliczeniowe prototypu (prototype/*.html).
 *
 * Kod jest skopiowany bez zmian wszędzie tam, gdzie się dało. Tam, gdzie rachunek
 * był spleciony z DOM, wyodrębniono go minimalnie. Każde takie miejsce ma
 * komentarz „ZMIANA:”. Zasady wyodrębniania:
 * - zamiast wstawiać wynik do strony (innerHTML, textContent, classList) funkcja
 *   zwraca te same wartości jako dane,
 * - zamiast komunikatu błędu w DOM zwracany jest klucz błędu albo tekst komunikatu,
 * - zmienne globalne prototypu `letterToValues` i `specialNumbers` są parametrami
 *   funkcji createPrototype() (w prototypie wczytywał je fetch),
 * - logika, warunki i kolejność operacji są takie jak w prototypie.
 *
 * Funkcja normalizeGreek() jest identyczna w kalkulatorze i obu kwadratach,
 * więc jest skopiowana raz.
 */

'use strict';

function createPrototype( letterToValues, specialNumbers ) {

    // =====================================================================
    // kalkulator_numerologiczny.html
    // =====================================================================

        function sumDigits(n) {
            return String(n).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
        }

        // --- Normalizacja greckich liter: usunięcie akcentów i unifikacja wariantów ---
        // Umożliwia dopasowanie do kluczy w letterValues.json (bez znaków diakrytycznych)
        function normalizeGreek(text) {
            return text
                .normalize('NFD')                 // rozbij litera + znaki łączące
                .replace(/[\u0300-\u036f]/g, '') // usuń diakrytyki (tonos/dialytika)
                .replace(/ς/g, 'σ')               // sigma końcowa → sigma
                .replace(/Ϊ/g, 'Ι').replace(/ϊ/g, 'ι')
                .replace(/Ϋ/g, 'Υ').replace(/ϋ/g, 'υ');
        }

        // --- Dodatkowa logika: analiza samogłosek i spółgłosek wg mapy 1–9 ---
        // UŻYWAJ wartości Soma z letterValues.json, aby objąć także grecki i rosyjski alfabet
        // Zestaw samogłosek dla jęz. polskiego (łacińskie), greckiego i rosyjskiego (cyrylica)
        const vowelsPL = ['A', 'Ą', 'E', 'Ę', 'I', 'O', 'Ó', 'U', 'Y'];
        const vowelsGR = ['Α', 'Ε', 'Η', 'Ι', 'Ο', 'Υ', 'Ω'];
        const vowelsRU = ['А', 'Е', 'Ё', 'И', 'О', 'У', 'Ы', 'Э', 'Ю', 'Я'];

        function reduceNumberToFinal(num) {
            let currentNum = num;
            while (currentNum > 9) {
                if ([11, 22, 33, 44].includes(currentNum)) {
                    break;
                }
                currentNum = String(currentNum).split('').reduce((acc, d) => acc + parseInt(d, 10), 0);
            }
            return currentNum;
        }

        function analyzeNameSimple(name) {
            const consonants = { letters: [], values: [], soma: 0, suma: 0 };
            const vowelsData = { letters: [], values: [], soma: 0, suma: 0 };
            // Zachowaj polskie, greckie i rosyjskie litery; usuń diakrytyki oraz unifikuj grecki końcowy sigma
            const normalizedName = name
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/ς/g, 'σ')
                .toUpperCase()
                // Dozwolone zakresy: łaciński (A-Z + polskie), grecki (0370–03FF), cyrylica (0400–04FF)
                .replace(/[^A-ZĄĆĘŁŃÓŚŹŻ\u0370-\u03FF\u0400-\u04FF]/g, '');
            for (const letter of normalizedName) {
                // Wartość bierzemy z pełnej mapy letterValues.json (pole Soma 1–9)
                const value = letterToValues[letter]?.Soma;
                if (value === undefined) continue;
                const isPolishVowel = vowelsPL.includes(letter);
                const isGreekVowel = vowelsGR.includes(letter);
                const isRussianVowel = vowelsRU.includes(letter);
                if (isPolishVowel || isGreekVowel || isRussianVowel) {
                    vowelsData.letters.push(letter);
                    vowelsData.values.push(value);
                    vowelsData.soma += value;
                } else {
                    consonants.letters.push(letter);
                    consonants.values.push(value);
                    consonants.soma += value;
                }
            }
            consonants.suma = reduceNumberToFinal(consonants.soma);
            vowelsData.suma = reduceNumberToFinal(vowelsData.soma);
            return { consonants, vowelsData };
        }

        // ZMIANA: wyodrębnione z processInput(). Zamiast wstawiać komunikat do DOM
        // zwraca klucz błędu. Kwadraty mają ten sam warunek, tylko inny tekst komunikatu.
        function parseInput(value) {
            const inputStr = value.trim();
            if (!inputStr) {
                return { error: 'empty' };      // było: „Proszę wpisać imię.”
            }
            const words = inputStr.split(/\s+/).filter(word => word.length > 0);
            if (words.length > 5) {
                return { error: 'tooMany' };    // było: „Zbyt wiele imion. Maksymalnie 5.”
            }
            return { words };
        }

            // ZMIANA: getReductionSteps() była funkcją wewnątrz createTableForWord().
            // Przeniesiona poziom wyżej bez zmian, żeby dało się ją testować osobno.
            const getReductionSteps = (num) => {
                const steps = [];
                if (specialNumbers[num]) return [];
                let currentNum = num;
                while (currentNum > 9) {
                    currentNum = sumDigits(currentNum);
                    const specialInfo = specialNumbers[currentNum];
                    steps.push({ value: currentNum, isSpecial: !!specialInfo, colorClass: specialInfo?.colorClass });
                    if (specialInfo) break;
                }
                return steps;
            };

        // ZMIANA: rachunek z createTableForWord() bez budowania tabeli w DOM.
        // Wiersze, sumy i redukcje są zwracane jako dane.
        function calculateTable(word) {
            let totalGematrikon = 0, totalNous = 0, totalPsyche = 0, totalSoma = 0;
            const rows = [];
            // Używamy oryginalnych znaków do wyświetlania, ale znormalizowanych do wyszukiwania wartości
            const originalChars = [...word];
            const lookupChars = [...normalizeGreek(word)];
            for (let i = 0; i < lookupChars.length; i++) {
                const displayChar = originalChars[i];
                const lookupChar = lookupChars[i];
                if (displayChar === ' ') continue;
                const values = letterToValues[lookupChar];
                let gematrikon = 'N/A', nous = 'N/A', psyche = 'N/A', soma = 'N/A';
                if (values) {
                    gematrikon = values.Gematrikon; nous = values.Nous; psyche = values.Psyche; soma = values.Soma;
                    totalGematrikon += gematrikon; totalNous += nous; totalPsyche += psyche; totalSoma += soma;
                }
                // ZMIANA: było row.innerHTML = `<td>${gematrikon}</td><td>${displayChar}</td>...`
                rows.push({ displayChar, gematrikon, nous, psyche, soma });
            }
            // ZMIANA: formatNumber() zwracała <span class="${colorClass}">; tu zwraca klasę koloru
            const formatNumber = (num) => {
                const specialInfo = specialNumbers[num];
                return specialInfo ? specialInfo.colorClass : null;
            };
            return {
                rows,
                totals: {
                    Gematrikon: { value: totalGematrikon, colorClass: formatNumber(totalGematrikon), steps: getReductionSteps(totalGematrikon) },
                    Nous: { value: totalNous, colorClass: formatNumber(totalNous), steps: getReductionSteps(totalNous) },
                    Psyche: { value: totalPsyche, colorClass: formatNumber(totalPsyche), steps: getReductionSteps(totalPsyche) },
                    Soma: { value: totalSoma, colorClass: formatNumber(totalSoma), steps: getReductionSteps(totalSoma) },
                },
            };
        }

        // ZMIANA: rachunek z createChart() bez Chart.js. Zwraca etykiety, punkty
        // i HTML opisu cyklu dokładnie taki, jaki prototyp wstawiał przez innerHTML.
        function calculateChart(word) {
            const labels = [...word];
            const lookupChars = [...normalizeGreek(word)];
            const dataPoints = lookupChars.map(ch => letterToValues[ch]?.Soma || 0);

            const firstLetterSoma = dataPoints[0];
            const lastLetterSoma = dataPoints[dataPoints.length - 1];

            let cycleHtml;
            if (lastLetterSoma > firstLetterSoma) {
                cycleHtml = `<span class="text-green-600">Cykl wzrostowy ${firstLetterSoma} &rarr; ${lastLetterSoma}</span>`;
            } else if (lastLetterSoma < firstLetterSoma) {
                cycleHtml = `<span class="text-red-600">Cykl upadkowy ${firstLetterSoma} &rarr; ${lastLetterSoma}</span>`;
            } else {
                cycleHtml = `<span class="text-gray-600">Cykl stagnacyjny ${firstLetterSoma} &rarr; ${lastLetterSoma}</span>`;
            }
            return { labels, dataPoints, cycleHtml };
        }

    // =====================================================================
    // kwadrat_pitagorejski.html
    // =====================================================================

    const ARROWS = [[1,2,3], [4,5,6], [7,8,9], [1,4,7], [2,5,8], [3,6,9], [1,5,9], [3,5,7]];
    const DYADS = [[2,6], [6,8], [4,8], [2,4]];

    // ZMIANA: rachunek z createSquare(), colourCells(), buildSummary() i
    // buildAnalysisTables(). Komórki to obiekty { textContent } zamiast elementów
    // DOM (w prototypie: div z id `letters-${word}-${i}`), a klasy kolorów są
    // zwracane jako mapy filled / highlighted.
    function pythagoreanSquare(word) {
      const cells = {};
      for(let i = 1; i <= 9; i++){
        cells[i] = { textContent: '' };
      }

      // Use normalized characters for lookup, original for display
      const originalChars = [...word];
      const lookupChars = [...normalizeGreek(word)];
      for (let i = 0; i < lookupChars.length; i++) {
        const displayChar = originalChars[i];
        const lookupChar = lookupChars[i];
        const soma = letterToValues[lookupChar]?.Soma;
        if(!soma) continue;
        const box = cells[soma]; // było: cells[soma].querySelector(`#letters-${word}-${soma}`)
        box.textContent += box.textContent ? `, ${displayChar}` : displayChar;
      }

      // colourCells()
      const filled = {}; // boolean map
      const highlighted = {}; // ZMIANA: było classList.add('is-highlighted')
      for(let i=1; i<=9; i++){
        const has = !!cells[i].textContent.trim();
        filled[i] = has;
        highlighted[i] = false;
      }
      const lines = [...ARROWS]; // Use ARROWS for highlighting full lines
      lines.forEach(line => {
        if(line.every(n => filled[n])) {
          line.forEach(n => { highlighted[n] = true; });
        }
      });

      // buildSummary()
      const buckets = Array.from({length:10}, () => []);
      for (let i = 0; i < lookupChars.length; i++) {
        const displayChar = originalChars[i];
        const lookupChar = lookupChars[i];
        const soma = letterToValues[lookupChar]?.Soma;
        if (soma) buckets[soma].push(displayChar);
      }

      // buildAnalysisTables(container, filledMap): ZMIANA: zamiast wierszy tabeli
      // tablice cyfr i wynik. filledMap to mapa zwracana przez colourCells().
      const filledMap = filled;
      const arrows = ARROWS.map(arrow => {
        const isComplete = arrow.every(n => filledMap[n]);
        return { digits: arrow, complete: isComplete };
      });
      const dyads = DYADS.map(dyad => {
        const isComplete = dyad.every(n => filledMap[n]);
        return { digits: dyad, complete: isComplete };
      });

      const order = [3,6,9,2,5,8,1,4,7]; // było: [3,6,9,2,5,8,1,4,7].forEach(n => grid.appendChild(cells[n]))
      const cellText = {};
      for (let i = 1; i <= 9; i++) cellText[i] = cells[i].textContent;
      return { cellText, filled, highlighted, buckets, arrows, dyads, order };
    }

    // =====================================================================
    // kwadrat_magiczny.html
    // =====================================================================

    // ZMIANA: rachunek z createSquare(), colourCells() i buildAnalysisTables(),
    // wyodrębniony tak samo jak w kwadracie pitagorejskim.
    function magicSquare(word){
      const cells={};
      for(let i=1;i<=9;i++){
        cells[i]={ textContent: '' };
      }

      // distribute letters (use normalized for lookup, original for display)
      const originalChars = [...word];
      const lookupChars = [...normalizeGreek(word)];
      for (let i = 0; i < lookupChars.length; i++){
        const displayChar = originalChars[i];
        const lookupChar = lookupChars[i];
        const val = letterToValues[lookupChar]?.Soma;
        if(!val) continue;
        const box=cells[val]; // było: cells[val].querySelector(`#letters-${word}-${val}`)
        box.textContent+=box.textContent?`, ${displayChar}`:displayChar;
      }

      // colourCells()
      const filled={};
      const highlighted={}; // ZMIANA: było classList.add('is-highlighted')
      for(let i=1;i<=9;i++){
        const has=!!cells[i].textContent.trim();
        filled[i]=has;
        highlighted[i]=false;
      }

      // lines for this visual layout
      const lines=[
        [4,9,2],[3,5,7],[8,1,6],         // rows
        [4,3,8],[9,5,1],[2,7,6],         // columns
        [4,5,6],[8,5,2]                  // diagonals
      ];

      lines.forEach(line=>{
        if(line.every(n=>filled[n])) line.forEach(n=>{ highlighted[n]=true; });
      });

      // buildAnalysisTables()
      const arrows = ['816', '357', '492', '834', '159', '672', '852', '654'].map(arrow => {
        // Check if all digits in the arrow are filled in the square
        const digits = arrow.split('').map(Number);
        const isComplete = digits.every(n => filled[n]);
        return { digits, complete: isComplete };
      });
      const dyads = ['39', '97', '71', '13'].map(dyad => {
        // Check if all digits in the dyad are filled in the square
        const digits = dyad.split('').map(Number);
        const isComplete = digits.every(n => filled[n]);
        return { digits, complete: isComplete };
      });

      const order = [4,9,2,3,5,7,8,1,6]; // custom visual order
      const cellText = {};
      for (let i = 1; i <= 9; i++) cellText[i] = cells[i].textContent;
      return { cellText, filled, highlighted, arrows, dyads, order };
    }

    // =====================================================================
    // analiza_daty_urodzenia.html
    // =====================================================================

        // ZMIANA: z updateDateFromFallback() wyodrębniony warunek liczby dni w miesiącu.
        // Zwraca komunikat błędu albo null.
        function fallbackDayError(day, month, year) {
                // Check if day is valid for the selected month and year
                const lastDayOfMonth = new Date(year, month, 0).getDate();

                if (day > lastDayOfMonth) {
                    return `Wybrany miesiąc ma tylko ${lastDayOfMonth} dni.`;
                }
                return null;
        }

        // ZMIANA: showDateError(msg) zastąpione zwróceniem { valid: false, message: msg }.
        function validateDate(dateStr) {
            if (!dateStr) {
                return { valid: false, message: 'Proszę wybrać datę urodzenia.' };
            }

            const selectedDate = new Date(dateStr);
            const today = new Date();

            if (isNaN(selectedDate.getTime())) {
                return { valid: false, message: 'Wprowadzona data jest nieprawidłowa.' };
            }

           // if (selectedDate > today) {
           //     showDateError('Data urodzenia nie może być w przyszłości.');
           //     return false;
           // }

            // No far-past date validation needed

            return { valid: true, message: null };
        }

        function reduceNumber(num) {
            let currentNum = num;
            const allSteps = [num];
            while (currentNum > 9) {
                const sum = String(currentNum).split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
                allSteps.push(sum);
                currentNum = sum;
            }
            return { allSteps: allSteps, final: currentNum };
        }

        function sumAllDigits(dateString) {
            // Remove any non-digit characters and sum all individual digits
            const allDigits = dateString.replace(/\D/g, '').split('');
            const sum = allDigits.reduce((acc, digit) => acc + parseInt(digit, 10), 0);
            const reducedSum = reduceNumber(sum);
            return { sum, reducedSum };
        }

        // ZMIANA: displayAnalysis() zwraca analysisData i dane tabeli cykli życia
        // (z generateLifeCyclesTable()) zamiast generować SVG i tabelę.
        function displayAnalysis(birthDate) {
            const [year, month, day] = birthDate.split('-').map(Number);
            const dayCalc = reduceNumber(day);
            const monthCalc = reduceNumber(month);
            const yearCalc = reduceNumber(year);

            // Calculate the sum of all individual digits from the date
            const dateString = `${day}.${month}.${year}`;
            const digitSum = sumAllDigits(dateString);

            const lifePathSum = dayCalc.final + monthCalc.final + yearCalc.final;
            const lifePathCalc = reduceNumber(lifePathSum);

            const analysisData = {
                day: dayCalc,
                month: monthCalc,
                year: yearCalc,
                lifePath: lifePathCalc,
                digitSum: digitSum
            };

            // generateLifeCyclesTable()
            const data = analysisData;
            const tableData = [
                { label: 'I - liczba miesiąca', number: data.month.final, cycle: '1-27' },
                { label: 'II - liczba dnia', number: data.day.final, cycle: '28-54' },
                { label: 'III - liczba roku', number: data.year.final, cycle: '55-81' },
                { label: 'IV - liczba daty', number: data.digitSum.reducedSum.final, cycle: '82-108' }
            ];

            return { analysisData, tableData };
        }

    return {
        sumDigits,
        normalizeGreek,
        reduceNumberToFinal,
        analyzeNameSimple,
        parseInput,
        getReductionSteps,
        calculateTable,
        calculateChart,
        pythagoreanSquare,
        magicSquare,
        fallbackDayError,
        validateDate,
        reduceNumber,
        sumAllDigits,
        displayAnalysis,
    };
}

module.exports = { createPrototype };
