/**
 * Numerologia: the tool blocks in the block editor.
 *
 * Title, icon, description and keywords of each block come from its
 * block.json through PHP. The editor shows a preview of the markup rendered
 * by the server (the same as on the page). The preview is inert: the tools
 * run only on the page, not in the editor.
 *
 * @package Numerologia
 */

( function () {
	'use strict';

	const { registerBlockType } = window.wp.blocks;
	const { createElement: el } = window.wp.element;
	const { useBlockProps } = window.wp.blockEditor;
	const { Disabled } = window.wp.components;
	const ServerSideRender = window.wp.serverSideRender;

	const BLOCKS = [ 'calculator', 'pythagorean-square', 'magic-square', 'birth-date', 'knowledge-base' ];

	function Edit( { name } ) {
		return el( 'div', useBlockProps(), el( Disabled, null, el( ServerSideRender, { block: name } ) ) );
	}

	BLOCKS.forEach( ( block ) => registerBlockType( 'numerologia/' + block, { edit: Edit } ) );
}() );
