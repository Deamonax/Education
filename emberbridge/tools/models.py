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

def soldier(wp='bow'):
    m=Model()
    for s,p in((-1,1),(1,2)):
        m.add(box((.17,.27,.15),(s*.125,.03,.075),bev=.045,seg=2),BROWN,p); m.add(tube([(s*.125,0,.1),(s*.12,0,.32)],[.075,.09],8),C('30425f'),p)
        m.add(lathe([(.0,.13),(.1,.13),(.105,.17),(.0,.19)],10,(s*.125,0,0)),LEATH,p)
    m.add(lathe([(0,.27),(.26,.23),(.285,.25),(.25,.36),(.205,.47),(.235,.58),(.225,.68),(.12,.76),(0,.77)],18,sy=.86),lambda p:BLUE if p.z>.3 else BLUEL)
    m.add(lathe([(.2,.43),(.236,.44),(.236,.5),(.2,.51)],16,sy=.88),LEATH); m.add(box((.1,.04,.09),(0,.2,.47),bev=.015),GOLD)
    # cape: hangs down the back with a scalloped pale hem
    g=[]
    for j in range(7):
        t=j/6; w=.17+.13*t; z=.72-.5*t
        g.append([(w*u,-(.2+.10*t+.05*math.cos(u*1.5)-.02*abs(math.sin(u*5))*t),z-.03*abs(math.cos(u*6))*(j==6)) for u in[-1,-.66,-.33,0,.33,.66,1]])
    m.add(slab(g,.03),lambda p:W if p.z<.285 else BLUED,5)
    for s in(-1,1):
        m.add(ball((.115,.12,.085),(s*.245,0,.67),(0,s*.45,0),10,7),STEEL,3); m.add(lathe([(.085,-.01),(.123,0),(.085,.025)],10,(s*.25,0,.64),(0,s*.45,0)),GOLD,3)
        m.add(tube([(s*.26,.0,.62),(s*.285,.1,.5),(s*.13,.3,.49)],[.07,.065,.055],8),BLUE,3); m.add(ball(.07,(s*.11,.31,.49),u=9,v=6),LEATH,3)
    if wp=='bow':
        # crossbow
        m.add(box((.07,.5,.075),(0,.42,.54),bev=.02),LEATH,3); m.add(box((.09,.1,.09),(0,.62,.54),bev=.02),GOLD,3)
        m.add(tube([(-.36,.47,.55),(-.26,.58,.55),(-.12,.64,.55),(0,.65,.55),(.12,.64,.55),(.26,.58,.55),(.36,.47,.55)],[.02,.034,.04,.045,.04,.034,.02],6),STEEL,3)
        m.add(tube([(-.36,.47,.55),(0,.3,.58),(.36,.47,.55)],.008,4),W,3)
    PUR=C('7b4fe0');CY=C('7df3ff',1);FL=C('ff9a2a',1)
    if wp=='scatter':   # wide brass-mouthed blunderbow
        m.add(box((.13,.42,.12),(0,.34,.54),bev=.03),LEATH,3); m.add(box((.16,.12,.15),(0,.18,.54),bev=.03),BROWN,3)
        for x in(-.13,0,.13): m.add(lathe([(.05,0),(.06,.26),(.1,.4),(.115,.42),(.085,.42),(.05,.3),(0,.3)],10,(x,.44,.56),(-math.pi/2,0,-x*1.6)),GOLD,3)
        m.add(box((.42,.08,.08),(0,.56,.56),bev=.02),STEEL,3)
    if wp=='lance':     # oversized siege bow with a spear loaded
        m.add(box((.13,.86,.12),(0,.44,.56),bev=.03),LEATH,3); m.add(box((.18,.14,.17),(0,.72,.56),bev=.03),STEEL,3)
        m.add(tube([(-.62,.46,.58),(-.42,.7,.58),(-.18,.8,.58),(0,.82,.58),(.18,.8,.58),(.42,.7,.58),(.62,.46,.58)],[.025,.05,.06,.065,.06,.05,.025],7),STEEL,3)
        m.add(tube([(-.62,.46,.58),(0,.12,.62),(.62,.46,.58)],.011,4),W,3); m.add(tube([(0,.1,.66),(0,1.05,.66)],.028,6),C('d98d3f'),3); m.add(lathe([(0,0),(.08,.02),(0,.26)],6,(0,1.02,.66),(-math.pi/2,0,0)),C('eaf6ff',.4),3)
    if wp=='axe':
        for sx in(-1,1):
            m.add(tube([(sx*.2,.3,.3),(sx*.24,.36,.9)],.028,6),BROWN,3); m.add(slab([[(sx*.24,.36,.72),(sx*.24,.36,.9)],[(sx*.36,.38,.68),(sx*.36,.38,.94)],[(sx*.46,.4,.6),(sx*.46,.4,1.0)]],.045),STEEL,3); m.add(ball(.045,(sx*.24,.36,.92),u=7,v=5),GOLD,3)
    if wp=='flask':
        m.add(ball((.15,.15,.15),(0,.42,.62),u=14,v=9),FL,3); m.add(lathe([(.06,0),(.05,.1),(.075,.12),(.075,.15),(0,.15)],10,(0,.42,.74)),GOLD,3); m.add(lathe([(.152,-.02),(.165,0),(.152,.02)],14,(0,.42,.62)),GOLD,3)
        for sx in(-1,1): m.add(ball(.085,(sx*.22,-.02,.4),u=9,v=6),FL,0)
    if wp=='storm':
        m.add(tube([(.12,.3,.05),(.1,.36,1.12)],.032,7),C('4a3aa8'),3); m.add(lathe([(0,-.16),(.1,0),(.085,.1),(0,.26)],6,(.1,.36,1.3)),CY,3)
        for a in range(3): t=a*2.094; m.add(tube([(.1,.36,1.08),(.1+.15*math.cos(t),.36+.15*math.sin(t),1.2),(.1+.1*math.cos(t),.36+.1*math.sin(t),1.4)],[.025,.022,.006],5),GOLD,3)
    # quiver
    m.add(lathe([(0,0),(.075,0),(.085,.3),(.06,.3),(.05,.26),(0,.26)],10,(.09,-.3,.4),(0,.42,0)),LEATH,0)
    for a,b in((-.02,.02),(.03,-.02),(0,-.03)): m.add(box((.05,.012,.1),(.235+a,-.3+b,.74),(0,.42,a*9),bev=0),W,0)
    # head and kettle helm with a tide-crest fin
    m.add(ball((.185,.18,.18),(0,.015,.88),u=14,v=9),SKIN,4)
    for s in(-1,1): m.add(ball((.026,.02,.036),(s*.07,.185,.885),u=7,v=5),DARK,4)
    m.add(lathe([(.17,.86),(.3,.885),(.31,.905),(.225,.94),(.215,1.0),(.17,1.1),(.09,1.165),(0,1.185)],20,(0,0,0)),lambda p:STEEL if p.z<.93 else BLUEL,4)
    m.add(lathe([(.21,.945),(.236,.95),(.234,.985),(.21,.99)],20),GOLD,4)
    fin=[]
    for i in range(9):
        a=math.pi*(.1+.86*i/8); r=.2; h=.05+.085*math.sin(math.pi*i/8)**.7
        c=Vector((0,math.cos(a)*r,.985+math.sin(a)*r*.98)); d=Vector((0,math.cos(a),math.sin(a))); fin.append([c-d*.03,c+d*h])
    bm=slab(fin,.065); 
    for v in bm.verts: v.co.x-=.0
    mx=sum(v.co.x for v in bm.verts)/len(bm.verts)
    for v in bm.verts: v.co.x-=mx
    m.add(bm,W,4)
    return m
