// Builds slides/charts-2025-2026-one-slide.pptx: the three 2025 vs 2026 charts on a single slide.
// Run: NODE_PATH=<folder with pptxgenjs and jszip>/node_modules node charts-2025-2026-one-slide.js <out.pptx> <pptx skill dir>
const pptxgen = require('pptxgenjs');
const OUT = process.argv[2], SKILL = process.argv[3];
const { applyTheme } = require(SKILL + '/scripts/apply_theme.js');
const D = require('./charts-data.js');
const H = D.THEME.colors, SERIES = [H.accent2, H.accent1];      // 2025 grey, 2026 red

const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
pres.title = '2025 vs 2026';
const C = pres.SchemeColor;
pres.defineSlideMaster({ title: 'Title only', background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.3, w: 12.33, h: 0.6, fontSize: 32, bold: true, color: C.text1, align: 'left', valign: 'top', margin: 0 }, text: 'Title' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.5, y: 0.9, w: 10.3, h: 0.4, fontSize: 16, color: C.text2, align: 'left', valign: 'top', margin: 0 }, text: 'Key message' } },
  ],
  slideNumber: { x: 12.33, y: 7.05, w: 0.5, h: 0.25, fontSize: 10, color: C.text2, align: 'right' },
});
pres.addSection({ title: '2025 vs 2026' });
const s = pres.addSlide({ masterName: 'Title only', sectionTitle: '2025 vs 2026' });
const txt = (t, o) => s.addText(t, Object.assign({ isTextBox: true, margin: 0, valign: 'top', fontFace: 'Arial' }, o));

const last26 = D.CUM26[D.CUM26.length - 1], same25 = D.CUM25[D.CUM26.length - 1], diff = same25 - last26;
s.addText('2025 vs 2026', { placeholder: 'title' });
s.addText(`To end-${D.toMonth}, 2026 stands at ${last26}, ${diff === 0 ? 'level with' : (Math.abs(diff) === 1 ? 'one' : Math.abs(diff)) + (diff > 0 ? ' below' : ' above')} 2025 at the same point; ${D.Q26[0]} of the ${last26} came in Q1`, { placeholder: 'body' });

// One legend for all three charts
const LX = 11.35, LY = 0.98;
[['2025', C.accent2], ['2026', C.accent1]].forEach(([n, col], i) => {
  s.addShape(pres.shapes.RECTANGLE, { x: LX + i * 0.78, y: LY + 0.06, w: 0.16, h: 0.16, fill: { color: col }, line: { type: 'none' }, objectName: `Legend ${n}` });
  txt(n, { x: LX + i * 0.78 + 0.22, y: LY, w: 0.55, h: 0.28, fontSize: 14, color: C.text1, valign: 'middle' });
});

// Shared chart styling
const AX = { catAxisLabelColor: H.dk2, valAxisLabelColor: H.dk2, catAxisLabelFontSize: 11, valAxisLabelFontSize: 11,
  catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', catAxisLineShow: true, catAxisLineColor: 'BFBFBF',
  showLegend: false, chartColors: SERIES };
const VALS = { showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 11, dataLabelFontFace: '+mn-lt', dataLabelColor: H.dk2,
  dataLabelFormatCode: '0', valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' } };
const head = (t, x, y, w) => txt(t, { x, y, w, h: 0.3, fontSize: 14, bold: true, color: C.text1, objectName: `${t} heading` });

const LXc = 0.5, LW = 6.55, RXc = 7.45, RW = 12.83 - 7.45;
// Left top: cumulative line
head('Year to date (cumulative)', LXc, 1.55, LW);
s.addText([
  { text: '2025 full year ', options: { color: C.text2 } }, { text: String(D.CUM25[11]), options: { bold: true, color: C.accent4 } },
  { text: `   2026 to ${D.MONTHS[D.CUM26.length - 1]} `, options: { color: C.text2 } }, { text: String(last26), options: { bold: true, color: C.accent1 } },
], { isTextBox: true, margin: 0, x: LXc + 2.9, y: 1.55, w: LW - 2.9, h: 0.3, fontSize: 14, align: 'right', valign: 'top', fontFace: 'Arial', objectName: 'Year to date figures' });
s.addChart(pres.charts.LINE, [{ name: '2025', labels: D.MONTHS, values: D.CUM25 }, { name: '2026', labels: D.MONTHS, values: D.CUM26 }],
  Object.assign({ x: LXc, y: 1.85, w: LW, h: 2.6, objectName: 'Cumulative line', lineSize: 2.25, lineDataSymbol: 'circle', lineDataSymbolSize: 5,
    valAxisMinVal: 0, valAxisMaxVal: 20, valAxisMajorUnit: 5, valAxisLineShow: false, valGridLine: { color: 'E6E6E6', size: 0.75 },
    catGridLine: { style: 'none' }, displayBlanksAs: 'gap' }, AX));
// Left bottom: by quarter
head('By quarter', LXc, 4.6, LW);
const QL = ['Q1', 'Q2', 'Q3', 'Q4 (2026 to Nov)'];
s.addChart(pres.charts.BAR, [{ name: '2025', labels: QL, values: D.Q25 }, { name: '2026', labels: QL, values: D.Q26 }],
  Object.assign({ x: LXc, y: 4.9, w: LW, h: 2.05, objectName: 'Quarterly columns', barDir: 'col', barGrouping: 'clustered',
    barGapWidthPct: 80, valAxisMinVal: 0, valAxisMaxVal: 8.5 }, AX, VALS));
// Right: by category
head('By category', RXc, 1.55, RW);
s.addChart(pres.charts.BAR, [{ name: '2025', labels: D.CATS, values: D.BAR25 }, { name: '2026', labels: D.CATS, values: D.BAR26 }],
  Object.assign({ x: RXc, y: 1.85, w: RW, h: 5.1, objectName: 'Category bars', barDir: 'bar', barGrouping: 'clustered',
    catAxisOrientation: 'maxMin', barGapWidthPct: 55, valAxisMinVal: 0, valAxisMaxVal: 3.4 }, AX, VALS));

txt(`2026 to end-${D.toMonth}; Q4 2026 covers October and November, December pending. Category names are placeholders. Source: lorem ipsum.`,
  { x: 0.5, y: 7.06, w: 11.7, h: 0.22, fontSize: 10, color: C.text2, objectName: 'Footnote' });
s.addNotes(`Cumulative by month. 2025: ${D.CUM25.join(', ')}. 2026: ${D.CUM26.join(', ')}.\n` +
  `By quarter (new items, from the cumulative series). 2025: ${D.Q25.join(', ')}. 2026: ${D.Q26.join(', ')} (Q4 = October–November).\n` +
  `By category: ${D.CATS.map((c, i) => `${c} ${D.BAR25[i]} v ${D.BAR26[i]}`).join('; ')}.\nCheck: ${D.NOTE_CHECKS}`);

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, D.THEME)).then(() => require('./fix-chart-zeros.js')(OUT)).then(n => console.log('zeros restored', n)).then(() => console.log('ok', OUT));
