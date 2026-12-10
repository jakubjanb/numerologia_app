/**
 * Testy rdzenia obliczeń (numerologia/assets/js/core/numerology-core.js).
 *
 * Rdzeń porównujemy ze wzorcem, czyli funkcjami skopiowanymi z prototypu
 * (tests/reference/prototype.js). Wyniki mają być identyczne. Jedyne różnice to
 * ustalone poprawki i decyzje, każda w osobnym bloku „Różnica względem prototypu”:
 * - Й i Ё z własnymi wartościami (poprawka 1 w CLAUDE.md),
 * - pomijanie apostrofów (poprawka 2),
 * - pomijanie wszystkich znaków, które nie są literami (decyzja z etapu 3),
 * - ujednolicenie zapisu znaków do NFC (decyzja z etapu 3),
 * - przywrócone greckie litery w danych (decyzja z etapu 3).
 *
 * Uruchomienie: npm test
 */

'use strict';

const { describe, it } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const vm = require( 'node:vm' );

const CORE_PATH = path.join( __dirname, '../numerologia/assets/js/core/numerology-core.js' );
const core = require( CORE_PATH );
const { createPrototype } = require( './reference/prototype.js' );

const letterValues = require( '../numerologia/data/letterValues.json' );
const specialNumbers = require( '../numerologia/data/specialNumbers.json' );
const prototypeLetterValues = require( '../prototype/letterValues.json' );
const prototypeSpecialNumbers = require( '../prototype/specialNumbers.json' );

// Wzorzec liczy na tych samych danych liter co rdzeń (z przywróconą greką),
// więc porównanie sprawdza logikę, a nie dane. Dane mają osobne testy.
const proto = createPrototype( letterValues, prototypeSpecialNumbers );
// Wzorzec na oryginalnych danych prototypu, do pokazania różnicy w danych.
const protoOriginalData = createPrototype( prototypeLetterValues, prototypeSpecialNumbers );

const CATEGORY = { 'text-green-600': 'master', 'text-purple-600': 'perfect', 'text-red-600': 'fatal' };
const TREND = { wzrostowy: 'growth', upadkowy: 'decline', stagnacyjny: 'stagnation' };
const TREND_CLASS = { wzrostowy: 'text-green-600', upadkowy: 'text-red-600', stagnacyjny: 'text-gray-600' };
const CYCLE_SOURCE = {
	'I - liczba miesiąca': 'month',
	'II - liczba dnia': 'day',
	'III - liczba roku': 'year',
	'IV - liczba daty': 'date',
};

// ---------------------------------------------------------------------------
// Dane testowe
// ---------------------------------------------------------------------------

const NAMES = {
	polskie: [
		'Jan', 'Anna', 'Ewa', 'Małgorzata', 'Łukasz', 'Józef', 'Grzegorz', 'Żaneta', 'Ścibor',
		'Krzysztof', 'Agnieszka', 'Wojciech', 'Bożena', 'Jędrzej', 'Zdzisław', 'Mścisław',
		'Bogumiła', 'Tymoteusz', 'Xawery', 'Violetta', 'Kowalski', 'Wiśniewska', 'Źródłowski',
		'Ćwikła', 'MAŁGORZATA', 'józef',
	],
	'greckie (z akcentami)': [
		'Νίκος', 'Ελένη', 'Γιώργος', 'Δημήτρης', 'Αθηνά', 'Σωκράτης', 'Ευάγγελος', 'Παναγιώτης',
		'Χαράλαμπος', 'Ζωή', 'Ψυχή', 'Ξανθίππη', 'Φίλιππος', 'Θεόδωρος', 'Ἀλέξανδρος', 'Ὀδυσσεύς',
		'Ἠλέκτρα', 'Αϊδίνης', 'Ευφροσύνη', 'ΓΙΏΡΓΟΣ', 'ΜΑΪΟΣ', 'ΤΑΫΓΕΤΟΣ',
	],
	'rosyjskie (bez Й i Ё)': [
		'Иван', 'Мария', 'Наталья', 'Ольга', 'Екатерина', 'Александр', 'Юлия', 'Эдуард',
		'Владимир', 'Светлана', 'Щукин', 'Игорь', 'Подъячев', 'Шамиль', 'Жанна', 'Ксения',
		'Цветаева', 'Хабаров', 'Быков', 'ИВАН', 'ольга',
	],
	'mieszane i inne litery': [
		'AnnaΑννα', 'IvanИван', 'ŻanetaΖωή', 'МарияMaria', 'Müller', 'Jürgen', 'Günther', 'Peña',
		'Björn', 'Žofie', 'Hélène', 'François', 'José', 'İlker', 'Işık', 'ϚϜϞϘϠ',
		// Litery spoza obsługiwanych alfabetów: N/A w tabeli, tak jak w prototypie.
		'Øystein', 'Їжак',
	],
};
const ALL_NAMES = Object.values( NAMES ).flat();

