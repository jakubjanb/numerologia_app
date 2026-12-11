<?php
/**
 * Birth date analysis block: the same markup and files as the [numerologia_data_urodzenia] shortcode.
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

echo numerologia_render_birth_date(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the render function.
