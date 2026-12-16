# Risk Monitor: content-filter and shell-integrity audit (16 Dec 2026)

Re-run at any time: `node tests/shell.js` (after `node tools/build.js`). It runs 15 checks, static and runtime, and all pass on the 16 Dec build.

## What the corporate filter flagged before

- in-page file handling;
- Blob and downloads;
- DecompressionStream or ZIP;
- embedded base64 documents;
- external resource loads.

## Verdict by file

| File | Who it is for | Verdict |
|---|---|---|
| `dist/Crisis Management.html` and reader copies from **Publish** / **Download reader copy** | readers; email, SharePoint | **Expected to pass.** None of the flagged patterns are present (details below). |
| `dist/Risk Monitor.html` (Workshop copy) | the editor's own computer | **Likely to be flagged if sent through the filter.** The Workshop script saves into the file (`showOpenFilePicker`), keeps unsaved work (`indexedDB`) and downloads copies and extracts (`Blob`, `createObjectURL`, `a.download`). Do not share it. Share reader copies. |
| Topic extracts (Workshop → Topics → HTML extract) | anyone | **Expected to pass.** Plain HTML with text and links only. No script, no images, and its own security policy. |

### Reader copy: what was checked

**Static checks**
- No file, download, storage-database, archive or network code, and no `eval`, `new Function`, `document.write` or script links.
- No external scripts, stylesheets, fonts or images.
- No frames, plug-ins or form posts.
- No embedded documents.
- Every link in the data is a web address: 1,009 https links, none of another kind.

**Runtime check**
- The file was opened with the network switched off, 13 pages were visited, and every collapsed section and source list was opened.
- Result: zero requests left the file, zero script errors, zero downloads.

**Build gate**
- `tools/build.js` refuses to write the reader copy if file or network code appears in it, or if the security policy is missing.

### Residual risks to know about

1. **Portraits.** The page carries 39 JPEG portraits as `data:image/jpeg;base64` (Supervisors pages). They were accepted before. A filter that flags any `base64,` string would still catch them. If that happens, the fix is to build without portraits and show initials instead.
2. **Size and one large inline script.** About 2.0–2.1 MB, with about 0.8 MB of readable, unminified code. Some heuristic scanners rate large inline scripts as suspicious; nothing is obfuscated or packed.
3. **Links out.** Readers can click through to about 1,000 news and official sites. A proxy may block some of them (e.g. paywalled outlets). That affects only the click, never how the page loads.
4. **Browser storage.** `localStorage` holds view preferences (such as the remembered Key topic) and, in a reader copy, the reader's own All Signals choices: `risk-monitor.signals` (archive, move, page and section on/off, edits), `risk-monitor.signals.topics` (topics added, approved, rejected, retired) and `risk-monitor.signals.criteria` (severity wording). It is allowed. These values are read as data only: unknown keys and actions are ignored, broken values fall back to the file, and every saved text is HTML-escaped before display (`tests/signals_control.js` sections 9, 15c and 16).

## Integrity of the single-file shell

**What holds**
- **One file, no dependencies.** Code, styles, data and portraits are inside. It opens from disk, email or SharePoint and works offline.
- **Data separated from code.** The data is a JSON block (`type="application/json"`, never executed) with `<` escaped, so data cannot close the script. Text from the workbook is HTML-escaped before display.
- **Enforced, not just promised.**
  - Both files now carry a Content-Security-Policy: `default-src 'none'`, `connect-src 'none'`, `form-action 'none'`, `frame-src 'none'`, `object-src 'none'`, `base-uri 'none'`, images from `data:` only.
  - Even if network code slipped in, the browser would refuse the connection.
  - Downloads in the Workshop still work, because they are not connections.
- **Link guard.** On every render, any link that is not `https`, `http`, `mailto` or an in-page `#` link is disarmed. This covers a bad address typed into the workbook.
- **Reader copy is read-only.**
  - It has no Workshop script, drafts, bin or unpublished items.
  - It is marked `meta.reader = true` and never opens in editing mode, even with `?workspace`.
  - Active monitored topics travel with it; retired topics, AI-proposed topics awaiting approval and rejected ones do not (build gate in `tools/build.js`, Workshop copy filter in `wkReaderBook`).
  - All Signals in a section copy cannot reach another section's items, even with forged page markup (`tests/signals_control.js` section 14).

**Limits (by design or not yet addressed)**
1. **No tamper evidence.** Anyone can edit the HTML (data or code) in a text editor, and the file still opens; nothing signals the change. If needed, the build could record a SHA-256 fingerprint of each published file in the Publications sheet, and a check could compare against it. That is not built.
2. **Inline script is allowed** (`'unsafe-inline'`). A single file has to allow it. The policy therefore blocks network and external loads, but not script injected by editing the file (see 1).
3. **The Workshop copy is the master.** It holds drafts and the bin, and needs Edge or Chrome to save into the file. Losing it loses unpublished work. The workbook (`data/Risk-Monitor-Data.xlsx`) and git history are the backup.
