#!/usr/bin/env python3
"""Rebuild Rocket Base into one HTML file: head + style + three.js + app (src/* in order.txt) + tail."""
import os
R=os.path.dirname(os.path.abspath(__file__)); rd=lambda p: open(os.path.join(R,p),encoding='utf-8').read()
app="if(window.THREE&&THREE.ColorManagement)THREE.ColorManagement.legacyMode=false;\n"
for n in rd('order.txt').split():
    part=rd(f'src/{n}.js')
    if n=='assets': part=part.replace('/*@ASSETDATA@*/',rd('src/assets_data.js'))
    app+=part
    if not part.endswith('\n'): app+='\n'
html=rd('head.html')+'<style>'+rd('style.css')+'</style>'+rd('body.html')+'<script>'+rd('three.js')+'</script>\n<script>'+app+'</script>'+rd('tail.html')
out=os.path.join(R,'Rocket_Base.html'); open(out,'w',encoding='utf-8').write(html); print(len(html))