const NAMES_WITH_YI_YO = [ 'Андрей', 'Сергей', 'Николай', 'Майя', 'Йосиф', 'АНДРЕЙ', 'Пётр', 'Алёна', 'Фёдор', 'Артём', 'ЁЖИКОВ' ];
const YI_YO = [ 'Й', 'й', 'Ё', 'ё' ];
// Znaki, które rdzeń liczy inaczej niż prototyp (poprawki 1 i 7).
const FIXED_LETTERS = [ ...YI_YO, 'ß' ];

// Znak, nazwa, kod. Kod sprawdza, że w pliku jest właściwy znak.
const APOSTROPHES = [
	{ char: "'", name: 'prosty', code: 0x27 },
	{ char: '’', name: 'typograficzny', code: 0x2019 },
	{ char: 'ʼ', name: 'litera-apostrof', code: 0x2bc },
	{ char: '´', name: 'akcent ostry', code: 0xb4 },
	{ char: '`', name: 'grawis', code: 0x60 },
];

const DATES = [
	'1985-03-29', '1990-01-01', '2000-12-31', '1999-09-09', '1975-11-22', '1988-08-08',
	'2024-02-29', '1900-02-28', '1969-07-20', '1955-05-15', '2001-09-11', '1977-10-19',
	'1966-06-06', '1944-04-04', '1983-12-29', '1992-11-29', '2010-10-10', '1979-09-19',
	'1918-11-11', '1947-08-15', '1963-11-22', '1989-11-09', '2005-07-07', '1971-02-28',
	'1964-12-31', '1997-08-31', '2012-12-21', '2025-12-10', '1600-01-01', '0099-05-05',
];

// ---------------------------------------------------------------------------
// Przekształcenie wyników wzorca do formatu rdzenia
// ---------------------------------------------------------------------------

function refTable( word, reference = proto ) {
	const ref = reference.calculateTable( word );
	const columns = {};
	core.FIELDS.forEach( ( field ) => {
		const total = ref.totals[ field ];
		columns[ field ] = {
			total: total.value,
			category: total.colorClass ? CATEGORY[ total.colorClass ] : null,
			steps: total.steps.map( ( step ) => ( {
				value: step.value,
				category: step.isSpecial ? CATEGORY[ step.colorClass ] : null,
			} ) ),
		};
	} );
	return {
		rows: ref.rows.map( ( row ) => ( {
			char: row.displayChar,
			values: 'N/A' === row.gematrikon ? null : {
				Gematrikon: row.gematrikon,
				Nous: row.nous,
				Psyche: row.psyche,
				Soma: row.soma,
			},
		} ) ),
		columns,
	};
}

function refVowels( word ) {
	const ref = proto.analyzeNameSimple( word );
	return { consonants: ref.consonants, vowels: ref.vowelsData };
}

function refChart( word ) {
	const ref = proto.calculateChart( word );
	const match = ref.cycleHtml.match( /^<span class="([^"]+)">Cykl (\S+) (\d+) &rarr; (\d+)<\/span>$/ );
	assert.ok( match, `nieznany opis cyklu: ${ ref.cycleHtml }` );
	assert.equal( match[ 1 ], TREND_CLASS[ match[ 2 ] ] );
	return {
		labels: ref.labels,
		points: ref.dataPoints,
		cycle: { trend: TREND[ match[ 2 ] ], first: Number( match[ 3 ] ), last: Number( match[ 4 ] ) },
	};
}

function refSquare( word, type ) {
	const ref = 'magic' === type ? proto.magicSquare( word ) : proto.pythagoreanSquare( word );
	const cells = {};
	for ( let n = 1; n <= 9; n++ ) {
		cells[ n ] = { text: ref.cellText[ n ], filled: ref.filled[ n ], highlighted: ref.highlighted[ n ] };
	}
	return { layout: ref.order, cells, arrows: ref.arrows, dyads: ref.dyads };
}

// Widok kwadratu z rdzenia: tekst komórki tak, jak składał go prototyp („A, N, N, A”).
function coreSquare( word, type ) {
	const result = core.square( word, letterValues, type );
	const cells = {};
	for ( let n = 1; n <= 9; n++ ) {
		const cell = result.cells[ n ];
		cells[ n ] = { text: cell.letters.join( ', ' ), filled: cell.filled, highlighted: cell.highlighted };
	}
	return { layout: core.SQUARES[ type ].layout, cells, arrows: result.arrows, dyads: result.dyads };
}

function refDate( dateString ) {
	const { analysisData: data, tableData } = proto.displayAnalysis( dateString );
	const steps = ( calc ) => ( { steps: calc.allSteps, final: calc.final } );
	return {
		day: steps( data.day ),
		month: steps( data.month ),
		year: steps( data.year ),
		total: steps( data.digitSum.reducedSum ),
		lifeCycles: tableData.map( ( row ) => {
			const [ fromAge, toAge ] = row.cycle.split( '-' ).map( Number );
			return { source: CYCLE_SOURCE[ row.label ], number: row.number, fromAge, toAge };
		} ),
	};
}

