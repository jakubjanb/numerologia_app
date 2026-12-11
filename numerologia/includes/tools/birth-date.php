<?php
/**
 * Birth date analysis: form markup. The chart and the life cycles are built
 * in the browser by assets/js/tools/birth-date.js, which also replaces the
 * date field with day / month / year lists where needed.
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Renders the birth date form and enqueues its files.
 *
 * The date field has no name attribute: dates are never sent to the server,
 * even when the form is submitted before the script has loaded. The form has
 * novalidate, as the prototype had no form validation: the script checks the
 * date itself, and a date after the max attribute is still analyzed.
 *
 * @return string HTML.
 */
function numerologia_render_birth_date() {
	// The analysis needs no letter values.
	numerologia_enqueue_tool( 'numerologia-birth-date', false );

	$input_id = wp_unique_id( 'nmr-birth-date-' );
	$error_id = wp_unique_id( 'nmr-birth-date-error-' );

	ob_start();
	?>
	<div class="nmr-tool nmr-birth-date">
		<form class="nmr-form" novalidate>
			<label class="nmr-label" for="<?php echo esc_attr( $input_id ); ?>"><?php esc_html_e( 'Enter your date of birth:', 'numerologia' ); ?></label>
			<input class="nmr-input nmr-date-input" type="date" id="<?php echo esc_attr( $input_id ); ?>" max="9999-12-31" aria-describedby="<?php echo esc_attr( $error_id ); ?>">
			<div class="nmr-date-error" id="<?php echo esc_attr( $error_id ); ?>"></div>
			<div class="nmr-actions">
				<button type="submit" class="<?php echo esc_attr( numerologia_button_class() ); ?>"><?php esc_html_e( 'Analyze', 'numerologia' ); ?></button>
			</div>
		</form>
		<div class="nmr-results"></div>
	</div>
	<?php
	return ob_get_clean();
}
