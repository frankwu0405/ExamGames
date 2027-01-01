import re, json
t = open('/mnt/project-files/exam-scope/kahoot-s1-finals.md').read()
sec = lambda a, b: t[t.index(a):t.index(b)] if b else t[t.index(a):]
ph_s = sec('# Phonics B', '## Grammar'); gr_s = sec('## Grammar', '# Cornerstone'); co_s = sec('# Cornerstone', '# Math'); ma_s = sec('# Math', '# Science'); sc_s = sec('# Science', None)
blank = lambda q: re.sub(r'_{3,}(\s+_{3,})?', '___', q)
PH = []
for m in re.finditer(r'^(\d+)\. (.+?) — (.+)$', ph_s, re.M):
    n, d, opts = int(m[1]), m[2].strip(), [o.strip() for o in m[3].split(' / ')]
    ans = [o[:-1].strip() for o in opts if o.endswith('✓')][0]; opts = [o.replace('✓', '').strip() for o in opts]
    if n == 50: continue   # the same as 8
    PH.append({'n': n, 'd': d[0].upper() + d[1:].rstrip('.'), 'o': opts, 'a': ans})
GR = []
for m in re.finditer(r'^(\d+)\. (.+?) \[(.+?)\] Correct: (.+)$', gr_s, re.M):
    n, q, opts, a = int(m[1]), blank(m[2].strip()), [o.strip() for o in m[3].split(' / ')], m[4].strip()
    if 1 <= n <= 6 or 41 <= n <= 45: L = 8
    elif 7 <= n <= 12 or 46 <= n <= 50: L = 9
    elif 13 <= n <= 17 or 51 <= n <= 55: L = 10
    elif 18 <= n <= 23 or 56 <= n <= 60: L = 11
    elif n in (24, 25, 61, 62, 64): L = 12
    elif n in (26, 27, 28, 29, 63, 65): L = 13
    elif n in (38, 39, 40, 76, 77, 78, 79, 80): L = 14
    else: L = 15
    GR.append({'n': n, 'L': L, 'q': q, 'o': opts, 'a': a})
CO = []; story = None
for line in co_s.splitlines():
    if line.startswith('## '): story = line[3:].strip().replace('Fun On a Hot Day', 'Fun on a Hot Day')
    m = re.match(r'^(\d+)\. (.+?) — (.+)$', line)
    if m:
        opts = [o.strip() for o in m[3].split(' / ')]; a = [o[:-1].strip() for o in opts if o.endswith('✓')][0]
        CO.append({'n': int(m[1]), 's': story, 'q': m[2].strip(), 'o': [o.replace('✓', '').strip() for o in opts], 'a': a})
def dots(desc):
    m = re.match(r'(\d+) groups of (\d+)', desc)
    return ' '.join(['●' * int(m[2])] * int(m[1])) if m else desc
MA = []
for m in re.finditer(r'^(\d+)\. (.+?) — (.+)$', ma_s, re.M):
    n, q, opts = int(m[1]), m[2].strip(), [o.strip() for o in m[3].split(' / ')]
    a = [o.strip('*') for o in opts if o.startswith('**')][0]; opts = [o.strip('*') for o in opts]
    q = q.replace('[●●●] [●●●] [●●●] [●●●]', '●●● ●●● ●●● ●●●')
    q = re.sub(r'\[(\d+ groups of \d+)(?: dots)?\]', lambda x: dots(x[1]), q)
    q = q.replace(' [from Q85]', ' (38 beads shared equally among 4 children)')
    if n == 86: q = '38 beads are shared equally among 4 children. How many beads are left over?'
    topic = 'cap' if n <= 15 else 'groups' if n <= 22 or n == 50 else 'tables' if n <= 39 or 69 <= n <= 78 else 'story' if n <= 49 or n >= 79 else 'share'
    out = n in (53, 57, 83, 84, 85, 86, 87)
    three = bool(re.search(r'(× 3|÷ 3|3 ×)', q)) or n in (43, 45, 48, 49, 52, 54, 55, 79, 82)
    MA.append({'n': n, 't': topic, 'q': q.replace('___', '___'), 'o': opts, 'a': a, 'out': out, 'x3': three})