function refParse( input ) {
	const ref = proto.parseInput( input );
	return ref.error ? { words: [], error: ref.error } : { words: ref.words, error: null };
}

function refDateError( dateString ) {
	const ref = proto.validateDate( dateString );
	if ( ref.valid ) {
		return null;
	}
	return 'Proszę wybrać datę urodzenia.' === ref.message ? 'empty' : 'invalid';
}

// Porównuje wszystkie wyniki jednego słowa ze wzorcem.
function assertSameAsPrototype( word ) {
	assert.deepEqual( core.gnpsTable( word, letterValues, specialNumbers ), refTable( word ), 'tabela G-NPS' );
	assert.deepEqual( core.vowelAnalysis( word, letterValues ), refVowels( word ), 'samogłoski i spółgłoski' );
	assert.deepEqual( core.somaChart( word, letterValues ), refChart( word ), 'wykres i cykl' );
	assert.deepEqual( coreSquare( word, 'pythagorean' ), refSquare( word, 'pythagorean' ), 'kwadrat pitagorejski' );
	assert.deepEqual( coreSquare( word, 'magic' ), refSquare( word, 'magic' ), 'kwadrat magiczny' );
	// Podsumowanie kwadratu pitagorejskiego: litery w komórkach 1–9 i ich liczba.
	const buckets = proto.pythagoreanSquare( word ).buckets;
	const cells = core.square( word, letterValues, 'pythagorean' ).cells;
	for ( let n = 1; n <= 9; n++ ) {
		assert.deepEqual( cells[ n ].letters, buckets[ n ], `podsumowanie, liczba ${ n }` );
	}
}

// ---------------------------------------------------------------------------
// Testy
// ---------------------------------------------------------------------------

describe( 'Format pliku', () => {
	it( 'w Node działa przez require()', () => {
		assert.equal( typeof core.gnpsTable, 'function' );
	} );

	it( 'w przeglądarce udostępnia window.Numerologia.core i nie nadpisuje innych pól', () => {
		const sandbox = { Numerologia: { other: true } };
		vm.createContext( sandbox );
		vm.runInContext( fs.readFileSync( CORE_PATH, 'utf8' ), sandbox );
		assert.equal( typeof sandbox.Numerologia.core.gnpsTable, 'function' );
		assert.equal( sandbox.Numerologia.other, true );
	} );
} );

describe( 'Dane', () => {
	it( 'specialNumbers.json: te same liczby co w prototypie, kategoria zamiast klasy Tailwinda', () => {
		assert.deepEqual( Object.keys( specialNumbers ), Object.keys( prototypeSpecialNumbers ) );
		for ( const [ number, info ] of Object.entries( prototypeSpecialNumbers ) ) {
			assert.deepEqual( specialNumbers[ number ], { category: CATEGORY[ info.colorClass ] }, number );
		}
	} );

	it( 'letterValues.json: każda litera ma cztery wartości liczbowe, a Soma jest w zakresie 1–9', () => {
		for ( const [ letter, values ] of Object.entries( letterValues ) ) {
			assert.deepEqual( Object.keys( values ).sort(), [ ...core.FIELDS ].sort(), letter );
			core.FIELDS.forEach( ( field ) => assert.ok( Number.isInteger( values[ field ] ), letter ) );
			assert.ok( values.Soma >= 1 && values.Soma <= 9, letter );
		}
	} );
} );

