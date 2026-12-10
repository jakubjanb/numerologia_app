<?php
/**
 * Pythagorean square and magic square: form markup. Both squares share this
 * markup and assets/js/tools/squares.js, which builds the results in the
 * browser; they differ only in their type.
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Renders the form of one square and enqueues its files.
 *
 * The input has no name attribute: words are never sent to the server, even
 * when the form is submitted before the script has loaded.
 *
 * @param string $type 'pythagorean' or 'magic'.
 * @return string HTML.
 */
function numerologia_render_square( $type ) {
	if ( ! in_array( $type, array( 'pythagorean', 'magic' ), true ) ) {
		$type = 'pythagorean';
	}

	numerologia_enqueue_tool( 'numerologia-squares' );

	$input_id = wp_unique_id( 'nmr-square-' );

	ob_start();
	?>
	<div class="nmr-tool nmr-squares" data-type="<?php echo esc_attr( $type ); ?>">
		<form class="nmr-form">
			<label class="nmr-label" for="<?php echo esc_attr( $input_id ); ?>"><?php esc_html_e( 'Enter text', 'numerologia' ); ?></label>
			<?php if ( 'magic' === $type ) : ?>
				<?php /* translators: Example name shown in the empty input field of the magic square. */ ?>
				<input class="nmr-input" type="text" id="<?php echo esc_attr( $input_id ); ?>" placeholder="<?php esc_attr_e( 'e.g. Anna Nowak', 'numerologia' ); ?>" autocomplete="off" spellcheck="false">
			<?php else : ?>
				<?php /* translators: Example name shown in the empty input field of the Pythagorean square. */ ?>
				<input class="nmr-input" type="text" id="<?php echo esc_attr( $input_id ); ?>" placeholder="<?php esc_attr_e( 'e.g. Jan Kowalski', 'numerologia' ); ?>" autocomplete="off" spellcheck="false">
			<?php endif; ?>
			<div class="nmr-actions">
				<button type="submit" class="<?php echo esc_attr( numerologia_button_class() ); ?>"><?php esc_html_e( 'Generate squares', 'numerologia' ); ?></button>
			</div>
		</form>
		<div class="nmr-results"></div>
	</div>
	<?php
	return ob_get_clean();
}

/**
 * Renders the Pythagorean square.
 *
 * @return string HTML.
 */
function numerologia_render_pythagorean_square() {
	return numerologia_render_square( 'pythagorean' );
}

/**
 * Renders the magic square.
 *
 * @return string HTML.
 */
function numerologia_render_magic_square() {
	return numerologia_render_square( 'magic' );
}
