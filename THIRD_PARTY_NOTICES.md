# Third-party notices

PanelPress includes the following components, unmodified. Their full licence texts are in `vendor/licenses/` and `fonts/`.

| Component | Version | Used for | Licence | File |
|---|---|---|---|---|
| [jsPDF](https://github.com/parallax/jsPDF) | 2.5.1 | PDF export | MIT | `vendor/jspdf.umd.min.js` · `vendor/licenses/jsPDF-LICENSE.txt` |
| [fflate](https://github.com/101arrowz/fflate), bundled in jsPDF | 0.4.x | PDF compression | MIT | `vendor/licenses/fflate-LICENSE.txt` |
| [svg2pdf.js](https://github.com/yWorks/svg2pdf.js) | 2.2.3 | SVG panels kept as vectors in PDF export | MIT | `vendor/svg2pdf.umd.min.js` · `vendor/licenses/svg2pdf-LICENSE.txt` |
| [UTIF.js](https://github.com/photopea/UTIF.js) | 3.1.0 | Reading TIFF, including 16-bit microscopy images | MIT | `vendor/UTIF.js` · `vendor/licenses/UTIF-LICENSE.txt` |
| [pako](https://github.com/nodeca/pako) | 1.0.11 | Deflate-compressed TIFF | MIT | `vendor/pako_inflate.min.js` · `vendor/licenses/pako-LICENSE.txt` |
| [PptxGenJS](https://github.com/gitbrent/PptxGenJS) | 3.12.0 | PowerPoint export | MIT | `vendor/pptxgen.bundle.js` · `vendor/licenses/PptxGenJS-LICENSE.txt` |
| [JSZip](https://github.com/Stuk/jszip), bundled in PptxGenJS | 3.10.x | PowerPoint export | MIT (dual MIT/GPLv3, used under MIT) | `vendor/licenses/JSZip-LICENSE.md` |
| [Liberation Fonts](https://github.com/liberationfonts) | 2.x | Fonts embedded in PDF exports | SIL Open Font License 1.1 | `fonts/*.ttf` · `fonts/OFL-Liberation.txt` |

Fonts picked in the app that are not installed on the computer are loaded from [Google Fonts](https://fonts.google.com), each under its own open licence (mostly SIL OFL 1.1 or Apache 2.0). They are requested only when you choose them.

Colour palettes: the "Nature Reviews" swatches are approximate values sampled from the Nature Reviews artwork guide. The Okabe-Ito palette comes from Okabe & Ito (2008), *Color Universal Design*.