describe( 'Zgodność z prototypem', () => {
	it( 'lista porównawcza jest w NFC i nie zawiera Й, Ё, ß, apostrofów ani nie-liter', () => {
		for ( const name of ALL_NAMES ) {
			assert.equal( name, name.normalize( 'NFC' ), name );
			assert.ok( /^\p{L}+$/u.test( name ), name );
			assert.ok( ! FIXED_LETTERS.some( ( char ) => name.includes( char ) ), name );
		}
	} );

	for ( const [ group, names ] of Object.entries( NAMES ) ) {
		describe( `imiona: ${ group }`, () => {
			for ( const name of names ) {
				it( name, () => assertSameAsPrototype( name ) );
			}
		} );
	}

	it( 'każdy znak z danych (poza Й, Ё i ß) jako jednoliterowe słowo', () => {
		for ( const letter of Object.keys( letterValues ) ) {
			if ( ! FIXED_LETTERS.includes( letter ) ) {
				assertSameAsPrototype( letter );
			}
		}
	} );

	it( 'układ komórek, strzały i diady obu kwadratów', () => {
		assert.deepEqual( core.SQUARES.pythagorean.layout, [ 3, 6, 9, 2, 5, 8, 1, 4, 7 ] );
		assert.deepEqual( core.SQUARES.magic.layout, [ 4, 9, 2, 3, 5, 7, 8, 1, 6 ] );
		const digits = ( list ) => list.map( ( item ) => item.join( '' ) ).join( ' ' );
		assert.equal( digits( core.SQUARES.pythagorean.arrows ), '123 456 789 147 258 369 159 357' );
		assert.equal( digits( core.SQUARES.pythagorean.dyads ), '26 68 48 24' );
		assert.equal( digits( core.SQUARES.magic.arrows ), '816 357 492 834 159 672 852 654' );
		assert.equal( digits( core.SQUARES.magic.dyads ), '39 97 71 13' );
	} );

	it( 'strzały i diady: przykład „ABC” (Soma 1, 2, 3)', () => {
		const pythagorean = core.square( 'ABC', letterValues, 'pythagorean' );
		assert.deepEqual( pythagorean.arrows.filter( ( a ) => a.complete ).map( ( a ) => a.digits ), [ [ 1, 2, 3 ] ] );
		assert.deepEqual( pythagorean.dyads.filter( ( d ) => d.complete ), [] );
		assert.deepEqual( [ 1, 2, 3, 4, 5, 6, 7, 8, 9 ].filter( ( n ) => pythagorean.cells[ n ].highlighted ), [ 1, 2, 3 ] );
		const magic = core.square( 'ABC', letterValues, 'magic' );
		assert.deepEqual( magic.arrows.filter( ( a ) => a.complete ), [] );
		assert.deepEqual( magic.dyads.filter( ( d ) => d.complete ).map( ( d ) => d.digits ), [ [ 1, 3 ] ] );
		assert.deepEqual( [ 1, 2, 3, 4, 5, 6, 7, 8, 9 ].filter( ( n ) => magic.cells[ n ].highlighted ), [] );
		assertSameAsPrototype( 'ABC' );
		assertSameAsPrototype( 'ABCDEFGHI' );
	} );

	it( 'opis cyklu: wzrostowy, upadkowy, stagnacyjny', () => {
		assert.deepEqual( core.somaChart( 'Adam', letterValues ).cycle, { trend: 'growth', first: 1, last: 4 } );
		assert.deepEqual( core.somaChart( 'Ewa', letterValues ).cycle, { trend: 'decline', first: 5, last: 1 } );
		assert.deepEqual( core.somaChart( 'Anna', letterValues ).cycle, { trend: 'stagnation', first: 1, last: 1 } );
	} );

	it( 'podział na słowa: puste pole, więcej niż 5 słów', () => {
		const inputs = [ '', '   ', 'Jan', '  Jan   Maria  ', 'a b c d e', 'a b c d e f', 'Jan\tMaria\nAnna', "O'Connor", 'Anna-Maria Kowalska' ];
		for ( const input of inputs ) {
			assert.deepEqual( core.parseWords( input ), refParse( input ), JSON.stringify( input ) );
		}
		assert.equal( core.parseWords( '' ).error, 'empty' );
		assert.equal( core.parseWords( 'a b c d e f' ).error, 'tooMany' );
		assert.deepEqual( core.parseWords( '  Jan   Maria  ' ).words, [ 'Jan', 'Maria' ] );
	} );

	describe( 'daty', () => {
		for ( const date of DATES ) {
			it( date, () => {
				assert.deepEqual( core.analyzeDate( date ), refDate( date ) );
			} );
		}

		it( 'w środku wykresu: suma wszystkich cyfr daty i jej redukcja', () => {
			const result = core.analyzeDate( '1985-03-29' );
			// 2 + 9 + 3 + 1 + 9 + 8 + 5 = 37 → 10 → 1
			assert.deepEqual( result.total, { steps: [ 37, 10, 1 ], final: 1 } );
			assert.deepEqual(
				result.lifeCycles.map( ( c ) => [ c.number, c.fromAge, c.toAge ] ),
				[ [ 3, 1, 27 ], [ 2, 28, 54 ], [ 5, 55, 81 ], [ 1, 82, 108 ] ]
			);
		} );

		it( 'nieużywana w prototypie „lifePath” zawsze równa się liczbie daty, więc rdzeń jej nie liczy', () => {
			for ( const date of DATES ) {
				const { analysisData } = proto.displayAnalysis( date );
				assert.equal( analysisData.lifePath.final, core.analyzeDate( date ).total.final, date );
			}
		} );

		it( 'walidacja: brak daty i nieprawidłowa data', () => {
			for ( const input of [ '', '1985-03-29', 'abc', '2023-13-01', '2023-00-10', 'x-y-z', '2024-02-29' ] ) {
				assert.equal( core.validateDate( input ), refDateError( input ), JSON.stringify( input ) );
			}
			assert.equal( core.validateDate( '' ), 'empty' );
			assert.equal( core.validateDate( 'abc' ), 'invalid' );
			assert.equal( core.validateDate( '1985-03-29' ), null );
		} );

		it( 'liczba dni w miesiącu (listy dzień / miesiąc / rok)', () => {
			for ( const year of [ 1900, 2000, 2023, 2024 ] ) {
				for ( let month = 1; month <= 12; month++ ) {
					const days = core.daysInMonth( year, month );
					assert.equal( proto.fallbackDayError( days, month, year ), null );
					assert.equal( proto.fallbackDayError( days + 1, month, year ), `Wybrany miesiąc ma tylko ${ days } dni.` );
				}
			}
			assert.equal( core.daysInMonth( 2024, 2 ), 29 );
			assert.equal( core.daysInMonth( 2023, 2 ), 28 );
		} );
	} );
} );

