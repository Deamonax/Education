# Sculpts every model with Blender, bakes ambient occlusion to vertex colour, writes site/models.js
import bpy, bmesh, math, random, base64, struct, sys
import numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
random.seed(7)
def C(h,e=0): # hex -> linear
    r=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in r)+(e,)
class Model:
    def __init__(s): s.sh=[]
    def add(s,bm,col,part=0,grad=0,smooth=38):
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); s.sh.append((bm,col,part,grad,smooth)); return s
def place(bm,loc=(0,0,0),rot=(0,0,0)):
    M=Matrix.Translation(loc)@Matrix.Rotation(rot[2],4,'Z')@Matrix.Rotation(rot[1],4,'Y')@Matrix.Rotation(rot[0],4,'X')
    bmesh.ops.transform(bm,matrix=M,verts=bm.verts); return bm
def box(size,loc=(0,0,0),rot=(0,0,0),bev=.02,seg=2,taper=1):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    for v in bm.verts:
        t=taper if v.co.z>0 else 1
        v.co=Vector((v.co.x*size[0]*t,v.co.y*size[1]*t,v.co.z*size[2]))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,profile=.5,affect='EDGES')
    return place(bm,loc,rot)
def ball(r,loc=(0,0,0),rot=(0,0,0),u=14,v=9):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=v,radius=1)
    if not hasattr(r,'__len__'): r=(r,)*3
    for q in bm.verts: q.co=Vector((q.co.x*r[0],q.co.y*r[1],q.co.z*r[2]))
    return place(bm,loc,rot)
def lathe(prof,n=16,loc=(0,0,0),rot=(0,0,0),sy=1,wob=None):
    bm=bmesh.new(); rings=[]
    for r,z in prof:
        if r<1e-4: rings.append([bm.verts.new((0,0,z))])
        else: rings.append([bm.verts.new((r*math.cos(a),r*math.sin(a)*sy,z+(wob(a,r) if wob else 0))) for a in [2*math.pi*i/n for i in range(n)]])
    for a,b in zip(rings,rings[1:]):
        for i in range(n):
            j=(i+1)%n
            f=[a[i%len(a)],a[j%len(a)],b[j%len(b)],b[i%len(b)]]
            f=list(dict.fromkeys(f))
            if len(f)>2: bm.faces.new(f)
    return place(bm,loc,rot)
def tube(pts,rad,n=8,cap=True):
    bm=bmesh.new(); pts=[Vector(p) for p in pts]; rings=[]
    if not hasattr(rad,'__len__'): rad=[rad]*len(pts)
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        a=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((0,1,0))).normalized(); b=d.cross(a)
        rings.append([bm.verts.new(p+(a*math.cos(t)+b*math.sin(t))*rad[i]) for t in [2*math.pi*k/n for k in range(n)]])
    for a,b in zip(rings,rings[1:]):
        for i in range(n): bm.faces.new([a[i],a[(i+1)%n],b[(i+1)%n],b[i]])
    if cap: bm.faces.new(rings[0]); bm.faces.new(rings[-1])
    return bm
def slab(grid,thick):  # grid of points rows -> thick sheet
    bm=bmesh.new(); V=[[bm.verts.new(p) for p in r] for r in grid]
    for a,b in zip(V,V[1:]):
        for i in range(len(a)-1): bm.faces.new([a[i],a[i+1],b[i+1],b[i]])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=thick); return bm

