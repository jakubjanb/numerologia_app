<?php
/**
 * Pythagorean square block: the same markup and files as the [numerologia_kwadrat_pitagorejski] shortcode.
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

echo numerologia_render_pythagorean_square(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the render function.
