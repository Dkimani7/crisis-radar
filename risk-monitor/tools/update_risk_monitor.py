#!/usr/bin/env python3
"""Risk Monitor helper (standard Python only, nothing to install).

  python update_risk_monitor.py           Update: write the published edition from Risk-Monitor-Data.xlsx into index.html.
  python update_risk_monitor.py --serve   Start the workspace: opens index.html with its editor switched on (this computer only).
                                          Ticks, edits, bin notes and publications are saved into the workbook;
                                          Publish rebuilds index.html. A backup of the workbook is kept before every save.

Update:

Double-click "Update Risk Monitor.bat" (Windows) or "Update Risk Monitor.command" (Mac). It:
  1. reads the workbook saved next to the page (or in a "data" folder beside it);
  2. checks that the sheets the page needs are there and that the latest edition has signals;
  3. writes the sheets into index.html as plain rows, and writes Risk-Monitor-Calendar.ics for Outlook.
If a check fails, the page is left unchanged and the problem is printed.
The page itself turns the rows into the board and lists any row-level checks in its gear drawer.
"""
import datetime as dt, json, os, re, sys, zipfile
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
NS = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
      'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
      'p': 'http://schemas.openxmlformats.org/package/2006/relationships'}
REQUIRED = ['Signals', 'Editions', 'Country notes', 'Markets', 'Events', 'Bank incidents', 'Front page', 'Intelligence',
            'Briefs', 'News', 'SSM priorities', 'Resources', 'Radar', 'Radar events', 'Settings']


def col_index(ref):
    n = 0
    for ch in re.match(r'[A-Z]+', ref).group(0):
        n = n * 26 + ord(ch) - 64
    return n - 1


def read_xlsx(path):
    """{sheet name: [[cell, ...], ...]} with text, numbers and TRUE/FALSE; Excel dates stay as serial numbers."""
    with zipfile.ZipFile(path) as z:
        names = set(z.namelist())
        shared = []
        if 'xl/sharedStrings.xml' in names:
            for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', NS):
                shared.append(''.join(t.text or '' for t in si.iter('{%s}t' % NS['m'])))
        rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels')).findall('p:Relationship', NS)}
        book = {}
        for sh in ET.fromstring(z.read('xl/workbook.xml')).find('m:sheets', NS).findall('m:sheet', NS):
            target = rels[sh.get('{%s}id' % NS['r'])].lstrip('/')
            target = target if target.startswith('xl/') else 'xl/' + target
            rows = []
            for row in ET.fromstring(z.read(target)).iter('{%s}row' % NS['m']):
                cells = {}
                for c in row.findall('m:c', NS):
                    t, v = c.get('t'), c.find('m:v', NS)
                    if t == 'inlineStr':
                        val = ''.join(x.text or '' for x in c.iter('{%s}t' % NS['m']))
                    elif v is None:
                        val = ''
                    elif t == 's':
                        val = shared[int(v.text)]
                    elif t == 'b':
                        val = v.text == '1'
                    elif t in ('str', 'e'):
                        val = v.text or ''
                    else:
                        try:
                            f = float(v.text)
                            val = int(f) if f.is_integer() else f
                        except (TypeError, ValueError):
                            val = v.text or ''
                    cells[col_index(c.get('r'))] = val
                r_index = int(row.get('r')) - 1 if row.get('r') else len(rows)
                while len(rows) < r_index:
                    rows.append([])
                width = max(cells) + 1 if cells else 0
                rows.append([cells.get(i, '') for i in range(width)])
            while rows and not any(x != '' for x in rows[-1]):
                rows.pop()
            book[sh.get('name')] = rows
        return book


def as_date(v):
    if isinstance(v, (int, float)) and not isinstance(v, bool):
        return (dt.date(1899, 12, 30) + dt.timedelta(days=int(v))).isoformat()
    s = str(v or '').strip()
    return s if re.match(r'^\d{4}-\d{2}-\d{2}$', s) else ''


def records(book, name):
    rows = book.get(name) or []
    if not rows:
        return []
    head = [str(h).strip() for h in rows[0]]
    return [{h: (r[i] if i < len(r) else '') for i, h in enumerate(head)} for r in rows[1:] if any(x != '' for x in r)]


def edition_dates(book):
    return sorted(d for d in (as_date(e.get('Edition Date')) for e in records(book, 'Editions')) if d)