def raider(lod=0):
    m=Model(); n=[12,6][lod]
    for s,p in((-1,1),(1,2)):
        m.add(box((.18,.27,.2),(s*.13,.03,.1),bev=[.05,0][lod],seg=1),C('5a1420'),p)
        if not lod: m.add(tube([(s*.12,0,.15),(s*.12,0,.34)],.08,6),REDD,p)
    m.add(lathe([(0,.27),(.25,.25),(.21,.45),(.26,.64),(.13,.76),(0,.77)] if not lod else [(.24,.2),(.25,.62),(0,.78)],n,sy=.88),RED,0,.75)
    if not lod:
        m.add(lathe([(.2,.42),(.235,.43),(.235,.5),(.2,.51)],n,sy=.9),DARK); m.add(ball((.05,.03,.05),(0,.21,.465),u=7,v=5),GOLD)
        for s in(-1,1): m.add(ball((.12,.12,.09),(s*.25,0,.67),(0,s*.4,0),8,5),REDL,3); m.add(tube([(s*.27,0,.62),(s*.33,.1,.5),(s*.27,.24,.52)],[.07,.065,.06],6),RED,3)
        m.add(tube([(.27,.25,.3),(.27,.25,.86)],.025,5),BROWN,3)
        g=[[(.27,.27,.66),(.27,.27,.84)],[(.27,.36,.64),(.27,.36,.86)],[(.27,.44,.58),(.27,.44,.92)]]; m.add(slab(g,.03),STEEL,3)
        m.add(lathe([(0,.05),(.08,.04),(.17,0),(.17,-.03),(0,-.03)],10,(-.27,.28,.5),(-math.pi/2,0,0)),REDD,3); m.add(ball(.05,(-.27,.34,.5),u=6,v=5),GOLD,3)
    # flame-shaped helm: ridge leans back to a curled tip
    def flick(bm):
        for v in bm.verts:
            t=max(0,(v.co.z-1.0)/.27); v.co.y-=t*t*.17
        return bm
    m.add(flick(lathe([(.17,.72),(.235,.77),(.26,.9),(.245,1.01),(.185,1.11),(.09,1.19),(.035,1.25),(0,1.27)] if not lod else [(.2,.72),(.265,.92),(.16,1.13),(0,1.26)],[16,6][lod])),lambda p:REDL if p.z>1.0 else (RED if p.z>.8 or not lod else REDD),4,[.25,.6][lod])
    if not lod:
        m.add(lathe([(.24,.935),(.282,.94),(.278,.985),(.235,.99)],16),GOLD,4)
        m.add(box((.3,.08,.105),(0,.2,.855),bev=.03),DARK,4)
        for s in(-1,1): m.add(box((.085,.03,.04),(s*.07,.243,.862),(0,-s*.35,0),bev=0),C('ffd23c',1),4)
    return m