describe( 'Reguły redukcji z CLAUDE.md', () => {
	it( 'A: przykłady 89 → 17 (stop) oraz 199 → 19 → 10 → 1', () => {
		assert.deepEqual( core.reduceStopAtSpecial( 89, specialNumbers ), [ { value: 17, category: 'fatal' } ] );
		assert.deepEqual( core.reduceStopAtSpecial( 199, specialNumbers ), [
			{ value: 19, category: null },
			{ value: 10, category: null },
			{ value: 1, category: null },
		] );
	} );

	it( 'A: liczby specjalnej nie redukujemy, a liczba 1–9 nie ma kroków', () => {
		assert.deepEqual( core.reduceStopAtSpecial( 28, specialNumbers ), [] );
		assert.deepEqual( core.reduceStopAtSpecial( 11, specialNumbers ), [] );
		assert.deepEqual( core.reduceStopAtSpecial( 7, specialNumbers ), [] );
		assert.equal( core.specialCategory( 11, specialNumbers ), 'master' );
		assert.equal( core.specialCategory( 28, specialNumbers ), 'perfect' );
		assert.equal( core.specialCategory( 17, specialNumbers ), 'fatal' );
		assert.equal( core.specialCategory( 10, specialNumbers ), null );
	} );

	it( 'B: zatrzymuje się tylko na 11, 22, 33 i 44', () => {
		const cases = [ [ 29, 11 ], [ 38, 11 ], [ 11, 11 ], [ 22, 22 ], [ 33, 33 ], [ 44, 44 ], [ 55, 1 ], [ 49, 4 ], [ 99, 9 ], [ 7, 7 ], [ 0, 0 ] ];
		for ( const [ input, expected ] of cases ) {
			assert.equal( core.reduceStopAtMaster( input ), expected, String( input ) );
		}
	} );

	it( 'C: przykłady 29 → 11 → 2 oraz 1985 → 23 → 5', () => {
		assert.deepEqual( core.reduceToDigit( 29 ), { steps: [ 29, 11, 2 ], final: 2 } );
		assert.deepEqual( core.reduceToDigit( 1985 ), { steps: [ 1985, 23, 5 ], final: 5 } );
		assert.deepEqual( core.reduceToDigit( 7 ), { steps: [ 7 ], final: 7 } );
	} );

	it( 'A, B i C dają te same wyniki co prototyp dla liczb 0–20000', () => {
		for ( let n = 0; n <= 20000; n++ ) {
			const refSteps = proto.getReductionSteps( n ).map( ( step ) => ( {
				value: step.value,
				category: step.isSpecial ? CATEGORY[ step.colorClass ] : null,
			} ) );
			assert.deepEqual( core.reduceStopAtSpecial( n, specialNumbers ), refSteps, `A: ${ n }` );
			assert.equal( core.reduceStopAtMaster( n ), proto.reduceNumberToFinal( n ), `B: ${ n }` );
			const ref = proto.reduceNumber( n );
			assert.deepEqual( core.reduceToDigit( n ), { steps: ref.allSteps, final: ref.final }, `C: ${ n }` );
		}
	} );
} );

