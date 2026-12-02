# PanelPress

**Multi-panel scientific figures at the exact size your journal asks for, in your browser.**

👉 **Open the app: https://dotstefano.github.io/Panelpress/**

![PanelPress: three panels laid out at Nature's two-column width](docs/screenshot.png)

PanelPress puts your plots (PNG, JPG, SVG) into a multi-panel figure: A, B, C labels, journal widths, captions, borders and colours. It then exports the figure as PNG, PDF, TIFF, PowerPoint or LaTeX. Everything runs locally: **your images never leave your computer**. There is no server, no account and no tracking. After the first visit it also works offline and can be installed as an app.

*[Versión en español más abajo](#español).*

## Features

| | |
|---|---|
| **Journal sizes** | Nature, Cell Press, Science, PLOS and Elsevier column widths and maximum heights, each linked to its source, or a custom size. A page preview (A4, US Letter, Oficio, Legal, A5) shows the figure in a one- or two-column layout. |
| **Layouts** | Ten templates and a free layout. In the free layout you drag and resize panels with smart guides, grid snapping, align and distribute. |
| **Images** | Drag files from a folder onto a panel, reorder by dragging, crop or zoom inside a panel. Opens 8- and 16-bit TIFF and reads the pixel size from ImageJ or OME metadata. Annotate microscopy with calibrated scale bars, arrows, text and magnified insets, and blots with lane labels and molecular-weight markers. Remove the background of plots (automatically or with an eyedropper); experimental images are protected by an image-integrity warning. |
| **Text** | Panel labels (A, a, (A), 1… or custom), the figure number ("Figure 1.", "Fig. 2:", "Table 3 \|"…) styled separately from the legend text, and per-panel captions. About 90 fonts, with bold, italic and colour. |
| **Style** | Figure and panel backgrounds, suggested palettes (Nature Reviews, Okabe-Ito) or your own, and borders (solid, dashed, dotted, double; square or rounded) around the figure or each image. |
| **Quality check** | Real resolution of every panel at print size, minimum text size, line widths and JPEG warnings. A colour-blindness preview, and a loupe that shows the export pixel for pixel. |
| **Export** | PNG with dpi metadata. PDF with vector text, embedded fonts, and SVG plots kept as vectors. Uncompressed TIFF. Editable PowerPoint. LaTeX zip with a TikZ figure and a Beamer slide. |
| **Projects** | Undo and redo. Work is saved automatically in the browser (IndexedDB, room for large images), and a project file (`.json`, images included) moves it to another computer. |

## Use

1. Choose the journal and width under **Layout**.
2. Drag your plots from a folder onto the figure. Drop them on a panel to place them there, or anywhere to fill the empty panels.
3. Adjust the labels and captions under **Text**. Switch to **All options** for fonts, colours, borders and backgrounds.
4. Open **Quality check** under the figure, then export.

**Tip for R users:** export each plot at its final printed size so text and lines keep the right weight. Save it as SVG to keep it vector in the PDF. For example:

```r
ggsave("panel_a.svg", width = 89, height = 60, units = "mm")   # vector
ggsave("panel_b.png", width = 89, height = 60, units = "mm", dpi = 300, bg = "transparent")
```

## Run it yourself

PanelPress is a static site with no build step. Clone the repo and serve the folder:

```bash
git clone https://github.com/DotStefano/Panelpress.git
cd Panelpress
python3 -m http.server 8000   # then open http://localhost:8000
```

```
index.html            page
css/app.css           styles
js/app.js             the whole app
sw.js                 offline cache
vendor/               jsPDF (PDF) and PptxGenJS (PowerPoint)
fonts/                Liberation fonts, embedded in PDF exports
```

Journal sizes were checked in December 2026. Journals change their rules, so confirm them in the author instructions before submitting. Corrections are welcome as [issues](https://github.com/DotStefano/Panelpress/issues).

## Licence

MIT © 2026 Stefano Simonetti Macaya. Third-party components are listed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

---

## Español

**Figuras científicas de varios paneles al tamaño exacto que pide tu revista, en el navegador.**

👉 **Abrir la aplicación: https://dotstefano.github.io/Panelpress/**

PanelPress reúne tus gráficos (PNG, JPG, SVG) en una figura de varios paneles, con letras A, B, C, anchos de revista, leyendas, bordes y colores. Luego la exporta en PNG, PDF, TIFF, PowerPoint o LaTeX. Todo ocurre en tu equipo: **las imágenes no salen de tu ordenador**. No hay servidor, cuenta ni seguimiento. Después de la primera visita funciona sin conexión y se puede instalar como aplicación.

**Cómo se usa**

1. En **Layout**, elige la revista y el ancho.
2. Arrastra tus gráficos desde una carpeta sobre la figura: sobre un panel para colocarlos ahí, o en cualquier sitio para rellenar los vacíos.
3. En **Text**, ajusta las letras y las leyendas. Con **All options** aparecen fuentes, colores, bordes y fondos.
4. Revisa **Quality check** bajo la figura y exporta.

**Funciones principales**

- **Tamaños de revista:** Nature, Cell, Science, PLOS y Elsevier, con su fuente, y vista en hoja A4, Carta u Oficio.
- **Disposición:** plantillas o disposición libre con guías de alineación, cuadrícula y reglas.
- **Imágenes:** recortar o hacer zoom dentro del panel, y quitar el fondo con un cuentagotas.
- **Texto:** el número de figura ("Figura 1.") con estilo propio, separado del texto de la leyenda, y unas 90 fuentes.
- **Calidad:** revisión de nitidez real de cada panel, simulación de daltonismo y lupa a tamaño de impresión.
- **Exportación:** PNG, PDF con fuentes incrustadas, TIFF, PowerPoint editable y LaTeX (TikZ y Beamer).
- **Proyectos:** se guardan en un archivo `.json` para seguir en otro equipo.

**Licencia:** MIT © 2026 Stefano Simonetti Macaya.
