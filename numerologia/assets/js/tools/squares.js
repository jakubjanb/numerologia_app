/**
 * Numerologia: Pythagorean square and magic square.
 *
 * Interface of prototype/kwadrat_pitagorejski.html and
 * prototype/kwadrat_magiczny.html. One code for both: the type set by PHP
 * (includes/tools/squares.php) in data-type chooses the settings in TYPES.
 * Letters, cells, arrows and dyads come from window.Numerologia.core (square,
 * SQUARES). Every square on the page works only inside its own .nmr-squares
 * element.
 *
 * @package Numerologia
 */

( function () {
	'use strict';

	const { __, _n, sprintf } = window.wp.i18n;
	const { core, data, ui } = window.Numerologia;
	const { el } = ui;

	/**
	 * What differs between the squares. Cell layout, arrows and dyads are in
	 * core.SQUARES.
	 */
	const TYPES = {
		pythagorean: {
			// "Summary" table.
			summary: true,
			// Digits of arrows and dyads are shown as "1 2 3".
			separator: ' ',
			// Font size of a cell with more than 25 characters (em).
			smallestFont: 0.65,
			filePrefix: 'kwadrat_',
			tooMany: () =>
				sprintf(
					/* translators: %d: maximum number of words. */
					__( 'Too many words. Maximum %d.', 'numerologia' ),
					core.MAX_WORDS
				),
			pdfTitle: ( word ) =>
				sprintf(
					/* translators: %s: word as typed. */
					__( 'Pythagorean square for: "%s"', 'numerologia' ),
					word
				),
		},
		magic: {
			summary: false,
			// Digits of arrows and dyads are shown as "816".
			separator: '',
			smallestFont: 0.7,
			filePrefix: 'kwadrat_magiczny_',
			tooMany: () =>
				sprintf(
					/* translators: %d: maximum number of words. */
					_n( 'You can process at most %d word.', 'You can process at most %d words.', core.MAX_WORDS, 'numerologia' ),
					core.MAX_WORDS
				),
			pdfTitle: ( word ) =>
				sprintf(
					/* translators: %s: word as typed. */
					__( 'Magic square for: "%s"', 'numerologia' ),
					word
				),
		},
	};

	/**
	 * Font size of the letters in a cell: the longer the text, the smaller.
	 *
	 * @param {string} text     Letters separated by ", ".
	 * @param {number} smallest Size for more than 25 characters.
	 * @return {number} Size in em.
	 */
	function fontSize( text, smallest ) {
		const length = text.length;
		if ( length > 25 ) {
			return smallest;
		}
		if ( length > 18 ) {
			return 0.8;
		}
		if ( length > 12 ) {
			return 0.9;
		}
		if ( length > 6 ) {
			return 1;
		}
		return 1.1;
	}

	/**
	 * The 3×3 grid. Cells with letters are green (deeper green when they belong
	 * to a full line), empty cells are red.
	 *
	 * @param {Object}   result   Result of core.square().
	 * @param {number[]} layout   Cell numbers row by row from the top.
	 * @param {number}   smallest Smallest font size of the letters.
	 * @return {HTMLElement} Grid.
	 */
	function grid( result, layout, smallest ) {
		const box = el( 'div', 'nmr-square' );
		layout.forEach( ( n ) => {
			const cell = result.cells[ n ];
			let className = 'nmr-cell ' + ( cell.filled ? 'nmr-cell-filled' : 'nmr-cell-empty' );
			if ( cell.highlighted ) {
				className += ' nmr-cell-line';
			}
			const text = cell.letters.join( ', ' );
			const letters = el( 'div', 'nmr-cell-letters', text );
			letters.style.fontSize = fontSize( text, smallest ) + 'em';
			const node = el( 'div', className );
			node.append( el( 'span', 'nmr-cell-number', n ), letters );
			box.appendChild( node );
		} );
		return box;
	}

	/**
	 * "Summary" table: letters and their count for each number 1–9. The color of
	 * the number cell depends on the count (0 red, then more and more green).
	 *
	 * @param {Object} result Result of core.square().
	 * @return {HTMLTableElement} Table.
	 */
	function summaryTable( result ) {
		const table = el( 'table', 'nmr-table nmr-summary' );
		const head = table.createTHead().insertRow();
		[
			__( 'Number', 'numerologia' ),
			__( 'Letters', 'numerologia' ),
			__( 'Sum', 'numerologia' ),
		].forEach( ( text ) => head.appendChild( el( 'th', '', text ) ) );

		const body = table.createTBody();
		for ( let n = 1; n <= 9; n++ ) {
			const { letters } = result.cells[ n ];
			body.insertRow().append(
				el( 'td', 'nmr-count-' + Math.min( letters.length, 6 ), n ),
				el( 'td', '', letters.join( ', ' ) || '-' ),
				el( 'td', '', letters.length )
			);
		}
		return table;
	}

	/**
	 * Arrows and dyads tables: ✓ when every digit has letters, ✗ otherwise.
	 *
	 * @param {Object} result    Result of core.square().
	 * @param {string} separator Separator of the digits.
	 * @return {HTMLElement} Both tables with their headings.
	 */
	function linesTables( result, separator ) {
		const box = el( 'div', 'nmr-square-lines' );
		[
			[ __( 'Arrows', 'numerologia' ), __( 'Arrow', 'numerologia' ), result.arrows ],
			[ __( 'Dyads', 'numerologia' ), __( 'Dyad', 'numerologia' ), result.dyads ],
		].forEach( ( [ title, column, lines ] ) => {
			const part = el( 'div', 'nmr-square-line-group' );
			part.appendChild( el( 'h3', 'nmr-subheading', title ) );
			const table = el( 'table', 'nmr-table nmr-lines' );
			table.createTHead().insertRow().append( el( 'th', '', column ), el( 'th' ) );
			const body = table.createTBody();
			lines.forEach( ( line ) => {
				const className = line.complete ? 'nmr-ok' : 'nmr-not-ok';
				body.insertRow().append(
					el( 'td', className, line.digits.join( separator ) ),
					el( 'td', className, line.complete ? '✓' : '✗' )
				);
			} );
			part.appendChild( table );
			box.appendChild( part );
		} );
		return box;
	}

	/**
	 * Copy of an element for a PDF page, without its id.
	 *
	 * @param {HTMLElement} node Element.
	 * @return {HTMLElement} Copy.
	 */
	function copy( node ) {
		const clone = node.cloneNode( true );
		clone.removeAttribute( 'id' );
		return clone;
	}

	/**
	 * Saves the PDF of one square, laid out as in the prototype: page 1 with
	 * the title, the grid and the open sections; when both the summary and the
	 * analysis are open, the analysis goes to page 2 with its own title.
	 *
	 * @param {Object} parts Word, settings, button and parts of the result.
	 */
	async function savePdf( parts ) {
		const { word, settings, button, root, square, summaryPanel, analysisPanel } = parts;
		const label = button.textContent;
		button.textContent = __( 'Generating…', 'numerologia' );
		button.disabled = true;

		// Pages are built off screen inside the tool, so they get its styles.
		const pages = [];
		const page = ( title ) => {
			const node = el( 'div', 'nmr-pdf-page' );
			node.appendChild( el( 'div', 'nmr-pdf-title', title ) );
			pages.push( node );
			return node;
		};

		try {
			const summary = summaryPanel && ! summaryPanel.hidden;
			const analysis = ! analysisPanel.hidden;

			const first = page( settings.pdfTitle( word ) );
			first.appendChild( copy( square ) );
			if ( summary ) {
				first.append(
					el( 'div', 'nmr-pdf-space' ),
					el( 'div', 'nmr-pdf-subtitle', __( 'Summary', 'numerologia' ) ),
					copy( summaryPanel )
				);
			}
			if ( analysis && ! summary ) {
				first.append( el( 'div', 'nmr-pdf-space' ), copy( analysisPanel ) );
			}
			if ( analysis && summary ) {
				page(
					sprintf(
						/* translators: %s: word as typed. */
						__( 'Arrows and dyads analysis for: "%s"', 'numerologia' ),
						word
					)
				).appendChild( copy( analysisPanel ) );
			}

			const doc = new window.jspdf.jsPDF( 'p', 'mm', 'a4' );
			const width = 190;
			for ( let i = 0; i < pages.length; i++ ) {
				root.appendChild( pages[ i ] );
				const canvas = await ui.capture( pages[ i ], { scale: 3 } );
				pages[ i ].remove();
				if ( i > 0 ) {
					doc.addPage();
				}
				doc.addImage( canvas.toDataURL( 'image/jpeg', 0.9 ), 'JPEG', 10, 20, width, ( canvas.height * width ) / canvas.width );
			}
			doc.save( settings.filePrefix + word.replace( /\s+/g, '_' ) + '.pdf' );
		} catch ( err ) {
			window.console.error( err );
			window.alert( __( 'An error occurred while generating the PDF. Please try again.', 'numerologia' ) );
		} finally {
			pages.forEach( ( node ) => node.remove() );
			button.textContent = label;
			button.disabled = false;
		}
	}

	/**
	 * Results of one word: heading, grid, summary (Pythagorean square only),
	 * arrows and dyads analysis, and PDF button.
	 *
	 * @param {string}      word Word as typed.
	 * @param {string}      type 'pythagorean' or 'magic'.
	 * @param {HTMLElement} root The .nmr-squares element.
	 * @param {HTMLElement} like Button rendered by PHP; new buttons copy its classes.
	 * @return {HTMLElement} Element.
	 */
	function wordResult( word, type, root, like ) {
		const settings = TYPES[ type ];
		const result = core.square( word, data.letterValues, type );
		const box = el( 'div', 'nmr-result' );

		/* translators: %s: word as typed. */
		box.appendChild( el( 'h2', 'nmr-heading', sprintf( __( 'Square for: "%s"', 'numerologia' ), word ) ) );
		const square = grid( result, core.SQUARES[ type ].layout, settings.smallestFont );
		box.appendChild( square );

		// Buttons. The PDF button moves below the sections while at least one is shown.
		const actions = el( 'div', 'nmr-actions' );
		const pdfButton = ui.button( like, __( 'Save PDF', 'numerologia' ) );
		const pdfBelow = el( 'div', 'nmr-actions' );
		pdfBelow.hidden = true;
		const panels = [];

		const movePdfButton = () => {
			const shown = panels.some( ( panel ) => ! panel.hidden );
			( shown ? pdfBelow : actions ).appendChild( pdfButton );
			pdfBelow.hidden = ! shown;
		};

		const section = ( className, content, labels ) => {
			const toggleButton = ui.button( like );
			const panel = el( 'div', 'nmr-square-panel ' + className );
			panel.appendChild( content );
			ui.toggle( toggleButton, panel, labels, movePdfButton );
			actions.appendChild( toggleButton );
			panels.push( panel );
			return panel;
		};

		const summaryPanel = settings.summary
			? section( 'nmr-square-summary', summaryTable( result ), {
				show: __( 'Summary', 'numerologia' ),
				hide: __( 'Hide summary', 'numerologia' ),
			} )
			: null;
		const analysisPanel = section( 'nmr-square-analysis', linesTables( result, settings.separator ), {
			show: __( 'Arrows and dyads analysis', 'numerologia' ),
			hide: __( 'Hide analysis', 'numerologia' ),
		} );
		actions.appendChild( pdfButton );

		pdfButton.addEventListener( 'click', () =>
			savePdf( { word, settings, button: pdfButton, root, square, summaryPanel, analysisPanel } )
		);

		box.append( actions, ...panels, pdfBelow );
		return box;
	}

	/**
	 * Starts one square.
	 *
	 * @param {HTMLElement} root The .nmr-squares element.
	 */
	function init( root ) {
		const type = TYPES[ root.dataset.type ] ? root.dataset.type : 'pythagorean';
		const form = root.querySelector( '.nmr-form' );
		const input = root.querySelector( '.nmr-input' );
		const submit = form.querySelector( '.nmr-button' );
		const results = root.querySelector( '.nmr-results' );

		form.addEventListener( 'submit', ( event ) => {
			event.preventDefault();
			results.replaceChildren();

			const { words, error } = core.parseWords( input.value );
			if ( error === 'empty' ) {
				ui.error( results, __( 'Please enter text.', 'numerologia' ) );
				return;
			}
			if ( error === 'tooMany' ) {
				ui.error( results, TYPES[ type ].tooMany() );
				return;
			}
			words.forEach( ( word ) => results.appendChild( wordResult( word, type, root, submit ) ) );
		} );
	}

	document.querySelectorAll( '.nmr-squares' ).forEach( init );
}() );
