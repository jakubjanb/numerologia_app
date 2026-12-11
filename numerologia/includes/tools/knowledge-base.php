<?php
/**
 * Knowledge base: the content of prototype/baza_wiedzy.html as translatable
 * texts. The sections open and close with <details>, so no script is needed.
 * Paragraphs are div elements: spacing is set on the plugin's own elements,
 * because themes set very different margins on p (some none at all).
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Renders the knowledge base and enqueues the stylesheet.
 *
 * @return string HTML.
 */
function numerologia_render_knowledge_base() {
	wp_enqueue_style( 'numerologia' );

	$cycles = array(
		array( __( 'Cycle of Nature', 'numerologia' ), '1 • 2 • 3', __( 'Impulse, relationship, expression.', 'numerologia' ) ),
		array( __( 'Cycle of the Human', 'numerologia' ), '4 • 5 • 6 • 7', __( 'Structure, change, responsibility, reflection.', 'numerologia' ) ),
		array( __( 'Cycle “beyond”', 'numerologia' ), '8 • 9 • 11 • 22', __( 'Influence, universalism, inspiration, fulfilment.', 'numerologia' ) ),
	);

	// Number, positive aspect, middle point, negative aspect.
	$meanings = array(
		array(
			1,
			__( 'Initiative, independence, creativity, pioneering.', 'numerologia' ),
			__( 'Passivity / “dormancy”, limited action.', 'numerologia' ),
			__( 'Egoism, domination, pride, forcing one’s own will.', 'numerologia' ),
		),
		array(
			2,
			__( 'Cooperation, sensitivity, bringing perspectives together.', 'numerologia' ),
			__( 'Submissiveness, lukewarmness, no direction of one’s own.', 'numerologia' ),
			__( 'Excessive criticism, dependence on opinions, posing.', 'numerologia' ),
		),
		array(
			3,
			__( 'Expression, humor, communication, creative action.', 'numerologia' ),
			__( 'Apathy towards beauty/art, chaos and absent-mindedness.', 'numerologia' ),
			__( 'Distraction, hedonism, wasting energy.', 'numerologia' ),
		),
		array(
			4,
			__( 'Work, structure, responsibility, consistency.', 'numerologia' ),
			__( 'A sense of being enslaved, no growth or interests.', 'numerologia' ),
			__( 'Rigidity, excessive control, the “burden” of duties.', 'numerologia' ),
		),
		array(
			5,
			__( 'Change, curiosity, magnetism, seeking experiences.', 'numerologia' ),
			__( 'Routine without purpose or chaos without reflection.', 'numerologia' ),
			__( 'Instability, impulsiveness, manipulation.', 'numerologia' ),
		),
		array(
			6,
			__( 'Care, harmony, family, social responsibility.', 'numerologia' ),
			__( 'Overload of roles, neglecting oneself.', 'numerologia' ),
			__( 'Imposing one’s will, worrying, need for recognition.', 'numerologia' ),
		),
		array(
			7,
			__( 'Reflection, wisdom, self-discipline, depth.', 'numerologia' ),
			__( 'Closed-off emotions, “dreaming without doing”.', 'numerologia' ),
			__( 'Cynicism, isolation, chaotic interests.', 'numerologia' ),
		),
		array(
			8,
			__( 'Effectiveness, management, carrying out plans, influence.', 'numerologia' ),
			__( 'A sense of “bad luck”, no stable ground.', 'numerologia' ),
			__( 'Ruthlessness, abuse, materialism without ethics.', 'numerologia' ),
		),
		array(
			9,
			__( 'Humanitarianism, a broad perspective, empathy.', 'numerologia' ),
			__( 'Giving in to passions and to pressure from others.', 'numerologia' ),
			__( 'Sarcasm, playing interests against each other, destructive ambition.', 'numerologia' ),
		),
		array(
			11,
			__( 'Inspiration, intuition, dynamic ideas, a “spark” for others.', 'numerologia' ),
			__( 'Doubt, dependence, putting off action.', 'numerologia' ),
			__( 'Escape into extremes, self-destruction, lack of ethics.', 'numerologia' ),
		),
		array(
			22,
			__( 'Great achievement, building on a large scale, agency.', 'numerologia' ),
			__( 'Inertia, overload, low mood and energy.', 'numerologia' ),
			__( 'Risk of destruction, abuse and irresponsibility.', 'numerologia' ),
		),
	);

	ob_start();
	?>
	<div class="nmr-tool nmr-knowledge-base">
		<div class="nmr-kb-intro nmr-muted"><?php esc_html_e( 'Collected explanations and summaries of the key concepts.', 'numerologia' ); ?></div>

		<div class="nmr-kb-note">
			<?php
			echo wp_kses(
				__( 'Note: the descriptions below are <strong>an educational adaptation</strong> (paraphrase/summary). If you want to paste verbatim text from a publication, make sure you have the rights to it.', 'numerologia' ),
				array( 'strong' => array() )
			);
			?>
		</div>

		<div class="nmr-kb-sections">
			<details class="nmr-kb-section">
				<summary class="nmr-kb-summary">
					<h2 class="nmr-kb-title"><?php esc_html_e( 'What is numerology?', 'numerologia' ); ?></h2>
					<span class="nmr-kb-description nmr-muted"><?php esc_html_e( 'Introduction: why we calculate numbers and how to understand “vibrations”.', 'numerologia' ); ?></span>
					<span class="nmr-kb-marker" aria-hidden="true">▾</span>
				</summary>
				<div class="nmr-kb-content">
					<div class="nmr-kb-text"><?php esc_html_e( 'Numerology is a system of symbolic interpretation in which numbers are assigned specific qualities (e.g. traits, tendencies, ways of acting). In practice you will often come across the “vibrational” approach: a number is treated as a shorthand description of an energy that can manifest itself in various forms.', 'numerologia' ); ?></div>
					<div class="nmr-kb-text"><?php esc_html_e( 'Keep in mind that most meanings of numbers describe three perspectives: the supportive aspect (positive), difficulties (negative) and the state “in between” (stagnation / inertia).', 'numerologia' ); ?></div>
				</div>
			</details>

			<details class="nmr-kb-section">
				<summary class="nmr-kb-summary">
					<h2 class="nmr-kb-title"><?php esc_html_e( 'The Law of Vibration (poles and the “middle point”)', 'numerologia' ); ?></h2>
					<span class="nmr-kb-description nmr-muted"><?php esc_html_e( 'Why the same number can be “bright”, “dark” and “neutral”.', 'numerologia' ); ?></span>
					<span class="nmr-kb-marker" aria-hidden="true">▾</span>
				</summary>
				<div class="nmr-kb-content">
					<div class="nmr-kb-text"><?php esc_html_e( 'The law of vibration can be understood as a principle of opposites: what manifests itself in one direction has its counterpart on the other side. In the interpretation of numbers this means that a given vibration can reveal itself as a constructive trait or as a hindering extreme.', 'numerologia' ); ?></div>
					<div class="nmr-kb-text"><?php esc_html_e( 'Between the extremes there is also the “point where the pendulum stops” – a state of inertia and stagnation, when the energy goes neither towards growth nor towards destruction. This often shows itself as a lack of initiative, procrastination, being “stuck”.', 'numerologia' ); ?></div>

					<div class="nmr-kb-part">
						<h3 class="nmr-kb-subtitle"><?php esc_html_e( 'Three cycles of numbers', 'numerologia' ); ?></h3>
						<div class="nmr-kb-cycles">
							<?php foreach ( $cycles as $cycle ) : ?>
								<div class="nmr-kb-cycle">
									<div class="nmr-kb-cycle-name nmr-muted"><?php echo esc_html( $cycle[0] ); ?></div>
									<div class="nmr-kb-cycle-numbers"><?php echo esc_html( $cycle[1] ); ?></div>
									<div class="nmr-kb-cycle-text"><?php echo esc_html( $cycle[2] ); ?></div>
								</div>
							<?php endforeach; ?>
						</div>
					</div>
				</div>
			</details>

			<details class="nmr-kb-section">
				<summary class="nmr-kb-summary">
					<h2 class="nmr-kb-title"><?php esc_html_e( 'Meanings of numbers (1–9, 11, 22) — summary', 'numerologia' ); ?></h2>
					<span class="nmr-kb-description nmr-muted"><?php esc_html_e( 'Table: positive / shadow / middle point.', 'numerologia' ); ?></span>
					<span class="nmr-kb-marker" aria-hidden="true">▾</span>
				</summary>
				<div class="nmr-kb-content">
					<div class="nmr-kb-table-wrap">
						<table class="nmr-table nmr-kb-table">
							<thead>
								<tr>
									<th scope="col"><?php esc_html_e( 'Number', 'numerologia' ); ?></th>
									<th scope="col" class="nmr-kb-positive"><?php esc_html_e( 'Positive aspect (examples)', 'numerologia' ); ?></th>
									<th scope="col" class="nmr-kb-middle"><?php esc_html_e( 'Middle point', 'numerologia' ); ?></th>
									<th scope="col" class="nmr-kb-negative"><?php esc_html_e( 'Negative aspect (examples)', 'numerologia' ); ?></th>
								</tr>
							</thead>
							<tbody>
								<?php foreach ( $meanings as $row ) : ?>
									<tr>
										<td class="nmr-kb-number"><?php echo esc_html( $row[0] ); ?></td>
										<td class="nmr-kb-positive"><?php echo esc_html( $row[1] ); ?></td>
										<td class="nmr-kb-middle"><?php echo esc_html( $row[2] ); ?></td>
										<td class="nmr-kb-negative"><?php echo esc_html( $row[3] ); ?></td>
									</tr>
								<?php endforeach; ?>
							</tbody>
						</table>
					</div>
					<div class="nmr-kb-small nmr-muted"><?php esc_html_e( 'This summary is educational — interpretations are conventional and depend on the school of numerology.', 'numerologia' ); ?></div>
				</div>
			</details>
		</div>

		<div class="nmr-kb-footer">
			<div class="nmr-kb-footer-title"><?php esc_html_e( 'Sources / authorship', 'numerologia' ); ?></div>
			<div class="nmr-muted"><?php esc_html_e( 'If you add quotations, respect copyright and cite your sources.', 'numerologia' ); ?></div>
		</div>
	</div>
	<?php
	return ob_get_clean();
}
