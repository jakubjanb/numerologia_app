<?php
/**
 * G-NPS calculator: form markup. The results are built in the browser by
 * assets/js/tools/calculator.js.
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Renders the calculator form and enqueues its files.
 *
 * The input has no name attribute: names are never sent to the server, even
 * when the form is submitted before the script has loaded.
 *
 * @return string HTML.
 */
function numerologia_render_calculator() {
	numerologia_enqueue_tool( 'numerologia-calculator' );

	$input_id = wp_unique_id( 'nmr-calculator-' );

	ob_start();
	?>
	<div class="nmr-tool nmr-calculator">
		<form class="nmr-form">
			<label class="nmr-label" for="<?php echo esc_attr( $input_id ); ?>"><?php esc_html_e( 'Enter a name or names', 'numerologia' ); ?></label>
			<?php /* translators: Example names shown in the empty input field. */ ?>
			<input class="nmr-input" type="text" id="<?php echo esc_attr( $input_id ); ?>" placeholder="<?php esc_attr_e( 'e.g. Jan Dawid Kowalski', 'numerologia' ); ?>" autocomplete="off" spellcheck="false">
			<div class="nmr-actions">
				<button type="submit" class="<?php echo esc_attr( numerologia_button_class() ); ?>"><?php esc_html_e( 'Calculate', 'numerologia' ); ?></button>
			</div>
		</form>
		<div class="nmr-results"></div>
	</div>
	<?php
	return ob_get_clean();
}
