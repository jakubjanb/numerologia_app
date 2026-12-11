<?php
/**
 * Blocks. Each tool is also a block: blocks/<tool>/block.json describes it,
 * and its render.php calls the same render function as the shortcode, which
 * also enqueues the tool's files on the page.
 *
 * In the editor, blocks/editor.js shows a preview of that markup, styled by
 * the plugin stylesheet (editorStyle in block.json).
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Registers the editor script and the blocks of the five tools.
 */
function numerologia_register_blocks() {
	wp_register_script(
		'numerologia-blocks',
		plugins_url( 'blocks/editor.js', NUMEROLOGIA_FILE ),
		array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-server-side-render' ),
		NUMEROLOGIA_VERSION,
		array( 'in_footer' => true )
	);

	$blocks = array( 'calculator', 'pythagorean-square', 'magic-square', 'birth-date', 'knowledge-base' );

	foreach ( $blocks as $block ) {
		register_block_type( NUMEROLOGIA_DIR . 'blocks/' . $block );
	}
}
// Priority 20: after the plugin stylesheet and the text domain (both on
// priority 10), because register_block_type() translates the block.json texts.
add_action( 'init', 'numerologia_register_blocks', 20 );
