<?php
/**
 * Knowledge base block: the same markup and files as the [numerologia_baza_wiedzy] shortcode.
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

echo numerologia_render_knowledge_base(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Escaped in the render function.