def boss():
    m=Model(); IR=C('4b4a5c');IRD=C('2f2d3d');ST=C('8b8597');FIRE=C('ff8a1e',1);HOT=C('ffd65a',1)
    for s,p in((-1,1),(1,2)):
        m.add(box((.42,.6,.26),(s*.36,.06,.13),bev=.08,seg=3),IRD,p); m.add(tube([(s*.36,0,.2),(s*.32,0,.75)],[.19,.23],12),REDD,p); m.add(ball((.2,.12,.15),(s*.35,.18,.5)),IR,p)
        m.add(box((.1,.1,.2),(s*.36,.37,.2),bev=.03),GOLD,p)
    m.add(lathe([(0,.62),(.5,.6),(.56,.7),(.5,.95),(.62,1.3),(.72,1.6),(.55,1.86),(.25,1.98),(0,2)],22,sy=.74),lambda p:RED if p.z>1 else REDD)
    m.add(lathe([(.45,.82),(.58,.84),(.58,.99),(.45,1.0)],22,sy=.76),IRD); 
    m.add(slab([[(-.22,.45,.85),(0,.5,.85),(.22,.45,.85)],[(-.2,.5,.6),(0,.54,.58),(.2,.5,.6)],[(-.12,.5,.38),(0,.54,.3),(.12,.5,.38)]],.05),GOLD)
    # furnace set in the chest
    m.add(lathe([(0,.0),(.36,0),(.4,.05),(.4,.14),(.33,.17),(.29,.12),(0,.1)],22,(0,.42,1.42),(-math.pi/2,0,0)),IR); m.add(lathe([(0,.13),(.28,.13),(0,.16)],18,(0,.42,1.42),(-math.pi/2,0,0)),HOT)
    for x in(-.15,0,.15): m.add(box((.05,.07,.6),(x,.62,1.42),bev=.015),IRD)
    m.add(box((.6,.06,.05),(0,.63,1.42),bev=.015),IRD)
    for s,p in((-1,6),(1,7)):
        m.add(ball((.4,.38,.3),(s*.82,0,1.78),(0,s*.35,0),18,11),IR,p); m.add(lathe([(.34,-.05),(.43,0),(.34,.06)],18,(s*.84,0,1.68),(0,s*.35,0),sy=.94),GOLD,p)
        for a in(-.5,.1,.7): m.add(lathe([(.09,0),(.055,.14),(0,.3)],8,(s*(.82+.22*a),-.08,2.03-.09*a),(.0,s*(.15+a*.6),0)),BONE,p)
        m.add(tube([(s*.9,0,1.62),(s*1.08,.08,1.2),(s*1.05,.2,.9)],[.2,.19,.2],12),RED,p)
        m.add(lathe([(0,-.05),(.22,-.05),(.29,.08),(.31,.35),(.24,.42),(0,.42)],14,(s*1.05,.2,.78)),IR,p); m.add(lathe([(.28,-.02),(.33,0),(.33,.05),(.28,.07)],14,(s*1.05,.2,1.1)),GOLD,p)
        m.add(box((.5,.52,.44),(s*1.05,.26,.58),bev=.1,seg=3),ST,p)
        for k in(-.15,0,.15): m.add(box((.13,.16,.2),(s*1.05+k,.5,.56),bev=.045),IR,p)
        m.add(box((.3,.03,.06),(s*1.05,.525,.72),bev=.0),FIRE,p)
    m.add(ball((.34,.33,.33),(0,.12,2.12),u=20,v=13),C('c94a2c'),4); m.add(box((.42,.22,.2),(0,.34,1.98),bev=.07,seg=3),IR,4)
    for x in(-.12,-.04,.04,.12): m.add(lathe([(.03,0),(0,.09)],6,(x,.45,2.06)),BONE,4)
    m.add(lathe([(.34,2.17),(.39,2.19),(.385,2.3),(.33,2.42),(.18,2.52),(0,2.55)],20,(0,.1,0)),IR,4); m.add(lathe([(.36,2.18),(.41,2.2),(.41,2.27),(.36,2.29)],20,(0,.1,0)),GOLD,4)
    for s in(-1,1):
        m.add(box((.13,.05,.055),(s*.13,.45,2.165),(0,-s*.35,0),bev=.01),HOT,4)
        m.add(tube([(s*.3,.08,2.32),(s*.52,.08,2.4),(s*.64,.12,2.62),(s*.56,.18,2.84)],[.11,.095,.065,.012],10),BONE,4)
    for a in range(5): 
        t=(a-2)*.42; m.add(lathe([(.07,0),(.05,.13),(0,.24)],6,(math.sin(t)*.26,.1+math.cos(t)*.2,2.42),(-.3*math.cos(t),.5*math.sin(t),0)),GOLD,4)
    return m