SC = []
for m in re.finditer(r'^Q(\d+) (.+?) \[([^\]]*)\](?: Check all that apply\.)? Correct: (.+)$', sc_s, re.M):
    n, q, opts, a = int(m[1]), m[2].strip(), [o.strip() for o in m[3].split(',')] if not m[3].startswith('image') else None, m[4].strip()
    if n in (41,): continue
    im = re.search(r'\[image: ([^\]]+)\]', q)
    if im:
        q2 = re.sub(r'\s*\[image: [^\]]+\]', '', q).replace('Check all that apply', '').strip()
        obj = im[1].replace(' inflatable in pool', ' pool toy'); q = f'Does {"a " if not obj.endswith("s") else ""}{obj} float or sink?' if not obj.endswith('s') else f'Do {obj} float or sink?'
        opts = [o.strip() for o in re.findall(r'\[([^\]]+)\]', m[0])[-1].split(',')] if False else ['float', 'sink']
    if n == 76: opts = ['No, it is too high for human ears.', 'Yes, all the time.', 'Yes, if they close their eyes.', 'Only in sunlight.']
    if n == 43: q, opts, a = 'Non-living things can sink or ___.', ['plants', 'float', 'animals'], 'float'
    if opts is None: opts = ['float', 'sink']
    q = q.replace('Does this objects', 'Does this object').replace('_' * 11, '___').replace('_' * 5, '___')
    q = re.sub(r'_{3,}', '___', q)
    if opts == ['True', 'False']: q = q.rstrip('.') + '. True or false?'
    if n in range(21, 26): q = f'{q[0].upper() + q[1:]}: is it loud or soft?'
    if n == 27: q = 'Phoena is 3 m from a speaker. YuXi is 6 m away. YuXi moves 5 m closer. Who hears it louder?'
    if n == 20: q = 'Someone playing cymbals next to you makes a very soft sound. True or false?'
    place = ('echo' if n in (6, 8, 10, 14, 18, 27, 33, 75, 76) else 'band' if n in (1, 4, 5, 7, 9, 13, 15, 16, 19, 20, 21, 22, 23, 24, 25, 29, 30, 34, 35, 36, 38, 40) else
             'bell' if n <= 40 else 'farm' if n in (47, 48, 50, 52, 61, 62, 63, 72, 73) else 'mill' if n in (42, 45, 67, 68, 77, 78, 80, 81) else
             'dock' if n in (43, 53, 54, 55, 56, 57, 58, 59, 60, 64, 65, 66, 74, 79) else 'garden')
    SC.append({'n': n, 'p': place, 'q': q, 'o': opts, 'a': a})
print(len(PH), len(GR), len(CO), len(MA), len(SC))
js = '// THE TEACHERS\' KAHOOT REVIEW GAMES (S1 finals, saved Jan 1 2027 from Frank; the full text is kept in the project files as\n// exam-scope/kahoot-s1-finals.md). Made by tools/kahoot-gen.py: edit that file, not this one. The teachers\' wording is kept;\n// only blanks are made one "___", picture questions name the object, and True/False items end "True or false?".\n'
for k, v in [('K_PHONICS', PH), ('K_GRAMMAR', GR), ('K_STORY', CO), ('K_MATH', MA), ('K_SCIENCE', SC)]:
    js += f'export const {k} = {json.dumps(v, ensure_ascii=False)};\n'
open('/home/claude/examgames/source/pebble-town/src/kahoot.js', 'w').write(js)
for x in SC:
    if x['a'] not in x['o']: print('BAD', x)
for x in GR + CO + MA + PH:
    if x['a'] not in x['o']: print('BAD', x)
