import json,sys,re
sys.path.insert(0,'/home/claude/heb')
from tr import *
R={k:norm(v) for k,v in json.load(open('nik.json')).items()}
F={'חשוב':'חָשׁוּב','לקחת':'לָקַחַת','אורז':'אוֹרֶז','סלט':'סָלָט','מלפפון':'מְלָפְפוֹן','תה':'תֵּה','פלאפל':'פָלָאפֶל','סופר':'סוּפֶּר','שוק':'שׁוּק','למעלה':'לְמַעְלָה','מורה':'מוֹרֶה','דוד':'דּוֹד','שבוע':'שָׁבוּעַ','פה':'פֶּה','גב':'גַּב','חום':'חוּם','רעב':'רָעֵב','צמא':'צָמֵא','לפתוח':'לִפְתּוֹחַ','לשמוע':'לִשְׁמוֹעַ','שכן':'שָׁכֵן','שבבית':'שֶׁבַּבַּיִת','לילדים':'לַיְלָדִים','במכונית':'בַּמְּכוֹנִית','שיש':'שֶׁיֵּשׁ','שהים':'שֶׁהַיָּם','שלו':'שֶׁלּוֹ','עובדות':'עוֹבְדוֹת','שמור':'שָׁמוּר','משחקים':'מִשְׂחָקִים','הנחה':'הֲנָחָה','אישה':'אִישָׁה','סבתא':'סַבְתָא','דבר':'דָּבָר','מזוודה':'מִזְוָודָה','משהו':'מַשֶּׁהוּ'}
F.update({'עם':'עִם','אותו':'אוֹתוֹ','אל':'אֶל','בואו':'בּוֹאוּ','כאילו':'כְּאִילּוּ','שני':'שְׁנֵי','מנסה':'מְנַסֶּה','עבור':'עֲבוּר','עשה':'עָשָׂה','נוכל':'נוּכַל','במקום':'בִּמְקוֹם','מקווה':'מְקַוֶוה','ממנו':'מִמֶּנּוּ','מיד':'מִיָּד','פנים':'פָּנִים','ליד':'לְיַד','מפה':'מַפָּה','אחרים':'אֲחֵרִים','חודשים':'חוֹדָשִׁים','מספר':'מִסְפָּר','חברה':'חֶבְרָה','אביב':'אָבִיב','סתיו':'סְתָיו','רופאה':'רוֹפְאָה'})
R.update(F)
import unicodedata
U=lambda x:unicodedata.normalize('NFC',x)
R={k:U(v) for k,v in R.items()}
S=[('הָלַכְתִּי לְסַפֵּר','הָלַכְתִּי לַסַּפָּר'),('אִמָּא, זֶה הַתִּיק שֶׁלְּךָ','אִמָּא, זֶה הַתִּיק שֶׁלָּךְ'),('אֶת הַדּוֹד כְּדֵי','אֶת הַדּוּד כְּדֵי'),('כְּבָר שֶׁבַע','כְּבָר שָׂבֵעַ'),('הַמֶּלַח יָרַד','הַמַּלָּח יָרַד'),('חֲסַר','חָסֵר'),('חָסַר','חָסֵר'),('כַּתָב','כְּתָב'),('קְנָה לִי','קְנֵה לִי'),('הַכְּבִישׁ חָלַק','הַכְּבִישׁ חָלָק'),('בְּשָׁעָה','בַּשָּׁעָה'),('בְּשָּׁעָה','בַּשָּׁעָה'),('לְחֳודָשִׁים','לַחוֹדָשִׁים'),('סָלֶט','סָלָט'),('סֶלֶט','סָלָט'),('אוֹרָז','אוֹרֶז'),('לְרוֹפֵא בְּיוֹם','לָרוֹפֵא בְּיוֹם'),('דָּוִד יוֹסִי','דּוֹד יוֹסִי'),('סָבְתָא','סַבְתָא'),('שֶׁלֶּהּ','שֶׁלָּהּ'),('סָגֹוּר','סָגוּר'),('לִפְּגִישָׁה לֹא','לַפְּגִישָׁה לֹא')]
N=re.compile('[\u0591-\u05bd\u05bf-\u05c7]')
S=[(U(a),U(b)) for a,b in S]
st=lambda s:N.sub('',s)
used=set()
for k in R:
  for a,b in S:
    if a in R[k] and st(a) in k: R[k]=R[k].replace(a,b);used.add(a)
print('ongebruikt:',[a for a,b in S if a not in used])
bad=[(k,R[k]) for k in R if st(R[k])!=k];print('afwijkend',bad)
known={}
for k,v in R.items():
  for w in v.split():
    for m in re.finditer('([א-ת])([\u05b0-\u05c7]*)ו(?![\u05b0-\u05c7])',w):
      if not any(x in VS for x in m[2]) and m[1]!='ו': print('kale vav:',k[:30],w)
