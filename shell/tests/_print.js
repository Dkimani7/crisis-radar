// Pins the PDF "Printed" stamp so PDF bytes are comparable between runs. Required by each test after playwright.
const pw = require('playwright'); const AT = process.env.CP_PRINT_AT || '2026-10-13T11:30:00Z';
const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async (...a)=>{ const b = await launch(...a); const nc = b.newContext.bind(b);
  b.newContext = async (...o)=>{ const c = await nc(...o); await c.addInitScript(t=>{ window.CP_PRINT_AT = t; }, AT); return c; };
  b.newPage = async (...o)=>{ const c = await b.newContext(...o); return c.newPage(); }; return b; };
module.exports = AT;
