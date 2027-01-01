import json,sys
sys.path.insert(0,'/home/claude/heb')
from tr import *
o={k:norm(v) for k,v in json.load(open('nik.json')).items()}
def chk(w,t):
  if not match(o[w],t): print(w,o[w],tr(o[w].replace(' ','_')) if ' ' not in w else ' '.join(map(tr,o[w].split())),t,sep=' | ')
for f in('words.txt','peel.txt','suffix.txt'):
  print('##',f)
  for l in open(f):
    p=l.strip().split('|');chk(p[0].replace('+','').replace('*',''),p[1])
print('## roots')
for l in open('roots.txt'):
  for x in l.strip().split('|')[2].split(','): a=x.split(':');chk(a[0],a[1])
