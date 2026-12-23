#!/usr/bin/env python3
"""Turn the exported Osborne doc (pandoc HTML) into pages for the projects site."""
import re, os, html, subprocess, sys
from PIL import Image

SRC = os.environ.get('OSB_DOC', '.')   # folder holding all.html and media/ from: pandoc doc.docx -t html --extract-media=media -o all.html
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'osborne-executive-repair')
NAMES = {1: 'char-ram-fault.jpg', 2: 'timing-chain.png', 3: 'test-rom-all-ff.jpg',
         4: 'scope-p11-before.jpg', 5: 'scope-ram-chip-before.jpg', 6: 'scope-ub21-before.jpg',
         7: 'scope-ub24-before.jpg', 8: 'scope-ub24-after.jpg', 9: 'scope-ras-after.jpg',
         10: 'test-rom-pass.jpg', 11: 'exec-sign-on.jpg', 12: 'capture-a.jpg', 13: 'capture-b.jpg',
         14: 'capture-c.jpg', 15: 'xgecu-ub24.png', 16: 'inside-4164.png', 17: 'ram-pins-timing.png',
         18: 'addon-wiring.png', 19: 'addon-schematic.png', 20: 'stripboard.png', 21: 'addon-fit.png'}
SIZES = {}

def images():
    os.makedirs(OUT + '/img', exist_ok=True)
    for n, name in NAMES.items():
        src = [f for f in os.listdir(SRC + '/media/media') if re.fullmatch(r'image%d\.\w+' % n, f)][0]
        im = Image.open(SRC + '/media/media/' + src).convert('RGB')
        dst = OUT + '/img/' + name
        if name.endswith('.jpg'):
            if im.width > 1200:
                im = im.resize((1200, round(im.height * 1200 / im.width)), Image.LANCZOS)
            im.save(dst, quality=80, optimize=True, progressive=True)
        else:
            im.quantize(64, method=Image.MEDIANCUT, dither=Image.NONE).save(dst)
        SIZES[name] = im.size

CODE = ['OUT (0),A', 'JP (HL)', 'OSB_ROM=/path/to/your/EXEC-ROM.bin python3 build.py', 'menu-rom',
        'osborne-timing', 'timing/']

def clean(body, page):
    b = body
    b = re.sub(r'<h1[^>]*>.*?</h1>\s*', '', b, count=1, flags=re.S)
    b = re.sub(r'<p>Dec \d+, 2026 · @[^<]*</p>\s*', '', b)
    b = re.sub(r'<colgroup>.*?</colgroup>\s*', '', b, flags=re.S)
    b = re.sub(r'<tr class="[^"]*">', '<tr>', b)
    b = b.replace('<table>', '<div class="tablewrap"><table class="ref">').replace('</table>', '</table></div>')
    b = re.sub(r'<ul class="task-list">', '<ul>', b)
    b = re.sub(r'<label><input type="checkbox"\s*/>(.*?)</label>', r'\1', b, flags=re.S)
    b = re.sub(r'<li><p>(.*?)</p></li>', r'<li>\1</li>', b, flags=re.S)

    def fig(m):
        n = int(m.group(1)); alt = html.unescape(m.group(2)); rest = m.group(3) or ''
        name = NAMES[n]; w, h = SIZES[name]
        cap = None
        mm = re.match(r'\s*<p><em>(.*?)</em></p>', rest, flags=re.S)
        if mm:
            cap = mm.group(1); rest = rest[mm.end():]
        else:
            mm = re.match(r'\s*<p>(.*?)</p>', rest, flags=re.S)
            if mm and re.sub(r'\s+', ' ', html.unescape(mm.group(1))).strip() == re.sub(r'\s+', ' ', alt).strip():
                cap = mm.group(1); rest = rest[mm.end():]
        alt = re.sub(r'\s+', ' ', alt)
        out = '<figure class="fig">\n<a href="../img/%s"><img src="../img/%s" width="%d" height="%d" loading="lazy" alt="%s"></a>' % (
            name, name, w, h, html.escape(alt, quote=True))
        if cap:
            out += '\n<figcaption>%s</figcaption>' % re.sub(r'\s+', ' ', cap)
        return out + '\n</figure>' + rest

    b = re.sub(r'<p><img src="media/media/image(\d+)\.\w+"[^>]*?alt="([^"]*)"\s*/></p>(\s*<p>.*?</p>)?', fig, b, flags=re.S)
    for c in CODE:
        b = re.sub(r'(?<![\w/">])' + re.escape(html.escape(c, quote=False)) + r'(?![\w<])', '<code>' + html.escape(c, quote=False) + '</code>', b)
    return b

def swap(b, old, new):
    flat = re.sub(r'\s+', ' ', old)
    pat = r'\s+'.join(re.escape(w) for w in flat.split(' '))
    b2, n = re.subn(pat, lambda m: new, b, count=1)
    if n != 1:
        sys.exit('swap failed: ' + old[:60])
    return b2

HEAD = '''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>%(title)s</title>
  <meta name="description" content="%(desc)s">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono&family=IBM+Plex+Sans:wght@400;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../../style.css">
</head>
<body>
  <main class="wrap">
    <a class="back" href="../">&larr; Osborne Executive repair and menu ROM</a>

    <header class="site" style="margin-top:20px">
      <p class="prompt">%(prompt)s</p>
      <h1>%(h1)s</h1>
      <p class="lead">%(lead)s</p>
    </header>

    <div>
%(nav)s
    </div>

'''
FOOT = '''
    <footer><a href="../">&larr; Back to Osborne Executive repair and menu ROM</a> · <a href="../../personal/">Miscellaneous projects</a> · <a href="../../">All projects</a></footer>
  </main>
</body>
</html>
'''
NAV = {'repair': ('repair/', 'Repair record'), 'dram': ('dram/', 'Dynamic RAM reference'), 'menu-rom': ('menu-rom/', 'Menu ROM and add-on')}