def shown_edition(book):
    """The edition the main pages show: the one last published, or the latest in Editions before any publication."""
    pubs = records(book, 'Publications')
    last = as_date(pubs[-1].get('Edition Date')) if pubs else ''
    dates = edition_dates(book)
    return last if last in dates else (dates[-1] if dates else '')


def check(book):
    problems = ['The "%s" sheet is missing.' % n for n in REQUIRED if n not in book]
    if problems:
        return problems
    if not edition_dates(book):
        return ['Editions has no row with a valid Edition Date (YYYY-MM-DD).']
    if records(book, 'Published edition'):
        return []
    latest = edition_dates(book)[-1]
    if not [s for s in records(book, 'Signals') if (as_date(s.get('Edition Date')) or latest) == latest]:
        return ['Signals has no rows for the latest edition (%s).' % latest]
    return []


def calendar(book):
    latest = shown_edition(book)
    esc = lambda s: re.sub(r'([\;,])', r'\\\1', str(s or '')).replace('\r', '').replace('\n', '\\n')
    out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Risk Monitor//Crisis schedule//EN', 'CALSCALE:GREGORIAN']
    for e in records(book, 'Events'):
        start = as_date(e.get('Date'))
        if not start or str(e.get('Record Status') or '').strip().lower() == 'retired':
            continue
        end = as_date(e.get('End Date')) or start
        after = (dt.date.fromisoformat(end) + dt.timedelta(days=1)).isoformat()
        out += ['BEGIN:VEVENT', 'UID:%s-%s@risk-monitor' % (e.get('Event ID'), latest), 'DTSTAMP:%sT000000Z' % latest.replace('-', ''),
                'DTSTART;VALUE=DATE:' + start.replace('-', ''), 'DTEND;VALUE=DATE:' + after.replace('-', ''),
                'SUMMARY:' + esc(e.get('Display Title') or e.get('Title')), 'DESCRIPTION:' + esc(e.get('Brief') or e.get('Type')), 'END:VEVENT']
    out.append('END:VCALENDAR')
    return '\r\n'.join(out) + '\r\n'


def reader_book(book):
    """What the shared page carries: the published edition plus history. The workspace (drafts, bin) stays in the workbook."""
    out = {k: v for k, v in book.items() if k != 'README'}
    sig = book.get('Signals') or []
    if sig and records(book, 'Published edition'):
        head = [str(h).strip() for h in sig[0]]
        ie, iw = (head.index(h) if h in head else -1 for h in ('Edition Date', 'Workspace Status'))
        shown = shown_edition(book)
        keep = lambda r: (as_date(r[ie]) if 0 <= ie < len(r) else '') < shown and not (0 <= iw < len(r) and str(r[iw]).strip() == 'Bin')
        out['Signals'] = [sig[0]] + [r for r in sig[1:] if keep(r)]
    return out


