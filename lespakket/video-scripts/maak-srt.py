#!/usr/bin/env python3
"""Maakt uit cues.json: ondertiteling (.srt en .vtt), voorleestekst en een tijdlijst."""
import json, re, sys, os
d, naam = sys.argv[1], sys.argv[2]
cues = json.load(open(os.path.join(d, 'cues.json')))
def tc(t, sep=','):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d}{sep}{ms:03d}'
def wrap(z, n=42):
    if len(z) <= n: return z
    w = z.split(); best = None
    for i in range(1, len(w)):
        a, b = ' '.join(w[:i]), ' '.join(w[i:])
        if len(a) <= n and len(b) <= n:
            sc = abs(len(a) - len(b))
            if best is None or sc < best[0]: best = (sc, a + '\n' + b)
    return best[1] if best else z
subs = []
for c in cues:
    tekst = c['text'].replace('makecode punt microbit punt org', 'makecode.microbit.org')
    zinnen = [z for z in re.split(r'(?<=[.?!:])\s+', tekst) if z]
    # lange zinnen opknippen op komma
    stukken = []
    for z in zinnen:
        if len(z) > 84 and ', ' in z:
            delen = z.split(', '); cur = delen[0]
            for dd in delen[1:]:
                if len(cur) + len(dd) + 2 <= 84: cur += ', ' + dd
                else: stukken.append(cur + ','); cur = dd
            stukken.append(cur)
        else: stukken.append(z)
    tot = sum(len(z) for z in stukken); t = c['start']
    for z in stukken:
        dur = c['dur'] * len(z) / tot
        subs.append((t, t + max(dur - 0.05, 0.6), wrap(z))); t += dur
subs = [(a_, min(b_, subs[i+1][0] - 0.04) if i + 1 < len(subs) else b_, z_) for i, (a_, b_, z_) in enumerate(subs)]
with open(os.path.join(d, naam + '.srt'), 'w') as f:
    for i, (a, b, z) in enumerate(subs, 1): f.write(f'{i}\n{tc(a)} --> {tc(b)}\n{z}\n\n')
with open(os.path.join(d, naam + '.vtt'), 'w') as f:
    f.write('WEBVTT\n\n')
    for i, (a, b, z) in enumerate(subs, 1): f.write(f'{tc(a, ".")} --> {tc(b, ".")}\n{z}\n\n')
with open(os.path.join(d, naam + '-voorleestekst.txt'), 'w') as f:
    f.write(f'VOORLEESTEKST {naam.upper()}\nElk fragment is een los stukje voor de AI-stem. Zet het geluid in DaVinci op de starttijd die erbij staat.\n\n')
    for c in cues: f.write(f"[{c['n']:02d}]  start {tc(c['start'], '.')[3:-1]}   (ruimte: {c['dur']*1.18+0.8:.1f} s)\n{c['text']}\n\n")
with open(os.path.join(d, naam + '-alleen-tekst.txt'), 'w') as f:
    f.write('\n\n'.join(c['text'] for c in cues) + '\n')
with open(os.path.join(d, naam + '-tijdlijst.csv'), 'w') as f:
    f.write('nr;start;eind_stem_geschat;tekst\n')
    for c in cues: f.write(f"{c['n']};{tc(c['start'], '.')};{tc(c['start'] + c['dur'], '.')};\"{c['text']}\"\n")
print(len(cues), 'fragmenten,', len(subs), 'ondertitels, einde', tc(cues[-1]['start'] + cues[-1]['dur']))
