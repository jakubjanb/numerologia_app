/**
 * Numerologia: helpers shared by the tool interfaces.
 *
 * Available as window.Numerologia.ui. This file has no texts to translate and
 * no library dependencies: each tool lists the libraries it needs.
 *
 * @package Numerologia
 */

( function () {
	'use strict';

	let lastId = 0;

	/**
	 * Creates an element. Text is set with textContent, never as HTML.
	 *
	 * @param {string} tag         Tag name.
	 * @param {string} [className] Classes.
	 * @param {*}      [text]      Text content.
	 * @return {HTMLElement} Element.
	 */
	function el( tag, className, text ) {
		const node = document.createElement( tag );
		if ( className ) {
			node.className = className;
		}
		if ( text !== undefined && text !== null ) {
			node.textContent = String( text );
		}
		return node;
	}

	/**
	 * Button styled by the theme. It gets the classes of the button rendered by
	 * PHP (numerologia_button_class()), so it looks the same.
	 *
	 * @param {HTMLElement} like   Button rendered by PHP.
	 * @param {string}      [text] Text.
	 * @return {HTMLButtonElement} Button.
	 */
	function button( like, text ) {
		const node = el( 'button', like.className, text );
		node.type = 'button';
		return node;
	}

	/**
	 * Id that is unique on the page, for aria-controls and similar links.
	 * Never built from user input.
	 *
	 * @param {string} prefix Prefix.
	 * @return {string} Id.
	 */
	function uniqueId( prefix ) {
		lastId += 1;
		return prefix + lastId;
	}

	/**
	 * Connects a button with a panel that it shows and hides. Keeps the hidden
	 * attribute, the button text, aria-expanded and aria-controls in sync.
	 * The panel starts hidden.
	 *
	 * @param {HTMLButtonElement}            btn        Button.
	 * @param {HTMLElement}                  panel      Panel.
	 * @param {{show: string, hide: string}} labels     Button text while the panel is hidden / shown.
	 * @param {Function}                     [onToggle] Called with true after showing, false after hiding.
	 */
	function toggle( btn, panel, labels, onToggle ) {
		panel.id = uniqueId( 'nmr-panel-' );
		panel.hidden = true;
		btn.textContent = labels.show;
		btn.setAttribute( 'aria-controls', panel.id );
		btn.setAttribute( 'aria-expanded', 'false' );
		btn.addEventListener( 'click', () => {
			const show = panel.hidden;
			panel.hidden = ! show;
			btn.textContent = show ? labels.hide : labels.show;
			btn.setAttribute( 'aria-expanded', String( show ) );
			if ( onToggle ) {
				onToggle( show );
			}
		} );
	}

	/**
	 * Shows an error message in the results area.
	 *
	 * @param {HTMLElement} container Results area.
	 * @param {string}      text      Message.
	 */
	function error( container, text ) {
		const message = el( 'p', 'nmr-message nmr-red', text );
		message.setAttribute( 'role', 'alert' );
		container.appendChild( message );
	}

	/**
	 * Waits.
	 *
	 * @param {number} ms Milliseconds.
	 * @return {Promise<void>} Promise.
	 */
	function delay( ms ) {
		return new Promise( ( resolve ) => setTimeout( resolve, ms ) );
	}

	/**
	 * Picture of an element for a PDF, made with html2canvas.
	 *
	 * html2canvas draws a copy of the page. The copy of the element gets the
	 * class nmr-pdf, which switches it to fixed light colors (numerologia.css):
	 * the PDF looks the same on every theme, also a dark one, and html2canvas
	 * 1.4.1 does not have to read color-mix(), which it cannot parse.
	 *
	 * @param {HTMLElement} element   Element.
	 * @param {Object}      [options] html2canvas options, e.g. {scale: 3}.
	 * @return {Promise<HTMLCanvasElement>} Picture.
	 */
	function capture( element, options ) {
		return window.html2canvas(
			element,
			Object.assign( { logging: false, useCORS: true }, options, {
				onclone( doc, clone ) {
					clone.classList.add( 'nmr-pdf' );
				},
			} )
		);
	}

	window.Numerologia = window.Numerologia || {};
	window.Numerologia.ui = { el, button, uniqueId, toggle, error, delay, capture };
}() );
