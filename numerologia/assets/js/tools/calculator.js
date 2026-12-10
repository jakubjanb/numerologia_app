/**
 * Numerologia: G-NPS calculator.
 *
 * Interface of prototype/kalkulator_numerologiczny.html. All calculations come
 * from window.Numerologia.core. The form is rendered by PHP
 * (includes/tools/calculator.php); every calculator on the page works only
 * inside its own .nmr-calculator element.
 *
 * @package Numerologia
 */

( function () {
	'use strict';

	const { __, sprintf } = window.wp.i18n;
	const { core, data, ui } = window.Numerologia;
	const { el } = ui;

	/** Text color class of each special number category. */
	const CATEGORY_CLASS = { master: 'nmr-green', perfect: 'nmr-purple', fatal: 'nmr-red' };

	/** Text color class and text of each chart cycle. */
	function cycleText( cycle ) {
		if ( cycle.trend === 'growth' ) {
			return {
				className: 'nmr-green',
				text: sprintf(
					/* translators: 1: Soma value of the first letter, 2: Soma value of the last letter. */
					__( 'Growth cycle %1$d → %2$d', 'numerologia' ),
					cycle.first,
					cycle.last
				),
			};
		}
		if ( cycle.trend === 'decline' ) {
			return {
				className: 'nmr-red',
				text: sprintf(
					/* translators: 1: Soma value of the first letter, 2: Soma value of the last letter. */
					__( 'Decline cycle %1$d → %2$d', 'numerologia' ),
					cycle.first,
					cycle.last
				),
			};
		}
		return {
			className: 'nmr-muted',
			text: sprintf(
				/* translators: 1: Soma value of the first letter, 2: Soma value of the last letter. */
				__( 'Stagnation cycle %1$d → %2$d', 'numerologia' ),
				cycle.first,
				cycle.last
			),
		};
	}

	/**
	 * Chart colors. On the page they follow the theme; in the PDF they are the
	 * Chart.js defaults, as in the prototype.
	 */
	const PDF_CHART_COLORS = { text: '#666', grid: 'rgba(0, 0, 0, 0.1)' };

	function applyChartColors( options, colors ) {
		options.plugins.title.color = colors.text;
		[ options.scales.x, options.scales.y ].forEach( ( scale ) => {
			scale.ticks.color = colors.text;
			scale.grid.color = colors.grid;
			scale.border.color = colors.grid;
		} );
	}

	function setChartColors( chart, options, colors ) {
		applyChartColors( options, colors );
		chart.update( 'none' );
	}

	/**
	 * Number, colored when it is a special number.
	 *
	 * @param {number}  value    Number.
	 * @param {?string} category Special number category or null.
	 * @return {(HTMLElement|string)} Cell content.
	 */
	function special( value, category ) {
		return category ? el( 'span', CATEGORY_CLASS[ category ], value ) : String( value );
	}

	/**
	 * Adds a row to a table section. Cells are given in data order (Gematrikon,
	 * Nous, Psyche, Soma); the letter column is put second, as in the prototype.
	 *
	 * @param {HTMLTableSectionElement} section   Table section.
	 * @param {string}                  className Row classes.
	 * @param {string}                  tag       'th' or 'td'.
	 * @param {Array}                   values    Four cell contents (text or element).
	 * @param {(string|HTMLElement)}    letter    Letter column content.
	 */
	function addRow( section, className, tag, values, letter ) {
		const row = section.insertRow();
		if ( className ) {
			row.className = className;
		}
		[ values[ 0 ], letter, values[ 1 ], values[ 2 ], values[ 3 ] ].forEach( ( content, index ) => {
			const cell = el( tag, index === 1 ? 'nmr-letter' : '' );
			if ( content instanceof window.Node ) {
				cell.appendChild( content );
			} else {
				cell.textContent = content;
			}
			row.appendChild( cell );
		} );
	}

	/**
	 * G-NPS table of one word: letters, totals and rule A reductions.
	 *
	 * @param {string} word Word.
	 * @return {HTMLTableElement} Table.
	 */
	function gnpsTable( word ) {
		const result = core.gnpsTable( word, data.letterValues, data.specialNumbers );
		const notAvailable = __( 'N/A', 'numerologia' );
		const table = el( 'table', 'nmr-table nmr-gnps' );

		addRow(
			table.createTHead(),
			'nmr-muted',
			'th',
			[
				__( 'Gematrikon', 'numerologia' ),
				__( 'Nous', 'numerologia' ),
				__( 'Psyche', 'numerologia' ),
				__( 'Soma', 'numerologia' ),
			],
			__( 'Letters', 'numerologia' )
		);

		const body = table.createTBody();
		result.rows.forEach( ( row ) => {
			const values = core.FIELDS.map( ( field ) => ( row.values ? row.values[ field ] : notAvailable ) );
			addRow( body, '', 'td', values, row.char );
		} );

		const foot = table.createTFoot();
		const columns = core.FIELDS.map( ( field ) => result.columns[ field ] );
		addRow(
			foot,
			'nmr-total',
			'td',
			columns.map( ( column ) => special( column.total, column.category ) ),
			__( 'Total', 'numerologia' )
		);
		const stepCount = Math.max( ...columns.map( ( column ) => column.steps.length ) );
		for ( let i = 0; i < stepCount; i++ ) {
			const values = columns.map( ( column ) => {
				const step = column.steps[ i ];
				return step ? el( 'span', step.category ? CATEGORY_CLASS[ step.category ] : '', step.value ) : '';
			} );
			addRow( foot, 'nmr-step', 'td', values, '' );
		}

		return table;
	}

	/**
	 * Vowel and consonant analysis of one word (Soma values, rule B).
	 *
	 * @param {string} word Word.
	 * @return {HTMLTableElement} Table.
	 */
	function vowelTable( word ) {
		const { consonants, vowels } = core.vowelAnalysis( word, data.letterValues );
		const table = el( 'table', 'nmr-table nmr-vowels nmr-fade-in' );
		table.setAttribute( 'aria-label', __( 'Results of the numerological analysis of vowels and consonants', 'numerologia' ) );

		const head = table.createTHead().insertRow();
		[
			__( 'Category', 'numerologia' ),
			__( 'Letters', 'numerologia' ),
			__( 'Soma', 'numerologia' ),
			__( 'Sum', 'numerologia' ),
		].forEach( ( text ) => head.appendChild( el( 'th', '', text ) ) );

		const body = table.createTBody();
		[
			[ __( 'Consonants', 'numerologia' ), consonants ],
			[ __( 'Vowels', 'numerologia' ), vowels ],
		].forEach( ( [ label, group ] ) => {
			const row = body.insertRow();
			[
				label,
				group.letters.length ? group.letters.map( ( letter ) => letter.toLowerCase() ).join( ', ' ) : __( 'None', 'numerologia' ),
				group.values.length ? group.values.join( ', ' ) : '0',
				group.soma > 0 ? group.suma : '0',
			].forEach( ( text ) => row.appendChild( el( 'td', '', text ) ) );
		} );

		return table;
	}

	/**
	 * Soma line chart and cycle description, added to the (visible) panel.
	 *
	 * @param {string}      word  Word as typed.
	 * @param {HTMLElement} panel Chart panel.
	 * @return {{chart: Object, options: Object, colors: Object}} Chart, its options and page colors.
	 */
	function createChart( word, panel ) {
		const { labels, points, cycle } = core.somaChart( word, data.letterValues );
		/* translators: %s: name as typed. */
		const title = sprintf( __( 'Chart for: %s', 'numerologia' ), word );

		const box = el( 'div', 'nmr-chart-canvas' );
		const canvas = el( 'canvas' );
		canvas.setAttribute( 'role', 'img' );
		canvas.setAttribute( 'aria-label', title );
		box.appendChild( canvas );
		panel.appendChild( box );

		// Fonts and text color of the theme.
		const style = window.getComputedStyle( panel );
		const size = parseFloat( style.fontSize ) || 16;
		const font = ( scale, weight ) => ( { family: style.fontFamily, size: Math.round( size * scale ), weight } );
		const colors = { text: style.color, grid: 'rgba(128, 128, 128, 0.25)' };

		const options = {
			responsive: true,
			interaction: { mode: 'index', intersect: false },
			plugins: {
				legend: { display: false },
				title: { display: true, text: title, font: font( 1.125, 'bold' ) },
				tooltip: { enabled: false },
			},
			scales: {
				y: {
					min: 0,
					max: 10,
					ticks: {
						stepSize: 1,
						font: font( 0.875 ),
						callback: ( value ) => ( value > 9 ? null : value ),
					},
					grid: {},
					border: {},
				},
				x: {
					ticks: { font: font( 0.875, 'bold' ) },
					grid: {},
					border: {},
				},
			},
		};
		applyChartColors( options, colors );

		const chart = new window.Chart( canvas, {
			type: 'line',
			data: {
				labels,
				datasets: [
					{
						label: __( 'Soma value', 'numerologia' ),
						data: points,
						borderColor: 'rgba(59, 130, 246, 1)',
						backgroundColor: 'rgba(59, 130, 246, 1)',
						fill: false,
						tension: 0,
						pointRadius: 5,
						pointHoverRadius: 7,
					},
				],
			},
			options,
		} );

		if ( cycle ) {
			const { className, text } = cycleText( cycle );
			panel.appendChild( el( 'div', 'nmr-cycle ' + className, text ) );
		}

		return { chart, options, colors };
	}

	/**
	 * Saves the PDF of one word: the table and the sections that are open
	 * (analysis, chart). Same layout as the prototype.
	 *
	 * @param {Object} parts Word, button and parts of the result.
	 */
	async function savePdf( parts ) {
		const { word, button, tableBox, analysisPanel, chartPanel, chart } = parts;
		const label = button.textContent;
		button.textContent = __( 'Generating PDF…', 'numerologia' );
		button.disabled = true;

		try {
			const doc = new window.jspdf.jsPDF( 'p', 'mm', 'a4' );
			const pageWidth = doc.internal.pageSize.getWidth();
			const pageHeight = doc.internal.pageSize.getHeight();
			const margin = 10;
			const imgWidth = pageWidth * 0.8;
			const x = ( pageWidth - imgWidth ) / 2;
			const heightOf = ( canvas ) => ( canvas.height * imgWidth ) / canvas.width;
			const image = ( canvas ) => canvas.toDataURL( 'image/jpeg', 0.95 );

			const tableCanvas = await ui.capture( tableBox, { scale: 3 } );
			const tableHeight = heightOf( tableCanvas );
			doc.addImage( image( tableCanvas ), 'JPEG', x, margin, imgWidth, tableHeight );
			let y = margin + tableHeight + 10;

			if ( ! analysisPanel.hidden ) {
				await ui.delay( 50 );
				const canvas = await ui.capture( analysisPanel, { scale: 2, backgroundColor: '#ffffff' } );
				const height = heightOf( canvas );
				if ( y + height + margin > pageHeight ) {
					doc.addPage();
					y = margin;
				}
				doc.addImage( image( canvas ), 'JPEG', x, y, imgWidth, height );
				y += height + 10;
			}

			const current = chart();
			if ( ! chartPanel.hidden && current ) {
				await ui.delay( 100 );
				setChartColors( current.chart, current.options, PDF_CHART_COLORS );
				let canvas;
				try {
					canvas = await ui.capture( chartPanel, { scale: 2 } );
				} finally {
					setChartColors( current.chart, current.options, current.colors );
				}
				const height = Math.min( heightOf( canvas ), pageHeight - 2 * margin );
				if ( y + height + margin > pageHeight ) {
					doc.addPage();
					y = margin;
				}
				doc.addImage( image( canvas ), 'JPEG', x, y, imgWidth, height );
			}

			doc.save( 'numerologia_' + word.replace( /\s+/g, '_' ) + '.pdf' );
		} catch ( err ) {
			window.console.error( err );
			window.alert( __( 'An error occurred while generating the PDF. Please try again.', 'numerologia' ) );
		} finally {
			button.textContent = label;
			button.disabled = false;
		}
	}

	/**
	 * Results of one word: table, vowel analysis, chart and PDF button.
	 *
	 * @param {string}      word   Word as typed.
	 * @param {Object[]}    charts Created charts are added here (destroyed on the next calculation).
	 * @param {HTMLElement} like   Button rendered by PHP; new buttons copy its classes.
	 * @return {HTMLElement} Element.
	 */
	function wordResult( word, charts, like ) {
		const result = el( 'div', 'nmr-result' );

		// Heading and table: the first part of the PDF.
		const tableBox = el( 'div', 'nmr-capture' );
		/* translators: %s: name as typed. */
		tableBox.appendChild( el( 'h2', 'nmr-heading', sprintf( __( 'G-NPS calculation table for: %s', 'numerologia' ), word ) ) );
		tableBox.appendChild( gnpsTable( word ) );
		result.appendChild( tableBox );

		// Vowel and consonant analysis, hidden at the start.
		const analysisSection = el( 'div', 'nmr-section' );
		const analysisActions = el( 'div', 'nmr-actions' );
		const analysisButton = ui.button( like );
		const analysisPanel = el( 'div', 'nmr-card' );
		/* translators: %s: name as typed. */
		analysisPanel.appendChild( el( 'h3', 'nmr-subheading', sprintf( __( 'Vowel and consonant analysis for: %s', 'numerologia' ), word ) ) );
		analysisPanel.appendChild( vowelTable( word ) );
		ui.toggle( analysisButton, analysisPanel, {
			show: __( 'Vowel and consonant analysis', 'numerologia' ),
			hide: __( 'Hide vowel and consonant analysis', 'numerologia' ),
		} );
		analysisActions.appendChild( analysisButton );
		analysisSection.append( analysisActions, analysisPanel );
		result.appendChild( analysisSection );

		// Chart and PDF. The PDF button moves below the chart while the chart is shown.
		const chartSection = el( 'div', 'nmr-section' );
		const chartActions = el( 'div', 'nmr-actions' );
		const chartButton = ui.button( like );
		const pdfButton = ui.button( like, __( 'Save PDF', 'numerologia' ) );
		const chartPanel = el( 'div', 'nmr-chart' );
		const pdfBelowChart = el( 'div', 'nmr-actions' );
		pdfBelowChart.hidden = true;
		let chart = null;

		ui.toggle(
			chartButton,
			chartPanel,
			{ show: __( 'Chart', 'numerologia' ), hide: __( 'Hide chart', 'numerologia' ) },
			( shown ) => {
				if ( shown && ! chart ) {
					chart = createChart( word, chartPanel );
					charts.push( chart.chart );
				}
				( shown ? pdfBelowChart : chartActions ).appendChild( pdfButton );
				pdfBelowChart.hidden = ! shown;
			}
		);
		pdfButton.addEventListener( 'click', () =>
			savePdf( { word, button: pdfButton, tableBox, analysisPanel, chartPanel, chart: () => chart } )
		);

		chartActions.append( chartButton, pdfButton );
		chartSection.append( chartActions, chartPanel, pdfBelowChart );
		result.appendChild( chartSection );

		return result;
	}

	/**
	 * Starts one calculator.
	 *
	 * @param {HTMLElement} root The .nmr-calculator element.
	 */
	function init( root ) {
		const form = root.querySelector( '.nmr-form' );
		const input = root.querySelector( '.nmr-input' );
		const submit = form.querySelector( '.nmr-button' );
		const results = root.querySelector( '.nmr-results' );
		const charts = [];

		form.addEventListener( 'submit', ( event ) => {
			event.preventDefault();
			charts.splice( 0 ).forEach( ( chart ) => chart.destroy() );
			results.replaceChildren();

			const { words, error } = core.parseWords( input.value );
			if ( error === 'empty' ) {
				ui.error( results, __( 'Please enter a name.', 'numerologia' ) );
				return;
			}
			if ( error === 'tooMany' ) {
				/* translators: %d: maximum number of names. */
				ui.error( results, sprintf( __( 'Too many names. Maximum %d.', 'numerologia' ), core.MAX_WORDS ) );
				return;
			}
			words.forEach( ( word ) => results.appendChild( wordResult( word, charts, submit ) ) );
		} );
	}

	document.querySelectorAll( '.nmr-calculator' ).forEach( init );
}() );