describe( 'Różnica względem prototypu: Й i Ё (poprawka 1)', () => {
	it( 'zmienia wartość tylko tych czterech znaków danych', () => {
		const changed = [];
		for ( const [ letter, values ] of Object.entries( letterValues ) ) {
			assert.deepEqual( core.lookupLetter( letter, letterValues ).values, values, letter );
			// Prototyp szukał tylko postaci znormalizowanej.
			const prototypeValues = letterValues[ proto.normalizeGreek( letter ) ];
			if ( JSON.stringify( prototypeValues ) !== JSON.stringify( values ) ) {
				changed.push( letter );
			}
		}
		assert.deepEqual( changed.sort(), [ ...YI_YO ].sort() );
	} );

	it( 'Й: Gematrikon 20, Nous 110, Psyche 11, Soma 2 (prototyp: wartości И)', () => {
		const row = core.gnpsTable( 'Й', letterValues, specialNumbers ).rows[ 0 ];
		assert.deepEqual( row.values, { Gematrikon: 20, Nous: 110, Psyche: 11, Soma: 2 } );
		assert.deepEqual( refTable( 'Й' ).rows[ 0 ].values, { Gematrikon: 10, Nous: 109, Psyche: 10, Soma: 1 } );
	} );

	it( 'Ё: Gematrikon 7, Nous 106, Psyche 7, Soma 7 (prototyp: wartości Е)', () => {
		const row = core.gnpsTable( 'ё', letterValues, specialNumbers ).rows[ 0 ];
		assert.deepEqual( row.values, { Gematrikon: 7, Nous: 106, Psyche: 7, Soma: 7 } );
		assert.deepEqual( refTable( 'ё' ).rows[ 0 ].values, { Gematrikon: 6, Nous: 105, Psyche: 6, Soma: 6 } );
	} );

	it( 'analiza „Андрей”: Й to spółgłoska z Somą 2 (prototyp: samogłoska И z Somą 1)', () => {
		assert.deepEqual( core.vowelAnalysis( 'Андрей', letterValues ), {
			consonants: { letters: [ 'Н', 'Д', 'Р', 'Й' ], values: [ 6, 5, 9, 2 ], soma: 22, suma: 22 },
			vowels: { letters: [ 'А', 'Е' ], values: [ 1, 6 ], soma: 7, suma: 7 },
		} );
		assert.deepEqual( refVowels( 'Андрей' ), {
			consonants: { letters: [ 'Н', 'Д', 'Р' ], values: [ 6, 5, 9 ], soma: 20, suma: 2 },
			vowels: { letters: [ 'А', 'Е', 'И' ], values: [ 1, 6, 1 ], soma: 8, suma: 8 },
		} );
	} );

	it( 'analiza „Пётр”: Ё to samogłoska z Somą 7 (prototyp: Е z Somą 6)', () => {
		const vowels = core.vowelAnalysis( 'Пётр', letterValues ).vowels;
		assert.deepEqual( vowels, { letters: [ 'Ё' ], values: [ 7 ], soma: 7, suma: 7 } );
		assert.deepEqual( refVowels( 'Пётр' ).vowels, { letters: [ 'Е' ], values: [ 6 ], soma: 6, suma: 6 } );
	} );

	it( 'kwadraty: й trafia do komórki 2, ё do komórki 7', () => {
		const square = core.square( 'АндрейПётр', letterValues, 'pythagorean' );
		assert.ok( square.cells[ 2 ].letters.includes( 'й' ) );
		assert.ok( square.cells[ 7 ].letters.includes( 'ё' ) );
		assert.match( proto.pythagoreanSquare( 'АндрейПётр' ).cellText[ 1 ], /й/ );
		assert.match( proto.pythagoreanSquare( 'АндрейПётр' ).cellText[ 6 ], /ё/ );
	} );

	describe( 'imiona z Й i Ё: poza tymi literami wszystko jak w prototypie', () => {
		for ( const name of NAMES_WITH_YI_YO ) {
			it( name, () => {
				const coreTable = core.gnpsTable( name, letterValues, specialNumbers );
				const ref = refTable( name );
				assert.equal( coreTable.rows.length, ref.rows.length );
				coreTable.rows.forEach( ( row, i ) => {
					if ( YI_YO.includes( row.char ) ) {
						assert.equal( row.char, ref.rows[ i ].char );
						assert.deepEqual( row.values, letterValues[ row.char ] );
						assert.deepEqual( ref.rows[ i ].values, letterValues[ proto.normalizeGreek( row.char ) ] );
					} else {
						assert.deepEqual( row, ref.rows[ i ] );
					}
				} );
				// Po zamianie Й → И i Ё → Е rdzeń liczy dokładnie jak prototyp.
				const asPrototype = name.replace( /Й/g, 'И' ).replace( /й/g, 'и' ).replace( /Ё/g, 'Е' ).replace( /ё/g, 'е' );
				assert.deepEqual( core.gnpsTable( asPrototype, letterValues, specialNumbers ).columns, ref.columns );
				assert.deepEqual( core.vowelAnalysis( asPrototype, letterValues ), refVowels( name ) );
			} );
		}
	} );
} );

describe( 'Różnica względem prototypu: ß w analizie samogłosek (poprawka 7)', () => {
	it( '„Strauß”: ß to jedna spółgłoska (prototyp: dwie litery S)', () => {
		assert.deepEqual( core.vowelAnalysis( 'Strauß', letterValues ), {
			consonants: { letters: [ 'S', 'T', 'R', 'ß' ], values: [ 1, 2, 9, 1 ], soma: 13, suma: 4 },
			vowels: { letters: [ 'A', 'U' ], values: [ 1, 3 ], soma: 4, suma: 4 },
		} );
		assert.deepEqual( refVowels( 'Strauß' ).consonants, { letters: [ 'S', 'T', 'R', 'S', 'S' ], values: [ 1, 2, 9, 1, 1 ], soma: 14, suma: 5 } );
	} );

	it( 'analiza zgadza się teraz z tabelą: spółgłoski + samogłoski = Soma w tabeli', () => {
		for ( const name of [ 'Strauß', 'Weiß', 'Großmann', 'Meißner' ] ) {
			const analysis = core.vowelAnalysis( name, letterValues );
			const table = core.gnpsTable( name, letterValues, specialNumbers );
			assert.equal( analysis.consonants.soma + analysis.vowels.soma, table.columns.Soma.total, name );
		}
	} );

	it( 'tabela, wykres i kwadraty z ß bez zmian względem prototypu', () => {
		for ( const name of [ 'Strauß', 'Weiß', 'Großmann', 'Meißner' ] ) {
			assert.deepEqual( core.gnpsTable( name, letterValues, specialNumbers ), refTable( name ), name );
			assert.deepEqual( core.somaChart( name, letterValues ), refChart( name ), name );
			assert.deepEqual( coreSquare( name, 'pythagorean' ), refSquare( name, 'pythagorean' ), name );
			assert.deepEqual( coreSquare( name, 'magic' ), refSquare( name, 'magic' ), name );
		}
	} );

	it( 'w analizie samogłosek zmienia tylko ß (poza Й i Ё z poprawki 1)', () => {
		const changed = Object.keys( letterValues ).filter( ( letter ) => ! YI_YO.includes( letter ) &&
			JSON.stringify( core.vowelAnalysis( letter, letterValues ) ) !== JSON.stringify( refVowels( letter ) ) );
		assert.deepEqual( changed, [ 'ß' ] );
	} );
} );

