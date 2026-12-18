// 2025 vs 2026 figures, as supplied by the desk. Both chart generators read this file.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const CUM25 = [1, 2, 3, 4, 4, 6, 8, 9, 11, 13, 14, 17];
const CUM26 = [3, 4, 7, 7, 7, 8, 10, 10, 12, 13, 13];          // to end-November; add December when final
const CATS = Array.from({ length: 11 }, (_, i) => `Category ${i + 1}`);
const BAR25 = [0, 0, 3, 1, 2, 0, 1, 1, 2, 1, 3];
const BAR26 = [1, 3, 2, 1, 1, 1, 1, 1, 1, 1, 0];                 // Category 8 (2026) not supplied: 1 assumed
const q = (c, last) => [c[2], c[5] - c[2], c[8] - c[5], c[last] - c[8]];
const Q25 = q(CUM25, 11), Q26 = q(CUM26, CUM26.length - 1);
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const toMonth = MONTH_NAMES[CUM26.length - 1];
const sum = a => a.reduce((x, y) => x + y, 0);
const NOTE_CHECKS = `Category 8 had no 2026 figure; 1 is used because it makes the 2026 categories sum to ${sum(BAR26)}, ` +
  `the year-to-date total. The 2025 categories sum to ${sum(BAR25)} against a full year of ${CUM25[11]}.`;
const THEME = { name: 'Risk Monitor', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: '262626', lt1: 'FFFFFF', dk2: '595959', lt2: 'F2F2F2', accent1: 'EC0000', accent2: 'B3B3B3',
    accent3: 'D6D6D6', accent4: '7A7A7A', accent5: '990000', accent6: '404040', hlink: 'EC0000', folHlink: '7A7A7A' } };
module.exports = { MONTHS, CUM25, CUM26, CATS, BAR25, BAR26, Q25, Q26, toMonth, sum, NOTE_CHECKS, THEME };