def nav(page):
    out = []
    for k, (href, label) in NAV.items():
        if k != page:
            out.append('      <a class="button secondary" href="../%s">%s</a>' % (href, label))
    out.append('      <a class="button secondary" href="../../osborne-executive/">Osborne Executive emulator</a>')
    out.append('      <a class="button secondary" href="../../osborne-executive/timing/">Timing bench</a>')
    return '\n'.join(out)

def lead_of(b):
    m = re.match(r'\s*<p>(.*?)</p>\s*', b, flags=re.S)
    return re.sub(r'\s+', ' ', m.group(1)), b[m.end():]

def main():
    images()
    h = open(SRC + '/all.html').read()
    parts = re.split(r'(?=<h1 )', h)
    rep, dram, menu = clean(parts[2], 'repair'), clean(parts[3], 'dram'), clean(parts[4], 'menu-rom')

    # repair record
    rep = re.sub(r',\s+serial\s+\d+', '', rep)
    rep = swap(rep, 'It is described in the other tab of this doc.',
               'The same tests are now option 1 of the <a href="../menu-rom/">menu ROM</a>.')
    rep = swap(rep, 'What misled us', 'What misled us')
    lead, rep = lead_of(rep)
    rep += '\n<h2 id="see-also">See also</h2>\n<p>The <a href="../dram/">dynamic RAM reference</a> explains what RAS and CAS do and what a 4164 needs from them. The <a href="../../osborne-executive/timing/">timing bench</a> simulates this part of the board chip by chip and can switch the UB24 fault on and off. Worked through with Claude.</p>\n'
    page('repair', 'Osborne Executive repair record',
         'How a blank-screen Osborne Executive was repaired: two bad character RAMs and a 74S74 flip-flop that cut the dynamic RAM RAS pulse from 320 ns to 75 ns, with the scope captures that found it.',
         'RAS 320 ns', 'Osborne Executive repair record', lead, rep)

    # dynamic RAM
    dram = swap(dram, 'This tab is the reference that was missing during the repair',
                'This page is the reference that was missing during <a href="../repair/">the repair</a>')
    dram = swap(dram, 'is in the Repair record tab under “How the board makes RAS and CAS”.',
                'is in the <a href="../repair/#how-the-board-makes-ras-and-cas">repair record</a> under “How the board makes RAS and CAS”.')
    dram = swap(dram, 'The timing bench (file “Osborne timing bench.html”, branch <code>osborne-timing</code> of the Z80 Bench repository, folder <code>timing/</code>)',
                'The <a href="../../osborne-executive/timing/">timing bench</a> (source in the <a href="https://github.com/fdimer/z80-bench/tree/osborne-timing/timing"><code>osborne-timing</code> branch</a> of the Z80 Bench repository)')
    lead, dram = lead_of(dram)
    page('dram', 'Dynamic RAM: RAS, CAS and refresh',
         'What RAS and CAS do inside a 4164 dynamic RAM, what a healthy read, write and refresh cycle looks like on a scope, the limits the chip sets, and what a faulty flip-flop did to them on an Osborne Executive.',
         'RAS* CAS* WE*', 'Dynamic RAM: RAS, CAS and refresh', lead, dram)

    # menu ROM
    menu = swap(menu, ', pushed on 23 December 2026.', '.')
    menu = swap(menu, 'of the osborne branch of', 'of the <code>osborne</code> branch of')
    menu = swap(menu, 'OSB_ROM=/path/to/your/EXEC-ROM.bin python3 build.py', '<code>OSB_ROM=/path/to/your/EXEC-ROM.bin python3 build.py</code>')
    menu = swap(menu, 'The emulator on the projects site runs the image',
                'The <a href="../../osborne-executive/">Osborne Executive emulator</a> runs the image')
    menu = swap(menu, 'No ROM image is published on the site', 'No ROM image is published here')
    menu = swap(menu, 'the board test should run as test ROM V3 did, all 11 tests OK',
                'the board test should run its 11 tests, all OK')
    menu = swap(menu, 'This sheet is my drawing, not an Osborne one, and the net name LATCH is mine.',
                'This sheet is a new drawing, not an Osborne one, and the net name LATCH is new.')
    menu = swap(menu, 'the 11 tests and scope loops of test ROM V3', 'the 11 tests and scope loops of the test ROM written for the repair')
    lead, menu = lead_of(menu)
    menu += '\n<p>The board tests in option 1 are the ones that found the faults in the <a href="../repair/">repair record</a>. Worked through with Claude.</p>\n'
    page('menu-rom', 'Menu ROM for the Osborne Executive',
         'A replacement boot ROM for the Osborne Executive: a 27512 behind a two-chip latch. Schematic, stripboard layout, how the code drives it, and a step-by-step bring-up. A reset shows a menu of tests, programs and the original ROM.',
         '27512 · 74LS74 · 74LS08', 'Menu ROM for the Osborne Executive', lead, menu)

def page(folder, title, desc, prompt, h1, lead, body):
    os.makedirs(OUT + '/' + folder, exist_ok=True)
    s = HEAD % dict(title=html.escape(title), desc=html.escape(desc, quote=True), prompt=prompt, h1=h1, lead=lead, nav=nav(folder)) + body + FOOT
    assert 'media/media' not in s and not re.search(r'serial\s+\d', s) and '@' not in re.sub(r'aWkward sn@ail', '', s) and '<input' not in s and ' tab ' not in s.replace('tab under', ''), folder
    open(OUT + '/' + folder + '/index.html', 'w').write(s)
    print(folder, len(s))

main()
