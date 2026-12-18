// Builds slides/charts-2025-2026.pptx: three minimal charts in the Santander markets slide style.
// Run: NODE_PATH=<folder with pptxgenjs and jszip>/node_modules node charts-2025-2026.js <out.pptx> <pptx skill dir>
const pptxgen = require('pptxgenjs');
const OUT = process.argv[2], SKILL = process.argv[3];
const { applyTheme } = require(SKILL + '/scripts/apply_theme.js');

// ---- Data (as supplied by the desk) ----
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CUM25 = [1, 2, 3, 4, 4, 6, 8, 9, 11, 13, 14, 17];
const CUM26 = [3, 4, 7, 7, 7, 8, 10, 10, 12, 13, 13];          // to end-November; December pending
const CATS = Array.from({ length: 11 }, (_, i) => `Category ${i + 1}`);
const BAR25 = [0, 0, 3, 1, 2, 0, 1, 1, 2, 1, 3];
const BAR26 = [1, 3, 2, 1, 1, 1, 1, 1, 1, 1, 0];                 // Category 8 (2026) not supplied: 1 assumed, see notes
const q = (c, last) => [c[2], c[5] - c[2], c[8] - c[5], c[last] - c[8]];
const Q25 = q(CUM25, 11), Q26 = q(CUM26, CUM26.length - 1);
const QL = ['Q1', 'Q2', 'Q3', 'Q4 (2026 to end-Nov)'];

// ---- Theme and layout (same as the Santander markets slide) ----
const THEME = { name: 'Risk Monitor', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: '262626', lt1: 'FFFFFF', dk2: '595959', lt2: 'F2F2F2', accent1: 'EC0000', accent2: 'B3B3B3',
    accent3: 'D6D6D6', accent4: '7A7A7A', accent5: '990000', accent6: '404040', hlink: 'EC0000', folHlink: '7A7A7A' } };
const H = THEME.colors, SERIES = [H.accent2, H.accent1];      // 2025 grey, 2026 red
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.theme = { headFontFace: 'Arial', bodyFontFace: 'Arial' };
pres.title = '2025 vs 2026';
const C = pres.SchemeColor;
pres.defineSlideMaster({ title: 'Title only', background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: 'title', type: 'title', x: 0.5, y: 0.3, w: 12.33, h: 0.6, fontSize: 32, bold: true, color: C.text1, align: 'left', valign: 'top', margin: 0 }, text: 'Title' } },
    { placeholder: { options: { name: 'body', type: 'body', x: 0.5, y: 0.9, w: 12.33, h: 0.4, fontSize: 16, color: C.text2, align: 'left', valign: 'top', margin: 0 }, text: 'Key message' } },
  ],
  slideNumber: { x: 12.33, y: 7.05, w: 0.5, h: 0.25, fontSize: 10, color: C.text2, align: 'right' },
});
const txt = (s, t, o) => s.addText(t, Object.assign({ isTextBox: true, margin: 0, valign: 'top', fontFace: 'Arial' }, o));
const foot = (s, t) => txt(s, t, { x: 0.5, y: 7.06, w: 11.7, h: 0.22, fontSize: 10, color: C.text2, objectName: 'Footnote' });
const AX = { catAxisLabelColor: H.dk2, valAxisLabelColor: H.dk2, catAxisLabelFontSize: 12, valAxisLabelFontSize: 12,
  catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', catAxisLineShow: true, catAxisLineColor: 'BFBFBF',
  showLegend: true, legendPos: 't', legendFontSize: 12, legendFontFace: '+mn-lt', legendColor: H.dk1, chartColors: SERIES };
