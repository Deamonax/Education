import sys,re,json
sys.path.insert(0,'/home/claude/heb')
from dicta_onnx import Dicta
d=Dicta('/home/claude/heb/dicta.onnx')
N=re.compile('[\u0591-\u05bd\u05bf-\u05c7]')
def nk(s):
  r=d.add_diacritics(s); r=r.replace('|','')
  return r
o={}
for l in open('words.txt'):
  p=l.strip().split('|');o[p[0]]=nk(p[0])
for f in ('peel.txt','suffix.txt'):
  for l in open(f):
    p=l.strip().split('|');w=p[0].replace('+','').replace('*','');o[w]=nk(w)
for l in open('roots.txt'):
  for x in l.strip().split('|')[2].split(','): w=x.split(':')[0]; o.setdefault(w,nk(w))
for l in open('homo.txt'):
  p=l.rstrip().split('|')
  if '=' not in p[1]: o[p[0]]=nk(p[0])
for l in open('sent.txt'):
  p=l.split('|');o[p[0]]=nk(p[0])
for l in open('texts.txt'):
  l=l.rstrip('\n')
  if l and l[0] not in '#?': o[l]=nk(l)
json.dump(o,open('nik.json','w'),ensure_ascii=False,indent=0)
bad=[(k,v) for k,v in o.items() if N.sub('',v)!=k]
print(len(o),'afwijkend',len(bad));print(bad[:20])
