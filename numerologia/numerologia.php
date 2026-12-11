<?php
/**
 * Plugin Name:       Numerologia
 * Description:       Numerology tools: G-NPS calculator, Pythagorean square, magic square, birth date analysis and knowledge base.
 * Version:           0.1.0
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       numerologia
 * Domain Path:       /languages
 *
 * @package Numerologia
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'NUMEROLOGIA_VERSION', '0.1.0' );
define( 'NUMEROLOGIA_FILE', __FILE__ );
define( 'NUMEROLOGIA_DIR', plugin_dir_path( __FILE__ ) );

require_once NUMEROLOGIA_DIR . 'includes/assets.php';
require_once NUMEROLOGIA_DIR . 'includes/tools/calculator.php';
require_once NUMEROLOGIA_DIR . 'includes/tools/squares.php';
require_once NUMEROLOGIA_DIR . 'includes/tools/birth-date.php';
require_once NUMEROLOGIA_DIR . 'includes/tools/knowledge-base.php';
require_once NUMEROLOGIA_DIR . 'includes/shortcodes.php';
require_once NUMEROLOGIA_DIR . 'includes/blocks.php';

/**
 * Loads the translations bundled in the languages/ folder.
 */
function numerologia_load_textdomain() {
	load_plugin_textdomain( 'numerologia', false, dirname( plugin_basename( NUMEROLOGIA_FILE ) ) . '/languages' );
}
add_action( 'init', 'numerologia_load_textdomain' );
