<?php
/**
 * G-NPS calculator block: the same markup and files as the [numerologia_kalkulator] shortcode.
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

echo numerologia_render_calculator(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the render function.
