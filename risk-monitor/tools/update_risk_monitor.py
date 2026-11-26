#!/usr/bin/env python3
"""Update Risk Monitor: rebuild index.html from Risk-Monitor-Data.xlsx (standard Python only, nothing to install).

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


def check(book):
    problems = ['The "%s" sheet is missing.' % n for n in REQUIRED if n not in book]
    if problems:
        return problems
    dates = [as_date(e.get('Edition Date')) for e in records(book, 'Editions')]
    dates = [d for d in dates if d]
    if not dates:
        return ['Editions has no row with a valid Edition Date (YYYY-MM-DD).']
    latest = max(dates)
    sig = [s for s in records(book, 'Signals') if (as_date(s.get('Edition Date')) or latest) == latest]
    if not sig:
        return ['Signals has no rows for the latest edition (%s).' % latest]
    return []


def calendar(book):
    latest = max(d for d in (as_date(e.get('Edition Date')) for e in records(book, 'Editions')) if d)
    esc = lambda s: re.sub(r'([\\;,])', r'\\\1', str(s or '')).replace('\r', '').replace('\n', '\\n')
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


def main(folder=HERE):
    page = os.path.join(folder, 'index.html')
    wb = next((p for p in (os.path.join(folder, 'Risk-Monitor-Data.xlsx'), os.path.join(folder, 'data', 'Risk-Monitor-Data.xlsx')) if os.path.exists(p)), None)
    if not os.path.exists(page) or not wb:
        print('Put index.html and Risk-Monitor-Data.xlsx in the same folder as this updater.')
        return 1
    try:
        book = read_xlsx(wb)
    except Exception as err:  # a locked, damaged or non-Excel file
        print('Could not read %s: %s\nClose the workbook in Excel if it is open, then try again.' % (os.path.basename(wb), err))
        return 1
    book.pop('README', None)
    problems = check(book)
    if problems:
        print('The page was NOT updated:\n  - ' + '\n  - '.join(problems))
        return 1
    meta = {'source': os.path.basename(wb), 'updated_at': dt.datetime.fromtimestamp(os.path.getmtime(wb), dt.timezone.utc).isoformat()}
    data = json.dumps({'book': book, 'meta': meta}, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
    html = open(page, encoding='utf-8').read()
    new, n = re.subn(r'(<script id="rm-db" type="application/json">)[\s\S]*?(</script>)', lambda m: m.group(1) + data + m.group(2), html, count=1)
    if n != 1:
        print('index.html does not look like the Risk Monitor page.')
        return 1
    open(page, 'w', encoding='utf-8').write(new)
    open(os.path.join(folder, 'Risk-Monitor-Calendar.ics'), 'w', encoding='utf-8', newline='').write(calendar(book))
    sig = len(records(book, 'Signals'))
    print('Updated index.html from %s (%d signal rows) and Risk-Monitor-Calendar.ics.' % (os.path.basename(wb), sig))
    print('Reopen the page; the gear drawer lists any rows to check.')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else HERE))