def bake(m,name,ao=True,aod=.35,rays=40,ground=True,aomin=.42):
    allv=[];allf=[];o=0
    for bm,*_ in m.sh:
        bm.verts.index_update(); allv+=[v.co.copy() for v in bm.verts]; allf+=[[v.index+o for v in f.verts] for f in bm.faces]; o+=len(bm.verts)
    if ground: allv+=[Vector((-20,-20,0)),Vector((20,-20,0)),Vector((20,20,0)),Vector((-20,20,0))]; allf.append([o,o+1,o+2,o+3])
    tree=BVHTree.FromPolygons(allv,allf); dirs=[]
    for i in range(rays):
        z=1-(i+.5)/rays; r=math.sqrt(1-z*z); a=i*2.39996; dirs.append(Vector((r*math.cos(a),r*math.sin(a),z)))
    P=[];N=[];K=[];I=[];key={}
    zs=[v.co.z for bm,*_ in m.sh for v in bm.verts]; z0,z1=min(zs),max(zs)
    for bm,col,part,grad,smooth in m.sh:
        bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.normal_update(); cs=math.cos(math.radians(smooth))
        for f in bm.faces:
            for l in f.loops:
                n=Vector()
                for g in l.vert.link_faces:
                    if g.normal.dot(f.normal)>cs: n+=g.normal*g.calc_area()
                n=n.normalized() if n.length>1e-9 else f.normal
                p=l.vert.co; c=col(p) if callable(col) else col
                k=(id(bm),l.vert.index,round(n.x,2),round(n.y,2),round(n.z,2))
                if k not in key:
                    a=1
                    if ao and c[3]<.5:
                        q=n.to_track_quat('Z','Y'); hit=0
                        for d in dirs:
                            h=tree.ray_cast(p+n*.004,q@d,aod)
                            if h[0] is not None: hit+=1-(h[3]/aod)*.6
                        a=aomin+(1-aomin)*max(0,1-hit/rays*1.25)
                    if grad: a*=1-grad*(1-(p.z-z0)/(z1-z0))
                    key[k]=len(P); P.append((p.x,p.z,-p.y)); N.append((n.x,n.z,-n.y)); K.append((c[0]*a,c[1]*a,c[2]*a,c[3],part))
                I.append(key[k])
    P=np.array(P,'f4');N=np.array(N,'f4');K=np.array(K,'f4');s=float(np.abs(P).max())
    pos=np.round(P/s*32767).astype('<i2'); nor=np.round(N*127).astype('i1')
    col=np.round(np.clip(np.column_stack([np.sqrt(np.clip(K[:,:3],0,1)),K[:,3]]),0,1)*255).astype('u1')
    out=dict(s=s,n=len(P),p=pos.tobytes(),q=np.column_stack([nor,K[:,4].astype('i1')]).astype('i1').tobytes(),c=col.tobytes(),i=np.array(I,'<u2').tobytes())
    assert len(P)<65536; print(name,'verts',len(P),'tris',len(I)//3); OUT[name]=out
OUT={}
W=C('f4f1e6');GOLD=C('f2b233');BROWN=C('7a4524');LEATH=C('a0612f');STEEL=C('b9c7d8');DARK=C('2a2430');SKIN=C('f3b98f')
BLUE=C('1f74f2');BLUED=C('1350c4');BLUEL=C('48a4ff')
RED=C('d9141a');REDD=C('960b18');REDL=C('f22a22');BONE=C('ffe3b0')
def arc(c,r,a0,a1,n,f): return [f(c,r,a0+(a1-a0)*i/(n-1)) for i in range(n)]


def P(size,loc,col,part=0,rot=(0,0,0),b=.03,s=2,t=1): return (box(size,loc,rot,b,s,t),col,part)
WHT=C('fbf8f0');INK=C('2b2140');HAIR=C('5a2b1c');SK=C('f0b48c');PINK=C('ff5c9a');PUR=C('7a4bea');YEL=C('ffc928');TEAL=C('18b8a6');NAVY=C('24408e');NAVD=C('182c66');GLASS=C('9fdcf5');TIRE=C('2a2833');GREY=C('8d93a6');WOOD=C('b0713a')
def person(shirt,pants,shoe,skin,arm=None,belly=.0,h=1):
    m=Model(); arm=arm or shirt
    for s,p in((-1,1),(1,2)):
        m.add(tube([(s*.1,0,.56),(s*.105,.02,.32),(s*.105,0,.1)],[.095,.08,.07],10),pants,p); m.add(box((.15,.28,.12),(s*.105,.05,.06),bev=.045,seg=2),shoe,p); m.add(box((.16,.29,.035),(s*.105,.05,.017),bev=.012,seg=1),WHT,p)
    m.add(lathe([(0,.5),(.17+belly*.6,.5),(.2+belly,.62),(.19+belly*.7,.8),(.17,.92),(.08,.98),(0,.98)],18,sy=.8),shirt)
    for s,p in((-1,6),(1,7)):
        m.add(ball((.08,.08,.08),(s*.2,0,.9),u=10,v=7),arm,p); m.add(tube([(s*.2,0,.9),(s*.27,-.02,.74),(s*.25,.1,.62)],[.068,.058,.05],9),arm,p); m.add(ball(.058,(s*.25,.13,.6),u=9,v=6),skin,p)
    m.add(tube([(0,0,.95),(0,.01,1.04)],.06,8),skin,0)
    return m
def face(m,skin,z=1.2,r=.2):
    m.add(ball((r,r*.95,r*1.02),(0,.01,z),u=20,v=13),skin,4)
    for s in(-1,1):
        m.add(ball((.036,.02,.05),(s*.075,r*.9,z+.01),u=9,v=7),INK,4); m.add(ball((.012,.01,.014),(s*.066,r*.99,z+.03),u=6,v=4),WHT,4); m.add(ball((.03,.02,.04),(s*r*.97,0,z),u=7,v=5),skin,4)
    m.add(ball((.022,.02,.02),(0,r*.97,z-.045),u=7,v=5),skin,4)
def girl(st='roze'):
    T={'roze':(PINK,C('3d5bd0'),YEL,PUR,HAIR,C('e0407f'),WHT),'ninja':(C('2d2a45'),C('2d2a45'),C('f0322e'),C('f0322e'),HAIR,C('f0322e'),C('f0322e')),'oranje':(C('ff7a1a'),WHT,C('2a8a4a'),C('2454b8'),HAIR,C('ff9d3c'),C('2454b8')),'piraat':(WHT,C('b3262e'),C('5a3a22'),C('6b4a34'),HAIR,C('b3262e'),C('b3262e')),'ruimte':(C('f2f5fb'),C('f2f5fb'),C('ff7a1a'),C('c9d2e2'),HAIR,C('ff7a1a'),C('3fb7ff')),'held':(C('1f8fe0'),C('24408e'),C('f0322e'),C('f0322e'),HAIR,YEL,YEL),'eenhoorn':(C('ffd3ea'),C('d9c6ff'),C('ff8ad0'),C('9be0ff'),C('ff8ad0'),WHT,YEL)}[st]
    shirt,pants,shoe,bag,hair,hood,band=T
    m=person(shirt,pants,shoe,SK); face(m,SK)
    m.add(tube([(.07*math.sin(t),.182-.012*abs(math.sin(t)),1.125-.028*math.cos(t)) for t in(-1.2,-.8,-.4,0,.4,.8,1.2)],.0085,6),C('a8322f'),4)
    for q in(-1,1): m.add(ball((.03,.012,.018),(q*.115,.158,1.15),u=8,v=5),C('ff8f8a'),4)
    # hood, stripe, backpack full of money
    m.add(lathe([(.1,.93),(.17,.95),(.16,1.02),(.1,1.03)],16,(0,-.03,0)),hood,0); m.add(lathe([(.196,.66),(.206,.67),(.204,.72),(.194,.73)],18,sy=.82),band,0)
    m.add(box((.34,.2,.38),(0,-.25,.74),bev=.075,seg=3),bag,0); m.add(box((.24,.06,.17),(0,-.36,.66),bev=.03),tuple(c*.7 for c in bag[:3])+(0,),0); m.add(lathe([(0,0),(.09,0),(.09,.018),(0,.018)],16,(0,-.392,.68),(math.pi/2,0,0)),YEL,0)
    for x,r in((-.09,.3),(.05,-.2),(.11,.5)): m.add(box((.1,.018,.17),(x,-.24,.97),(r*.5,r,0),bev=.004,seg=1),C('7ed67a'),0)
    # hair with fringe, big ponytail and bow
    m.add(ball((.222,.215,.2),(0,-.025,1.255),u=20,v=12),hair,4)
    for x in(-.11,0,.11): m.add(ball((.075,.05,.055),(x,.15,1.335),(0,x*2,0),10,7),hair,4)
    for s in(-1,1): m.add(ball((.05,.07,.12),(s*.19,-.01,1.17),u=9,v=7),hair,4)
    m.add(tube([(0,-.2,1.33),(0,-.33,1.36),(0,-.42,1.25),(0,-.44,1.08),(0,-.4,.95)],[.05,.095,.105,.08,.015],12),hair,5)
    m.add(lathe([(.055,-.03),(.08,0),(.055,.03)],12,(0,-.23,1.345),(math.pi/2,0,0)),YEL,4)
    for s in(-1,1): m.add(ball((.085,.03,.055),(s*.085,-.25,1.4),(0,-s*.4,0),10,7),YEL,4)
    if st=='ninja':
        m.add(lathe([(.224,1.27),(.236,1.28),(.236,1.33),(.222,1.34)],20,(0,-.01,0)),C('f0322e'),4); m.add(box((.24,.05,.1),(0,.165,1.115),bev=.025),C('2d2a45'),4)
        for q in(-1,1): m.add(tube([(0,-.23,1.3),(q*.1,-.36,1.28),(q*.16,-.46,1.18)],[.03,.028,.01],6),C('f0322e'),4)
    if st=='oranje': m.add(box((.16,.02,.2),(0,-.0,0),bev=0),WHT,0) if 0 else None; m.add(lathe([(.226,1.33),(.236,1.35),(.2,1.45),(.1,1.5),(0,1.51)],18,(0,-.02,0)),C('ff7a1a'),4); m.add(box((.26,.2,.025),(0,.25,1.35),(-.15,0,0),bev=.01),C('2454b8'),4)
    if st=='piraat': m.add(lathe([(.226,1.3),(.24,1.33),(.2,1.45),(0,1.5)],18,(0,-.01,0)),INK,4); m.add(slab([[(-.36,.12,1.33),(-.18,.24,1.36),(0,.28,1.4),(.18,.24,1.36),(.36,.12,1.33)],[(-.3,.1,1.42),(-.16,.19,1.55),(0,.22,1.62),(.16,.19,1.55),(.3,.1,1.42)]],.04),INK,4); m.add(ball((.05,.02,.05),(0,.265,1.5),u=9,v=6),WHT,4)
    if st=='ruimte':
        m.add(lathe([(.2,.97),(.235,.99),(.235,1.04),(.2,1.05)],20),C('ff7a1a'),0); m.add(box((.16,.04,.12),(0,.19,.8),bev=.02),C('3fb7ff',.4),0)
        for q in(-1,1): m.add(lathe([(0,-.04),(.07,-.04),(.07,.03),(0,.04)],12,(q*.225,0,1.22),(0,math.pi/2,0)),C('ff7a1a'),4)
        m.add(tube([(.22*math.cos(t),-.0,1.24+.26*math.sin(t)) for t in(0,.5,1,1.57,2.1,2.6,3.14)],.022,6),WHT,4)
    if st=='held':
        m.add(slab([[(x*(1+.5*k/5),-.4-.03*k,.98-.13*k) for x in(-.2,-.1,0,.1,.2)] for k in range(6)],.025),C('f0322e'),0); m.add(box((.34,.05,.09),(0,.175,1.215),bev=.03),C('f0322e'),4)
        for q in(-1,1): m.add(ball((.04,.02,.05),(q*.075,.205,1.215),u=9,v=7),WHT,4); m.add(ball((.02,.012,.03),(q*.075,.222,1.215),u=7,v=5),INK,4)
        m.add(lathe([(0,0),(.075,0),(.075,.02),(0,.02)],6,(0,.165,.83),(-math.pi/2,0,0)),YEL,0)
    if st=='eenhoorn':
        m.add(lathe([(.05,0),(.034,.14),(0,.3)],9,(0,.1,1.42),(-.35,0,0)),YEL,4)
        for q in(-1,1): m.add(lathe([(.055,0),(.04,.08),(0,.15)],7,(q*.14,-.02,1.4),(0,q*.3,0)),WHT,4)
        for k,c in enumerate(('ff5c9a','ffc928','6fe07a','6cc8ff')): m.add(ball((.05,.06,.05),(.0,-.2-.05*k,1.42-.03*k),u=8,v=6),C(c),4)
    return m

def legs4(m,col,h,xs,ys,r=.045,paw=None):
    for i,(x,y) in enumerate(((-xs,ys),(xs,-ys),(xs,ys),(-xs,-ys))): m.add(tube([(x,y,h),(x,y,.05)],[r*1.25,r],8),col,1 if i<2 else 2); m.add(ball((r*1.35,r*1.7,r),(x,y+.02,.04),u=8,v=5),paw or col,1 if i<2 else 2)
def eyes(m,x,y,z,r=.035,p=4):
    for q in(-1,1): m.add(ball((r,r*.6,r*1.3),(q*x,y,z),u=8,v=6),INK,p); m.add(ball((r*.35,r*.3,r*.4),(q*x*.92,y+r*.5,z+r*.5),u=5,v=4),WHT,p)
def hond():
    m=Model(); A=C('d98f4a');B=WHT;D=C('8a4f24'); legs4(m,A,.3,.11,.2,.05,B); m.add(ball((.18,.33,.17),(0,0,.38),u=16,v=10),A); m.add(ball((.13,.2,.1),(0,.08,.3),u=12,v=7),B)
    m.add(ball((.19,.18,.18),(0,.36,.62),u=16,v=10),A,4); m.add(ball((.1,.12,.085),(0,.52,.56),u=12,v=8),B,4); m.add(ball((.04,.03,.03),(0,.635,.59),u=8,v=5),INK,4); m.add(box((.06,.05,.015),(0,.57,.485),(.5,0,0),bev=.005),C('ff6f8d'),4); eyes(m,.08,.515,.67)
    for q in(-1,1): m.add(ball((.055,.08,.15),(q*.19,.33,.58),(0,q*.25,0),9,7),D,4)
    m.add(lathe([(.115,0),(.135,.02),(.115,.04)],14,(0,.27,.47),(-.7,0,0)),C('ff4f3a')); m.add(tube([(0,-.3,.44),(0,-.42,.56),(0,-.44,.7)],[.05,.045,.02],8),A,5); return m
def kat():
    m=Model(); A=C('6d6a8a');B=C('f4f1fb'); legs4(m,A,.28,.09,.18,.04,B); m.add(ball((.145,.29,.145),(0,0,.36),u=16,v=10),A); m.add(ball((.1,.14,.09),(0,.14,.31),u=12,v=7),B)
    m.add(ball((.185,.16,.16),(0,.32,.58),u=16,v=10),A,4); m.add(ball((.075,.05,.05),(0,.46,.53),u=10,v=7),B,4); m.add(ball((.022,.02,.018),(0,.51,.555),u=7,v=5),C('ff8ad0'),4)
    for q in(-1,1): m.add(lathe([(.075,0),(.045,.09),(0,.16)],4,(q*.11,.3,.68),(0,q*.25,.78)),A,4); m.add(ball((.045,.025,.05),(q*.08,.455,.61),u=9,v=7),C('8ff06a'),4); m.add(ball((.016,.012,.04),(q*.08,.478,.61),u=6,v=5),INK,4)
    m.add(tube([(0,-.26,.4),(0,-.42,.46),(0,-.48,.66),(0,-.4,.84)],[.045,.045,.042,.03],8),A,5); m.add(lathe([(.09,0),(.108,.02),(.09,.04)],14,(0,.23,.45),(-.7,0,0)),YEL); return m
def eend():
    m=Model(); A=C('ffd93b');O=C('ff8a1e')
    for q,p in((-1,1),(1,2)): m.add(tube([(q*.09,0,.24),(q*.09,.01,.05)],.024,6),O,p); m.add(box((.11,.17,.03),(q*.09,.05,.02),bev=.012,seg=1),O,p)
    m.add(ball((.21,.27,.19),(0,-.02,.38),u=16,v=10),A); m.add(lathe([(.1,0),(.05,.1),(0,.17)],8,(0,-.24,.42),(1.0,0,0)),A,5)
    for q in(-1,1): m.add(ball((.05,.17,.11),(q*.2,-.02,.4),(0,q*.2,0),10,7),C('ffc21a'))
    m.add(ball((.155,.15,.15),(0,.16,.68),u=16,v=10),A,4); m.add(ball((.075,.1,.03),(0,.33,.65),u=10,v=6),O,4); eyes(m,.07,.29,.72,.03); m.add(ball((.03,.03,.06),(0,.13,.84),u=7,v=5),A,4); return m
def draak():
    m=Model(); A=C('45c98a');B=C('ffe9a0');R=C('ff7a4a'); legs4(m,A,.28,.12,.17,.05); m.add(ball((.19,.29,.2),(0,0,.4),u=16,v=10),A); m.add(ball((.14,.18,.15),(0,.12,.36),u=12,v=8),B)
    m.add(ball((.18,.17,.17),(0,.3,.72),u=16,v=10),A,4); m.add(ball((.12,.12,.08),(0,.45,.66),u=12,v=7),A,4); eyes(m,.085,.43,.78,.036)
    for q in(-1,1):
        m.add(ball(.018,(q*.045,.565,.69),u=6,v=4),INK,4); m.add(lathe([(.035,0),(.02,.09),(0,.15)],6,(q*.09,.24,.85),(.3,q*.3,0)),B,4)
        m.add(slab([[(q*.14,.1,.5),(q*.14,-.08,.48)],[(q*.42,.12,.78),(q*.36,-.12,.62)],[(q*.62,-.02,.66),(q*.52,-.14,.54)]],.025),R,8 if q<0 else 9)
    for i in range(4): m.add(lathe([(.04,0),(0,.1)],4,(0,.1-.12*i,.58-.03*i)),R)
    m.add(tube([(0,-.24,.38),(0,-.45,.3),(0,-.6,.36),(0,-.68,.5)],[.09,.065,.045,.015],8),A,5); m.add(lathe([(0,-.05),(.07,0),(0,.12)],4,(0,-.68,.5)),R,5); return m
def fiets():
    m=person(C('18b8a6'),C('3a3560'),WHT,SK); face(m,SK,1.2)
    for q in m.sh:   # sit on the saddle
        for v in q[0].verts:
            v.co.z+=.42; v.co.y-=.12
            if q[2] in(1,2) and v.co.z<.92: v.co.y+=.2+(.12 if q[2]==1 else -.05); v.co.z+=.14 if q[2]==1 else -.02
            if q[2] in(6,7): v.co.y+=.12
    m.add(ball((.225,.225,.17),(0,-.12,1.73),u=16,v=9),C('ff4f3a')); m.add(ball((.215,.205,.18),(0,-.16,1.66),u=14,v=9),C('d98a3a'))
    for y in(-.62,.62): m.add(tube([(0,y+.36*math.cos(a*.3927),.38+.36*math.sin(a*.3927)) for a in range(17)],.035,7,False),TIRE); m.add(tube([(-.06,y,.38),(.06,y,.38)],.04,7),GREY); [m.add(tube([(0,y-.33*math.cos(a),.38-.33*math.sin(a)),(0,y+.33*math.cos(a),.38+.33*math.sin(a))],.008,4),GREY) for a in(0,.8,1.57,2.36)]
    F=C('ff4f3a')
    for a,b in(((0,-.62,.38),(0,-.28,.88)),((0,-.28,.88),(0,.45,.86)),((0,.45,.86),(0,0,.36)),((0,0,.36),(0,-.62,.38)),((0,-.28,.88),(0,0,.36)),((0,.45,1.12),(0,.62,.38))): m.add(tube([a,b],.032,7),F)
    m.add(tube([(-.3,.3,1.14),(0,.45,1.14),(.3,.3,1.14)],.026,7),TIRE); m.add(ball((.12,.17,.05),(0,-.3,.92),u=10,v=6),INK); m.add(ball(.07,(0,.52,1.0),u=9,v=6),C('fff6cf',1)); m.add(box((.36,.26,.24),(0,.78,1.02),bev=.03),WOOD); m.add(ball((.13,.1,.12),(-.05,.78,1.18),u=8,v=6),C('6fbf4a')); m.add(ball((.08,.08,.08),(.1,.8,1.18),u=8,v=6),C('ff5c9a'))
    return m
def finish():
    m=Model()
    for q in(-1,1): m.add(lathe([(0,0),(.35,0),(.35,.18),(.14,.26),(.12,5.0),(0,5.05)],12,(q*3.75,0,0)),PUR); m.add(ball(.24,(q*3.75,0,5.2),u=12,v=8),YEL)
    m.add(box((7.4,.16,1.1),(0,0,4.35),bev=.05),WHT)
    for r in range(3):
        for k in range(20): 
            if (k+r)%2: m.add(box((.37,.2,.35),(-3.52+k*.37,0,4.0+r*.35),bev=0),INK)
    for k in range(13): x=-3.4+k*.567; m.add(slab([[(x-.2,0,3.78),(x+.2,0,3.78)],[(x-.01,0,3.4),(x+.01,0,3.4)]],.03),C(['ff5c9a','ffc928','18b8a6','ff8a2a'][k%4]))
    return m
def wings():
    m=Model()
    for s,p in((-1,8),(1,9)):
        for i,(l,a,z) in enumerate(((.95,.75,.98),(.9,.45,.92),(.78,.15,.86),(.6,-.15,.8))):
            m.add(ball((l*.5,.03,.105),(s*(.1+math.cos(a)*l*.5),-.38-.012*i,z+math.sin(a)*l*.5),(0,-s*a,0),14,8),[WHT,C('dff4ff'),C('b9e6ff'),C('8fd4ff')][i],p)
    return m
def springs():
    m=Model()
    for s,p in((-1,1),(1,2)):
        pts=[(s*.105+.075*math.cos(t*.8),.05+.075*math.sin(t*.8),-.02-.19*t/22) for t in range(23)]
        m.add(tube(pts,.018,6),C('ff8a1e'),p); m.add(lathe([(0,0),(.105,0),(.105,.03),(0,.03)],14,(s*.105,.05,-.235)),C('ff4f3a'),p)
    return m
def police():
    m=person(C('3f6fd8'),NAVD,TIRE,SK,belly=.05); face(m,SK,1.21,.205)
    m.add(lathe([(.225,.5),(.258,.51),(.258,.57),(.225,.58)],18,sy=.82),TIRE); m.add(box((.09,.03,.065),(0,.205,.54),bev=.012),YEL); m.add(box((.09,.03,.1),(-.1,.17,.82),(0,0,.3),bev=.03),YEL)
    m.add(tube([(0,.17,.93),(0,.21,.72)],[.035,.045],6),NAVD); m.add(box((.09,.06,.14),(.27,-.02,.5),bev=.02),TIRE)
    m.add(ball((.215,.2,.15),(0,-.03,1.27),u=16,v=9),C('3a2a22'),4); m.add(box((.13,.04,.035),(0,.2,1.125),bev=.015),C('3a2a22'),4)
    m.add(lathe([(.205,1.3),(.215,1.35),(.29,1.42),(.27,1.48),(.1,1.51),(0,1.51)],20,(0,0,0)),NAVY,4); m.add(lathe([(.2,1.29),(.222,1.3),(.222,1.35),(.2,1.36)],20),TIRE,4); m.add(box((.26,.15,.025),(0,.22,1.305),(-.25,0,0),bev=.012),TIRE,4); m.add(box((.09,.03,.09),(0,.24,1.41),(0,.78,0),bev=.02),YEL,4)
    for s in(-1,1): m.add(box((.09,.035,.018),(s*.08,.205,1.27),(0,s*.35,0),bev=0),C('3a2a22'),4)
    return m
def keeper():
    m=person(WHT,C('6b4a34'),TIRE,C('e3a57c'),C('e2553d'),belly=.12); face(m,C('e3a57c'),1.22,.21)
    m.add(slab([[(x,.3-.55*x*x,z) for x in(-.2,-.1,0,.1,.2)] for z in(.4,.6,.75,.88)],.03),C('2fa35a')); m.add(lathe([(.29,.6),(.31,.61),(.31,.65),(.29,.66)],18,sy=.82),C('2fa35a'))
    for s in(-1,1): m.add(ball((.08,.04,.035),(s*.065,.215,1.13),(0,s*.35,0),10,6),C('4a3022'),4); m.add(box((.1,.035,.025),(s*.08,.2,1.3),(0,s*.45,0),bev=0),C('4a3022'),4); m.add(ball((.06,.13,.09),(s*.18,-.05,1.22),u=9,v=7),C('4a3022'),4)
    return m
def wheels(m,xs,ys,r=.33):
    for y in ys:
        for x in xs: m.add(lathe([(0,-.11),(r*.9,-.11),(r,-.06),(r,.06),(r*.9,.11),(0,.11)],16,(x,y,r),(0,math.pi/2,0)),TIRE); m.add(lathe([(0,-.12),(r*.5,-.12),(r*.5,.12),(0,.12)],12,(x,y,r),(0,math.pi/2,0)),C('d7dce8'))
def car(col,dark,cop=False):
    m=Model(); m.add(box((1.62,3.5,.56),(0,0,.58),bev=.16,seg=3),col); m.add(box((1.4,1.9,.56),(0,-.1,1.03),bev=.17,seg=3,taper=.86),col)
    m.add(box((1.2,1.95,.32),(0,-.1,1.03),bev=.05,taper=.9),GLASS); m.add(box((1.44,1.45,.32),(0,-.1,1.03),bev=.05,taper=.9),GLASS)
    for s in(-1,1):
        m.add(box((.3,.06,.16),(s*.55,1.74,.66),bev=.03),C('fff6cf',.6)); m.add(box((.3,.06,.13),(s*.55,-1.74,.68),bev=.03),C('ff3b30',.5)); m.add(box((.14,.1,.1),(s*.86,.7,.95),bev=.03),dark)
    m.add(box((1.66,.12,.16),(0,1.74,.4),bev=.04),dark); m.add(box((1.66,.12,.16),(0,-1.74,.4),bev=.04),dark); wheels(m,(-.74,.74),(-1.1,1.1))
    if cop:
        m.add(box((1.65,1.1,.3),(0,-.05,.62),bev=.02),WHT); m.add(box((1.0,.26,.1),(0,-.1,1.36),bev=.03),TIRE); m.add(box((.4,.24,.15),(-.26,-.1,1.45),bev=.05),C('ff2a2a',1)); m.add(box((.4,.24,.15),(.26,-.1,1.45),bev=.05),C('2a7bff',1))
    return m
def bus(col,dark):   # its roof is a platform at 2.3 m
    m=Model(); L=9; m.add(box((1.86,L,1.95),(0,0,1.3),bev=.16,seg=3),col); m.add(box((1.9,L-.3,.2),(0,0,.62),bev=.04),dark); m.add(box((1.9,L-.2,.1),(0,0,2.02),bev=.03),WHT)
    for i in range(6): m.add(box((1.9,1.12,.66),(0,-3.55+i*1.42,1.5),bev=.06),GLASS)
    for s in(-1,1): m.add(box((1.5,.06,.85),(0,s*4.49,1.48),bev=.06),GLASS)
    for s in(-1,1): m.add(box((.3,.06,.18),(s*.62,4.5,.66),bev=.03),C('fff6cf',.6)); m.add(box((.26,.06,.24),(s*.66,-4.5,.72),bev=.03),C('ff3b30',.5))
    m.add(box((1.6,L-.7,.05),(0,0,2.29),bev=.02),C('fff0c9'))
    for y in(-3,0,3): m.add(box((1.3,.12,.03),(0,y,2.325),bev=0),dark)
    wheels(m,(-.84,.84),(-2.9,2.9),.4); return m
def ramp():
    m=Model(); g=[[(x,-1.9+3.8*j/5,.06+2.24*j/5) for x in(-.85,0,.85)] for j in range(6)]; m.add(slab(g,.12),WOOD)
    for j in range(7): y=-1.7+j*.55; m.add(box((1.6,.09,.05),(0,y,.12+2.24*(y+1.9)/3.8),(math.atan(2.24/3.8),0,0),bev=.01,seg=1),YEL)
    for s in(-1,1):
        for y in(-.4,.7,1.7): z=2.24*(y+1.9)/3.8; m.add(tube([(s*.75,y,0),(s*.75,y,z)],.06,7),GREY)
    return m
def barrier():
    m=Model()
    for s in(-1,1): m.add(box((.12,.5,.08),(s*.7,0,.04),bev=.02),TIRE); m.add(box((.1,.12,.8),(s*.7,0,.42),bev=.02),GREY)
    for i in range(6): m.add(box((.3,.1,.28),(-.75+.3*i,0,.62),bev=.012,seg=1),C('ff4f3a') if i%2 else WHT)
    m.add(box((1.8,.08,.12),(0,0,.32),bev=.02),WHT)
    for s in(-1,1): m.add(ball(.09,(s*.7,0,.9),u=9,v=6),C('ffb52a',1))
    return m
def highbar():   # slide under
    m=Model()
    for s in(-1,1): m.add(tube([(s*.95,0,0),(s*.95,0,2.3)],.06,8),GREY); m.add(box((.3,.5,.1),(s*.95,0,.05),bev=.03),TIRE)
    m.add(box((2.0,.16,1.1),(0,0,1.68),bev=.05),C('ffb52a'))
    for i in range(5): m.add(box((.16,.18,1.12),(-.8+i*.4,0,1.68),(0,.5,0),bev=0),INK)
    m.add(box((2.06,.2,.1),(0,0,2.25),bev=.03),INK); m.add(box((2.06,.2,.1),(0,0,1.11),bev=.03),INK); return m
def bins():
    m=Model()
    for x,c in((-.42,'2fa35a'),(.42,'2f7df0')):
        m.add(lathe([(0,.03),(.28,.03),(.34,.78),(0,.78)],14,(x,0,0)),C(c)); m.add(lathe([(.35,.76),(.38,.8),(.3,.9),(0,.95)],14,(x,0,0)),C('454b5e'))
        for k in range(6): a=k*1.047; m.add(tube([(x+.29*math.cos(a),.29*math.sin(a),.12),(x+.335*math.cos(a),.335*math.sin(a),.7)],.02,4),C('454b5e'))
    return m
def pad():
    m=Model(); m.add(lathe([(0,0),(.8,0),(.84,.06),(.76,.12),(0,.12)],22),INK); m.add(tube([(.42*math.cos(t*.7),.42*math.sin(t*.7),.1+.26*t/28) for t in range(29)],.045,6),C('d7dce8'))
    m.add(lathe([(0,.36),(.66,.36),(.72,.41),(.66,.48),(0,.5)],22),C('ff4f3a')); m.add(lathe([(.42,.49),(.5,.51),(.5,.52),(.42,.52)],22),WHT)
    for s in(-1,1): m.add(box((.09,.36,.03),(s*.1,.0,.515),(0,0,s*.75),bev=0),YEL)
    return m
def coin():
    m=Model(); m.add(lathe([(0,-.045),(.27,-.045),(.31,-.02),(.31,.02),(.27,.045),(0,.045)],20,(0,0,0),(math.pi/2,0,0)),C('ffc21f',.15))
    for s in(-1,1): m.add(lathe([(.18,.0),(.225,.0),(.225,.03),(.18,.03)],18,(0,s*.045,0),(-s*math.pi/2,0,0)),C('ffe680',.25)); m.add(box((.07,.02,.22),(0,s*.055,0),bev=.01,seg=1),C('fff0a8',.35))
    return m
def it_magnet():
    m=Model(); pts=[(-.26,0,.34),(-.26,0,.02)]+[(-.26*math.cos(a),0,.02-.26*math.sin(a)) for a in(.4,.8,1.2,1.57,1.94,2.34,2.74)]+[(.26,0,.02),(.26,0,.34)]
    m.add(tube(pts,.1,9),C('f0322e')); 
    for s in(-1,1): m.add(tube([(s*.26,0,.24),(s*.26,0,.42)],.108,9),C('e6ecf5'))
    return m
def it_wing():
    m=wings(); 
    for bm,*_ in m.sh:
        for v in bm.verts: v.co=Vector((v.co.x*.6,(v.co.y+.38)*1.2,(v.co.z-1.05)*.75))
    m.add(ball(.13,(0,0,-.05),u=12,v=8),YEL); return m
def it_spring():
    m=Model(); m.add(tube([(.2*math.cos(t*.75),.2*math.sin(t*.75),-.32+.6*t/34) for t in range(35)],.042,7),C('ff8a1e'))
    for z in(-.36,.3): m.add(lathe([(0,0),(.27,0),(.27,.07),(0,.07)],18,(0,0,z)),C('ff4f3a'))
    return m
def it_turbo():
    m=Model(); m.add(slab([[(.06,0,.46),(.26,0,.46)],[(-.24,0,-.02),(.06,0,.06)],[(-.04,0,-.02),(.26,0,.08)],[(-.14,0,-.5),(-.12,0,-.48)]],.13),C('4fe0ff',.6)); return m
def house(w,d,h,wall,trim,roof,kind):
    m=Model(); wc=C(wall);t=C(trim);m.add(box((d,w,h),(0,0,h/2),bev=.08),wc); m.add(box((d+.16,w+.16,.3),(0,0,.15),bev=.05),GREY)
    if kind=='gable':
        m.add(slab([[(-d/2-.3,y,h-.12) for y in(-w/2-.25,w/2+.25)],[(0,y,h+1.5) for y in(-w/2-.25,w/2+.25)],[(d/2+.3,y,h-.12) for y in(-w/2-.25,w/2+.25)]],.2),C(roof)); 
        for s in(-1,1): m.add(slab([[(-d/2+.05,s*(w/2-.06),h-.1),(d/2-.05,s*(w/2-.06),h-.1)],[(-.06,s*(w/2-.06),h+1.42),(.06,s*(w/2-.06),h+1.42)]],.1),wc)
        m.add(box((.45,.45,1.2),(-.7,w*.25,h+1.1),bev=.04),C('b9583e'))
    else:
        m.add(box((d+.3,w+.3,.32),(0,0,h+.05),bev=.07),t); m.add(box((1.2,1.1,.8),(-.5,w*.2,h+.55),bev=.06),C(roof))
    fl=max(1,int((h-1.2)/1.75))
    for f in range(fl+1):
        z=1.35+f*1.85
        if z>h-.5: break
        for k in range(int(w//1.5)):
            y=-w/2+w*(k+.5)/int(w//1.5)
            for s in(-1,1):
                if f==0 and k==int(w//1.5)//2: m.add(box((.14,.95,1.85),(s*d/2,y,.95),bev=.04),C(roof)); m.add(ball(.05,(s*(d/2+.09),y+.3,.95),u=7,v=5),YEL); continue
                m.add(box((.12,.98,1.12),(s*d/2,y,z),bev=.03),t); m.add(box((.16,.78,.92),(s*d/2,y,z),bev=.02),GLASS if (f+k)%3 else C('ffe9a0',.35)); m.add(box((.32,1.05,.12),(s*(d/2+.08),y,z-.6),bev=.03),t)
                if (f+k)%2==0: 
                    for q in(-.3,0,.3): m.add(ball(.13,(s*(d/2+.17),y+q,z-.47),u=7,v=5),C(random.choice(['ff5c9a','ffc928','6fbf4a'])))
    return m
def shop():
    m=house(6.2,4,4.6,'ffd27a','fff6e2','e2553d','flat')
    for s in(-1,1):
        for i in range(8): m.add(slab([[(s*2.0,-3+i*.75+q,2.75) for q in(0,.75)],[(s*3.0,-3+i*.75+q,2.3) for q in(0,.75)]],.06),C('ff4f3a') if i%2 else WHT)
        m.add(box((.16,4.4,.8),(s*2.08,0,3.5),bev=.05),C('2fa35a')); m.add(lathe([(0,0),(.32,0),(.32,.1),(0,.1)],18,(s*2.12,0,3.5),(0,s*math.pi/2,0)),YEL)
    return m
def tree(c1,c2):
    m=Model(); m.add(tube([(0,0,0),(.03,0,.9),(-.02,.02,1.7)],[.2,.14,.12],8),C('8a5a34'))
    for x,y,z,r in((0,0,2.5,1.0),(.6,.2,2.1,.65),(-.6,-.1,2.15,.7),(.1,-.55,2.2,.65),(-.1,.5,2.75,.7),(.1,0,3.2,.6)):
        b=ball(r,(x,y,z),u=12,v=8); m.add(b,lambda p,a=C(c1),b=C(c2):a if p.z>2.5 else b)
    return m
def palm():
    m=Model(); m.add(tube([(0,0,0),(.12,0,1.3),(.35,0,2.6),(.7,0,3.8)],[.2,.15,.13,.11],8),C('b98a55'))
    for k in range(8):
        a=k*.785; dx,dy=math.cos(a),math.sin(a); g=[]
        for j in range(6): t=j/5; r=1.9*t; z=3.85+.55*math.sin(t*2.4)-1.1*t*t; w=.3*math.sin(math.pi*min(1,.15+t*.85)); g.append([(.7+dx*r-dy*w,dy*r+dx*w,z-.1),(.7+dx*r,dy*r,z),(.7+dx*r+dy*w,dy*r-dx*w,z-.1)])
        m.add(slab(g,.04),C('4fae4a') if k%2 else C('6cc456'))
    for a in(0,2,4): m.add(ball(.15,(.7+.18*math.cos(a),.18*math.sin(a),3.68),u=8,v=6),C('7a4a28'))
    return m
def lamp():
    m=Model(); m.add(lathe([(0,0),(.17,0),(.12,.25),(.06,.35),(.05,3.4),(0,3.4)],10),C('3a4460')); m.add(tube([(0,0,3.3),(.25,0,3.6),(.7,0,3.62)],.05,7),C('3a4460')); m.add(lathe([(0,.05),(.2,.0),(.12,.2),(0,.22)],12,(.75,0,3.42)),C('3a4460')); m.add(ball((.13,.13,.08),(.75,0,3.42),u=9,v=6),C('fff0b0',1)); return m
def bush():
    m=Model()
    for x,y,r in((0,0,.5),(.45,.2,.38),(-.42,.1,.4),(.1,-.4,.36)): m.add(ball((r,r,r*.85),(x,y,r*.6),u=10,v=7),C('57b04a'))
    for i in range(9): a=i*2.4; m.add(ball(.07,(.55*math.cos(a)*(.4+i%3*.25),.5*math.sin(a)*(.4+i%3*.25),.72-.1*(i%3)),u=6,v=4),C(['ff5c9a','ffc928','fbf8f0'][i%3]))
    return m
def umbrella():
    m=Model(); m.add(tube([(0,0,0),(0,0,2.2)],.05,7),WHT); n=16
    for k in range(8):
        a0,a1=k*.7854,(k+1)*.7854; m.add(slab([[(0,0,2.45),(0.01,0,2.45)],[(.75*math.cos(a0),.75*math.sin(a0),2.25),(.75*math.cos(a1),.75*math.sin(a1),2.25)],[(1.3*math.cos(a0),1.3*math.sin(a0),1.85),(1.3*math.cos(a1),1.3*math.sin(a1),1.85)]],.04),PINK if k%2 else WHT)
    m.add(box((.8,1.8,.1),(1.2,.2,.2),bev=.04),YEL); m.add(box((.8,.7,.1),(1.2,-.85,.45),(-.8,0,0),bev=.04),YEL); return m
bake(girl('roze'),'girl_roze',rays=28);bake(girl('ninja'),'girl_ninja',rays=28);bake(girl('oranje'),'girl_oranje',rays=28);bake(girl('piraat'),'girl_piraat',rays=28);bake(girl('ruimte'),'girl_ruimte',rays=28);bake(girl('held'),'girl_held',rays=28);bake(girl('eenhoorn'),'girl_eenhoorn',rays=28);bake(hond(),'hond');bake(kat(),'kat');bake(eend(),'eend');bake(draak(),'draak');bake(fiets(),'fiets',rays=24);bake(finish(),'finish',aod=.5,rays=20);bake(wings(),'wings',ground=False);bake(springs(),'springs',ground=False,ao=False);bake(police(),'police',rays=32);bake(keeper(),'keeper',rays=32)
bake(car(C('ff5c4a'),TIRE),'carA');bake(car(C('2cc0b0'),TIRE),'carB');bake(car(C('ffc928'),TIRE),'carC');bake(car(NAVY,TIRE,True),'copcar');bake(bus(C('ff8a2a'),C('c95a10')),'busA',aod=.5);bake(bus(C('4a8cf5'),C('2a5cc0')),'busB',aod=.5)
for n,f in dict(ramp=ramp,barrier=barrier,highbar=highbar,bins=bins,pad=pad).items(): bake(f(),n)
for n,f in dict(coin=coin,magnet=it_magnet,fly=it_wing,spring=it_spring,turbo=it_turbo).items(): bake(f(),n,ao=False)
bake(house(5.5,4,5.2,'ff9d7a','fff3e0','4aa3a0','gable'),'houseA',aod=.6,rays=20);bake(house(5,4,7.4,'8fd6c4','fff8ea','e2703a','flat'),'houseB',aod=.6,rays=20);bake(house(6,4,5.6,'ffd980','fffaf0','b4508a','gable'),'houseC',aod=.6,rays=20);bake(house(5,4,9.2,'c9a8f0','fff6ff','5b6fd0','flat'),'houseD',aod=.6,rays=20);bake(shop(),'shop',aod=.6,rays=20)
def cloud():
    m=Model()
    for x,z,r in((0,0,1.5),(1.6,-.25,1.1),(-1.6,-.2,1.15),(2.7,-.55,.7),(-2.7,-.5,.75),(.7,.7,1.0)): m.add(ball((r,r*.7,r*.8),(x,0,z),u=14,v=9),WHT)
    return m
bake(cloud(),'cloud',ground=False,aod=2,aomin=.8)
bake(tree('7cc850','4e9c3c'),'tree',aod=.8,rays=20);bake(tree('ffb3d1','f07fae'),'blossom',aod=.8,rays=20);bake(palm(),'palm',aod=.6,rays=20);bake(lamp(),'lamp');bake(bush(),'bush');bake(umbrella(),'umbrella')
with open('public/models.js','w') as f:
    f.write('// Generated by art/build.py (Blender). Each model: scale, position int16, normal int8 + part id, colour, index, all base64.\nexport default {\n')
    for k,o in OUT.items(): f.write(f"{k}:{{s:{o['s']:.6f},n:{o['n']},"+','.join(f"{x}:'{base64.b64encode(o[x]).decode()}'" for x in'pqci')+'},\n')
    f.write('};\n')