def bridge():
    m=Model(); L=12; X0,X1=-4.6,4.6
    cols=['d9c7a4','e2d2b2','d0bd9a','dccbb0','cbb894','e6d8bc','d5c2a6']
    y=0;r=0; rows=[.95,1.1,.9,1.05,1,1.1,.9,1,1.05,.95,1.1,.9,1,1.1,.95]; k=L/sum(rows)
    for h in rows:
        h*=k; x=X0-(.6 if r%2 else 0)-random.random()*.3
        while x<X1:
            w=random.uniform(.8,1.45); a=max(x,X0);b=min(x+w,X1)
            if b-a>.15: 
                b0=box((b-a-.045,h-.045,.3),((a+b)/2,-(y+h/2)+0,-.15+random.uniform(-.012,.012)),(random.uniform(-.006,.006),random.uniform(-.006,.006),0),bev=.035,seg=1)
                bmesh.ops.delete(b0,geom=[f for f in b0.faces if f.calc_center_median().z<-.15 and f.normal.z<-.5],context='FACES_ONLY'); m.add(b0,C(random.choice(cols)))
            x+=w
        y+=h;r+=1
    m.add(box((9.2,L,.1),(0,-L/2,-.17),bev=0),C('8f7d5e'))
    for s in(-1,1):
        x=s*4.98
        m.add(box((.82,L,.5),(x,-L/2,.12),bev=0),C('bda883'))
        for i in range(6):
            c=C(random.choice(['e0d3ba','d6c7ab','e8ddc6'])); yy=-(i*2+1)
            m.add(box((.86,1.93,.42),(x,yy,.36),bev=.06,seg=2),C(random.choice(['cdbd9e','d5c6a8'])))
            m.add(box((.84,1.2,.55),(x+random.uniform(-.015,.015),yy,.82),(0,0,random.uniform(-.015,.015)),bev=.11,seg=2),c)
        # outer wall courses + buttress
        for z in range(4):
            for i in range(6): m.add(box((.3,1.95,.62),(s*5.33,-(i*2+(1 if z%2 else 0)+.5),-.2-z*.65),bev=.05,seg=1),C(random.choice(['b9a785','c4b392','ad9b7a'])))
        m.add(box((.9,1.7,4),(s*5.6,-6,-1.7),bev=.12),C('c9b896')); m.add(box((1.15,2,.4),(s*5.62,-6,.35),bev=.1),C('dfd1b6'))
        m.add(lathe([(.5,.55),(.55,.6),(.55,.9),(.42,.95),(.36,1.1),(.12,1.25),(0,1.28)],14,(s*5.6,-6,0)),C('e6dac2'))
        m.add(ball(.24,(s*5.6,-6,1.42),u=12,v=8),GOLD)
    # tufts growing out of the joints
    for i in range(46):
        x=random.choice([-4.5,4.5,random.uniform(-4.4,4.4)])+random.uniform(-.1,.1); yy=-random.uniform(.2,L-.2)
        for j in range(4):
            a=random.random()*6.28;h=random.uniform(.06,.15); q=lathe([(.02,0),(0,h)],3,(x+random.uniform(-.06,.06),yy+random.uniform(-.06,.06),-.01),(.5*math.cos(a),.5*math.sin(a),0)); m.add(q,C(random.choice(['7da33c','92b648','6a9133'])))
    return m
def gatepost():
    m=Model()
    for s in(-1,1):
        x=s*1.28
        m.add(box((.3,.34,.16),(x,0,.08),bev=.04),C('6f7f96')); m.add(box((.2,.22,1.24),(x,0,.72),bev=.035),C('b06f38'))
        for z in(.3,1.18): m.add(box((.25,.27,.1),(x,0,z),bev=.02),STEEL)
        m.add(box((.32,.34,.14),(x,0,1.4),bev=.045),C('6f7f96')); m.add(ball(.09,(x,0,1.52),u=10,v=7),GOLD)
    m.add(box((2.5,.12,.09),(0,0,1.34),bev=.02),BLUED); m.add(box((2.5,.12,.09),(0,0,.14),bev=.02),BLUED)
    return m
def barricade():
    m=Model(); 
    for s in(-1,1):
        m.add(lathe([(0,0),(.3,0),(.3,.14),(.22,.18),(.2,1.65),(.28,1.7),(.28,1.86),(.16,1.92),(.13,2.05),(0,2.5)],14,(s*1.85,0,0)),C('75798a'))
        for z in(.5,1.1): m.add(lathe([(.2,z),(.245,z+.02),(.245,z+.1),(.2,z+.12)],14,(s*1.85,0,0)),STEEL)
    for i in range(7): m.add(box((.47,.16,1.42+random.uniform(-.05,.07)),(-1.44+i*.48,0,.84),bev=.03),C(random.choice(['b0713a','a5652f','bd7d42'])))
    for z in(.36,1.3):
        m.add(box((3.4,.28,.2),(0,0,z),bev=.03),C('70778a'))
        for i in range(6): m.add(ball(.05,(-1.4+i*.56,-.15,z),u=8,v=5),STEEL); m.add(ball(.05,(-1.4+i*.56,.15,z),u=8,v=5),STEEL)
    # prize chest on top
    m.add(box((.95,.6,.42),(0,0,1.78),bev=.05),C('2a7df0')); m.add(lathe([(0,-.47),(.3,-.47),(.3,.47),(0,.47)],16,(0,0,2),(0,math.pi/2,0)),C('3f97ff'))
    for x in(-.33,.33): m.add(lathe([(.29,-.05),(.335,-.05),(.335,.05),(.29,.05)],16,(x,0,2),(0,math.pi/2,0)),GOLD); m.add(box((.1,.64,.42),(x,0,1.78),bev=.02),GOLD)
    m.add(box((.18,.08,.2),(0,-.32,1.95),bev=.03),GOLD)
    return m