describe( 'Różnica względem prototypu: apostrofy (poprawka 2)', () => {
	for ( const apostrophe of APOSTROPHES ) {
		it( `${ apostrophe.name } (U+${ apostrophe.code.toString( 16 ).toUpperCase().padStart( 4, '0' ) }): „O${ apostrophe.char }Connor” liczymy jak „OConnor”`, () => {
			assert.equal( apostrophe.char.codePointAt( 0 ), apostrophe.code );
			const word = `O${ apostrophe.char }Connor`;

			// Rdzeń: bez wiersza N/A i bez punktu 0 na wykresie.
			assert.deepEqual( core.gnpsTable( word, letterValues, specialNumbers ), core.gnpsTable( 'OConnor', letterValues, specialNumbers ) );
			assert.deepEqual( core.somaChart( word, letterValues ), core.somaChart( 'OConnor', letterValues ) );
			assert.deepEqual( core.somaChart( word, letterValues ).labels, [ ...'OConnor' ] );

			// Prototyp: wiersz N/A z apostrofem i punkt 0 na wykresie.
			const ref = refTable( word );
			assert.deepEqual( ref.rows[ 1 ], { char: apostrophe.char, values: null } );
			assert.deepEqual( ref.columns, core.gnpsTable( 'OConnor', letterValues, specialNumbers ).columns );
			assert.equal( refChart( word ).points[ 1 ], 0 );

			// Kwadraty i analiza samogłosek pomijały apostrof już w prototypie.
			assert.deepEqual( core.vowelAnalysis( word, letterValues ), refVowels( word ) );
			assert.deepEqual( coreSquare( word, 'pythagorean' ), refSquare( word, 'pythagorean' ) );
			assert.deepEqual( coreSquare( word, 'magic' ), refSquare( word, 'magic' ) );
		} );
	}
} );

describe( 'Różnica względem prototypu: znaki, które nie są literami (decyzja z etapu 3)', () => {
	const cases = [
		[ 'Anna-Maria', 'AnnaMaria' ],
		[ 'Anna‐Maria', 'AnnaMaria' ], // U+2010
		[ 'Anna–Maria', 'AnnaMaria' ], // U+2013
		[ 'Anna—Maria', 'AnnaMaria' ], // U+2014
		[ 'Anna.Maria', 'AnnaMaria' ],
		[ 'J.R.R.', 'JRR' ],
		[ 'Jan3', 'Jan' ],
		[ 'Anna_Maria', 'AnnaMaria' ],
		[ '(Ζωή)', 'Ζωή' ],
		[ 'Иван-Иван', 'ИванИван' ],
	];
	for ( const [ word, lettersOnly ] of cases ) {
		it( `„${ word }” liczymy jak „${ lettersOnly }”`, () => {
			assert.deepEqual( core.gnpsTable( word, letterValues, specialNumbers ), core.gnpsTable( lettersOnly, letterValues, specialNumbers ) );
			assert.deepEqual( core.somaChart( word, letterValues ), core.somaChart( lettersOnly, letterValues ) );
			// Prototyp: wiersze N/A, ale te same sumy.
			const ref = refTable( word );
			assert.ok( ref.rows.some( ( row ) => null === row.values ) );
			assert.deepEqual( ref.columns, core.gnpsTable( lettersOnly, letterValues, specialNumbers ).columns );
			// Kwadraty i analiza samogłosek bez zmian względem prototypu.
			assert.deepEqual( core.vowelAnalysis( word, letterValues ), refVowels( word ) );
			assert.deepEqual( coreSquare( word, 'pythagorean' ), refSquare( word, 'pythagorean' ) );
			assert.deepEqual( coreSquare( word, 'magic' ), refSquare( word, 'magic' ) );
		} );
	}

	it( 'litery spoza obsługiwanych alfabetów nadal dają N/A i punkt 0', () => {
		const table = core.gnpsTable( 'Øystein', letterValues, specialNumbers );
		assert.deepEqual( table.rows[ 0 ], { char: 'Ø', values: null } );
		assert.equal( core.somaChart( 'Øystein', letterValues ).points[ 0 ], 0 );
	} );

	it( 'słowo bez liter („123”): pusta tabela, sumy 0 i brak opisu cyklu (prototyp: trzy wiersze N/A i „Cykl stagnacyjny 0 → 0”)', () => {
		const table = core.gnpsTable( '123', letterValues, specialNumbers );
		assert.deepEqual( table.rows, [] );
		assert.equal( table.columns.Soma.total, 0 );
		assert.deepEqual( core.somaChart( '123', letterValues ), { labels: [], points: [], cycle: null } );
		assert.equal( refTable( '123' ).rows.length, 3 );
		assert.deepEqual( refChart( '123' ).cycle, { trend: 'stagnation', first: 0, last: 0 } );
	} );
} );

