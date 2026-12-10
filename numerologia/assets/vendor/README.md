# Third-party libraries

Bundled with the plugin instead of being loaded from a CDN. The files are unmodified copies of the npm packages (`dist/` and the license file). Each folder holds one library and its license.

| Folder | Library | Version | License | File from the npm package |
|---|---|---|---|---|
| `chartjs/` | [Chart.js](https://www.chartjs.org) | 4.6.3 | MIT | `chart.js@4.6.3/dist/chart.umd.min.js` |
| `jspdf/` | [jsPDF](https://github.com/parallax/jsPDF) | 2.5.1 | MIT | `jspdf@2.5.1/dist/jspdf.umd.min.js` |
| `html2canvas/` | [html2canvas](https://html2canvas.hertzen.com) | 1.4.1 | MIT | `html2canvas@1.4.1/dist/html2canvas.min.js` |

jsPDF and html2canvas are pinned to the versions used by the prototype. Chart.js is the latest 4.x release at the time of bundling (2026-12-10).

The version numbers are also set in `includes/assets.php` (script versions). Update both places together.

To update a library: `npm pack <package>@<version>`, unpack the archive and copy the file and the license listed above.
