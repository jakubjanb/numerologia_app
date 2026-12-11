<?php
/**
 * Shortcodes. Each one calls the render function of its tool, which the
 * blocks also use (blocks/<tool>/render.php).
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the shortcodes. The tools have no attributes, so the shortcodes
 * ignore any that are given.
 */
function numerologia_register_shortcodes() {
	add_shortcode( 'numerologia_kalkulator', 'numerologia_render_calculator' );
	add_shortcode( 'numerologia_kwadrat_pitagorejski', 'numerologia_render_pythagorean_square' );
	add_shortcode( 'numerologia_kwadrat_magiczny', 'numerologia_render_magic_square' );
	add_shortcode( 'numerologia_data_urodzenia', 'numerologia_render_birth_date' );
	add_shortcode( 'numerologia_baza_wiedzy', 'numerologia_render_knowledge_base' );
}
add_action( 'init', 'numerologia_register_shortcodes' );