describe( 'Różnica względem prototypu: ujednolicenie zapisu do NFC (decyzja z etapu 3)', () => {
	const decomposed = [ 'Józef', 'Żaneta', 'Ελένη', 'Ἀλέξανδρος', 'Wiśniewska' ];
	for ( const name of decomposed ) {
		it( `„${ name }” zapisane jako litera + znak łączący liczymy jak zwykłe`, () => {
			const nfd = name.normalize( 'NFD' );
			assert.notEqual( nfd, name );
			assert.deepEqual( core.gnpsTable( nfd, letterValues, specialNumbers ), core.gnpsTable( name, letterValues, specialNumbers ) );
			assert.deepEqual( core.somaChart( nfd, letterValues ), core.somaChart( name, letterValues ) );
			assert.deepEqual( core.square( nfd, letterValues, 'pythagorean' ), core.square( name, letterValues, 'pythagorean' ) );
			assert.deepEqual( core.square( nfd, letterValues, 'magic' ), core.square( name, letterValues, 'magic' ) );
			assert.deepEqual( core.vowelAnalysis( nfd, letterValues ), core.vowelAnalysis( name, letterValues ) );
			// Prototyp: dobre sumy, ale przesunięte litery przy wartościach.
			const ref = refTable( nfd );
			assert.deepEqual( ref.columns, core.gnpsTable( name, letterValues, specialNumbers ).columns );
			assert.notDeepEqual( ref.rows.map( ( row ) => row.char ), [ ...name ] );
		} );
	}

	it( 'Й zapisane jako И + znak łączący dostaje wartości Й', () => {
		const nfd = 'Андрей'.normalize( 'NFD' );
		assert.notEqual( nfd, 'Андрей' );
		const rows = core.gnpsTable( nfd, letterValues, specialNumbers ).rows;
		assert.deepEqual( rows[ 5 ], { char: 'й', values: letterValues[ 'й' ] } );
	} );
} );

describe( 'Różnica względem prototypu: greckie litery w danych (decyzja z etapu 3)', () => {
	const GREEK = 'ΑαΒβΓγΔδΕεϚϛϜϝΖζΗηΘθΙιΚκΛλΜμΝνΞξΟοΠπϞϟϘϙΡρΣσςΤτΥυΦφΧχΨψΩωϠϡ';

	it( 'dane wtyczki to dane prototypu bez zmian plus 59 greckich znaków', () => {
		for ( const [ letter, values ] of Object.entries( prototypeLetterValues ) ) {
			assert.deepEqual( letterValues[ letter ], values, letter );
		}
		const added = Object.keys( letterValues ).filter( ( letter ) => ! ( letter in prototypeLetterValues ) );
		assert.equal( added.join( '' ), GREEK );
		assert.equal( added.length, 59 );
	} );

	it( 'przykładowe wartości: Α = 1, Ω = 800, ς jak σ, wielkie litery jak małe', () => {
		assert.deepEqual( letterValues[ 'Α' ], { Gematrikon: 1, Nous: 100, Psyche: 1, Soma: 1 } );
		assert.deepEqual( letterValues[ 'Ω' ], { Gematrikon: 800, Nous: 125, Psyche: 26, Soma: 8 } );
		assert.deepEqual( letterValues[ 'ς' ], letterValues[ 'σ' ] );
		for ( const letter of GREEK ) {
			const lower = letter.toLowerCase();
			if ( lower !== letter && lower in letterValues ) {
				assert.deepEqual( letterValues[ letter ], letterValues[ lower ], letter );
			}
		}
	} );

	it( 'na danych prototypu „Νίκος” daje same N/A, na danych wtyczki ma wartości', () => {
		const prototypeRows = refTable( 'Νίκος', protoOriginalData ).rows;
		assert.ok( prototypeRows.every( ( row ) => null === row.values ) );
		const table = core.gnpsTable( 'Νίκος', letterValues, specialNumbers );
		assert.ok( table.rows.every( ( row ) => null !== row.values ) );
		assert.equal( table.columns.Gematrikon.total, 50 + 10 + 20 + 70 + 200 );
	} );
} );