def bolt():
    m=Model(); m.add(tube([(0,-.3,0),(0,.26,0)],.022,5),C('d98d3f')); m.add(lathe([(0,-.02),(.065,0),(0,.2)],5,(0,.25,0),(-math.pi/2,0,0)),C('eaf6ff',.6))
    for a in(0,1.57): m.add(box((.12,.14,.01),(0,-.25,0),(0,a,0),bev=0),W)
    return m
def boat():
    m=Model(); prof=[]
    for i in range(9):
        t=i/8; y=-1.3+2.8*t; w=.55*math.sin(math.pi*min(1,.25+t*.75))**.8; k=.35*(t-.4)**2
        prof.append([(-w,y,.45+k),(-w*.75,y,.08),(0,y,-.12+k),(w*.75,y,.08),(w,y,.45+k)])
    m.add(slab(prof,.06),C('9a5a2c')); m.add(box((.8,1.9,.05),(0,0,.25),bev=0),C('c98b4d')); m.add(tube([(0,.2,.2),(0,.2,2.7)],.05,7),BROWN)
    g=[[(x,.25+.35*math.sin(math.pi*(j/5))*math.cos(x*1.2),2.5-1.7*j/5) for x in(-.85,-.4,0,.4,.85)] for j in range(6)]
    m.add(slab(g,.03),lambda p:W if abs(p.x)>.3 else BLUEL); return m
def rock():
    m=Model(); 
    for loc,r in(((0,0,0),1.2),((1.1,.4,-.2),.75),((-.8,-.6,-.2),.6)):
        b=ball((r,r*.9,r*1.1),loc,u=12,v=8)
        for v in b.verts: v.co+=v.co.normalized()*noise.noise(v.co*1.7)*.4*r
        m.add(b,lambda p:C('8fae52') if p.z>.85 else C('b3a48c'),smooth=20)
    return m

def variant(kind):
    m=raider()
    if kind=='shield':
        m.sh=[q for q in m.sh]
        g=[[(x,.42-.35*x*x,z) for x in(-.34,-.2,0,.2,.34)] for z in(.08,.3,.62,.9,1.0)]
        for r in(0,4): g[r]=[(x*.72,y,z+(.0 if r else -.06)*(1-abs(x)*2)) for x,y,z in g[r]]
        m.add(slab(g,.07),lambda p:C('8d96ab') if abs(p.x)<.27 and .16<p.z<.93 else GOLD,3)
        m.add(lathe([(0,.1),(.09,.07),(.15,0),(0,0)],10,(0,.45,.58),(-math.pi/2,0,0)),RED,3)
        for z in(.3,.82): m.add(box((.44,.05,.05),(0,.44,z),bev=.01),C('5b6278'),3)
    if kind=='bomber':
        m.add(lathe([(0,0),(.25,0),(.31,.16),(.33,.3),(.31,.44),(.25,.6),(0,.6)],14,(0,.02,1.22)),C('6b3a1e'),4)
        for z in(1.32,1.68): m.add(lathe([(.29,z),(.345,z+.01),(.345,z+.07),(.29,z+.08)],14,(0,.02,0)),C('ff8a1e',.55),4)
        m.add(tube([(0,.02,1.8),(.03,.02,1.92),(.09,.02,1.98)],.03,5),W,4); m.add(ball(.075,(.1,.02,2.0),u=8,v=6),C('ffe27a',1),4)
    return m
def runner():
    m=Model(); OR=C('ff9416');ORD=C('d3600a')
    for s,p in((-1,1),(1,2)): m.add(box((.13,.26,.1),(s*.1,.05,.05),bev=.03,seg=1),DARK,p); m.add(tube([(s*.1,0,.08),(s*.1,0,.36)],.055,6),ORD,p)
    m.add(lathe([(0,.27),(.17,.27),(.16,.42),(.2,.6),(.1,.7),(0,.7)],12,(0,.02,0),(-.25,0,0),sy=.85),OR); m.add(lathe([(.15,.36),(.19,.37),(.19,.43),(.15,.44)],12,(0,.02,0),(-.25,0,0),sy=.87),DARK)
    for s in(-1,1): m.add(tube([(s*.2,.14,.62),(s*.33,-.06,.52),(s*.36,-.3,.56)],[.055,.05,.045],6),OR,3); m.add(lathe([(.045,0),(.03,.12),(0,.3)],4,(s*.36,-.32,.56),(1.9,0,0)),STEEL,3)
    m.add(ball((.19,.2,.18),(0,.2,.82),u=14,v=9),OR,4); m.add(box((.28,.06,.09),(0,.37,.83),bev=.02),DARK,4)
    for s in(-1,1): m.add(box((.09,.03,.04),(s*.07,.405,.835),(0,-s*.4,0),bev=0),C('fff6c0',1),4); m.add(tube([(s*.13,.18,.94),(s*.24,.12,1.08),(s*.2,.0,1.22)],[.05,.038,.008],7),BONE,4)
    return m