const VALS = { showValue: true, dataLabelPosition: 'outEnd', dataLabelFontSize: 12, dataLabelFontFace: '+mn-lt', dataLabelColor: H.dk2,
  dataLabelFormatCode: '0', valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' } };
pres.addSection({ title: '2025 vs 2026' });
const slide = () => pres.addSlide({ masterName: 'Title only', sectionTitle: '2025 vs 2026' });

// ---- 1. Cumulative line ----
let s = slide();
s.addText('Year to date: 2025 vs 2026', { placeholder: 'title' });
const n26 = CUM26.length, last26 = CUM26[n26 - 1], same25 = CUM25[n26 - 1], diff = same25 - last26;
s.addText(`To end-${['January','February','March','April','May','June','July','August','September','October','November'][n26 - 1]}, 2026 stands at ${last26}, ${diff === 0 ? 'level with' : Math.abs(diff) + (diff > 0 ? ' below' : ' above')} 2025 at the same point; 2025 closed at ${CUM25[11]}`, { placeholder: 'body' });
s.addChart(pres.charts.LINE, [{ name: '2025', labels: MONTHS, values: CUM25 }, { name: '2026', labels: MONTHS, values: CUM26 }],
  Object.assign({ x: 0.5, y: 1.5, w: 8.9, h: 5.35, objectName: 'Cumulative line', lineSize: 2.5, lineDataSymbol: 'circle', lineDataSymbolSize: 6,
    valAxisMinVal: 0, valAxisMaxVal: 20, valAxisMajorUnit: 5, valAxisLineShow: false, valGridLine: { color: 'E6E6E6', size: 0.75 },
    catGridLine: { style: 'none' }, displayBlanksAs: 'gap' }, AX));
const stat = (y, label, value, color) => {
  txt(s, label, { x: 9.8, y, w: 3.03, h: 0.28, fontSize: 14, color: C.text2 });
  txt(s, String(value), { x: 9.8, y: y + 0.28, w: 3.03, h: 0.9, fontSize: 54, bold: true, color, valign: 'middle' });
};
stat(1.7, '2026 to end-November', last26, C.accent1);
stat(3.05, '2025 to end-November', same25, C.accent4);
stat(4.4, '2025 full year', CUM25[11], C.accent4);
txt(s, 'December 2026 figure pending', { x: 9.8, y: 5.75, w: 3.03, h: 0.28, fontSize: 14, italic: true, color: C.text2 });
foot(s, 'Cumulative count by month. Source: lorem ipsum.');
s.addNotes('Monthly cumulative figures as supplied. 2025: ' + CUM25.join(', ') + '. 2026 (Jan–Nov): ' + CUM26.join(', ') + '. December 2026 to be added when final.');

// ---- 2. By category ----
s = slide();
s.addText('By category: 2025 vs 2026', { placeholder: 'title' });
let up = 0, dn = 0;
CATS.forEach((c, i) => { if (BAR26[i] - BAR25[i] > BAR26[up] - BAR25[up]) up = i; if (BAR26[i] - BAR25[i] < BAR26[dn] - BAR25[dn]) dn = i; });
s.addText(`${CATS[up]} shows the largest rise (${BAR25[up]} to ${BAR26[up]}) and ${CATS[dn]} the largest fall (${BAR25[dn]} to ${BAR26[dn]})`, { placeholder: 'body' });
s.addChart(pres.charts.BAR, [{ name: '2025', labels: CATS, values: BAR25 }, { name: '2026', labels: CATS, values: BAR26 }],
  Object.assign({ x: 0.5, y: 1.5, w: 12.33, h: 5.4, objectName: 'Category bars', barDir: 'bar', barGrouping: 'clustered',
    catAxisOrientation: 'maxMin', barGapWidthPct: 60, valAxisMinVal: 0, valAxisMaxVal: 3.5 }, AX, VALS));
foot(s, 'Category names are placeholders: edit them in the chart data. 2026 to end-November. Source: lorem ipsum.');
s.addNotes('2025 vs 2026 by category, as supplied: ' + CATS.map((c, i) => `${c} ${BAR25[i]} v ${BAR26[i]}`).join('; ') +
  '.\nCheck: Category 8 had no 2026 figure; 1 is used because it makes the 2026 categories sum to ' + BAR26.reduce((a, b) => a + b) +
  ', the year-to-date total. The 2025 categories sum to ' + BAR25.reduce((a, b) => a + b) + ' against a full year of ' + CUM25[11] + '.');

// ---- 3. By quarter (from the cumulative series) ----
s = slide();
s.addText('By quarter: 2025 vs 2026', { placeholder: 'title' });
s.addText(`2026 is front-loaded: ${Q26[0]} of its ${last26} came in Q1, against ${Q25[0]} in Q1 2025`, { placeholder: 'body' });
s.addChart(pres.charts.BAR, [{ name: '2025', labels: QL, values: Q25 }, { name: '2026', labels: QL, values: Q26 }],
  Object.assign({ x: 0.5, y: 1.5, w: 12.33, h: 5.4, objectName: 'Quarterly columns', barDir: 'col', barGrouping: 'clustered',
    barGapWidthPct: 90, valAxisMinVal: 0, valAxisMaxVal: 8, catAxisLabelFontSize: 14 }, AX, VALS));
foot(s, 'New items in each quarter, from the monthly cumulative series. Q4 2026 covers October and November; December pending. Source: lorem ipsum.');
s.addNotes(`Quarterly figures derived from the cumulative series. 2025: ${Q25.join(', ')} (total ${CUM25[11]}). 2026: ${Q26.join(', ')} (Q4 = October–November only).`);

pres.writeFile({ fileName: OUT }).then(() => applyTheme(OUT, THEME)).then(() => console.log('ok', OUT, 'Q25', Q25, 'Q26', Q26));
