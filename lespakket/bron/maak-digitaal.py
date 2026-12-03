#!/usr/bin/env python3
"""Maakt uit leerlingenboekje.html een digitale versie met knoppen per les: ../digitaal/index.html"""
import re, os, shutil
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, '..', 'digitaal')
os.makedirs(out, exist_ok=True)
s = open(os.path.join(here, 'leerlingenboekje.html')).read()
secs = re.findall(r'<section class="sheet[^"]*">.*?</section>', s, flags=re.S)

home = secs[0]
groups = []          # (id, titel, kleurklasse, [html])
cur = None
for sec in secs[1:]:
    m = re.search(r'<div class="nr">Les (\d)</div><h2>(.*?)</h2>', sec)
    if m:
        n = m.group(1); titel = re.sub('<[^>]+>', '', m.group(2))
        kl = re.search(r'<section class="sheet[^"]*?\b(l\d|lpijl)\b', sec).group(1)
        cur = ['les' + n, 'Les ' + n, titel, kl, []]
        groups.append(cur)
    elif 'Hulppagina' in sec:
        cur = ['hulp', 'Hulp', 'Hulppagina en woordenlijst', 'l1', []]; groups.append(cur)
    elif 'Voor je begint' in sec:
        cur = ['begin', 'Voor je begint', 'Voor je begint', 'l1', []]; groups.insert(0, cur)
    cur[4].append(sec)

def schoon(sec):
    sec = re.sub(r'<section class="sheet[^"]*?\b(start|cover)\b', '<section class="sheet', sec)
    sec = sec.replace('class="sheet start ', 'class="sheet ')
    sec = re.sub(r'<div class="step np">', '<div class="step">', sec)
    sec = re.sub(r' pgb"', '"', sec); sec = sec.replace('plain pgb', 'plain')
    return sec

# startpagina: kaartjes worden knoppen
tiles = re.findall(r'<div class="tile (\w+)"><span>Les (\d)</span>(.*?)</div>', home, flags=re.S)
tegels = ''.join(f'<a class="tile {kl}" href="#les{n}"><span>Les {n}</span>{rest}</a>' for kl, n, rest in tiles)
hero = re.search(r'<div class="hero">.*?</div>\s*</div>\s*</div>', home, flags=re.S).group(0)
startpagina = f'''<section class="sheet cover l1">
  <div class="kicker">Technologie · brugklas · 5 lessen</div>
  <h1>AI-robot</h1>
  <p class="lead">Je leert een computer kaarten herkennen. Daarna rijdt je robot op wat de camera ziet.</p>
  {hero}
  <h2 class="plain" style="margin-top:8mm">Kies je les</h2>
  <div class="tiles">{tegels}</div>
  <div class="snel">
    <a class="knop" href="#begin">Voor je begint</a>
    <a class="knop" href="../" target="_blank" rel="noopener">AI-afstandsbediening openen</a>
    <a class="knop" href="https://makecode.microbit.org" target="_blank" rel="noopener">MakeCode openen</a>
    <a class="knop" href="https://teachablemachine.withgoogle.com/" target="_blank" rel="noopener">Teachable Machine openen</a>
    <a class="knop" href="#hulp">Hulp nodig?</a>
  </div>
  <div class="box extra"><h4>Ons team</h4>
    <p><label>Naam 1 <input class="inp" data-w="naam1"></label> <label>Naam 2 <input class="inp" data-w="naam2"></label></p>
    <p><label><strong>Ons teamnummer</strong> (van je docent, je hebt het in les 4 nodig) <input class="inp kort" data-w="team" inputmode="numeric"></label></p>
  </div>
</section>'''

volgorde = [g[0] for g in groups]
art = [f'<article id="a-start" data-nav="start">{startpagina}</article>']
for i, (gid, kort, titel, kl, secs_) in enumerate(groups):
    vorige = volgorde[i-1] if i > 0 else 'start'
    volgende = volgorde[i+1] if i+1 < len(volgorde) else None
    nav = f'<nav class="onder"><a class="knop" href="#{vorige}">← Terug</a>'
    nav += f'<a class="knop groot" href="#{volgende}">Volgende →</a>' if volgende else '<a class="knop groot" href="#start">Naar het begin</a>'
    nav += '</nav>'
    art.append(f'<article id="a-{gid}" data-nav="{gid}" hidden>' + ''.join(schoon(x) for x in secs_) + nav + '</article>')

knoppen = '<a href="#start" data-t="start">Start</a><a href="#begin" data-t="begin">Voor je begint</a>' + ''.join(
    f'<a href="#{g[0]}" data-t="{g[0]}" class="{g[3]}">{g[1]}</a>' for g in groups if g[0].startswith('les')) + '<a href="#hulp" data-t="hulp">Hulp</a>'

# voorkeur: alleen gebruikte plaatjes kopiëren
html = ''.join(art)
os.makedirs(os.path.join(out, 'afbeeldingen'), exist_ok=True)
for f in set(re.findall(r'afbeeldingen/([\w\-.]+)', html)):
    shutil.copy(os.path.join(here, 'afbeeldingen', f), os.path.join(out, 'afbeeldingen', f))
shutil.copy(os.path.join(here, 'stijl.css'), os.path.join(out, 'stijl.css'))

css = open(os.path.join(here, 'digitaal.css')).read()
js = open(os.path.join(here, 'digitaal.js')).read()
page = f'''<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>AI-robot – digitaal boekje</title>
<link rel="stylesheet" href="stijl.css">
<style>{css}</style>
</head>
<body class="ruim digi">
<header class="top"><strong class="merk">AI-robot</strong><nav>{knoppen}</nav></header>
<main>{html}</main>
<script>{js}</script>
</body>
</html>'''
open(os.path.join(out, 'index.html'), 'w').write(page)
print('klaar:', len(groups), 'delen,', round(len(page)/1024), 'kB')