def crate():
    m=Model(); IRN=C('5b6278')
    m.add(box((1.5,1.0,1.02),(0,0,.71),bev=.06),C('b0713a'))
    for z in(.3,.71,1.12):
        for s in(-1,1): m.add(box((1.36,.05,.33),(0,s*.5,z),bev=.02,seg=1),C(random.choice(['c98a4a','bd7d42','d39655'])))
    for x in(-.72,.72): m.add(box((.16,1.12,1.14),(x,0,.71),bev=.04),IRN)
    for z in(.22,1.22): m.add(box((1.6,1.12,.13),(0,0,z),bev=.035),IRN)
    for x in(-.72,.72):
        for z in(.4,.71,1.02): m.add(ball(.05,(x,-.57,z),u=7,v=5),GOLD); m.add(ball(.05,(x,.57,z),u=7,v=5),GOLD)
        for y in(-.38,.38): m.add(lathe([(0,-.07),(.2,-.07),(.22,0),(.2,.07),(0,.07)],12,(x*1.16,y,.21),(0,math.pi/2,0)),DARK); m.add(ball(.07,(x*1.28,y,.21),u=8,v=5),GOLD)
    m.add(box((1.3,.8,.06),(0,0,1.29),bev=.02),C('d39655'))
    return m

def chest():
    m=Model(); m.add(box((1.9,1.1,.86),(0,0,.5),bev=.07),C('a4541f')); 
    for z in(.32,.6): m.add(box((1.74,1.16,.2),(0,0,z),bev=.02,seg=1),C('c26a2a'))
    for x in(-.86,0,.86): m.add(box((.2,1.2,.92),(x,0,.5),bev=.035),GOLD)
    m.add(box((1.98,1.18,.13),(0,0,.9),bev=.04),GOLD); m.add(box((1.98,1.18,.12),(0,0,.09),bev=.04),GOLD); m.add(box((1.6,.8,.06),(0,0,.95),bev=.02),C('fff2b0',.9)); return m
def lid():   # hinge at the origin, along the back edge
    m=Model(); g=[]
    for x,c,r in((0,'a4541f',.55),(-.86,None,.6),(0,None,.6),(.86,None,.6)):
        w=1.86 if c else .2; b=tube([(x-w/2,-.42,.02),(x+w/2,-.42,.02)],r,20)
        for v in b.verts: v.co.z=max(0,v.co.z*.8)
        m.add(b,C(c) if c else GOLD)
    m.add(box((.36,.12,.42),(0,-1.03,.02),bev=.04),GOLD); m.add(ball((.07,.05,.09),(0,-1.1,.02),u=9,v=6),DARK); return m
def impLow(c):
    m=Model(); m.add(ball((.3,.27,.32),(0,0,.4),u=6,v=4),C(c),0,.6)
    for s in(-1,1): m.add(lathe([(.07,0),(0,.24)],3,(s*.17,-.02,.62),(0,s*.45,0)),BONE,0)
    m.add(ball((.13,.06,.14),(0,.23,.5),u=5,v=3),W,0)
    return m
def imp(c1,c2):   # small round monster, light enough to draw a thousand of
    m=Model(); A=C(c1); B=C(c2)
    b=ball((.3,.27,.3),(0,0,.4),u=10,v=7)
    m.add(b,lambda p:A if p.z>.33 else B,0,.6)
    for s,p in((-1,1),(1,2)): m.add(ball((.09,.14,.07),(s*.13,.05,.07),u=6,v=4),B,p); m.add(lathe([(.07,0),(.045,.13),(0,.24)],5,(s*.17,-.02,.62),(0,s*.45,0)),BONE,0)
    m.add(ball((.13,.06,.14),(0,.23,.5),u=8,v=6),W,0); m.add(ball((.06,.035,.075),(0,.285,.5),u=6,v=5),DARK,0)
    m.add(box((.26,.05,.08),(0,.25,.29),bev=0,seg=1),DARK,0)
    for x in(-.07,.07): m.add(box((.045,.03,.05),(x,.28,.31),(0,.785,0),bev=0,seg=1),W,0)
    return m
def bat():
    m=Model(); P=C('8e2fd0');PD=C('5b1796')
    m.add(ball((.2,.26,.19),(0,0,.5),u=14,v=9),P); m.add(ball((.17,.16,.16),(0,.22,.6),u=12,v=8),P,4)
    for s,p in((-1,8),(1,9)):
        m.add(lathe([(.06,0),(.045,.1),(0,.2)],5,(s*.1,.2,.72),(0,s*.3,0)),PD,4); m.add(box((.075,.03,.045),(s*.065,.365,.63),(0,-s*.4,0),bev=0),C('fff07a',1),4); m.add(lathe([(.02,0),(0,.07)],5,(s*.05,.35,.53),(math.pi,0,0)),BONE,4)
        g=[[(s*.14,.2,.55),(s*.14,.0,.54),(s*.14,-.2,.52)],[(s*.45,.3,.72),(s*.45,.02,.66),(s*.42,-.3,.55)],[(s*.78,.2,.66),(s*.72,-.05,.6),(s*.66,-.26,.52)],[(s*1.0,-.02,.56),(s*.9,-.12,.54),(s*.86,-.2,.5)]]
        m.add(slab(g,.03),PD,p); m.add(tube([(s*.14,.2,.56),(s*.45,.3,.74),(s*.78,.2,.68),(s*1.0,-.02,.57)],[.04,.035,.025,.008],5),P,p)
    return m
