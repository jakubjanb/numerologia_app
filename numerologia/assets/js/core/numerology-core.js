/**
 * Numerologia: calculation core.
 *
 * Pure functions without DOM access, shared by all tools. Letter values and
 * special numbers are passed in as arguments (data/letterValues.json and
 * data/specialNumbers.json), nothing is loaded here.
 *
 * Results match the prototype (prototype/*.html), except for the agreed fixes
 * described in CLAUDE.md and docs/PLAN.md:
 * - Й and Ё keep their own values instead of the values of И and Е,
 * - apostrophes and all other characters that are not letters are skipped,
 * - input is converted to Unicode NFC before calculating,
 * - the vowel analysis counts ß as one consonant (the prototype counted "SS").
 *
 * Plain script, not an ES module: in the browser it is available as
 * window.Numerologia.core, in Node through require().
 *
 * @package Numerologia
 */

( function ( root, factory ) {
	const core = factory();
	if ( typeof module === 'object' && module.exports ) {
		module.exports = core;
	} else {
		root.Numerologia = root.Numerologia || {};
		root.Numerologia.core = core;
	}
}( typeof globalThis !== 'undefined' ? globalThis : this, function () {
	'use strict';

	/** Maximum number of words (names) in one calculation. */
	const MAX_WORDS = 5;

	/** Value columns of the G-NPS table, in display order. */
	const FIELDS = [ 'Gematrikon', 'Nous', 'Psyche', 'Soma' ];

	/**
	 * Apostrophe variants that are never counted: ' ’ ʼ ´ and the grave accent.
	 * Only ʼ is a letter in Unicode; the others are also skipped as non-letters.
	 */
	const APOSTROPHES = [ '\u0027', '\u2019', '\u02BC', '\u00B4', '\u0060' ];

	/** A single Unicode letter. Everything else (hyphens, dots, digits…) is skipped. */
	const LETTER = /^\p{L}$/u;

	/** Vowels for the vowel and consonant analysis (Polish, Greek, Russian). */
	const VOWELS = [
		'A', 'Ą', 'E', 'Ę', 'I', 'O', 'Ó', 'U', 'Y',
		'Α', 'Ε', 'Η', 'Ι', 'Ο', 'Υ', 'Ω',
		'А', 'Е', 'Ё', 'И', 'О', 'У', 'Ы', 'Э', 'Ю', 'Я',
	];

	/** Letters taken into the vowel analysis: A–Z, Polish letters, ß, Greek and Cyrillic blocks. */
	const ANALYSIS_LETTER = /^[A-ZĄĆĘŁŃÓŚŹŻß\u0370-\u03FF\u0400-\u04FF]$/;

	/** Rule B stops at these numbers. */
	const MASTER_STOPS = [ 11, 22, 33, 44 ];

	/**
	 * Square definitions. `layout` lists cell numbers row by row from the top,
	 * `arrows` and `dyads` list digits in display order. Full lines (highlighted
	 * cells) are the arrows.
	 */
	const SQUARES = {
		pythagorean: {
			layout: [ 3, 6, 9, 2, 5, 8, 1, 4, 7 ],
			arrows: [ [ 1, 2, 3 ], [ 4, 5, 6 ], [ 7, 8, 9 ], [ 1, 4, 7 ], [ 2, 5, 8 ], [ 3, 6, 9 ], [ 1, 5, 9 ], [ 3, 5, 7 ] ],
			dyads: [ [ 2, 6 ], [ 6, 8 ], [ 4, 8 ], [ 2, 4 ] ],
		},
		magic: {
			layout: [ 4, 9, 2, 3, 5, 7, 8, 1, 6 ],
			arrows: [ [ 8, 1, 6 ], [ 3, 5, 7 ], [ 4, 9, 2 ], [ 8, 3, 4 ], [ 1, 5, 9 ], [ 6, 7, 2 ], [ 8, 5, 2 ], [ 6, 5, 4 ] ],
			dyads: [ [ 3, 9 ], [ 9, 7 ], [ 7, 1 ], [ 1, 3 ] ],
		},
	};

	function hasOwn( object, key ) {
		return Object.prototype.hasOwnProperty.call( object, key );
	}

	/**
	 * Prototype normalization: NFD, remove combining marks U+0300–U+036F,
	 * final sigma to sigma, Ϊ to Ι and Ϋ to Υ.
	 *
	 * @param {string} text Text.
	 * @return {string} Normalized text.
	 */
	function normalize( text ) {
		return text
			.normalize( 'NFD' )
			.replace( /[\u0300-\u036f]/g, '' )
			.replace( /ς/g, 'σ' )
			.replace( /Ϊ/g, 'Ι' )
			.replace( /ϊ/g, 'ι' )
			.replace( /Ϋ/g, 'Υ' )
			.replace( /ϋ/g, 'υ' );
	}

	/**
	 * Splits input into words.
	 *
	 * @param {string} input Text typed by the user.
	 * @return {{words: string[], error: (null|'empty'|'tooMany')}} Words or error.
	 */
	function parseWords( input ) {
		const text = String( input ).trim();
		if ( ! text ) {
			return { words: [], error: 'empty' };
		}
		const words = text.split( /\s+/ ).filter( Boolean );
		if ( words.length > MAX_WORDS ) {
			return { words: [], error: 'tooMany' };
		}
		return { words, error: null };
	}

	function sumDigits( n ) {
		return String( n )
			.split( '' )
			.reduce( ( sum, digit ) => sum + parseInt( digit, 10 ), 0 );
	}

	/**
	 * Category of a special number.
	 *
	 * @param {number} n              Number.
	 * @param {Object} specialNumbers Contents of specialNumbers.json.
	 * @return {(null|'master'|'perfect'|'fatal')} Category or null.
	 */
	function specialCategory( n, specialNumbers ) {
		return hasOwn( specialNumbers, String( n ) ) ? specialNumbers[ n ].category : null;
	}

	/**
	 * Rule A (G-NPS table). A special number is not reduced. Otherwise digits are
	 * summed while the result is above 9, stopping at the first special number.
	 *
	 * @param {number} n              Total.
	 * @param {Object} specialNumbers Contents of specialNumbers.json.
	 * @return {Array<{value: number, category: ?string}>} Reduction steps, without n itself.
	 */
	function reduceStopAtSpecial( n, specialNumbers ) {
		const steps = [];
		if ( specialCategory( n, specialNumbers ) ) {
			return steps;
		}
		let current = n;
		while ( current > 9 ) {
			current = sumDigits( current );
			const category = specialCategory( current, specialNumbers );
			steps.push( { value: current, category } );
			if ( category ) {
				break;
			}
		}
		return steps;
	}

	/**
	 * Rule B (vowels and consonants). Digits are summed while the result is
	 * above 9, stopping only at 11, 22, 33 and 44.
	 *
	 * @param {number} n Sum.
	 * @return {number} Result.
	 */
	function reduceStopAtMaster( n ) {
		let current = n;
		while ( current > 9 && ! MASTER_STOPS.includes( current ) ) {
			current = sumDigits( current );
		}
		return current;
	}

	/**
	 * Rule C (birth date). Always reduced to 1–9.
	 *
	 * @param {number} n Number.
	 * @return {{steps: number[], final: number}} All steps starting with n, and the result.
	 */
	function reduceToDigit( n ) {
		const steps = [ n ];
		let current = n;
		while ( current > 9 ) {
			current = sumDigits( current );
			steps.push( current );
		}
		return { steps, final: current };
	}

	function isCounted( char ) {
		return LETTER.test( char ) && ! APOSTROPHES.includes( char );
	}

	/**
	 * Characters of a word that are counted: NFC, apostrophes and non-letters removed.
	 *
	 * @param {string} word Word.
	 * @return {string[]} Characters.
	 */
	function countedChars( word ) {
		return Array.from( word.normalize( 'NFC' ) ).filter( isCounted );
	}

	function sameValues( a, b ) {
		return FIELDS.every( ( field ) => a[ field ] === b[ field ] );
	}

	/**
	 * Finds the values of one character.
	 *
	 * As in the prototype, the character is looked up without diacritics
	 * (normalize()). Fix for Й and Ё: if the original character has its own
	 * values in the data and they differ from those of the normalized one,
	 * the original character is used.
	 *
	 * @param {string} char         One character.
	 * @param {Object} letterValues Contents of letterValues.json.
	 * @return {?{key: string, values: Object}} Data key used and its values, or null.
	 */
	function lookupLetter( char, letterValues ) {
		const own = hasOwn( letterValues, char ) ? letterValues[ char ] : null;
		const normalized = normalize( char );
		const base = hasOwn( letterValues, normalized ) ? letterValues[ normalized ] : null;
		if ( own && ! ( base && sameValues( own, base ) ) ) {
			return { key: char, values: own };
		}
		if ( base ) {
			return { key: normalized, values: base };
		}
		return null;
	}

	/**
	 * Counted characters of a word with their values.
	 *
	 * @param {string} word         Word.
	 * @param {Object} letterValues Contents of letterValues.json.
	 * @return {Array<{char: string, values: ?Object}>} values is null for a letter outside the data (shown as N/A).
	 */
	function letterRows( word, letterValues ) {
		return countedChars( word ).map( ( char ) => {
			const found = lookupLetter( char, letterValues );
			return { char, values: found ? found.values : null };
		} );
	}

	/**
	 * G-NPS table of one word: rows, totals and rule A reductions.
	 *
	 * @param {string} word           Word.
	 * @param {Object} letterValues   Contents of letterValues.json.
	 * @param {Object} specialNumbers Contents of specialNumbers.json.
	 * @return {{rows: Array, columns: Object}} columns[field] = {total, category, steps}.
	 */
	function gnpsTable( word, letterValues, specialNumbers ) {
		const rows = letterRows( word, letterValues );
		const columns = {};
		FIELDS.forEach( ( field ) => {
			const total = rows.reduce( ( sum, row ) => sum + ( row.values ? row.values[ field ] : 0 ), 0 );
			columns[ field ] = {
				total,
				category: specialCategory( total, specialNumbers ),
				steps: reduceStopAtSpecial( total, specialNumbers ),
			};
		} );
		return { rows, columns };
	}

	/**
	 * Letters of one character as the vowel analysis sees them: upper case,
	 * without diacritics (Й and Ё keep their own form), limited to the
	 * prototype's alphabets. A letter that has no upper-case form in the data
	 * (ß, whose upper case is "SS") is used as it is.
	 *
	 * @param {string} char         One character.
	 * @param {Object} letterValues Contents of letterValues.json.
	 * @return {string[]} Letters, usually one.
	 */
	function analysisLetters( char, letterValues ) {
		const found = lookupLetter( char.toUpperCase(), letterValues ) || lookupLetter( char, letterValues );
		const letters = found ? [ found.key ] : Array.from( normalize( char ).toUpperCase() );
		return letters.filter( ( letter ) => ANALYSIS_LETTER.test( letter ) );
	}

	/**
	 * Vowel and consonant analysis: letters, their Soma values and the rule B sum.
	 *
	 * @param {string} word         Word.
	 * @param {Object} letterValues Contents of letterValues.json.
	 * @return {{consonants: Object, vowels: Object}} Each: {letters (upper case), values, soma, suma}.
	 */
	function vowelAnalysis( word, letterValues ) {
		const consonants = { letters: [], values: [], soma: 0, suma: 0 };
		const vowels = { letters: [], values: [], soma: 0, suma: 0 };
		countedChars( word ).forEach( ( char ) => {
			analysisLetters( char, letterValues ).forEach( ( letter ) => {
				if ( ! hasOwn( letterValues, letter ) ) {
					return;
				}
				const value = letterValues[ letter ].Soma;
				const group = VOWELS.includes( letter ) ? vowels : consonants;
				group.letters.push( letter );
				group.values.push( value );
				group.soma += value;
			} );
		} );
		consonants.suma = reduceStopAtMaster( consonants.soma );
		vowels.suma = reduceStopAtMaster( vowels.soma );
		return { consonants, vowels };
	}

	/**
	 * Soma chart data and cycle description (first vs last letter).
	 *
	 * @param {string} word         Word.
	 * @param {Object} letterValues Contents of letterValues.json.
	 * @return {{labels: string[], points: number[], cycle: ?Object}} cycle = {trend: 'growth'|'decline'|'stagnation', first, last}, null without letters.
	 */
	function somaChart( word, letterValues ) {
		const rows = letterRows( word, letterValues );
		const labels = rows.map( ( row ) => row.char );
		const points = rows.map( ( row ) => ( row.values ? row.values.Soma : 0 ) );
		if ( ! points.length ) {
			return { labels, points, cycle: null };
		}
		const first = points[ 0 ];
		const last = points[ points.length - 1 ];
		let trend = 'stagnation';
		if ( last > first ) {
			trend = 'growth';
		} else if ( last < first ) {
			trend = 'decline';
		}
		return { labels, points, cycle: { trend, first, last } };
	}

	/**
	 * Pythagorean or magic square of one word.
	 *
	 * @param {string} word         Word.
	 * @param {Object} letterValues Contents of letterValues.json.
	 * @param {string} type         'pythagorean' or 'magic'.
	 * @return {{cells: Object, arrows: Array, dyads: Array}} cells[1..9] = {letters, filled, highlighted};
	 *                                                       arrows and dyads = [{digits, complete}].
	 */
	function square( word, letterValues, type ) {
		const config = SQUARES[ type ];
		const cells = {};
		for ( let n = 1; n <= 9; n++ ) {
			cells[ n ] = { letters: [], filled: false, highlighted: false };
		}
		letterRows( word, letterValues ).forEach( ( row ) => {
			if ( row.values ) {
				cells[ row.values.Soma ].letters.push( row.char );
			}
		} );
		for ( let n = 1; n <= 9; n++ ) {
			cells[ n ].filled = cells[ n ].letters.length > 0;
		}
		const check = ( digits ) => ( {
			digits,
			complete: digits.every( ( n ) => cells[ n ].filled ),
		} );
		const arrows = config.arrows.map( check );
		const dyads = config.dyads.map( check );
		arrows.forEach( ( arrow ) => {
			if ( arrow.complete ) {
				arrow.digits.forEach( ( n ) => {
					cells[ n ].highlighted = true;
				} );
			}
		} );
		return { cells, arrows, dyads };
	}

	/**
	 * Checks a date from the date field (YYYY-MM-DD).
	 *
	 * @param {string} dateString Date.
	 * @return {(null|'empty'|'invalid')} Error or null.
	 */
	function validateDate( dateString ) {
		if ( ! dateString ) {
			return 'empty';
		}
		if ( isNaN( new Date( dateString ).getTime() ) ) {
			return 'invalid';
		}
		return null;
	}

	/**
	 * Number of days in a month (for the day / month / year lists).
	 *
	 * @param {number} year  Year.
	 * @param {number} month Month 1–12.
	 * @return {number} Days.
	 */
	function daysInMonth( year, month ) {
		return new Date( year, month, 0 ).getDate();
	}

	/**
	 * Birth date analysis with rule C.
	 *
	 * @param {string} dateString Valid date YYYY-MM-DD.
	 * @return {Object} day, month, year, total: {steps, final} (total.steps[0] is the
	 *                  sum of all digits of the date) and lifeCycles I–IV.
	 */
	function analyzeDate( dateString ) {
		const [ year, month, day ] = dateString.split( '-' ).map( Number );
		const result = {
			day: reduceToDigit( day ),
			month: reduceToDigit( month ),
			year: reduceToDigit( year ),
			total: reduceToDigit( sumDigits( day ) + sumDigits( month ) + sumDigits( year ) ),
		};
		result.lifeCycles = [
			{ source: 'month', number: result.month.final, fromAge: 1, toAge: 27 },
			{ source: 'day', number: result.day.final, fromAge: 28, toAge: 54 },
			{ source: 'year', number: result.year.final, fromAge: 55, toAge: 81 },
			{ source: 'date', number: result.total.final, fromAge: 82, toAge: 108 },
		];
		return result;
	}

	return {
		MAX_WORDS,
		FIELDS,
		SQUARES,
		parseWords,
		normalize,
		lookupLetter,
		letterRows,
		sumDigits,
		specialCategory,
		reduceStopAtSpecial,
		reduceStopAtMaster,
		reduceToDigit,
		gnpsTable,
		vowelAnalysis,
		somaChart,
		square,
		validateDate,
		daysInMonth,
		analyzeDate,
	};
} ) );
