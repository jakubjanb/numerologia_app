/**
 * Numerologia: birth date analysis.
 *
 * Interface of prototype/analiza_daty_urodzenia.html. All calculations come
 * from window.Numerologia.core (validateDate, daysInMonth, analyzeDate). The
 * form is rendered by PHP (includes/tools/birth-date.php); every analysis on
 * the page works only inside its own .nmr-birth-date element.
 *
 * @package Numerologia
 */

( function () {
	'use strict';

	const { __, _n, sprintf } = window.wp.i18n;
	const { core, ui } = window.Numerologia;
	const { el } = ui;

	const SVG_NS = 'http://www.w3.org/2000/svg';

	/**
	 * Whether the browser has a date field. A browser without one turns the
	 * field into a text field, which keeps any value.
	 *
	 * @return {boolean} True when supported.
	 */
	function isDateInputSupported() {
		const input = document.createElement( 'input' );
		input.setAttribute( 'type', 'date' );
		input.setAttribute( 'value', 'not-a-date' );
		return input.value !== 'not-a-date';
	}

	/**
	 * Whether the browser is Safari, as in the prototype. All browsers on
	 * iPhone and iPad report themselves as Safari too.
	 *
	 * @return {boolean} True for Safari.
	 */
	function isSafari() {
		return /^((?!chrome|android).)*safari/i.test( window.navigator.userAgent );
	}

	/**
	 * Today's date as YYYY-MM-DD in local time.
	 *
	 * @return {string} Date.
	 */
	function today() {
		const now = new Date();
		const pad = ( n ) => String( n ).padStart( 2, '0' );
		return now.getFullYear() + '-' + pad( now.getMonth() + 1 ) + '-' + pad( now.getDate() );
	}

	/**
	 * Creates an SVG element. Text is set with textContent.
	 *
	 * @param {string} tag     Tag name.
	 * @param {Object} attrs   Attributes.
	 * @param {*}      [text]  Text content.
	 * @return {SVGElement} Element.
	 */
	function svg( tag, attrs, text ) {
		const node = document.createElementNS( SVG_NS, tag );
		Object.keys( attrs ).forEach( ( name ) => node.setAttribute( name, attrs[ name ] ) );
		if ( text !== undefined ) {
			node.textContent = String( text );
		}
		return node;
	}

	/**
	 * Reduction steps of one part of the date, as in the prototype: the steps
	 * before the last one in a smaller font, one below the other, then the
	 * result in a large font.
	 *
	 * @param {SVGElement} parent Group of the texts.
	 * @param {number[]}   steps  All steps, the last one is the result.
	 * @param {number}     x      Center of the column.
	 * @param {number}     startY Position above the first line.
	 * @param {number}     dy     Line spacing.
	 */
	function stepsBlock( parent, steps, x, startY, dy ) {
		const initial = steps.slice( 0, -1 );
		const sub = svg( 'text', { class: 'nmr-chart-sub' } );
		let y = startY;
		initial.forEach( ( step ) => {
			y += dy;
			sub.appendChild( svg( 'tspan', { x, y }, step ) );
		} );
		// Extra space only before the result if there are previous steps.
		const finalY = y + dy + ( initial.length > 0 ? 2 : 0 );
		parent.append( sub, svg( 'text', { x, y: finalY, class: 'nmr-chart-final' }, steps[ steps.length - 1 ] ) );
	}

	/**
	 * The chart: circle and triangle drawn by an animation, the labels DAY,
	 * MONTH and YEAR along the sides with their reduction steps (rule C), and
	 * in the middle the sum of all digits of the date and its result.
	 * Positions are those of the prototype.
	 *
	 * @param {Object} analysis Result of core.analyzeDate().
	 * @return {HTMLElement} Chart.
	 */
	function chart( analysis ) {
		const cx = 250;
		const cy = 250;
		const r = 210;
		const top = `${ cx },${ cy - r }`;
		const left = `${ cx - r * Math.cos( Math.PI / 6 ) },${ cy + r * Math.sin( Math.PI / 6 ) }`;
		const right = `${ cx + r * Math.cos( Math.PI / 6 ) },${ cy + r * Math.sin( Math.PI / 6 ) }`;

		const lineSpacing = 28;
		// Three year steps (e.g. 1985, 23, 5) need a little less space.
		const yearSpacing = analysis.year.steps.length > 1 ? lineSpacing * 0.9 : lineSpacing;
		const centerDy = 35;
		const centerY = 250;

		const box = el( 'div', 'nmr-birth-chart' );
		const image = svg( 'svg', { class: 'nmr-birth-chart-svg', viewBox: '0 0 500 500', 'text-anchor': 'middle' } );
		image.append(
			svg( 'circle', { class: 'nmr-chart-bg', cx, cy, r: r + 10 } ),
			svg( 'circle', { class: 'nmr-chart-circle nmr-draw', cx, cy, r, fill: 'none', 'stroke-width': 1.5 } ),
			svg( 'polygon', { class: 'nmr-chart-triangle nmr-draw nmr-draw-late', points: `${ right } ${ top } ${ left }`, fill: 'none', 'stroke-width': 2 } )
		);

		const texts = svg( 'g', { class: 'nmr-chart-texts' } );
		texts.append(
			svg( 'text', { x: 180, y: 203, class: 'nmr-chart-label', transform: 'rotate(-60 180,203)' }, __( 'Day', 'numerologia' ) ),
			svg( 'text', { x: 325, y: 210, class: 'nmr-chart-label', transform: 'rotate(60 325,210)' }, __( 'Month', 'numerologia' ) ),
			svg( 'text', { x: 250, y: 345, class: 'nmr-chart-label' }, __( 'Year', 'numerologia' ) )
		);
		stepsBlock( texts, analysis.day.steps, 110, 160, lineSpacing );
		stepsBlock( texts, analysis.month.steps, 395, 160, lineSpacing );
		stepsBlock( texts, analysis.year.steps, 250, 350, yearSpacing );
		texts.append(
			svg( 'text', { x: 250, y: centerY - centerDy, class: 'nmr-chart-final' }, analysis.total.steps[ 0 ] ),
			svg( 'text', { x: 250, y: centerY, class: 'nmr-chart-final' }, analysis.total.final )
		);

		image.appendChild( texts );
		box.appendChild( image );
		return box;
	}

	/**
	 * "Show life cycles" button with the table of the four life cycles.
	 *
	 * @param {Object}      analysis Result of core.analyzeDate().
	 * @param {HTMLElement} like     Button rendered by PHP; the new button copies its classes.
	 * @return {HTMLElement} Element.
	 */
	function lifeCycles( analysis, like ) {
		const labels = {
			month: __( 'I - month number', 'numerologia' ),
			day: __( 'II - day number', 'numerologia' ),
			year: __( 'III - year number', 'numerologia' ),
			date: __( 'IV - date number', 'numerologia' ),
		};

		const table = el( 'table', 'nmr-table nmr-cycles-table nmr-fade-in' );
		const head = table.createTHead().insertRow();
		[
			__( 'Life cycle', 'numerologia' ),
			__( 'Number', 'numerologia' ),
			/* translators: Column of the life cycles table: the years of age ruled by the number, e.g. 1-27. */
			__( 'Rules (years of age)', 'numerologia' ),
		].forEach( ( text ) => head.appendChild( el( 'th', '', text ) ) );
		const body = table.createTBody();
		analysis.lifeCycles.forEach( ( cycle ) => {
			body.insertRow().append(
				el( 'td', '', labels[ cycle.source ] ),
				el( 'td', '', cycle.number ),
				el( 'td', '', cycle.fromAge + '-' + cycle.toAge )
			);
		} );

		const panel = el( 'div', 'nmr-cycles-panel' );
		panel.appendChild( table );
		const button = ui.button( like );
		ui.toggle( button, panel, {
			show: __( 'Show life cycles', 'numerologia' ),
			hide: __( 'Hide life cycles', 'numerologia' ),
		} );

		const box = el( 'div', 'nmr-cycles' );
		box.append( button, panel );
		return box;
	}

	/**
	 * Option of a list.
	 *
	 * @param {string} value Value.
	 * @param {*}      text  Text.
	 * @return {HTMLOptionElement} Option.
	 */
	function option( value, text ) {
		const node = el( 'option', '', text );
		node.value = value;
		return node;
	}

	/**
	 * List with a placeholder that cannot be chosen again, e.g. "Day".
	 *
	 * @param {string} label Placeholder and accessible name.
	 * @return {HTMLSelectElement} List.
	 */
	function list( label ) {
		const select = el( 'select', 'nmr-date-select' );
		select.setAttribute( 'aria-label', label );
		const placeholder = option( '', label );
		placeholder.selected = true;
		placeholder.disabled = true;
		select.appendChild( placeholder );
		return select;
	}

	/**
	 * Day, month and year lists that replace the date field, as in the
	 * prototype: days 1–31, month names, years from this year back 100 years.
	 * The arrow keys move between the lists.
	 *
	 * @param {HTMLElement} label Label of the date field.
	 * @return {{group: HTMLElement, day: HTMLSelectElement, month: HTMLSelectElement, year: HTMLSelectElement}} Lists.
	 */
	function fallbackLists( label ) {
		const day = list( __( 'Day', 'numerologia' ) );
		for ( let i = 1; i <= 31; i++ ) {
			day.appendChild( option( String( i ).padStart( 2, '0' ), i ) );
		}

		const month = list( __( 'Month', 'numerologia' ) );
		[
			__( 'January', 'numerologia' ),
			__( 'February', 'numerologia' ),
			__( 'March', 'numerologia' ),
			__( 'April', 'numerologia' ),
			__( 'May', 'numerologia' ),
			__( 'June', 'numerologia' ),
			__( 'July', 'numerologia' ),
			__( 'August', 'numerologia' ),
			__( 'September', 'numerologia' ),
			__( 'October', 'numerologia' ),
			__( 'November', 'numerologia' ),
			__( 'December', 'numerologia' ),
		].forEach( ( name, i ) => month.appendChild( option( String( i + 1 ).padStart( 2, '0' ), name ) ) );

		const year = list( __( 'Year', 'numerologia' ) );
		const currentYear = new Date().getFullYear();
		for ( let i = currentYear; i >= currentYear - 100; i-- ) {
			year.appendChild( option( String( i ), i ) );
		}

		// As in the prototype: ArrowRight goes to the next list, ArrowLeft to the previous one.
		const lists = [ day, month, year ];
		lists.forEach( ( select, i ) => {
			select.addEventListener( 'keydown', ( event ) => {
				if ( event.key === 'ArrowRight' && lists[ i + 1 ] ) {
					lists[ i + 1 ].focus();
				} else if ( event.key === 'ArrowLeft' && lists[ i - 1 ] ) {
					lists[ i - 1 ].focus();
				}
			} );
		} );

		if ( ! label.id ) {
			label.id = ui.uniqueId( 'nmr-label-' );
		}
		const group = el( 'div', 'nmr-date-fallback' );
		group.setAttribute( 'role', 'group' );
		group.setAttribute( 'aria-labelledby', label.id );
		group.append( day, month, year );
		return { group, day, month, year };
	}

	/**
	 * Starts one birth date analysis.
	 *
	 * @param {HTMLElement} root The .nmr-birth-date element.
	 */
	function init( root ) {
		const form = root.querySelector( '.nmr-form' );
		const input = root.querySelector( '.nmr-date-input' );
		const errorBox = root.querySelector( '.nmr-date-error' );
		const submit = form.querySelector( '.nmr-button' );
		const results = root.querySelector( '.nmr-results' );

		// Tells screen readers that the results are ready.
		const status = el( 'div', 'nmr-sr-only' );
		status.setAttribute( 'aria-live', 'polite' );
		root.appendChild( status );

		input.max = today();

		const showError = ( text ) => {
			errorBox.replaceChildren();
			ui.error( errorBox, text );
		};

		/**
		 * Checks a date and shows or hides the error message.
		 *
		 * @param {string} value Date YYYY-MM-DD or ''.
		 * @return {boolean} True when the date can be analyzed.
		 */
		const check = ( value ) => {
			const error = core.validateDate( value );
			if ( error === 'empty' ) {
				showError( __( 'Please select a date of birth.', 'numerologia' ) );
				return false;
			}
			if ( error === 'invalid' ) {
				showError( __( 'The date entered is invalid.', 'numerologia' ) );
				return false;
			}
			errorBox.replaceChildren();
			return true;
		};

		// Date field, or day / month / year lists in Safari and in browsers without a date field.
		let value = () => input.value;
		let firstField = input;
		if ( isSafari() || ! isDateInputSupported() ) {
			const label = form.querySelector( '.nmr-label' );
			const lists = fallbackLists( label );
			let date = '';
			input.hidden = true;
			input.after( lists.group );
			value = () => date;
			firstField = lists.day;

			const update = () => {
				const { day, month, year } = lists;
				if ( ! day.value || ! month.value || ! year.value ) {
					return;
				}
				const days = core.daysInMonth( Number( year.value ), Number( month.value ) );
				if ( Number( day.value ) > days ) {
					// Fix 8 (CLAUDE.md): the prototype kept the previous date here.
					date = '';
					showError(
						sprintf(
							/* translators: %d: number of days in the selected month. */
							_n( 'The selected month has only %d day.', 'The selected month has only %d days.', days, 'numerologia' ),
							days
						)
					);
					return;
				}
				date = `${ year.value }-${ month.value }-${ day.value }`;
				check( date );
			};
			[ lists.day, lists.month, lists.year ].forEach( ( select ) => select.addEventListener( 'change', update ) );
		} else {
			input.addEventListener( 'change', () => check( input.value ) );
		}

		form.addEventListener( 'submit', ( event ) => {
			event.preventDefault();
			if ( submit.disabled ) {
				return;
			}
			const date = value();
			results.replaceChildren();
			if ( ! check( date ) ) {
				firstField.focus();
				return;
			}

			const label = submit.textContent;
			submit.disabled = true;
			submit.textContent = __( 'Analyzing…', 'numerologia' );

			// As in the prototype: a short pause, so the button shows its state.
			setTimeout( () => {
				const analysis = core.analyzeDate( date );
				results.append( chart( analysis ), lifeCycles( analysis, submit ) );
				submit.disabled = false;
				submit.textContent = label;

				status.textContent = __( 'Analysis results are ready.', 'numerologia' );
				setTimeout( () => {
					status.textContent = '';
				}, 1000 );

				const reduceMotion = window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
				results.scrollIntoView( { behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' } );
			}, 100 );
		} );
	}

	document.querySelectorAll( '.nmr-birth-date' ).forEach( init );
}() );
