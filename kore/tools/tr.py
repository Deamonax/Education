import re,unicodedata
SH,DG,HO,HH='\u05b0','\u05bc','\u05b9','\u05ba'
V={'\u05b1':'e','\u05b2':'a','\u05b3':'o','\u05b4':'i','\u05b5':'e','\u05b6':'e','\u05b7':'a','\u05b8':'a','\u05b9':'o','\u05ba':'o','\u05bb':'u','\u05c7':'o'}
VS=''.join(V)+SH
def norm(s):
  # klinker op de letter zelf schrijven: holam/shuruk op de vav
  s=s.replace('\u05ba','\u05b9')
  s=re.sub('\u05b9([\u05bc\u05c1\u05c2]*)ו\u05b9',lambda m:(m[1] or '')+'ו\u05b9',s)
  s=re.sub('\u05b9([\u05bc\u05c1\u05c2]*)ו(?![\u05b0-\u05bc\u05c7])',lambda m:(m[1] or '')+'ו\u05b9',s)
  s=re.sub('\u05bb([\u05bc\u05c1\u05c2]*)ו(?![\u05b0-\u05bb\u05c7])\u05bc?',lambda m:(m[1] or '')+'ו\u05bc',s)
  import unicodedata as U
  return U.normalize('NFC',s)
C=dict(zip('אבגדהוזחטיךכלםמןנסעףפץצקרשת',['','v','g','d','h','v','z','ch','t','y','ch','ch','l','m','m','n','n','s','','f','f','tz','tz','k','r','sh','t']))
def tr(w):
  L=re.findall('([א-ת])([\u05b0-\u05c7]*)',w);o=''
  for i,(c,m) in enumerate(L):
    v=''.join(V[x] for x in m if x in V); last=i==len(L)-1
    if c=='ו':
      if DG in m and not v and SH not in m and i>0 and not any(x in VS for x in L[i-1][1]): o+='u';continue
      if HO in m and i>0 and not any(x in VS for x in L[i-1][1]): o+='o';continue
      if i==0 and DG in m: o+='u';continue
      if not m and i>0 and L[i-1][1]: o+='v' if last or 1 else '';continue
      o+='v'+v+('~' if SH in m else '');continue
    if c=='י' and not m and i>0 and (L[i-1][0]=='י' or o.endswith('ay')) : continue
    if c=='י' and not m and i>0 and o.endswith('e') and '\u05b5' in L[i-1][1]: o+='i';continue
    if c=='י' and not m and i>0: o+= '' if re.search('[ei]$',o) and not (o.endswith('a')) else 'y'; continue
    if c=='ה' and last: o+='ha' if False else ('a' if 'ַ' in m else '');continue
    k=C[c]
    if c in 'בכפךף' and DG in m: k={'ב':'b','כ':'k','פ':'p','ך':'k','ף':'p'}[c]
    if c=='ש' and '\u05c2' in m: k='s'
    if last and c in 'חע' and 'ַ' in m: o+='a'+k;continue
    o+=k+v+('~' if SH in m else '')
  return o
def match(w,t):
  g=' '.join(tr(x) for x in w.split())
  r=re.escape(g).replace('\\~','~').replace('~','e?').replace('\\ ',' ')
  r=r.replace('ei','e').replace('iy','iy?').replace('ey','ey?').replace('ie?y','iy?')
  return re.fullmatch(r.replace('yi','y?i'),t.replace('ei','e')) or re.fullmatch(r,t.replace('ei','e'))