def embed(html, book, meta, extra=None):
    payload = {'book': book, 'meta': meta}
    if extra:
        payload.update(extra)
    data = json.dumps(payload, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    new, n = re.subn(r'(<script id="rm-db" type="application/json">)[\s\S]*?(</script>)', lambda m: m.group(1) + data + m.group(2), html, count=1)
    return new if n == 1 else None


def find_workbook(folder):
    return next((p for p in (os.path.join(folder, 'Risk-Monitor-Data.xlsx'), os.path.join(folder, 'data', 'Risk-Monitor-Data.xlsx')) if os.path.exists(p)), None)




def version_name(at):
    return re.sub(r'[^0-9]', '', str(at))[:12] or dt.datetime.now().strftime('%Y%m%d%H%M')


def update(folder, quiet=False):
    """Write risk-monitor-data.js (index.html reads it: no rebuild), the single-file share copy and the calendar."""
    page, wb = os.path.join(folder, 'index.html'), find_workbook(folder)
    if not os.path.exists(page) or not wb:
        return False, 'Put index.html and Risk-Monitor-Data.xlsx in the same folder as this updater.'
    try:
        book = read_xlsx(wb)
    except Exception as err:  # a locked, damaged or non-Excel file
        return False, 'Could not read %s: %s\nClose the workbook in Excel if it is open, then try again.' % (os.path.basename(wb), err)
    problems = check(book)
    if problems:
        return False, 'Nothing was updated:\n  - ' + '\n  - '.join(problems)
    meta = {'source': os.path.basename(wb), 'updated_at': dt.datetime.fromtimestamp(os.path.getmtime(wb), dt.timezone.utc).isoformat()}
    rb = {k: v for k, v in book.items() if k != 'README'}   # one file: every sheet; the page shows readers the published edition only
    new = embed(open(page, encoding='utf-8').read(), rb, meta)
    if new is None:
        return False, 'index.html does not look like the Risk Monitor page.'
    tmp = page + '.saving'
    open(tmp, 'w', encoding='utf-8').write(new)
    os.replace(tmp, page)
    open(os.path.join(folder, 'Risk-Monitor-Calendar.ics'), 'w', encoding='utf-8', newline='').write(calendar(book))
    pubs = records(book, 'Publications')
    if pubs:   # keep every publication as a version that can be viewed or restored
        vdir = os.path.join(folder, 'publications')
        os.makedirs(vdir, exist_ok=True)
        vf = os.path.join(vdir, version_name(pubs[-1].get('Published At')) + '.json')
        if not os.path.exists(vf):
            json.dump({'publication': {k: str(v) for k, v in pubs[-1].items()}, 'book': rb, 'meta': meta}, open(vf, 'w', encoding='utf-8'), ensure_ascii=False)
    stamp = ('last published %s by %s' % (pubs[-1].get('Published At'), pubs[-1].get('Published By'))) if pubs else 'not yet published'
    return True, 'Updated index.html (%s) and Risk-Monitor-Calendar.ics from %s.\nReopen or refresh the page.' % (stamp, os.path.basename(wb))


# ---------- writing the workbook (standard library; same layout as the build tools: frozen, bold header row) ----------
def _col(i):
    s, i = '', i + 1
    while i:
        i, m = divmod(i - 1, 26)
        s = chr(65 + m) + s
    return s


def _x(v):
    v = re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f]', '', str(v))
    return v.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def write_xlsx(book, path):
    """Write {sheet: rows} to .xlsx: text as inline strings, numbers as numbers, TRUE/FALSE as text (as the page reads them)."""
    names = list(book)
    tmp = path + '.saving'
    with zipfile.ZipFile(tmp, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + ''.join('<Override PartName="/xl/worksheets/sheet%d.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' % (i + 1) for i in range(len(names))) + '</Types>')
        z.writestr('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')
        z.writestr('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + ''.join('<sheet name="%s" sheetId="%d" r:id="rId%d"/>' % (_x(n), i + 1, i + 1) for i, n in enumerate(names)) + '</sheets></workbook>')
        z.writestr('xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ''.join('<Relationship Id="rId%d" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet%d.xml"/>' % (i + 1, i + 1) for i in range(len(names))) + '<Relationship Id="rId%d" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' % (len(names) + 1))
        z.writestr('xl/styles.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" applyFont="1"/><xf applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs></styleSheet>')
        for i, n in enumerate(names):
            rows = book[n]
            width = max((len(r) for r in rows), default=0)
            cols = ''.join('<col min="%d" max="%d" width="%d" customWidth="1"/>' % (c + 1, c + 1, min(70, max(10, max((len(str(r[c]).split('\n')[0]) for r in rows[:60] if c < len(r)), default=8) * 0.9 + 2))) for c in range(width))
            body = []
            for ri, r in enumerate(rows):
                cells = []
                for ci, v in enumerate(r):
                    if v == '' or v is None:
                        continue
                    ref, st = _col(ci) + str(ri + 1), (1 if ri == 0 else 2)
                    if isinstance(v, bool):
                        v = 'TRUE' if v else 'FALSE'
                    if isinstance(v, (int, float)):
                        cells.append('<c r="%s" s="%d"><v>%s</v></c>' % (ref, st, repr(v)))
                    else:
                        cells.append('<c r="%s" s="%d" t="inlineStr"><is><t xml:space="preserve">%s</t></is></c>' % (ref, st, _x(v)))
                body.append('<row r="%d">%s</row>' % (ri + 1, ''.join(cells)))
            pane = '' if n == 'README' else '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>'
            z.writestr('xl/worksheets/sheet%d.xml' % (i + 1), '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">%s</sheetView></sheetViews>%s<sheetData>%s</sheetData></worksheet>' % (pane, ('<cols>%s</cols>' % cols) if cols else '', ''.join(body)))
    os.replace(tmp, path)   # fails cleanly (PermissionError) while Excel has the file open; the workbook is untouched


def backup(wb):
    folder = os.path.join(os.path.dirname(wb), 'backups')
    os.makedirs(folder, exist_ok=True)
    stamp = dt.datetime.now().strftime('%Y%m%d-%H%M%S')
    with open(wb, 'rb') as a, open(os.path.join(folder, 'Risk-Monitor-Data_%s.xlsx' % stamp), 'wb') as b:
        b.write(a.read())
    old = sorted(f for f in os.listdir(folder) if f.endswith('.xlsx'))
    for f in old[:-40]:   # keep the last 40 backups
        os.remove(os.path.join(folder, f))


# ---------- workspace: save edits, publish ----------
SIGNAL_COLUMNS = ['Dashboard', 'PDF Report', 'PDF Order', 'Workspace Status', 'Desk Note', 'Desk Topics', 'Desk Assessment', 'Short Headline', 'Front Page']


def _head(rows, needed=()):
    head = [str(h).strip() for h in rows[0]] if rows else []
    for h in needed:
        if h not in head:
            head.append(h)
    if rows:
        rows[0] = head
    return head


def _set(row, i, v):
    while len(row) <= i:
        row.append('')
    row[i] = v


def _get(row, head, name):
    i = head.index(name) if name in head else -1
    return row[i] if 0 <= i < len(row) else ''


def _truthy(v):
    return v is True or str(v).strip().lower() in ('true', 'yes', 'y', '1', 'x')


def apply_changes(book, changes):
    """changes: [{edition, id, set: {column: value}}] for rows of the Signals sheet. Returns the number of rows changed."""
    rows = book['Signals']
    head = _head(rows, SIGNAL_COLUMNS + [k for c in changes for k in c.get('set', {})])
    latest = edition_dates(book)[-1] if edition_dates(book) else ''
    n = 0
    for c in changes:
        for r in rows[1:]:
            if str(_get(r, head, 'Signal ID')).strip() == str(c['id']).strip() and (as_date(_get(r, head, 'Edition Date')) or latest) == c['edition']:
                for k, v in c.get('set', {}).items():
                    _set(r, head.index(k), v)
                n += 1
                break
    return n


TOPIC_PARENTS = ['Geopolitics', 'Reputational & conduct', 'Cyber, Fraud & AI-related risks', 'Third parties', 'Operational',
                 'Physical & Environmental', 'Santander specific', 'Countries', 'Peers']


def edit_topics(book, req):
    """Create, rename, describe, retire or restore a desk topic. Topics always sit under an established parent topic."""
    rows = book.get('Topics') or [['Topic', 'Parent Topic', 'Description', 'Status']]
    if not rows:
        rows = [['Topic', 'Parent Topic', 'Description', 'Status']]
    head = _head(rows, ['Topic', 'Parent Topic', 'Description', 'Status'])
    action, name = req.get('action'), str(req.get('name', '')).strip()
    find = lambda n: next((r for r in rows[1:] if str(_get(r, head, 'Topic')).strip().lower() == n.lower()), None)
    if action in ('add', 'edit'):
        parent, desc = str(req.get('parent', '')).strip(), str(req.get('description', '')).strip()
        if not name or len(name) > 60:
            raise ValueError('Give the topic a name (up to 60 characters).')
        if name.lower() in (t.lower() for t in TOPIC_PARENTS):
            raise ValueError('"%s" is already an established topic. Pick it directly, or give the desk topic a more specific name.' % name)
        if parent not in TOPIC_PARENTS:
            raise ValueError('Choose where the topic sits: one of ' + ', '.join(TOPIC_PARENTS) + '.')
        old = str(req.get('old', '')).strip() if action == 'edit' else ''
        clash = find(name)
        if clash is not None and (action == 'add' or name.lower() != old.lower()):
            raise ValueError('There is already a topic called "%s".' % name)
        if action == 'add':
            rows.append([name, parent, desc, 'active'])
        else:
            row = find(old)
            if row is None:
                raise ValueError('That topic no longer exists.')
            for col, v in (('Topic', name), ('Parent Topic', parent), ('Description', desc)):
                _set(row, head.index(col), v)
            if old != name:   # renaming: every item tagged with the old name follows
                sig = book['Signals']
                sh = _head(sig, ['Desk Topics'])
                i = sh.index('Desk Topics')
                for r in sig[1:]:
                    tags = [t.strip() for t in str(_get(r, sh, 'Desk Topics')).split('|') if t.strip()]
                    if old in tags:
                        _set(r, i, ' | '.join(name if t == old else t for t in tags))
    elif action in ('retire', 'restore'):
        row = find(name)
        if row is None:
            raise ValueError('That topic no longer exists.')
        _set(row, head.index('Status'), 'retired' if action == 'retire' else 'active')
    else:
        raise ValueError('Unknown topic action.')
    book['Topics'] = rows


def publish(book, by, at, note, summary='', headline=None):
    """Freeze the dashboard selection as the published edition, log it, and stamp the edition. Returns a summary dict."""
    rows = book['Signals']
    head = _head(rows, SIGNAL_COLUMNS)
    live = [r for r in rows[1:] if _get(r, head, 'Workspace Status') not in ('Bin', 'Archive')]
    chosen = [r for r in live if _truthy(_get(r, head, 'Dashboard'))]
    if not chosen:
        raise ValueError('Nothing is ticked for the dashboard, so there is nothing to publish.')
    for r in chosen:
        if str(_get(r, head, 'Workspace Status')).strip() in ('', 'New'):
            _set(r, head.index('Workspace Status'), 'Accepted')
    pdf = [r for r in chosen if _truthy(_get(r, head, 'PDF Report'))]
    order = lambda r: (float(_get(r, head, 'PDF Order')) if str(_get(r, head, 'PDF Order')).strip() not in ('',) and re.match(r'^-?\d+(\.\d+)?$', str(_get(r, head, 'PDF Order')).strip()) else 9999)
    pdf.sort(key=order)
    book['Published edition'] = [list(head)] + [list(r) + [''] * (len(head) - len(r)) for r in chosen]
    eds = book['Editions']
    eh = _head(eds, ['Approval Status', 'Approved By', 'Approved At (UTC)', 'Covers IDs', 'Executive Brief'])
    latest = edition_dates(book)[-1]
    for r in eds[1:]:
        if as_date(_get(r, eh, 'Edition Date')) == latest:
            _set(r, eh.index('Approval Status'), 'approved')
            _set(r, eh.index('Approved By'), by)
            _set(r, eh.index('Approved At (UTC)'), dt.datetime.now(dt.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'))
            _set(r, eh.index('Covers IDs'), ' | '.join(str(_get(x, head, 'Signal ID')) for x in chosen))
            if summary.strip():
                _set(r, eh.index('Executive Brief'), summary.strip())
    log = book.get('Publications') or [['Published At', 'Published By', 'Note', 'Edition Date', 'Dashboard IDs', 'PDF IDs']]
    if not log:
        log = [['Published At', 'Published By', 'Note', 'Edition Date', 'Dashboard IDs', 'PDF IDs']]
    log.append([at, by, note, latest, ' | '.join(str(_get(r, head, 'Signal ID')) for r in chosen), ' | '.join(str(_get(r, head, 'Signal ID')) for r in pdf)])
    book['Publications'] = log
    if headline is not None:   # front-page headline chosen at publication (Settings → front_headline)
        st = book.get('Settings') or [['Key', 'Value', 'What it does']]
        sh = _head(st)
        row = next((r for r in st[1:] if str(_get(r, sh, 'Key')) == 'front_headline'), None)
        if row is None:
            row = ['front_headline'] + [''] * (len(sh) - 1)
            st.append(row)
        _set(row, sh.index('Value'), headline.strip())
        book['Settings'] = st
    return {'dashboard': len(chosen), 'pdf': len(pdf), 'edition': latest}


def serve(folder):
    """Start the workspace editor on this computer only (127.0.0.1) and open it in the browser."""
    import http.server, threading, webbrowser
    shell = os.path.join(folder, 'index.html')
    if not os.path.exists(shell) or not find_workbook(folder):
        print('Put index.html and Risk-Monitor-Data.xlsx in the same folder as this file.')
        return 1
    lock = threading.Lock()

    class Handler(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def _send(self, code, body, kind='application/json; charset=utf-8'):
            data = body.encode('utf-8') if isinstance(body, str) else body
            self.send_response(code)
            self.send_header('Content-Type', kind)
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Cache-Control', 'no-store')
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self):
            path = self.path.split('?')[0]
            if path in ('/', '/editor', '/workspace'):
                wb = find_workbook(folder)
                try:
                    book = read_xlsx(wb)
                except Exception as err:
                    return self._send(500, 'Could not read the workbook: %s. Close it in Excel and reload.' % err, 'text/plain; charset=utf-8')
                meta = {'source': os.path.basename(wb), 'updated_at': dt.datetime.fromtimestamp(os.path.getmtime(wb), dt.timezone.utc).isoformat(), 'editor': True}
                html = embed(open(shell, encoding='utf-8').read(), {k: v for k, v in book.items() if k != 'README'}, meta)
                return self._send(200, html, 'text/html; charset=utf-8')
            files = {'/index.html': ('index.html', 'text/html; charset=utf-8'), '/Risk-Monitor-Calendar.ics': ('Risk-Monitor-Calendar.ics', 'text/calendar; charset=utf-8')}
            if path in files and os.path.exists(os.path.join(folder, files[path][0])):
                return self._send(200, open(os.path.join(folder, files[path][0]), 'rb').read(), files[path][1])
            if path == '/api/editions':
                vdir = os.path.join(folder, 'publications')
                names = sorted(f[:-5] for f in os.listdir(vdir) if f.endswith('.json')) if os.path.isdir(vdir) else []
                return self._send(200, json.dumps(names))
            if path == '/api/edition':
                name = re.sub(r'[^0-9]', '', self.path.split('name=')[-1]) if 'name=' in self.path else ''
                vf = os.path.join(folder, 'publications', name + '.json')
                if name and os.path.exists(vf):
                    return self._send(200, open(vf, 'rb').read())
            return self._send(404, '{"error":"not found"}')

        def do_POST(self):
            # only this editor may write: same-origin request with the editor's own header
            host = self.headers.get('Host', '')
            if self.headers.get('X-Risk-Monitor') != 'editor' or self.headers.get('Origin', 'http://' + host) != 'http://' + host:
                return self._send(403, '{"error":"refused"}')
            try:
                req = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0) or 0)) or b'{}')
            except ValueError:
                return self._send(400, '{"error":"bad request"}')
            with lock:
                wb = find_workbook(folder)
                try:
                    book = read_xlsx(wb)
                    if self.path == '/api/save':
                        n = apply_changes(book, req.get('changes', []))
                        backup(wb)
                        write_xlsx(book, wb)
                        return self._send(200, json.dumps({'ok': True, 'rows': n}))
                    if self.path == '/api/topics':
                        edit_topics(book, req)
                        backup(wb)
                        write_xlsx(book, wb)
                        return self._send(200, json.dumps({'ok': True}))
                    if self.path == '/api/publish':
                        by, at = str(req.get('by', '')).strip(), str(req.get('at', '')).strip()
                        if not by or not at:
                            return self._send(400, json.dumps({'error': 'Enter who is publishing and the date and time.'}))
                        if req.get('changes'):
                            apply_changes(book, req['changes'])
                        info = publish(book, by, at, str(req.get('note', '')), str(req.get('summary', '')), req.get('headline'))
                        backup(wb)
                        write_xlsx(book, wb)
                        ok, msg = update(folder)
                        return self._send(200 if ok else 500, json.dumps({'ok': ok, 'message': msg, **info}))
                except PermissionError:
                    return self._send(409, json.dumps({'error': 'The workbook is open in Excel. Close it there, then try again. Nothing was saved.'}))
                except ValueError as err:
                    return self._send(400, json.dumps({'error': str(err)}))
                except Exception as err:
                    return self._send(500, json.dumps({'error': 'Could not save: %s' % err}))
            return self._send(404, '{"error":"not found"}')

    srv = None
    for port in range(8765, 8785):
        try:
            srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), Handler)
            break
        except OSError:
            continue
    if not srv:
        print('Could not start: no free port between 8765 and 8784.')
        return 1
    url = 'http://127.0.0.1:%d/' % srv.server_address[1]
    print('Risk Monitor workspace is running at %s\nKeep this window open while you work; close it to stop.' % url)
    if os.environ.get('RM_NO_BROWSER') != '1':
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    return 0


def main(argv):
    args = [a for a in argv if not a.startswith('--')]
    folder = args[0] if args else HERE
    if '--serve' in argv:
        return serve(folder)
    ok, msg = update(folder)
    print(msg)
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
