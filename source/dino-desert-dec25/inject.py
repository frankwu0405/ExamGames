# python3 inject.py <valley index.html> <add-on js> <hook html> → patches the valley in place: the four lesson islands in its island list, the add-on, the hook
import sys, re
p, addon, hook = sys.argv[1:4]
s = open(p, encoding='utf-8').read()
# 1. take out anything we added before
s = re.sub(r'<!-- dvx:start -->.*?<!-- dvx:end -->\n?', '', s, flags=re.S)
s = re.sub(r'<script>\n/\* (The Desert King hook|Finals hook).*?</script>\n?', '', s, flags=re.S)
# 2. the islands: Science Island takes Glow Lagoon's spot ("coming soon"), three more around the main land
old = '{id:"lagoon",name:"Glow Lagoon",icon:"\\u2728",x:62,z:-104,r:24,theme:"lagoon",ch:"c5",blurb:"Something is glowing out there\\u2026",soon:!0}]'
new = ('{id:"science",name:"Science Island",icon:"\\u{1F52C}",x:66,z:-112,r:36,theme:"isle",blurb:"Homes for the dino families freed in the Iron Quarry."},'
       '{id:"story",name:"Story Island",icon:"\\u{1F4D6}",x:-92,z:-98,r:36,theme:"isle",blurb:"Homes for the families freed in the Red Badlands."},'
       '{id:"words",name:"Word Island",icon:"\\u{1F524}",x:112,z:104,r:44,theme:"isle",blurb:"Homes for the families freed in the Dune Sea."},'
       '{id:"numbers",name:"Number Island",icon:"\\u{1F522}",x:-106,z:108,r:36,theme:"isle",blurb:"Homes for the families freed in the Forest Kingdom."}]')
if old in s: s = s.replace(old, new)
elif 'id:"story",name:"Story Island"' not in s: raise SystemExit('island list not found')
# 3. the add-on and the hook, just before </body>
js = open(addon, encoding='utf-8').read(); hk = open(hook, encoding='utf-8').read()
block = '<!-- dvx:start -->\n<script>' + js + '</script>\n' + hk + '\n<!-- dvx:end -->\n'
i = s.rindex('</body>'); s = s[:i] + block + s[i:]
open(p, 'w', encoding='utf-8').write(s); print('patched', p, round(len(s) / 1024), 'KB')
