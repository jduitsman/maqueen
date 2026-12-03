#!/usr/bin/env python3
"""Zet bij het leerlingenboekje 'np' (nieuwe bladzijde) op stappen, zodat er per bladzijde maar weinig staat.
Gebruik: python3 layout-paginas.py [budget]  (standaard 170 gewogen woorden per bladzijde)"""
import re, sys
budget = int(sys.argv[1]) if len(sys.argv) > 1 else 170
p = 'leerlingenboekje.html'
s = open(p).read()
s = s.replace('<div class="step np">', '<div class="step">')
marks = [m.start() for m in re.finditer(r'<div class="step">', s)]
starts = [m.start() for m in re.finditer(r'<section class="sheet[^"]*start|<section class="sheet start', s)]
def weight(chunk):
    t = re.sub(r'<(script|style).*?</\1>', '', chunk, flags=re.S)
    rij = len(re.findall(r'class="tmrij', t))
    imgs = len(re.findall(r'<img', t)) - 2*len(re.findall(r'class="tmrij2', t)) - 3*len(re.findall(r'class="tmrij"', t)) + 0
    boxes = len(re.findall(r'class="box', t))
    t = re.sub(r'<[^>]+>', ' ', t)
    w = len(t.split())
    return w + max(imgs,0) * 140 + rij * 90 + boxes * 12
# eenheden: van sectiestart/stap tot volgende stap of sectiestart
bounds = sorted(set(marks + starts + [len(s)]))
out = []; page = 0; pos = {}
chunks = []
for a, b in zip(bounds, bounds[1:]):
    chunks.append((a, b, a in marks, a in starts))
page_w = 0
np_pos = []
for a, b, is_step, is_start in chunks:
    w = weight(s[a:b])
    if is_start:
        page_w = w
        if w > budget: page_w = budget  # een lesvoorblad blijft apart
        continue
    if is_step:
        if page_w + w > budget and page_w > 0:
            np_pos.append(a); page_w = min(w, budget)
        else:
            page_w += w
for a in reversed(np_pos):
    s = s[:a] + '<div class="step np">' + s[a + len('<div class="step">'):]
open(p, 'w').write(s)
print('nieuwe-pagina-stappen:', len(np_pos), 'van', len(marks))
