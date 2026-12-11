<?php
/**
 * Scripts, styles and data.
 *
 * Everything is registered on every request, but a tool enqueues its files
 * only when it is rendered (numerologia_enqueue_tool()), so pages without a
 * tool load nothing from this plugin.
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the libraries, the calculation core, the shared helpers, the tool
 * scripts and the stylesheet.
 */
function numerologia_register_assets() {
	$url  = plugins_url( 'assets/', NUMEROLOGIA_FILE );
	$args = array(
		'in_footer' => true,
		'strategy'  => 'defer',
	);

	// Libraries. Versions as in assets/vendor/README.md.
	wp_register_script( 'numerologia-chartjs', $url . 'vendor/chartjs/chart.umd.min.js', array(), '4.6.3', $args );
	wp_register_script( 'numerologia-jspdf', $url . 'vendor/jspdf/jspdf.umd.min.js', array(), '2.5.1', $args );
	wp_register_script( 'numerologia-html2canvas', $url . 'vendor/html2canvas/html2canvas.min.js', array(), '1.4.1', $args );

	// Calculations (window.Numerologia.core) and helpers shared by the tools (window.Numerologia.ui).
	wp_register_script( 'numerologia-core', $url . 'js/core/numerology-core.js', array(), NUMEROLOGIA_VERSION, $args );
	wp_register_script( 'numerologia-ui', $url . 'js/tools/ui.js', array(), NUMEROLOGIA_VERSION, $args );

	// Tools. Each one lists only the libraries it needs.
	wp_register_script(
		'numerologia-calculator',
		$url . 'js/tools/calculator.js',
		array( 'wp-i18n', 'numerologia-core', 'numerologia-ui', 'numerologia-chartjs', 'numerologia-jspdf', 'numerologia-html2canvas' ),
		NUMEROLOGIA_VERSION,
		$args
	);
	wp_set_script_translations( 'numerologia-calculator', 'numerologia', NUMEROLOGIA_DIR . 'languages' );

	wp_register_script(
		'numerologia-squares',
		$url . 'js/tools/squares.js',
		array( 'wp-i18n', 'numerologia-core', 'numerologia-ui', 'numerologia-jspdf', 'numerologia-html2canvas' ),
		NUMEROLOGIA_VERSION,
		$args
	);
	wp_set_script_translations( 'numerologia-squares', 'numerologia', NUMEROLOGIA_DIR . 'languages' );

	wp_register_script(
		'numerologia-birth-date',
		$url . 'js/tools/birth-date.js',
		array( 'wp-i18n', 'numerologia-core', 'numerologia-ui' ),
		NUMEROLOGIA_VERSION,
		$args
	);
	wp_set_script_translations( 'numerologia-birth-date', 'numerologia', NUMEROLOGIA_DIR . 'languages' );

	wp_register_style( 'numerologia', $url . 'css/numerologia.css', array(), NUMEROLOGIA_VERSION );
}
add_action( 'init', 'numerologia_register_assets' );

/**
 * Enqueues the stylesheet and the script of one tool (with its dependencies).
 * The first call of a tool that needs them also adds the letter values and
 * special numbers for the calculation core.
 *
 * @param string $handle     Script handle of the tool, e.g. 'numerologia-calculator'.
 * @param bool   $needs_data Whether the tool uses the letter values and special numbers.
 */
function numerologia_enqueue_tool( $handle, $needs_data = true ) {
	static $data_added = false;

	if ( $needs_data && ! $data_added ) {
		wp_add_inline_script( 'numerologia-core', numerologia_data_script(), 'before' );
		$data_added = true;
	}

	wp_enqueue_style( 'numerologia' );
	wp_enqueue_script( $handle );
}

/**
 * Classes of the tool buttons. Block themes style buttons through
 * .wp-element-button. Classic themes style the plain button element; there
 * .wp-element-button would replace the theme's colors with the WordPress
 * defaults (e.g. in Astra). The scripts copy this class from the button
 * rendered by PHP to the buttons they create.
 *
 * @return string Classes.
 */
function numerologia_button_class() {
	return wp_is_block_theme() ? 'nmr-button wp-element-button' : 'nmr-button';
}

/**
 * Script that puts the letter values and special numbers into
 * window.Numerologia.data, so the browser does not need to fetch them.
 *
 * @return string JavaScript code.
 */
function numerologia_data_script() {
	$data = array(
		'letterValues'   => wp_json_file_decode( NUMEROLOGIA_DIR . 'data/letterValues.json' ),
		'specialNumbers' => wp_json_file_decode( NUMEROLOGIA_DIR . 'data/specialNumbers.json' ),
	);

	return 'window.Numerologia = window.Numerologia || {}; window.Numerologia.data = ' . wp_json_encode( $data ) . ';';
}
