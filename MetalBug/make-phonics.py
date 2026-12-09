import json
from difflib import SequenceMatcher
from pathlib import Path
intro=[
 dict(title='LIGHT THE NIGHT',rule='igh · i_e',note='Different spellings. The same long i sound.',pairs=[['shin','shine','i_e'],['light','night','igh']],guide=[['shine','shin','shine','shin'],['bright','bright','brim','bring']]),
 dict(title='FADE THE BARS',rule='a_e · ai',note='Read the vowel team. Then check every consonant.',pairs=[['cap','cape','a_e'],['rain','train','ai']],guide=[['cape','cap','cape','cup'],['trail','train','trail','tail']]),
 dict(title='SOUND THE FOREST',rule='ou · ow',note='In these words, ou and ow sound like ow! Other words can sound different.',pairs=[['round','ground','ou'],['brown','crown','ow']],guide=[['shout','shut','shout','shot'],['found','found','round','fond']]),
 dict(title='CATCH THE CONNECTION',rule='tch · ch',note='tch works as one sound. After a short vowel, it is a common spelling: catch, fetch. Compare bench. Exceptions include much, such and rich.',pairs=[['cash','catch','tch'],['bench','lunch','ch']],guide=[['catch','cash','catch','cat'],['fetch','fresh','fetch','fret']])
]
# contrast word/options; transformation source/left/right/unit/options/target;
# precise whole-word contrast; printed sentence plus alternatives; transfer sentence chunks/extra/target
rows=[[
 ['shine',['shin','shine','shone'],['light','','ight','n',['n','r','t'],'night'],['flight',['light','flight','fright']],['The bright lights slide across the room.',['The bright lights slip across the room.','The bright lights slide across the roof.']],['The frightened guards','watch the bright light','shine through the window.','shin through the window.','frightened']],
 ['cape',['cap','cape','cope'],['gate','','ate','l',['l','g','d'],'late'],['trail',['train','trail','tail']],['Nara taps her pass on the cage bars.',['Nara taps her pass on the cave bars.','Nara taps her pass on the cage bags.']],['The pale light','fades away','beside the open gate.','feeds away','pale']],
 ['shout',['shut','shout','shoot'],['round','','ound','gr',['gr','f','r'],'ground'],['found',['fond','found','round']],['Scientists found bones near Finn’s house.',['Scientists found stones near Finn’s house.','Scientists found bones near Finn’s horse.']],['A brown mouse','runs around','the edge of the forest.','runs along','around']],
 ['catch',['cash','catch','cat'],['match','','atch','c',['c','m','p'],'catch'],['stretch',['stretch','scratch','fetch']],['The dinosaur is close enough to catch Vex.',['The dinosaur is close enough to cash Vex.','The dinosaur is close enough to catch Finn.']],['A small hatch','stands beside','the thick cable.','the thin cable.','hatch']]
],[
 ['slide',['slid','slide','slip'],['night','','ight','r',['r','l','s'],'right'],['fright',['flight','fright','fight']],['The ships shine bright lights through the windows.',['The ships shine bright lights through the winters.','The ships shine bright lights above the windows.']],['The moonlight','shines on a white vine','beside the tower.','shins on a white vine','moonlight']],
 ['fade',['fad','fade','feed'],['rain','','ain','tr',['tr','r','p'],'train'],['brain',['bran','brain','braid']],['The red light fades as Finn leaves the cage.',['The red light feeds as Finn leaves the cage.','The red light fades as Finn leaves the cave.']],['A brave sailor','waits beside','the pale blue gate.','the pale blue gap.','sailor']],
 ['loud',['load','loud','lid'],['house','','ouse','m',['m','h','bl'],'mouse'],['crown',['crowd','crown','clown']],['Vex hears a loud sound behind the grey rocks.',['Vex hears a loud sound beside the grey rocks.','Vex hears a loud sound behind the green locks.']],['A small brown owl','looks down','at the shaking ground.','at the shining ground.','owl']],
 ['fetch',['fresh','fetch','fret'],['catch','','atch','m',['m','c','p'],'match'],['switch',['switch','stitch','swish']],['Toby catches the thick cable between his teeth.',['Toby catches the thin cable between his teeth.','Toby catches the thick table between his teeth.']],['A patch of moss','covers the latch','beside the gate.','covers the lash','latch']]
]]
sets=[]
for bank in rows:
 parts=[]
 for ch,row in enumerate(bank):
  word,opts,tr,whole,sent,transfer=row
  before,left,right,unit,units,target=tr
  a,b,c,extra,focus=transfer
  tasks=[dict(id=0,mode='contrast',word=word,options=opts,answer=word),dict(id=1,mode='change',word=target,before=before,left=left,right=right,answer=unit,options=units),dict(id=2,mode='contrast',word=whole[0],options=whole[1],answer=whole[0]),dict(id=3,mode='sentence',word=whole[0],line=sent[0],answer=sent[0],options=[sent[0],*sent[1]]),dict(id=4,mode='transfer',word=focus,line=' '.join([a,b,c]),chunks=[a,b,c],extra=extra,extraAt=max(range(3),key=lambda i:SequenceMatcher(None,[a,b,c][i],extra).ratio()))]
  for t in tasks:t['rule']=intro[ch]['rule']
  parts.append(tasks)
 sets.append(parts)
out='/* Ordered learning progression; two independent sets. Transfer sentences are practice transmissions, not story quotations. */\nconst E11_LESSONS='+json.dumps(intro,ensure_ascii=False,separators=(',',':'))+';\nconst E11_PRACTICE='+json.dumps(sets,ensure_ascii=False,separators=(',',':'))+';\n'
Path('ep11-work/ep11-phonics-data.js').write_text(out)
