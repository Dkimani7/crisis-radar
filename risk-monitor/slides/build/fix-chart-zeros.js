// pptxgenjs writes a 0 in a chart's embedded workbook as an empty cell. The chart shows 0 until someone
// uses Edit Data in PowerPoint, which then turns those cells into gaps. This puts 0 back in every cell the
// chart's own cache holds as 0; points with no cached value (such as a month not yet reported) stay blank.
const JSZip = require('jszip');
const fs = require('fs');
module.exports = async function fixChartZeros(file) {
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  let fixed = 0;
  for (const name of Object.keys(zip.files).filter(n => /^ppt\/charts\/chart\d+\.xml$/.test(n))) {
    const xml = await zip.file(name).async('string');
    const relsFile = zip.file(name.replace('ppt/charts/', 'ppt/charts/_rels/') + '.rels');
    const target = relsFile && ((await relsFile.async('string')).match(/Target="\.\.\/embeddings\/([^"]+\.xlsx)"/) || [])[1];
    if (!target) continue;
    const zeros = [];
    (xml.match(/<c:ser>[\s\S]*?<\/c:ser>/g) || []).forEach((ser, si) => {
      const val = ser.match(/<c:val>[\s\S]*?<\/c:val>/);
      if (!val) return;
      for (const m of val[0].matchAll(/<c:pt idx="(\d+)">\s*<c:v>([^<]+)<\/c:v>/g))
        if (Number(m[2]) === 0) zeros.push(String.fromCharCode(66 + si) + (Number(m[1]) + 2));
    });
    if (!zeros.length) continue;
    const path = 'ppt/embeddings/' + target;
    const inner = await JSZip.loadAsync(await zip.file(path).async('nodebuffer'));
    let sheet = await inner.file('xl/worksheets/sheet1.xml').async('string');
    for (const ref of zeros) {
      const empty = `<c r="${ref}"><v></v></c>`;
      if (sheet.includes(empty)) { sheet = sheet.replace(empty, `<c r="${ref}"><v>0</v></c>`); fixed++; }
    }
    inner.file('xl/worksheets/sheet1.xml', sheet);
    zip.file(path, await inner.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  }
  fs.writeFileSync(file, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  return fixed;
};