def blob():
    m=Model(); G=C('e0368c');GL=C('ff74b4')
    m.add(lathe([(0,0),(.46,0),(.5,.1),(.47,.3),(.38,.55),(.22,.74),(0,.8)],20),lambda p:GL if p.z>.55 else G,10)
    for x,y,z,r in((-.18,-.2,.5,.09),(.25,-.1,.42,.07),(.05,-.28,.3,.06)): m.add(ball(r,(x,y,z),u=8,v=6),GL,10)
    for s in(-1,1): m.add(ball((.1,.06,.12),(s*.16,.36,.44),u=10,v=7),W,10); m.add(ball((.05,.04,.065),(s*.15,.415,.43),u=8,v=6),DARK,10)
    m.add(box((.24,.06,.06),(0,.42,.24),bev=.02),DARK,10)
    return m
def archer():
    m=raider(); GN=C('3f9a3a');GD=C('27672a')
    m.sh=[q for q in m.sh if q[2]!=4 and not(q[2]==3)]
    for s in(-1,1): m.add(tube([(s*.25,0,.64),(s*.3,.14,.6),(s*.16,.32,.62)],[.07,.065,.055],6),GN,3)
    m.add(lathe([(.2,.68),(.3,.7),(.29,.85),(.24,1.02),(.13,1.17),(0,1.24)],14,(0,-.02,0)),lambda p:GN if p.z>.75 else GD,4); m.add(ball((.17,.12,.16),(0,.15,.88),u=12,v=8),DARK,4)
    for s in(-1,1): m.add(box((.075,.03,.045),(s*.06,.265,.89),(0,-s*.3,0),bev=0),C('ffd23c',1),4)
    m.add(tube([(0,.3,.12),(0,.46,.3),(0,.5,.62),(0,.46,.94),(0,.3,1.12)],[.02,.034,.04,.034,.02],6),BONE,3); m.add(tube([(0,.3,.12),(0,.22,.62),(0,.3,1.12)],.008,4),W,3); m.add(tube([(0,.2,.62),(0,.66,.62)],.018,5),BROWN,3); m.add(ball(.06,(0,.7,.62),u=7,v=5),C('ff8a1e',1),3)
    return m
def drummer():
    m=raider(); m.sh=[q for q in m.sh if q[2]!=3]; Y=C('ffb31f')
    m.add(lathe([(0,0),(.36,0),(.4,.03),(.38,.24),(.4,.45),(.36,.48),(0,.48)],18,(0,.46,.3)),lambda p:Y if abs(p.z-.54)<.2 else W,0)
    for z in(.34,.74): m.add(lathe([(.38,z-.03),(.425,z-.02),(.425,z+.02),(.38,z+.03)],18,(0,.46,0)),REDD,0)
    for s in(-1,1): m.add(tube([(s*.25,0,.64),(s*.38,.16,.74),(s*.28,.32,.92)],[.075,.07,.06],6),RED,3); m.add(tube([(s*.28,.3,.94),(s*.14,.5,1.02)],.025,5),BROWN,3); m.add(ball(.075,(s*.12,.52,1.03),u=8,v=6),W,3)
    m.add(tube([(0,-.1,1.15),(0,-.2,1.5),(.02,-.36,1.72)],[.05,.06,.01],6),Y,4)
    return m
def ram():   # rolling spiked log
    m=Model(); WD=C('8a5528')
    m.add(lathe([(0,-1.2),(.46,-1.2),(.5,-1.14),(.5,1.14),(.46,1.2),(0,1.2)],14,(0,0,.62),(0,math.pi/2,0)),lambda p:C('c89558') if abs(p.x)>1.17 else WD,11)
    for x in(-1.0,-.35,.35,1.0): m.add(lathe([(.49,-.07),(.55,-.06),(.55,.06),(.49,.07)],14,(x,0,.62),(0,math.pi/2,0)),C('5b6278'),11)
    for i,x in enumerate((-.68,0,.68,-1.0,.35)):
        for k in range(5): a=k*1.2566+i*.63; m.add(lathe([(.1,0),(.05,.12),(0,.27)],6,(x,-math.sin(a)*.48,.62+math.cos(a)*.48),(a,0,0)),STEEL,11)
    return m