OV={'לַכִּיוּוּן':'lakivun','הַיי':'hey','וּבְאֵילַת':'uveeilat','בְּחֵיפָה':'becheifa','חֵיפָה':'cheifa','בְּ־15':'be-','לְחוֹדָשִׁים':'lechodashim','מֵרֹאשׁ':'merosh','מְעוּנְיָין':'meunyan','וּלְהָבִיא':'ulehavi','שְׂכַר':'schar','מִזְוָודָה':'mizvada'}
OV={U(a):b for a,b in OV.items()}
def say(w):
  b0=w.strip('.,:?!"');
  if b0 in OV: return OV[b0]
  # uitspraak voor de tikhulp
  if st(w) in known and known[st(w)][0]==w: return known[st(w)][1]
  L=re.findall('([א-ת])([\u05b0-\u05c7]*)',w)
  t=tr(w); parts=t.split('~'); o=parts[0]
  nsh=[i for i,(c,m) in enumerate(L) if SH in m and not(i==len(L)-1)]
  for n,p in enumerate(parts[1:]):
    i=nsh[n] if n<len(nsh) else None; e=''
    if i is not None:
      if i==0 and L[0][0] in 'מנלריובת': e='e'
      elif n and nsh[n-1]==i-1: e='e'
      elif i+1<len(L) and L[i][0]==L[i+1][0]: e='e'
      elif L[i][0]=='י' and i==1: e='e'
      elif i+1<len(L) and L[i+1][0] in 'אהחע' and L[i][0] in 'בלכ' and i<2: e='e'
      elif i==1 and DG in L[1][1] and L[0][0] in 'הבלו' and L[1][0] in 'מנלרי': e='e'
    o+=e+p
  return re.sub('ay$','ai',o.replace('ayv','av').replace('iyy','iy'))
W=[]
def chk(w,t):
  if not match(R[w],t): print('uitspraak?',w,R[w],' '.join(map(tr,R[w].split())),t)
freq={}
for i,l in enumerate(open('../he50.txt')):
  p=l.split(); freq[p[0]]=int(p[1])
tot=sum(freq.values())
for l in open('words.txt'):
  w,t,e=l.strip().split('|'); known[w]=(R[w],t)
  chk(w,t)
  W.append([w,R[w],t,e,round(1e5*freq.get(w,0)/tot,1)])
def seg(s):
  out=[]
  for tok in s.split(' '):
    out.append([tok, say(tok) if re.search('[א-ת]',tok) else ''])
  return out
P=[]
for f,k in(('peel.txt','p'),('suffix.txt','s')):
  for l in open(f):
    p=l.strip().split('|'); w=p[0].replace('+','').replace('*','')
    if w=='לפה':continue
    chk(w,p[1])
    parts=p[0].split('+')
    P.append({'k':k,'w':w,'n':R[w],'t':p[1],'e':p[2],'parts':[x.replace('*','') for x in parts],'core':next(i for i,x in enumerate(parts) if x[0]=='*'),'why':p[3] if len(p)>3 else ''})
H=[];cur=None
for l in open('homo.txt'):
  p=l.rstrip('\n').split('|')
  if '=' in p[1]:
    cur={'w':p[0],'o':[x.split('=') for x in p[1].split(';')],'s':[]};H.append(cur)
    for o in cur['o']: 
      if o[0]=='yaldah':o[0]='yalda'
  else: cur['s'].append([p[0],R[p[0]],int(p[1])])
W.sort(key=lambda w:-w[4])
RT=[]
for l in open('roots.txt'):
  r,m,ws=l.strip().split('|');[chk(*x.split(':')[:2]) for x in ws.split(',')]; RT.append({'r':r,'m':m,'w':[[a,R[a],b,c] for a,b,c in(x.split(':') for x in ws.split(','))]})
SE=[[a,R[a],b] for a,b in(l.strip().split('|') for l in open('sent.txt'))]
T=[];cur=None
for l in open('texts.txt'):
  l=l.rstrip('\n')
  if not l:continue
  if l[0]=='#':
    k,lv,t=l[1:].split('|');cur={'id':'t%02d'%(len(T)+1),'k':k,'lv':int(lv),'t':t,'x':[],'q':[]};T.append(cur)
  elif l[0]=='?': q=l[1:].split('|');cur['q'].append([q[0],q[1:]])
  else: cur['x'].append(seg(R[l]))
import os
os.makedirs('/home/claude/education/kore/public',exist_ok=True)
D=dict(W=W,P=P,H=H,R=RT,S=SE,T=T)
open('/home/claude/education/kore/public/data.js','w').write('/* generated by tools; words, vowels, texts */\nvar D='+json.dumps(D,ensure_ascii=False,separators=(',',':'))+';\nif(typeof module!=="undefined")module.exports=D;\n')
print({k:len(v) for k,v in D.items()}, 'coverage per 100k',sum(w[4] for w in W))
print(' '.join(f"{b}" for t in T for x in t['x'] for a,b in x if b))