def golem():
    m=Model(); S1=C('5d6f9e');S2=C('3d4b78');S3=C('8496c4');CY=C('62f0ff',1);IC=C('b9f7ff',.7); random.seed(3)
    def stone(size,loc,col,part,b=.12): m.add(box(size,loc,(random.uniform(-.08,.08),random.uniform(-.08,.08),random.uniform(-.08,.08)),bev=b,seg=2),col,part)
    for s,p in((-1,1),(1,2)): stone((.5,.62,.34),(s*.36,.05,.18),S2,p); stone((.36,.38,.44),(s*.34,0,.52),S1,p,.09); m.add(box((.3,.03,.05),(s*.36,.37,.2),bev=0),CY,p)
    stone((.95,.62,.4),(0,0,.86),S2,0); stone((1.25,.8,.55),(0,0,1.25),S1,0,.16); stone((1.5,.9,.5),(0,-.03,1.66),S3,0,.16)
    m.add(lathe([(0,.26),(.17,.16),(.24,0),(.17,-.16),(0,-.26)],8,(0,.42,1.36),(-math.pi/2,0,0)),CY,0); m.add(lathe([(.26,-.04),(.33,0),(.26,.08)],8,(0,.4,1.36),(-math.pi/2,0,0)),GOLD,0)
    for x,z,a in((-.42,1.2,.6),(.42,1.2,-.6),(-.38,1.62,-.5),(.38,1.62,.5)): m.add(box((.3,.03,.045),(x,.435,z),(0,a,0),bev=0),CY,0)
    for i in range(6): x=(i-2.5)*.24; m.add(lathe([(.12,0),(.09,.3+.12*(i%2)),(0,.5+.2*(i%2))],5,(x,-.32,1.8),(.5,x*.5,0)),IC,0)
    for s,p in((-1,6),(1,7)):
        stone((.62,.66,.52),(s*.86,0,1.76),S1,p,.14); stone((.36,.4,.6),(s*1.02,.06,1.24),S2,p,.09); stone((.62,.62,.62),(s*1.06,.2,.7),S3,p,.15); m.add(box((.4,.03,.05),(s*1.06,.52,.78),bev=0),CY,p); m.add(box((.4,.03,.05),(s*1.06,.52,.6),bev=0),CY,p)
        for k in(-.14,.12): m.add(lathe([(.11,0),(.08,.2),(0,.44)],5,(s*(.9+k),-.05,1.98),(.1,s*(.3+k),0)),IC,p)
    stone((.56,.52,.42),(0,.14,2.12),S3,4,.12); m.add(box((.42,.06,.09),(0,.41,2.16),bev=.02),DARK,4)
    for s in(-1,1): m.add(box((.13,.04,.055),(s*.11,.44,2.165),(0,-s*.25,0),bev=0),CY,4); m.add(lathe([(.09,0),(.07,.24),(0,.55)],5,(s*.24,.05,2.26),(0,s*.55,0)),IC,4)
    m.add(lathe([(.1,0),(.08,.3),(0,.62)],5,(0,.05,2.3)),IC,4)
    return m
def axeproj():
    m=Model(); m.add(box((.05,.6,.05),(0,-.05,0),bev=.015),BROWN)
    for s in(-1,1): m.add(slab([[(0,.1,0),(0,.28,0)],[(s*.14,.06,0),(s*.14,.32,0)],[(s*.27,-.02,0),(s*.27,.38,0)]],.05),C('dfe9f5',.25))
    return m
def flaskproj():
    m=Model(); m.add(ball(.19,(0,0,0),u=10,v=7),C('ff9a2a',1)); m.add(lathe([(.07,.15),(.055,.26),(.08,.28),(0,.32)],8),GOLD); return m
def spear():
    m=Model(); m.add(tube([(0,-.7,0),(0,.6,0)],.04,6),C('d98d3f')); m.add(lathe([(0,-.04),(.13,0),(0,.42)],6,(0,.58,0),(-math.pi/2,0,0)),C('eaf6ff',.6))
    for a in(0,1.57): m.add(box((.24,.26,.015),(0,-.58,0),(0,a,0),bev=0),W)
    return m
def rack():
    m=crate(); P=C('2f7df0');PL=C('4c9bff')
    for k,(bm,col,part,g,sm) in enumerate(m.sh):
        if col not in(GOLD,DARK): m.sh[k]=(bm,GOLD if col==C('5b6278') else (PL if col==C('d39655') else P),part,g,sm)
    return m
for w in('scatter','lance','axe','flask','storm'): bake(soldier(w),'soldier_'+w,rays=28)
bake(bat(),'bat',ground=False);bake(blob(),'blob');bake(archer(),'archer');bake(drummer(),'drummer');bake(ram(),'ram');bake(golem(),'golem',aod=.7);bake(rack(),'rack',aod=.5)
bake(axeproj(),'axe',ao=False);bake(flaskproj(),'flask',ao=False);bake(spear(),'spear',ao=False)
bake(variant('shield'),'shield');bake(variant('bomber'),'bomber');bake(runner(),'runner');bake(crate(),'crate',aod=.5);bake(impLow('67bd32'),'impLow',rays=20);bake(imp('7ed63a','4b9a2a'),'imp',rays=20);bake(imp('b06cff','7436c9'),'imp2',rays=20);bake(imp('ffb02e','d9791a'),'imp3',rays=20);bake(chest(),'chest',aod=.5);bake(lid(),'lid',ground=False)
bake(soldier(),'soldier');bake(raider(),'raider');bake(raider(1),'raiderLow',rays=24);bake(boss(),'boss',aod=.7)
bake(bridge(),'bridge',aod=.5,rays=28,ground=False);bake(gatepost(),'gate');bake(bolt(),'bolt',ao=False);bake(boat(),'boat',ground=False);bake(rock(),'rock',ground=False,aod=1)
with open('public/models.js','w') as f:
    f.write('// Generated by art/build.py (Blender). Each model: scale, position int16 xyz, normal int8 xyz + part id, colour sqrt-encoded rgb + glow, index uint16, all base64.\nexport default {\n')
    for k,o in OUT.items(): f.write(f"{k}:{{s:{o['s']:.6f},n:{o['n']},"+','.join(f"{x}:'{base64.b64encode(o[x]).decode()}'" for x in'pqci')+'},\n')
    f.write('};\n')
