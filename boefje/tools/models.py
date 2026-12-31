# Sculpts every model with Blender, bakes ambient occlusion to vertex colour, writes public/models.js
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
    def add(s,bm,col,part=0,grad=0,smooth=62):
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
        if i==0: a=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((0,1,0))).normalized()
        else: a=(a-d*a.dot(d)).normalized()   # carry the frame along, so a bend never twists the tube
        b=d.cross(a)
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
def wheels(m,xs,ys,r=.33):
    for y in ys:
        for x in xs: m.add(lathe([(0,-.11),(r*.9,-.11),(r,-.06),(r,.06),(r*.9,.11),(0,.11)],16,(x,y,r),(0,math.pi/2,0)),TIRE); m.add(lathe([(0,-.12),(r*.5,-.12),(r*.5,.12),(0,.12)],12,(x,y,r),(0,math.pi/2,0)),C('d7dce8'))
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
# ---------- children: a body per outfit, a head per child, so every outfit fits every child
# parts: 0 body 4 head 5 tail 1/2 thighs 10/11 shins 6/7 upper arms 12/13 forearms 14/15 hands and 16 neck (white, tinted to the skin)
#        17 hair on top (hidden under a hat) 18 eyes 19 smile 20 open mouth     street: 20 glass 21 car paint 22 metal 23 house window
HZ=1.21; PURE=(1,1,1,0)
def bez(a,b,c,n=7): return [tuple((1-t)**2*a[i]+2*t*(1-t)*b[i]+t*t*c[i] for i in range(3)) for t in [k/(n-1) for k in range(n)]]
def lock(m,a,b,c,r,col,part=4,n=7,seg=8,tip=.12): m.add(tube(bez(a,b,c,n),[r*max(tip,math.sin(math.pi*(.22+.78*k/(n-1)))**.8) for k in range(n)],seg),col,part)
def body(shirt,pants,shoe,arm=None,cuff=None,belly=0,sock=None,sole=WHT,hands=True):
    m=Model(); arm=arm or shirt; cuff=cuff or shirt; dk=lambda c,k=.72: tuple(q*k for q in c[:3])+(0,)
    for s,p,q in((-1,1,10),(1,2,11)):
        m.add(tube([(s*.09,0,.58),(s*.095,.008,.43),(s*.098,.005,.3)],[.103,.094,.08],12),pants,p); m.add(ball((.08,.08,.08),(s*.098,.005,.295),u=12,v=8),pants,p)
        m.add(tube([(s*.098,.005,.3),(s*.1,-.008,.2),(s*.1,0,.1)],[.078,.075,.066],12),sock or pants,q)
        m.add(lathe([(.06,.1),(.08,.1),(.082,.135),(.07,.145)],14,(s*.1,0,0)),cuff if not sock else WHT,q)
        m.add(ball((.082,.135,.075),(s*.103,.052,.062),u=14,v=9),shoe,q); m.add(ball((.09,.15,.034),(s*.103,.05,.03),u=16,v=8),sole,q); m.add(box((.13,.24,.05),(s*.103,.045,.025),bev=.024,seg=2),sole,q); m.add(ball((.07,.05,.045),(s*.103,.15,.055),u=10,v=7),sole,q)
        for k in(0,1,2): m.add(box((.075,.014,.012),(s*.103,.085-.03*k,.128-.004*k+.012*(k>0)),(-.45,0,0),bev=.004,seg=1),sole,q)
    m.add(lathe([(0,.49),(.15+belly*.5,.49),(.19+belly,.56),(.198+belly,.66),(.188+belly*.7,.78),(.172,.88),(.12,.945),(.05,.965),(0,.965)],22,sy=.8),shirt)
    m.add(lathe([(.165+belly*.6,.49),(.196+belly,.505),(.2+belly,.545),(.185+belly,.555)],22,sy=.81),dk(shirt,.86))
    for s,p,q,h in((-1,6,12,14),(1,7,13,15)):
        m.add(ball((.078,.078,.08),(s*.185,0,.872),u=12,v=8),arm,p); m.add(tube([(s*.185,0,.88),(s*.212,0,.78),(s*.228,0,.69)],[.072,.067,.06],11),arm,p); m.add(ball(.061,(s*.228,0,.69),u=11,v=7),arm,p)
        m.add(tube([(s*.228,0,.69),(s*.235,0,.62),(s*.238,0,.56)],[.06,.057,.056],11),arm,q); m.add(lathe([(.045,-.018),(.064,-.018),(.066,.018),(.05,.022)],13,(s*.238,0,.565)),cuff,q)
        if hands: m.add(ball((.052,.056,.062),(s*.24,.004,.505),u=11,v=8),PURE,h); m.add(ball((.02,.03,.034),(s*.212,.045,.52),(.5,0,0),7,5),PURE,h)
    m.add(tube([(0,0,.93),(0,.008,1.03)],.066,10),PURE,16); return m
def face(m,skin,z=HZ,iris='5a3a22',brow=None,lash=False,freck=False,r=.25):
    b=ball((r,r*.94,r*.98),(0,0,z),u=26,v=17)
    for v in b.verts:   # rounder cheeks, small chin
        k=max(0,1-abs((v.co.z-(z-.07))/.13)); v.co.x*=1+.06*k; v.co.y*=1+(.05*k if v.co.y>0 else 0)
    m.add(b,skin,4,smooth=60); lite=tuple(min(1,c*1.0) for c in skin[:3])+(0,)
    for s in(-1,1):
        yaw=(0,0,-s*.36); at=lambda x,y,dz: (s*(.098+x),r*.86+y,z+.0+dz)
        m.add(ball((.056,.022,.07),at(0,-.004,0),yaw,14,10),WHT,18); m.add(ball((.043,.018,.056),at(-.006,.010,-.004),yaw,13,9),C(iris),18); m.add(ball((.028,.012,.04),at(-.008,.021,-.004),yaw,11,8),INK,18)
        m.add(ball((.0155,.009,.018),at(-.016,.031,.022),yaw,8,6),(1,1,1,.35),18); m.add(ball((.008,.006,.009),at(.012,.026,-.024),yaw,6,5),(1,1,1,.3),18)
        m.add(tube([(s*(.098+.056*math.cos(t)),r*.86+.018-.02*abs(math.cos(t)),z+.074*math.sin(t)) for t in(.25,.7,1.2,1.57,2.0,2.5,2.9)],[.005,.010,.0115,.0115,.0105,.008,.004],6),INK,18)
        if lash:
            for t in(.35,.8): m.add(tube([(s*(.098+.054*math.cos(t)),r*.86+.012,z+.072*math.sin(t)),(s*(.098+.085*math.cos(t)),r*.86+.006,z+.098*math.sin(t))],[.008,.002],5),INK,18)
        m.add(tube([(s*.05,r*.93,z+.098),(s*.095,r*.9,z+.116),(s*.143,r*.79,z+.1)],[.008,.0135,.006],7),brow or HAIR,4)
        m.add(ball((.03,.04,.052),(s*r*1.0,-.005,z-.01),u=9,v=7),skin,4); m.add(ball((.04,.012,.024),(s*.148,r*.76,z-.075),(0,0,-s*.62),9,6),tuple(a*.55+b_*.45 for a,b_ in zip(skin[:3],C('ff5f6f')))+(0,),4)
        if freck:
            for x,dz in((.075,-.055),(.1,-.066),(.12,-.05)): m.add(ball((.007,.005,.007),(s*x,r*.955-x*.22,z+dz),u=5,v=4),C('b8643a'),4)
    m.add(ball((.024,.022,.02),(0,r*.96+.012,z-.045),u=9,v=6),tuple(c*.93 for c in skin[:3])+(0,),4)
    m.add(tube([(.062*math.sin(t),r*.945+.012-.014*abs(math.sin(t)),z-.076-.032*math.cos(t)) for t in(-1.35,-.9,-.45,0,.45,.9,1.35)],[.004,.008,.0095,.01,.0095,.008,.004],6),C('8f2a30'),19)
    o=ball((.056,.02,.045),(0,r*.93+.004,z-.1),u=14,v=9)
    for v in o.verts: v.co.z=min(v.co.z,z-.078)
    m.add(o,C('7a1c28'),20); m.add(ball((.034,.014,.018),(0,r*.93+.014,z-.13),u=9,v=6),C('ff7f8c'),20); m.add(box((.07,.014,.014),(0,r*.93+.014,z-.084),bev=.004,seg=1),WHT,20)
KID={'lotte':dict(skin='f6c19c',hair='6a3520',iris='6b4326',g=1),'noor':dict(skin='a5663d',hair='2b1a1a',iris='3b2416',g=1),'yara':dict(skin='ffd3b5',hair='d2602a',iris='3f8f5a',g=1),
     'sam':dict(skin='f8c9a4',hair='f0bd4a',iris='3a7fc4',g=0),'jay':dict(skin='75452b',hair='1f1614',iris='3a2316',g=0),'kai':dict(skin='eebb8c',hair='1c1a26',iris='3d2a1e',g=0)}
def head(k):
    q=KID[k]; m=Model(); sk=C(q['skin']); h=C(q['hair']); h2=tuple(min(1,c*1.35+.004) for c in h[:3])+(0,); z=HZ
    face(m,sk,z,q['iris'],tuple(c*.8 for c in h[:3])+(0,),bool(q['g']),k=='yara')
    if k!='jay': m.add(ball((.272,.262,.252),(0,-.036,z+.042),u=26,v=16),h,4,smooth=60)
    if k=='lotte':
        for a,b,c,r in(((-.02,.12,z+.27),(-.14,.29,z+.24),(-.215,.2,z+.06),.062),((.0,.12,z+.27),(.12,.31,z+.25),(.205,.21,z+.09),.066),((-.03,.14,z+.27),(-.01,.31,z+.23),(.05,.255,z+.135),.05)): lock(m,a,b,c,r,h2)
        for s in(-1,1): lock(m,(s*.24,.06,z+.12),(s*.29,.09,z-.02),(s*.235,.1,z-.15),.04,h)
        m.add(tube([(0,-.24,z+.17),(0,-.34,z+.22),(0,-.45,z+.16),(.02,-.5,z-.0),(0,-.47,z-.16),(.02,-.41,z-.27)],[.05,.088,.11,.105,.07,.012],14),h,5,smooth=60)
        for s in(-1,1): lock(m,(s*.03,-.36,z+.2),(s*.09,-.52,z+.12),(s*.06,-.5,z-.2),.035,h2,5)
        m.add(lathe([(.05,-.03),(.078,0),(.05,.03)],14,(0,-.265,z+.185),(math.pi/2-.4,0,0)),YEL,4)
        for s in(-1,1): m.add(ball((.09,.035,.06),(s*.09,-.275,z+.25),(0,-s*.45,0),13,8),YEL,4)
        m.add(ball((.032,.032,.032),(0,-.265,z+.25),u=9,v=6),C('ffdf70'),4)
    if k=='noor':
        for s in(-1,1):
            for a in range(13): t=a*2.4; u=1-2*(a+.5)/13; w=math.sqrt(1-u*u); m.add(ball(.062,(s*.215+.075*w*math.cos(t),-.05+.075*w*math.sin(t),z+.265+.075*u),u=8,v=6),h if a%3 else h2,17)
            m.add(lathe([(.05,-.018),(.07,0),(.05,.018)],12,(s*.175,-.045,z+.205),(0,s*.75,0)),PINK,4); lock(m,(s*.24,.06,z+.1),(s*.28,.08,z+.0),(s*.25,.07,z-.08),.03,h)
        for i in range(7): x=-.17+i*.057; m.add(ball((.042,.04,.042),(x,.2-.55*x*x*2,z+.17-.7*x*x),u=9,v=6),h if i%2 else h2,4)
    if k=='yara':
        for a,b,c,r in(((.02,.1,z+.275),(-.13,.29,z+.25),(-.23,.17,z+.03),.066),((-.02,.1,z+.275),(.13,.29,z+.25),(.23,.17,z+.03),.066)): lock(m,a,b,c,r,h2)
        for s in(-1,1):
            for i in range(6): r=.062-.004*i; m.add(ball((r,r*.95,.05),(s*(.25+.012*math.sin(i*1.5)),-.1-.006*i,z-.09-.068*i),(0,0,0),10,7),h if i%2 else h2,5)
            m.add(lathe([(.03,-.015),(.045,0),(.03,.015)],10,(s*.25,-.13,z-.48)),TEAL,5); lock(m,(s*.25,-.13,z-.49),(s*.26,-.14,z-.54),(s*.25,-.13,z-.6),.034,h2,5)
    if k=='sam':
        h2=tuple(c*1.12 for c in h[:3])+(0,)
        for x,y,h_,r,lx,ly in((-.14,.1,.13,.085,-.1,.1),(-.05,.14,.17,.095,-.05,.13),(.05,.14,.18,.095,.03,.13),(.14,.1,.14,.085,.1,.1),(-.17,-.04,.12,.09,-.11,-.02),(-.06,.0,.2,.105,-.03,.02),(.07,.0,.2,.105,.05,.01),(.17,-.04,.12,.09,.12,-.03),(-.1,-.15,.12,.095,-.07,-.09),(.02,-.15,.16,.1,.01,-.09),(.12,-.14,.12,.095,.09,-.08)):
            zb=z+.04+.235*math.sqrt(max(.1,1-(x/.27)**2-((y+.036)/.26)**2)); lock(m,(x*.9,y*.9,zb-.05),(x+lx*.35,y+ly*.35,zb+h_*.6),(x+lx,y+ly,zb+h_*.95),r,h2 if (x>0)==(y>0) else h,17,n=8,seg=9,tip=.1)
        for s in(-1,1): lock(m,(s*.24,.07,z+.12),(s*.275,.09,z+.04),(s*.245,.09,z-.03),.036,h)
        for x in(-.15,-.05,.05,.15): lock(m,(x,-.2,z-.02),(x*1.05,-.29,z-.12),(x*1.05,-.2,z-.2),.08,h if abs(x)>.1 else h2,17)
    if k=='jay':
        random.seed(3)
        for i in range(120):
            u=1-(i+.5)/120*1.32; w=math.sqrt(max(0,1-u*u)); t=i*2.39996; x,y=w*math.cos(t),w*math.sin(t)
            if y>.3 and u<.52 or u<-.05 and y>-.1: continue
            R=.262+(.035 if u>.45 else 0); m.add(ball(.042+.006*random.random(),(x*R,y*R*.95-.012,z+.02+u*R),u=7,v=4),h if i%4 else h2,17)
        m.add(ball((.262,.25,.245),(0,-.02,z+.03),u=20,v=12),h,4)
        m.add(lathe([(.268,-.02),(.281,-.015),(.281,.04),(.268,.045)],26,(0,-.008,z+.115),(-.12,0,0),sy=.95),C('ff4f3a'),4); m.add(lathe([(.279,.004),(.284,.006),(.284,.02),(.279,.022)],26,(0,-.008,z+.115),(-.12,0,0),sy=.95),WHT,4)
    if k=='kai':
        for a,b,c,r in(((.12,.08,z+.26),(-.04,.33,z+.3),(-.22,.2,z+.1),.07),((.14,.06,z+.25),(.04,.33,z+.27),(-.09,.27,z+.13),.06),((.13,.06,z+.25),(.22,.24,z+.25),(.235,.17,z+.07),.055)): lock(m,a,b,c,r,h2)
        for a,b,c,r in(((0,-.06,z+.26),(.1,-.12,z+.39),(.19,-.1,z+.34),.05),((-.05,-.1,z+.25),(-.14,-.18,z+.36),(-.21,-.17,z+.3),.05)): lock(m,a,b,c,r,h,17)
        for s in(-1,1): lock(m,(s*.24,.07,z+.12),(s*.28,.09,z+.02),(s*.245,.1,z-.06),.032,h)
        for x in(-.16,-.055,.055,.16): lock(m,(x,-.19,z+.0),(x*1.05,-.29,z-.13),(x*1.05,-.2,z-.22),.082,h if abs(x)>.1 else h2,17)
        m.add(tube([(.278*math.cos(t),-.05,z+.02+.29*math.sin(t)) for t in [math.pi*i/14 for i in range(15)]],.02,8),TEAL,17)
        for s in(-1,1): m.add(lathe([(0,-.03),(.078,-.03),(.085,.01),(.06,.035),(0,.035)],16,(s*.285,-.045,z),(0,s*math.pi/2,0)),TEAL,4); m.add(lathe([(0,.0),(.04,0),(.036,.012),(0,.012)],12,(s*.32,-.045,z),(0,s*math.pi/2,0)),WHT,4)
    return m
RUN={'lotte':('ff5c9a','3d5bd0','ffc928','7a4bea','ffd0e2'),'noor':('ffb81f','6a3fd0','ff5c9a','18b8a6','fff0c0'),'yara':('19b9a8','3a3f7a','ff8a2a','ff5c9a','c9fff2'),'sam':('2f86f0','4a4460','ff4f3a','ffb520','d3e8ff'),'jay':('f2442e','26304e','ffc928','2f7df0','ffd9c9'),'kai':('6cc23f','33374f','19b9a8','ff7a1a','e9ffd2')}
def fit(st):
    kid=st if st in RUN else None; z=HZ
    if kid: shirt,pants,shoe,bag,cu=[C(c) for c in RUN[kid]]
    else: shirt,pants,shoe,bag,cu=[C(c) for c in {'ninja':('2d2a45','2d2a45','f0322e','f0322e','f0322e'),'oranje':('ff7a1a','fbf8f0','2a8a4a','2454b8','2454b8'),'piraat':('fbf8f0','b3262e','5a3a22','6b4a34','b3262e'),'ruimte':('f2f5fb','f2f5fb','ff7a1a','c9d2e2','ff7a1a'),'held':('1f8fe0','24408e','f0322e','f0322e','ffc928'),'eenhoorn':('ffd3ea','d9c6ff','ff8ad0','9be0ff','fbf8f0'),'dino':('5cc65a','5cc65a','3d9a4a','ffb520','c9f08a')}[st]]
    m=body(shirt,pants,shoe,cuff=cu,sock=C('ff7a1a') if st=='oranje' else None); dk=tuple(c*.7 for c in bag[:3])+(0,)
    # backpack full of money
    m.add(box((.33,.2,.37),(0,-.25,.73),bev=.085,seg=3),bag,0,smooth=60); m.add(box((.25,.07,.17),(0,-.355,.65),bev=.035,seg=2),dk,0); m.add(box((.3,.17,.05),(0,-.26,.9),bev=.022),dk,0)
    m.add(lathe([(0,0),(.075,0),(.075,.016),(.055,.024),(0,.024)],18,(0,-.392,.66),(math.pi/2,0,0)),YEL,0); m.add(box((.016,.012,.07),(0,-.418,.66),bev=.004,seg=1),C('fff0a8'),0)
    for s in(-1,1): m.add(tube([(s*.115,-.17,.92),(s*.13,-.03,.945),(s*.128,.125,.86),(s*.125,.168,.74),(s*.15,.08,.6),(s*.15,-.15,.58)],.021,7),dk,0)
    for x,r in((-.09,.3),(.04,-.2),(.11,.5),(-.02,.05)): m.add(box((.1,.012,.17),(x,-.235-.02*r,.965),(r*.5,r,0),bev=.004,seg=1),C('7ed67a'),0); m.add(ball((.022,.01,.022),(x+.05*r,-.246-.02*r,1.0),u=7,v=5),C('dff7c9'),0)
    if kid:  # hoodie
        m.add(lathe([(.1,.92),(.165,.93),(.18,.975),(.15,1.02),(.1,1.0)],20,(0,-.035,0)),cu,0,smooth=60); m.add(ball((.13,.075,.09),(0,-.16,.955),(.4,0,0),14,9),shirt,0)
        m.add(box((.2,.03,.1),(0,.155,.63),(.0,0,0),bev=.028,seg=2),tuple(c*.82 for c in shirt[:3])+(0,),0)
        for s in(-1,1): m.add(tube([(s*.045,.135,.94),(s*.05,.16,.86),(s*.048,.165,.8)],.008,5),WHT,0); m.add(ball(.013,(s*.048,.166,.795),u=6,v=5),WHT,0)
        if kid in('lotte','noor'): m.add(ball((.03,.012,.03),(-.021,.165,.745),u=9,v=6),WHT,0); m.add(ball((.03,.012,.03),(.021,.165,.745),u=9,v=6),WHT,0); m.add(ball((.03,.011,.034),(0,.166,.718),u=9,v=6),WHT,0)
        else: m.add(lathe([(0,0),(.045,0),(.045,.012),(0,.012)],5 if kid!='sam' else 3,(0,.158,.74),(-math.pi/2,0,0)),WHT,0)
    if st=='ninja':
        m.add(lathe([(.196,.6),(.21,.61),(.208,.665),(.19,.675)],22,sy=.81),C('f0322e'),0); m.add(lathe([(.262,.05),(.279,.06),(.279,.115),(.262,.125)],26,(0,-.012,z),sy=.97),C('f0322e'),4); m.add(lathe([(.09,.92),(.16,.93),(.15,1.02),(.1,1.02)],18),C('211f35'),0)
        m.add(ball((.264,.268,.118),(0,.006,z-.142),u=24,v=12),C('2d2a45'),4)
        for q in(-1,1): m.add(tube([(0,-.27,z+.09),(q*.09,-.4,z+.07),(q*.17,-.52,z-.04),(q*.15,-.6,z+.0)],[.028,.034,.03,.008],7),C('f0322e'),4)
        m.add(tube([(-.2,-.38,.52),(.24,-.38,1.12)],.018,7),C('8a4f24'),0)
    if st=='oranje':
        m.add(lathe([(.276,.075),(.285,.11),(.25,.23),(.14,.29),(0,.305)],24,(0,-.025,z),sy=.97),C('ff7a1a'),4,smooth=60); m.add(ball((.18,.16,.026),(0,.29,z+.1),(-.12,0,0),16,6),C('2454b8'),4); m.add(ball(.022,(0,-.025,z+.31),u=8,v=5),C('2454b8'),4)
        m.add(box((.03,.02,.16),(-.03,-.39,.72),bev=0),WHT,0); m.add(lathe([(.09,.93),(.12,.935),(.1,.97),(.08,.97)],16),C('2454b8'),0)
        for x in(-.12,.12): m.add(box((.02,.012,.3),(x,.14,.72),bev=.004,seg=1),WHT,0)
    if st=='piraat':
        m.add(lathe([(.27,.08),(.288,.12),(.25,.25),(0,.31)],22,(0,-.02,z),sy=.97),INK,4); m.add(slab([[(-.44,.08,z+.13),(-.22,.25,z+.13),(0,.31,z+.15),(.22,.25,z+.13),(.44,.08,z+.13)],[(-.36,.07,z+.25),(-.19,.21,z+.35),(0,.25,z+.42),(.19,.21,z+.35),(.36,.07,z+.25)]],.045),INK,4); m.add(slab([[(.44,-.08,z+.13),(.22,-.28,z+.13),(0,-.34,z+.13),(-.22,-.28,z+.13),(-.44,-.08,z+.13)],[(.36,-.07,z+.25),(.19,-.24,z+.32),(0,-.28,z+.36),(-.19,-.24,z+.32),(-.36,-.07,z+.25)]],.045),INK,4)
        m.add(tube([(-.36,.075,z+.255),(-.19,.215,z+.355),(0,.255,z+.425),(.19,.215,z+.355),(.36,.075,z+.255)],.016,6),YEL,4); m.add(ball((.055,.025,.05),(0,.305,z+.27),u=11,v=7),WHT,4)
        for s in(-1,1): m.add(ball((.015,.01,.017),(s*.02,.328,z+.272),u=6,v=5),INK,4); m.add(tube([(-s*.065,.295,z+.18),(s*.065,.29,z+.235)],.011,5),WHT,4)
        for k in range(4): m.add(lathe([(.19+.004*k,0),(.2,.012),(.198,.03),(.185,.035)],22,(0,0,.56+.085*k),sy=.81),C('24408e'),0)
        m.add(lathe([(.2,.5),(.212,.51),(.212,.56),(.19,.565)],22,sy=.82),C('5a3a22'),0); m.add(box((.08,.03,.065),(0,.172,.535),bev=.012),YEL,0)
    if st=='ruimte':
        m.add(lathe([(.2,.93),(.235,.95),(.238,1.0),(.2,1.015)],24),C('ff7a1a'),0); m.add(box((.18,.05,.13),(0,.165,.76),bev=.022),C('3a4460'),0)
        for k,c in enumerate(('ff4f5e','ffe94a','4fd86a')): m.add(ball(.016,(-.05+.05*k,.195,.785),u=8,v=5),C(c,.8),0)
        for s in(-1,1): m.add(lathe([(0,-.03),(.085,-.03),(.085,.02),(0,.035)],16,(s*.275,-.02,z),(0,s*math.pi/2,0)),C('ff7a1a'),4); m.add(lathe([(0,0),(.055,0),(.055,.3),(.03,.34),(0,.34)],14,(s*.09,-.4,.56)),C('dfe6f2'),0); m.add(lathe([(.02,0),(.045,-.06),(0,-.05)],12,(s*.09,-.4,.56)),C('ff7a1a',.3),0)
        m.add(tube([(.29*math.cos(t),-.02,z+.02+.325*math.sin(t)) for t in [math.pi*i/14 for i in range(15)]],.026,8),WHT,4); m.add(tube([(.27,-.02,z+.2),(.33,-.02,z+.36)],.01,5),GREY,4); m.add(ball(.026,(.335,-.02,z+.375),u=8,v=6),C('ff4f5e',.9),4)
    if st=='held':
        m.add(slab([[(x*(1+.75*k/6),-.375-.045*k-.03*math.cos(x*22+k*.5)*k/6,.965-.125*k) for x in(-.2,-.14,-.07,0,.07,.14,.2)] for k in range(7)],.02),C('f0322e'),8); m.add(lathe([(.1,.93),(.18,.935),(.17,.985),(.1,.985)],20),C('f0322e'),0)
        m.add(slab([[(x,.262-1.5*x*x,zz) for x in(-.2,-.13,-.07,0,.07,.13,.2)] for zz in(z+.055,z+.09,z+.125)],.018),C('f0322e'),4)
        st5=[(0,1)]; m.add(box((.13,.02,.1),(0,.153,.78),bev=.03),YEL,0); m.add(tube([(.025,.17,.825),(-.02,.172,.785),(.02,.172,.775),(-.025,.17,.735)],[.004,.012,.012,.004],5),C('f0322e'),0); m.add(lathe([(.2,.5),(.21,.51),(.21,.55),(.19,.555)],22,sy=.82),YEL,0)
    if st=='eenhoorn':
        m.add(tube([(.28*math.cos(t),.0,z+.03+.285*math.sin(t)) for t in [math.pi*i/14 for i in range(15)]],.018,7),WHT,4); m.add(lathe([(.055,0),(.05,.05),(.044,.06),(.04,.12),(.033,.13),(.026,.2),(.018,.21),(0,.3)],12,(0,.03,z+.29),(-.25,0,0)),(1,.62,.05,.12),4)
        for q in(-1,1): m.add(lathe([(.055,0),(.045,.08),(0,.15)],9,(q*.15,.0,z+.24),(0,q*.35,0)),WHT,4); m.add(lathe([(.03,0),(.025,.06),(0,.11)],7,(q*.148,.032,z+.25),(0,q*.35,0)),PINK,4)
        for q,c in((-.09,'ff8ad0'),(-.045,'ffc928'),(.045,'6fe07a'),(.09,'6cc8ff')): m.add(ball((.04,.035,.035),(q,.02+.0*q,z+.305-.6*q*q),u=9,v=7),C(c),4)
        for k,c in enumerate(('ff5c9a','ffc928','6fe07a','6cc8ff','a77bff')): lock(m,(-.06+.03*k,-.2,.52),(-.09+.045*k,-.42,.5),(-.07+.035*k,-.44,.2),.032,C(c),8)
        for k,c in enumerate(('ff8ad0','ffe27a','9be0ff')): m.add(lathe([(.19,.0),(.203,.008),(.2,.04),(.185,.045)],22,(0,0,.6+.05*k),sy=.81),C(c),0)
    if st=='dino':
        L=C('c9f08a'); m.add(ball((.142,.075,.2),(0,.105,.705),u=16,v=10),L,0); [m.add(tube([(-.1,.158,z0),(0,.185,z0-.008),(.1,.158,z0)],.006,5),C('8fc95a'),0) for z0 in(.64,.71,.78)]
        hd=ball((.29,.28,.285),(0,-.045,z+.03),u=26,v=16); m.add(hd,C('5cc65a'),4,smooth=60)
        for v in hd.verts:
            if v.co.y>.06: v.co.y=.06+(v.co.y-.06)*.45
        for q in(-1,1): m.add(ball(.05,(q*.12,.08,z+.3),u=11,v=8),WHT,4); m.add(ball((.026,.016,.03),(q*.12,.122,z+.31),u=9,v=6),INK,4)
        for k in range(5): m.add(ball((.02,.02,.034),(-.14+.07*k,.17-.9*(-.14+.07*k)**2,z+.21-.9*(-.14+.07*k)**2),u=7,v=5),WHT,4)
        for k in range(4): a=.3+k*.5; m.add(lathe([(.055,0),(0,.11)],4,(0,-.045-.28*math.sin(a),z+.03+.275*math.cos(a)),(a,0,0)),C('ff8a2a'),4)
        m.add(tube([(0,-.12,.54),(0,-.32,.42),(0,-.5,.36),(0,-.66,.42)],[.12,.095,.06,.012],12),C('5cc65a'),8,smooth=60)
    return m
def cop_body(): 
    m=body(C('3f6fd8'),NAVD,TIRE,cuff=C('2c55b4'),belly=.03,sole=INK)
    m.add(lathe([(.21,.5),(.238,.51),(.238,.57),(.21,.58)],22,sy=.82),TIRE); m.add(box((.085,.03,.06),(0,.196,.54),bev=.012),YEL,22); m.add(lathe([(0,0),(.042,0),(.036,.016),(0,.018)],6,(-.09,.148,.8),(-math.pi/2,0,.25)),YEL,22)
    m.add(tube([(0,.13,.94),(0,.165,.86),(0,.178,.7)],[.026,.03,.04],6),NAVD); m.add(box((.07,.07,.12),(.235,.0,.5),bev=.02),TIRE); m.add(box((.06,.05,.1),(-.225,.05,.51),bev=.015),TIRE)
    for s in(-1,1): m.add(box((.09,.11,.02),(s*.13,0,.93),(0,s*.45,0),bev=.008),NAVY); m.add(box((.012,.012,.32),(s*.075,.158,.73),bev=0),C('d8ff4a',.12))
    m.add(lathe([(.205,.62),(.213,.625),(.211,.655),(.2,.66)],22,sy=.81),C('d8ff4a',.12)); return m
def cop_head(f):
    m=Model(); sk=C('f0b48c' if not f else '8f5735'); hr=C('4a2f22' if not f else '231a1c'); z=HZ; face(m,sk,z,'3d5a8a' if not f else '3b2416',hr,f)
    m.add(ball((.266,.255,.21),(0,-.035,z+.02),u=22,v=13),hr,4,smooth=60)
    if f: m.add(ball((.1,.1,.1),(0,-.29,z-.03),u=14,v=9),hr,4); [lock(m,(s*.2,.14,z+.14),(s*.27,.13,z+.05),(s*.25,.08,z-.08),.035,hr) for s in(-1,1)]
    else: [lock(m,(s*.005,.262,z-.062),(s*.06,.285,z-.075),(s*.115,.225,z-.09),.027,hr) for s in(-1,1)]
    m.add(lathe([(.268,.1),(.284,.105),(.284,.165),(.268,.17)],26,(0,-.01,z),sy=.97),TIRE,4); m.add(lathe([(.28,.16),(.36,.255),(.345,.31),(.15,.35),(0,.35)],26,(0,-.01,z),(-.06,0,0)),NAVY,4); m.add(ball((.2,.16,.02),(0,.26,z+.105),(-.35,0,0),18,6),INK,21); m.add(lathe([(0,0),(.05,0),(.042,.02),(0,.022)],6,(0,.315,z+.235),(-1.25,0,0)),YEL,22); m.add(tube([(.286*math.cos(t),-.01+.28*math.sin(t),z+.17) for t in [math.pi*i/12 for i in range(13)]],.008,5),YEL,4)
    return m
def keeper_body():
    m=body(WHT,C('6b4a34'),TIRE,arm=C('e2553d'),cuff=C('c23f2a'),belly=.07); g=C('2fa35a')
    m.add(slab([[(x,.232-.9*x*x*(1.1-zz*.3),zz) for x in(-.19,-.1,0,.1,.19)] for zz in(.36,.46,.6,.74,.86)],.022),g); m.add(lathe([(.25,.6),(.268,.61),(.268,.645),(.25,.655)],22,sy=.81),g); m.add(box((.16,.03,.1),(0,.232,.52),bev=.02),C('24864a'))
    for s in(-1,1): m.add(tube([(s*.14,.17,.86),(s*.12,.09,.96),(s*.08,-.05,.98)],.018,6),g)
    return m
def keeper_head():
    m=Model(); sk=C('e3a57c'); hr=C('5a3a26'); z=HZ; face(m,sk,z,'5a3a22',hr)
    for s in(-1,1): lock(m,(s*.0,.262,z-.062),(s*.075,.3,z-.055),(s*.15,.225,z-.045),.036,hr); m.add(ball((.07,.17,.13),(s*.205,-.07,z+.01),u=12,v=9),hr,4)
    m.add(ball((.2,.1,.12),(0,-.2,z+.0),u=14,v=9),hr,4); m.add(lathe([(.225,.13),(.26,.17),(.25,.25),(.3,.34),(.2,.42),(0,.44)],18,(0,-.03,z),(-.08,0,0)),WHT,4); m.add(lathe([(.232,.12),(.243,.125),(.243,.17),(.23,.175)],22,(0,-.03,z),(-.08,0,0)),C('2fa35a'),4); return m
def fiets():
    m=Model(); T_=C('18b8a6'); J=C('3a3560'); H=.42; sk=C('f6c19c')
    face(m,sk,HZ+H,'4a3a22'); 
    for bm,*_ in m.sh:
        for v in bm.verts: v.co.y-=.06
    keep_=[q for q in m.sh if q[2]!=19]; m.sh=keep_; z=HZ+H
    m.add(ball((.272,.262,.22),(0,-.1,z+.03),u=20,v=12),C('d98a3a'),4); m.add(lathe([(.285,.07),(.3,.1),(.26,.24),(.14,.31),(0,.33)],22,(0,-.08,z),(-.1,0,0)),C('ff4f3a'),4,smooth=60)
    for q in(-1,0,1): m.add(box((.035,.34,.03),(q*.1,-.1,z+.3-.05*abs(q)),bev=.012),WHT,4)
    m.add(lathe([(0,.49+H),(.15,.49+H),(.19,.58+H),(.18,.78+H),(.165,.88+H),(.06,.96+H),(0,.96+H)],20,(0,-.1,0),(-.12,0,0),sy=.8),T_); m.add(tube([(0,-.02,.93+H),(0,-.05,1.05+H)],.066,9),sk)
    for s,ky,kz,fy,fz in((-1,.32,.86,.22,.5),(1,.24,.66,.06,.24)):
        m.add(tube([(s*.09,-.2,.95),(s*.12,ky*.5-.1,(.95+kz)/2+.05),(s*.12,ky,kz)],[.1,.09,.078],11),J); m.add(tube([(s*.12,ky,kz),(s*.12,(ky+fy)/2,(kz+fz)/2),(s*.12,fy,fz)],[.078,.07,.06],11),J); m.add(ball((.075,.13,.065),(s*.12,fy+.04,fz-.03),u=11,v=8),WHT)
        m.add(tube([(s*.17,-.02,.87+H),(s*.26,.14,.78+H),(s*.27,.32,.74+H)],[.07,.06,.05],10),T_); m.add(ball(.055,(s*.27,.34,.735+H),u=10,v=7),sk)
    for y in(-.62,.62): m.add(tube([(0,y+.36*math.cos(a*.314),.38+.36*math.sin(a*.314)) for a in range(21)],.035,8,False),TIRE); m.add(tube([(-.06,y,.38),(.06,y,.38)],.04,7),GREY); [m.add(tube([(0,y-.33*math.cos(a),.38-.33*math.sin(a)),(0,y+.33*math.cos(a),.38+.33*math.sin(a))],.008,4),GREY) for a in(0,.8,1.57,2.36)]
    F=C('ff4f3a')
    for a,b in(((0,-.62,.38),(0,-.28,.86)),((0,-.28,.86),(0,.45,.86)),((0,.45,.86),(0,0,.36)),((0,0,.36),(0,-.62,.38)),((0,-.28,.86),(0,0,.36)),((0,.45,1.12),(0,.62,.38))): m.add(tube([a,b],.032,8),F,21)
    m.add(tube([(-.3,.33,1.15),(0,.45,1.15),(.3,.33,1.15)],.026,7),TIRE); m.add(ball((.12,.17,.05),(0,-.3,.9),u=10,v=6),INK); m.add(ball(.07,(0,.56,.98),u=9,v=6),C('fff6cf',1)); m.add(box((.36,.26,.24),(0,.78,1.02),bev=.03),WOOD)
    for x,c in((-.1,'ff5c9a'),(0,'ffc928'),(.1,'ff5c9a'),(-.05,'fbf8f0'),(.06,'a77bff')): m.add(ball((.055,.055,.06),(x,.78+.05*math.sin(x*60),1.21+.02*math.cos(x*50)),u=8,v=6),C(c)); 
    m.add(ball((.17,.12,.06),(0,.78,1.15),u=9,v=6),C('4f9f3f')); return m
# ---------- street
def car(col,dark,cop=False,load=0):
    m=Model(); P=21; G=20
    b=box((1.64,3.5,.46),(0,0,.6),bev=.17,seg=3); m.add(b,col,P,smooth=60)
    for v in b.verts:
        if v.co.z>.7: v.co.z-=.05*max(0,abs(v.co.y)-1.0)
    m.add(box((1.42,2.0,.5),(0,-.12,1.02),bev=.19,seg=3,taper=.82),col,P,smooth=60); m.add(box((1.18,2.04,.31),(0,-.12,1.02),bev=.06,taper=.86),GLASS,G); m.add(box((1.45,1.5,.29),(0,-.12,1.01),bev=.05,taper=.88),GLASS,G)
    m.add(box((1.47,.09,.34),(0,-.12,1.02),bev=.02,taper=.88),col,P); m.add(box((1.67,3.3,.09),(0,0,.4),bev=.03),dark)
    for s in(-1,1):
        m.add(ball((.16,.07,.12),(s*.56,1.68,.66),u=14,v=9),(1,.95,.75,.75),G); m.add(lathe([(.15,0),(.17,.01),(.17,.03),(.15,.04)],16,(s*.56,1.71,.66),(-math.pi/2,0,0),sy=.78),C('dfe5ee'),22); m.add(box((.3,.07,.14),(s*.56,-1.72,.7),bev=.035),C('ff3b30',.55),G); m.add(ball((.09,.07,.07),(s*.88,.62,.94),u=9,v=6),col,P)
        m.add(box((.02,.16,.03),(s*.83,.1,.76),bev=.008),C('dfe5ee'),22); m.add(box((.012,1.9,.02),(s*.822,0,.55),bev=0),dark)
        for y in(-1.1,1.1): m.add(lathe([(.37,-.02),(.42,-.02),(.42,.03),(.37,.03)],18,(s*.79,y,.35),(0,math.pi/2,0)),dark)
    m.add(box((1.64,.14,.17),(0,1.72,.42),bev=.05),C('e9edf4') if not cop else dark,22 if not cop else 0); m.add(box((1.64,.14,.17),(0,-1.72,.42),bev=.05),C('e9edf4') if not cop else dark,22 if not cop else 0); m.add(box((.62,.05,.12),(0,1.77,.58),bev=.02),dark)
    for s in(-1,1): m.add(box((.44,.03,.11),(0,s*1.8,.46),bev=.01,seg=1),C('ffc31f')); m.add(box((.3,.034,.03),(0,s*1.8,.46),bev=0),INK)
    wheels(m,(-.74,.74),(-1.1,1.1),.34)
    for y in(-1.1,1.1):
        for s in(-1,1):
            for a in range(5): m.add(box((.02,.045,.13),(s*.868,y+.085*math.sin(a*1.257),.34+.085*math.cos(a*1.257)),(-a*1.257,0,0),bev=0),C('8d96aa'))
    if cop:
        m.add(box((1.66,1.15,.3),(0,-.1,.62),bev=.03),WHT,P); m.add(box((1.68,3.0,.07),(0,0,.74),bev=.01),C('ff4f3a'),P); m.add(box((1.0,.28,.08),(0,-.12,1.29),bev=.03),TIRE); m.add(box((.4,.24,.15),(-.26,-.12,1.38),bev=.05),C('ff2a2a',1)); m.add(box((.4,.24,.15),(.26,-.12,1.38),bev=.05),C('2a7bff',1))
    if load==1:
        for y in(-.6,.35): m.add(tube([(-.55,y,1.32),(.55,y,1.32)],.025,6),TIRE)
        m.add(ball((.24,1.25,.05),(-.12,-.12,1.385),u=16,v=7),C('ffe27a')); m.add(ball((.05,1.2,.055),(-.12,-.12,1.387),u=8,v=7),PINK)
    if load==2: m.add(box((.8,.9,.24),(0,-.2,1.4),bev=.05),C('a0612f')); m.add(box((.5,.6,.16),(.05,-.15,1.58),bev=.04),C('e2553d')); [m.add(box((.82,.05,.26),(0,y,1.4),bev=.02),C('5a3a22')) for y in(-.45,.05)]
    return m
def bus(col,dark):
    m=Model(); L=9; m.add(box((1.86,L,1.95),(0,0,1.3),bev=.2,seg=3),col,21,smooth=60); m.add(box((1.89,L-.4,.2),(0,0,.56),bev=.04),dark); m.add(box((1.885,L-.5,.12),(0,0,.98),bev=.03),WHT,21); m.add(box((1.9,L-.6,.86),(0,0,1.54),bev=.1,seg=2),C('2f3d5c'))
    for i in range(6): m.add(box((1.93,1.2,.7),(0,-3.55+i*1.42,1.54),bev=.06),GLASS,20)
    for s in(-1,1): m.add(box((1.58,.08,.86),(0,s*4.48,1.42),bev=.09),GLASS,20); m.add(box((1.1,.08,.2),(0,s*4.5,2.02),bev=.03),INK); [m.add(box((.09,.09,.1),(x,s*4.52,2.02),bev=0),C('ffb52a',1)) for x in(-.36,-.24,-.12,0,.12,.24,.36)]
    for s in(-1,1): m.add(ball((.15,.06,.12),(s*.66,4.49,.72),u=12,v=8),(1,.95,.75,.75),20); m.add(box((.22,.07,.26),(s*.7,-4.49,.76),bev=.04),C('ff3b30',.5),20); m.add(box((.44,.05,.12),(0,s*4.52,.6),bev=.01),C('ffc31f')); m.add(tube([(s*.9,4.35,1.95),(s*1.05,4.55,1.85)],.03,6),INK); m.add(box((.1,.06,.26),(s*1.06,4.56,1.7),bev=.03),INK)
    m.add(box((1.6,L-.7,.05),(0,0,2.29),bev=.02),C('fff0c9'))
    for y in(-3,0,3): m.add(box((1.3,.12,.03),(0,y,2.325),bev=0),dark)
    wheels(m,(-.84,.84),(-2.9,2.9),.42); return m
def coin():
    m=Model(); G=22; m.add(lathe([(0,-.045),(.265,-.045),(.31,-.03),(.31,.03),(.265,.045),(0,.045)],28,(0,0,0),(math.pi/2,0,0)),(1,.52,.03,.12),G)
    for s in(-1,1):
        m.add(lathe([(.2,0),(.215,.022),(.25,.022),(.262,0)],28,(0,s*.043,0),(-s*math.pi/2,0,0)),(1,.68,.12,.2),G); bm=bmesh.new(); pts=[(( .15 if k%2==0 else .068)*math.sin(k*math.pi/5),(.15 if k%2==0 else .068)*math.cos(k*math.pi/5)) for k in range(10)]; c=bm.verts.new((0,s*.075,0)); V=[bm.verts.new((x,s*.046,z)) for x,z in pts]
        for k in range(10): bm.faces.new([c,V[k],V[(k+1)%10]])
        m.add(bm,(1,.82,.3,.28),G)
    return m
def house(w,d,h,wall,trim,roof,kind,door='2454b8',shopf=None,lo=False):   # lo = the simple one for far away
    box=(lambda size,loc=(0,0,0),rot=(0,0,0),bev=0,seg=1,taper=1: globals()['box'](size,loc,rot,0,1,taper)) if lo else globals()['box']   # street front at +x
    m=Model(); wc=C(wall); t=C(trim); rc=C(roof); f=d/2; W2=w/2
    m.add(box((d,w,h),(0,0,h/2),bev=.05),wc); m.add(box((d+.14,w+.06,.42),(0,0,.21),bev=.04),C('6f6a7e'))
    def front(pts,x=f,th=.22,col=wc):   # flat gable from an outline in y,z
        bm=bmesh.new(); a=[bm.verts.new((x-th,y,z)) for y,z in pts]; b=[bm.verts.new((x+.02,y,z)) for y,z in pts]; bm.faces.new(a); bm.faces.new(b[::-1]); n=len(pts)
        for i in range(n): bm.faces.new([a[i],a[(i+1)%n],b[(i+1)%n],b[i]])
        m.add(bm,col)
    def rl(): m.add(slab([[(-f-.05,s*(W2+.02),h-.05) for s in(-1,1)],[(f-.18,s*(W2+.02),h-.05) for s in(-1,1)]],.04),t); m.add(slab([[(x,-W2-.12,h-.08) for x in(-f-.1,f-.15)],[(x,0,h+w*.36) for x in(-f-.1,f-.15)],[(x,W2+.12,h-.08) for x in(-f-.1,f-.15)]],.12),rc)
    top=h
    if kind=='stap':
        rl(); n=5; pts=[]; sw=W2/(n+.6)
        for i in range(n+1): pts+=[(-W2+i*sw,h+i*.42),(-W2+i*sw,h+(i+1)*.42)]
        pts=pts[1:]; pts=[(-W2,h-.3)]+pts; pts+=[(-y,z) for y,z in pts[::-1]]; front(pts)
        for i in range(n+1):
            for s in(-1,1):
                y0=-W2+i*sw; y1=-W2+(i+1)*sw if i<n else 0; m.add(box((.32,abs(y1-y0)+.1,.09),(f-.09,s*(y0+y1)/2,h+(i+1)*.42+.03),bev=.02,seg=1),t)
        top=h+(n+1)*.42
    elif kind=='klok':
        rl(); pts=[(-W2,h-.3),(-W2,h+.2)]+[(-W2+W2*.62*(k/8)**1.0+.16*math.sin(k/8*math.pi*2),h+.2+1.9*k/8) for k in range(1,9)]; pts+=[(-W2*.3,h+2.35),(-W2*.12,h+2.55)]; pts+=[(-y,z) for y,z in pts[::-1]]; front(pts)
        q=[(f+.0,y,z) for y,z in pts[1:-1]]; m.add(tube(q,.075,7),t); top=h+2.4
    elif kind=='hals':
        rl(); pts=[(-W2,h-.3),(-W2,h+.15),(-W2*.45,h+.15),(-W2*.45,h+1.7),(0,h+2.25)]; pts+=[(-y,z) for y,z in pts[:-1][::-1]]; front(pts); m.add(tube([(f,-W2*.52,h+1.68),(f,0,h+2.3),(f,W2*.52,h+1.68)],.09,7),t)
        for s in(-1,1): m.add(tube([(f,s*W2*.98,h+.2),(f,s*W2*.86,h+.75),(f,s*W2*.62,h+.6),(f,s*W2*.52,h+1.2)],[.12,.14,.1,.05],8),t)
        m.add(box((.14,W2*2+.1,.14),(f,0,h+.12),bev=.03),t); top=h+2.2
    else:
        m.add(box((d+.3,w+.24,.2),(0,0,h+.02),bev=.05),t); m.add(box((.2,w+.1,.22),(f+.05,0,h-.22),bev=.04),t); [m.add(box((.24,.14,.24),(f+.05,-W2+.35+k*(w-.7)/5,h-.12),bev=.02,seg=1),t) for k in range(6)]; m.add(box((1.2,1.1,.8),(-.6,w*.2,h+.45),bev=.06),rc)
    if kind in('stap','klok','hals'): m.add(box((.45,.1,.1),(f+.16,0,top-.35),bev=.02),C('5a3a22')); m.add(box((.45,.42,.9),(-.7,w*.24,h+w*.27),bev=.04),C('a84f38')); m.add(lathe([(0,0),(.27,0),(.27,.06),(0,.06)],14,(f+.02,0,h+.55),(0,math.pi/2,0)),t); m.add(lathe([(0,.0),(.2,0),(.2,.07),(0,.07)],14,(f+.02,0,h+.55),(0,math.pi/2,0)),C('ffe9a0'),23)
    n=3 if kind in('stap','klok') else 3; fl=int((h-2.3)/1.75); gap=w/n
    for r in range(fl+2):
        zz=1.5+r*1.8
        if zz>h-.55: break
        if r: m.add(box((.07,w+.02,.09),(f+.01,0,zz-.98),bev=.02,seg=1),t)
        for k in range(n):
            y=-W2+gap*(k+.5); wh=1.25-.13*r
            if r==0 and k==0:
                m.add(box((.16,1.02,2.15),(f,y,1.1),bev=.04),t); m.add(box((.2,.78,1.62),(f,y,1.0),bev=.03),C(door),21); m.add(box((.19,.74,.3),(f,y,1.98),bev=.02),C('ffe9a0'),23); m.add(ball(.04,(f+.13,y+.28,.95),u=8,v=5),YEL,22); m.add(box((.5,1.15,.16),(f+.25,y,.08),bev=.03),C('a9a4b8')); m.add(box((.3,1.05,.3),(f+.12,y,.15),bev=.03),C('a9a4b8')); m.add(box((.1,.5,.07),(f+.05,y,.62),bev=.02,seg=1),tuple(c*.7 for c in C(door)[:3])+(0,)); continue
            m.add(box((.13,1.02,wh+.2),(f,y,zz),bev=.03),t); m.add(box((.16,.8,wh),(f,y,zz),bev=.015,seg=1),GLASS,23); m.add(box((.19,.05,wh),(f,y,zz),bev=0),t); m.add(box((.19,.8,.05),(f,y,zz+wh*.17),bev=0),t); m.add(box((.3,1.14,.1),(f+.07,y,zz-wh/2-.12),bev=.025,seg=1),t)
            if (r+k)%2==0 and lo: m.add(box((.2,.86,.3),(f+.17,y,zz-wh/2+.05)),C('c9563f'))
            elif (r+k)%2==0:
                m.add(box((.2,.86,.16),(f+.17,y,zz-wh/2),bev=.03),C('8a4f2a'))
                for q in(-.3,-.1,.1,.3): m.add(ball(.105,(f+.18,y+q,zz-wh/2+.13),u=8,v=5),C(['ff5c9a','ffc928','ff4f3a','fbf8f0'][(r+k+int(q*10))%4]) if abs(q)>.2 or r%2 else C('57b04a'))
            elif r and kind in('stap','klok') and gap>1.9:
                for s in(-1,1): m.add(box((.06,.3,wh+.05),(f+.07,y+s*.66,zz),bev=.02,seg=1),C(door),21)
    if shopf:
        for i in range(8): c=C(shopf) if i%2 else WHT; y=-W2+.2+i*(w-.4)/8; m.add(slab([[(f+.02,y+q,2.62) for q in(0,(w-.4)/8)],[(f+.95,y+q,2.2) for q in(0,(w-.4)/8)],[(f+.98,y+q,1.98) for q in(0,(w-.4)/8)]],.05),c)
    return m
def shop():
    m=house(6.2,4,4.7,'ffd27a','fff6e2','e2553d','klok',door='2fa35a',shopf='ff4f3a'); m.add(box((.18,4.2,.72),(2.06,0,3.15),bev=.07),C('2fa35a'),21); m.add(lathe([(0,0),(.3,0),(.3,.08),(0,.09)],20,(2.14,0,3.15),(0,math.pi/2,0)),(1,.62,.06,.3),22)
    for s in(-1,1): m.add(lathe([(0,0),(.17,0),(.17,.07),(0,.08)],16,(2.14,s*1.2,3.15),(0,math.pi/2,0)),(1,.62,.06,.3),22)
    for i in range(3):
        m.add(box((.5,.7,.35),(2.5,.2+i*.85,.42),(0,.35,0),bev=.03),WOOD)
        for k in range(6): m.add(ball(.1,(2.42+.17*(k%2),(-.02+i*.85)+.2*(k//2),.66-.06*(k%2)),u=8,v=6),C(['ff4f3a','ffb52a','8ed65c'][i]))
    return m
def tree(c1,c2,seed=1):
    m=Model(); random.seed(seed); T_=C('8a5a34'); m.add(tube([(0,0,0),(.03,0,.9),(-.02,.02,1.8)],[.21,.14,.11],9),T_)
    for a,l in((.6,.9),(2.7,1.0),(4.6,.85)): m.add(tube([(0,0,1.35),(.3*math.cos(a)*l,.3*math.sin(a)*l,1.8),(.6*math.cos(a)*l,.6*math.sin(a)*l,2.2)],[.08,.06,.03],6),T_)
    A,B,D=C(c1),C(c2),tuple(min(1,c*1.35) for c in C(c1)[:3])+(0,)
    def leaf(p): 
        k=max(0,min(1,(p.z-1.6)/1.9)); return tuple(B[i]+(A[i]-B[i])*min(1,k*2) if k<.5 else A[i]+(D[i]-A[i])*(k*2-1) for i in range(3))+(0,)
    for x,y,z,r in((0,0,2.5,.98),(.62,.2,2.15,.66),(-.62,-.1,2.2,.7),(.1,-.6,2.25,.66),(-.1,.55,2.7,.7),(.1,0,3.2,.62),(.45,-.35,2.85,.5),(-.45,.2,3.0,.5)):
        b=bmesh.new(); bmesh.ops.create_icosphere(b,subdivisions=2 if r<.9 else 3,radius=1)
        for v in b.verts: v.co*=r*(1+.16*noise.noise(v.co*2.6+Vector((x*9,y*7,z*3)))+.07*noise.noise(v.co*7+Vector((z,x,y)))); v.co+=Vector((x,y,z))
        m.add(b,leaf,smooth=40)
    return m
def molen():
    m=Model(); B=C('b0573f'); m.add(lathe([(0,0),(2.1,0),(1.9,2.4),(0,2.4)],8),B); m.add(lathe([(1.95,2.3),(2.7,2.4),(2.7,2.55),(1.9,2.55)],16),C('fff6e2')); 
    for k in range(16): a=k*math.pi/8; m.add(tube([(2.6*math.cos(a),2.6*math.sin(a),2.5),(2.6*math.cos(a),2.6*math.sin(a),3.1)],.04,5),WHT)
    m.add(tube([(2.6*math.cos(k*math.pi/8),2.6*math.sin(k*math.pi/8),3.1) for k in range(17)],.045,5),WHT); m.add(lathe([(1.75,2.5),(1.2,6.2),(0,6.2)],8),C('8a6a48')); m.add(lathe([(1.24,6.1),(1.32,6.2),(1.3,6.35),(1.2,6.4)],8),WHT); m.add(ball((1.2,1.5,.95),(0,0,6.4),u=16,v=10),C('3f7a5a')); m.add(tube([(0,1.0,6.75),(0,1.95,6.8)],.16,8),C('5a3a22'))
    for a,z in((0,1.1),(1.57,1.1),(3.14,1.1),(1.57,3.9),(1.57,5.0)): r=1.98 if z<2 else 1.75-(z-2.5)*.15-.03; m.add(box((.6,.14,.8),(r*.95*math.cos(a),r*.95*math.sin(a),z),(0,0,a-1.57),bev=.03),WHT); m.add(box((.42,.2,.62),(r*.95*math.cos(a),r*.95*math.sin(a),z),(0,0,a-1.57),bev=.02),GLASS,23)
    return m
def wieken():
    m=Model()
    for k in range(4):
        a=k*math.pi/2; R=Matrix.Rotation(a,4,'Y'); L=[box((.13,.1,4.1),(0,0,2.05),bev=.03),box((.62,.03,3.0),(.36,.02,2.5),bev=0)]; bars=[box((.7,.06,.05),(.35,.0,1.05+i*.5),bev=0) for i in range(7)]+[box((.05,.06,3.1),(.68,0,2.55),bev=0)]
        for i,b in enumerate(L+bars): bmesh.ops.transform(b,matrix=R,verts=b.verts); m.add(b,C('5a3a22') if i!=1 else C('fff2dc'))
    m.add(ball(.22,(0,.05,0),u=10,v=7),C('e2553d')); return m
def tulpen():
    m=Model(); random.seed(5); m.add(box((1.3,3.0,.16),(0,0,.06),bev=.05),C('6b4a34'))
    for i in range(4):
        for j in range(9):
            x=-.45+i*.3+random.uniform(-.04,.04); y=-1.3+j*.325+random.uniform(-.04,.04); c=C(['ff4f5e','ffc928','ff8ad0','a77bff'][i]); h=.36+random.uniform(-.05,.05); m.add(tube([(x,y,.1),(x+.01,y,h)],.014,4),C('4f9f3f')); m.add(lathe([(0,0),(.055,.03),(.062,.09),(.03,.14),(0,.1)],6,(x+.01,y,h-.02)),c); m.add(slab([[(x-.06,y,.12),(x-.02,y,.12)],[(x-.09,y+.02,.27),(x-.085,y+.02,.27)]],.012),C('57b04a'))
    return m
def toren():
    m=Model(); B=C('c9785a'); S=C('f3e6d0'); m.add(box((3,3,9),(0,0,4.5),bev=.08),B)
    for z in(3,6,8.9): m.add(box((3.2,3.2,.25),(0,0,z),bev=.05),S)
    m.add(box((2.3,2.3,2.4),(0,0,10.1),bev=.06),S)
    for k in range(4):
        a=k*math.pi/2; c,s=round(math.cos(a)),round(math.sin(a)); m.add(box((.3,1.1,1.5) if c else (1.1,.3,1.5),(c*1.1,s*1.1,10.1),bev=.04),INK); m.add(lathe([(0,0),(.75,0),(.75,.1),(0,.12)],20,(c*1.5,s*1.5,7.4),(0,math.pi/2*c,0) if c else (-math.pi/2*s,0,0)),NAVY); m.add(lathe([(.66,.1),(.74,.12),(.74,.14),(.66,.14)],20,(c*1.5,s*1.5,7.4),(0,math.pi/2*c,0) if c else (-math.pi/2*s,0,0)),YEL)
        for z in(1.6,4.5): m.add(box((.2,.8,1.5) if c else (.8,.2,1.5),(c*1.48,s*1.48,z),bev=.04),GLASS,23)
    m.add(lathe([(0,0),(1.35,0),(1.2,.3),(.85,.7),(.9,1.2),(.55,1.6),(.3,2.4),(.12,3.2),(0,4.2)],8,(0,0,11.3)),C('4f9a86')); m.add(ball(.2,(0,0,15.3),u=9,v=6),YEL,22); return m
def vuurtoren():
    m=Model()
    for i in range(6): r=lambda k:1.35-.085*k; m.add(lathe([(r(i)-.01,i*1.35),(r(i),i*1.35),(r(i+1),(i+1)*1.35),(r(i+1)-.01,(i+1)*1.35)],22),C('f0453a') if i%2==0 else WHT)
    m.add(lathe([(0,8.1),(1.25,8.1),(1.25,8.3),(0,8.3)],22),INK); m.add(lathe([(0,8.3),(.6,8.3),(.6,9.3),(0,9.3)],14),(1,.85,.4,.9),20); m.add(lathe([(.85,9.3),(.4,9.8),(0,10.1)],16),C('f0453a'))
    for k in range(10): a=k*.628; m.add(tube([(1.18*math.cos(a),1.18*math.sin(a),8.3),(1.18*math.cos(a),1.18*math.sin(a),8.85)],.03,5),WHT)
    m.add(tube([(1.18*math.cos(k*.628),1.18*math.sin(k*.628),8.85) for k in range(11)],.035,5),WHT); return m
def boot():
    m=Model(); g=[]
    for j in range(9): t=j/8; w=.75*math.sin(math.pi*min(1,.18+t*.82))**.6; y=-1.8+3.8*t; up=.18*(2*t-1)**2; g.append([(-w,y,.75+up),(-w*.8,y,.2),(0,y,.0),(w*.8,y,.2),(w,y,.75+up)])
    m.add(slab(g,.07),C('ff4f3a'),21); m.add(box((1.2,2.6,.06),(0,0,.6),bev=.02),WOOD); m.add(tube([(0,.3,.6),(0,.3,4.6)],.06,7),WOOD)
    m.add(slab([[(0,.2,1.1),(0,-1.7,1.1)],[(.18,.2,2.6),(.2,-1.0,2.6)],[(0,.25,4.4),(0,.15,4.4)]],.04),WHT); m.add(slab([[(0,.5,1.1),(0,1.8,.95)],[(.12,.42,2.5),(.12,1.1,2.4)],[(0,.36,4.0),(0,.42,3.95)]],.04),C('ffc928')); return m
def ballon():
    m=Model(); prof=[(0,-1.5),(.35,-1.45),(1.0,-.6),(1.45,.4),(1.4,1.2),(.9,1.85),(0,2.1)]; n=16
    cols=['ff5c9a','ffc928','fbf8f0','2f86f0']
    for k in range(n):
        bm=bmesh.new(); rows=[[bm.verts.new((r*math.cos(a),r*math.sin(a),z)) for a in(k*2*math.pi/n,(k+.5)*2*math.pi/n,(k+1)*2*math.pi/n)] for r,z in prof[1:-1]]; t=bm.verts.new((0,0,2.1))
        for a,b in zip(rows,rows[1:]):
            for i in(0,1): bm.faces.new([a[i],a[i+1],b[i+1],b[i]])
        for i in(0,1): bm.faces.new([rows[-1][i],rows[-1][i+1],t])
        m.add(bm,C(cols[k%4]),smooth=60)
    m.add(box((.55,.55,.4),(0,0,-2.4),bev=.06),WOOD); [m.add(tube([(x*.25,y*.25,-2.2),(x*.3,y*.3,-1.4)],.018,4),INK) for x in(-1,1) for y in(-1,1)]; return m
def slinger(light):
    m=Model(); f=lambda t:(-5.6+11.2*t,0,7.6-1.3*math.sin(math.pi*t)); m.add(tube([f(k/20) for k in range(21)],.022,5),INK)
    for k in range(1,20):
        x,y,z=f(k/20); c=C(['ff5c9a','ffc928','18b8a6','ff7a1a','6cc8ff'][k%5])
        if light: m.add(ball((.11,.11,.14),(x,0,z-.16),u=9,v=7),(1,.72,.28,1)); m.add(lathe([(.05,0),(.05,.08),(0,.08)],7,(x,0,z-.07)),INK)
        else: m.add(slab([[(x-.2,0,z-.02),(x+.2,0,z-.02)],[(x-.01,.05,z-.52),(x+.01,.05,z-.52)]],.02),c)
    return m
def fietsje():
    m=Model()
    for y in(-.52,.52): m.add(tube([(0,y+.32*math.cos(a*.393),.34+.32*math.sin(a*.393)) for a in range(17)],.026,6,False),TIRE); [m.add(tube([(0,y-.3*math.cos(a),.34-.3*math.sin(a)),(0,y+.3*math.cos(a),.34+.3*math.sin(a))],.006,3),GREY) for a in(0,.8,1.57,2.36)]
    for a,b in(((0,-.52,.34),(0,-.2,.76)),((0,-.2,.76),(0,.38,.78)),((0,.38,.78),(0,0,.34)),((0,0,.34),(0,-.52,.34)),((0,-.24,.86),(0,0,.34)),((0,.36,1.0),(0,.52,.34))): m.add(tube([a,b],.026,6),WHT,21)
    m.add(tube([(-.24,.24,1.03),(0,.36,1.03),(.24,.24,1.03)],.02,6),INK); m.add(ball((.09,.14,.04),(0,-.24,.88),u=9,v=5),C('6b4a34')); m.add(box((.3,.22,.2),(0,.58,.88),bev=.02),WOOD); return m
def bank():
    m=Model()
    for s in(-1,1): m.add(tube([(.22,s*.7,0),(.2,s*.7,.45),(-.22,s*.7,.42),(-.3,s*.7,.95)],.035,6),C('3a4460')); m.add(tube([(-.2,s*.7,0),(-.2,s*.7,.42)],.035,6),C('3a4460'))
    for k in range(4): m.add(box((.1,1.7,.05),(.19-.13*k,0,.47),bev=.015,seg=1),C('d98a3a'))
    for k in range(3): m.add(box((.05,1.7,.11),(-.25-.03*k,0,.6+.15*k),(0,-.15,0),bev=.015,seg=1),C('d98a3a'))
    return m
for k in KID: bake(head(k),'kid_'+k,rays=30,ground=False,aomin=.5)
for k in list(RUN)+['ninja','oranje','piraat','ruimte','held','eenhoorn','dino']: bake(fit(k),'fit_'+k,rays=26)
def gem():
    m=Model(); m.add(lathe([(0,-.34),(.3,.06),(.2,.2),(0,.2)],8,(0,0,0)),(1,.16,.62,.22),20,smooth=10); return m
def poort():   # frame for an answer; the board faces the runner (-y)
    m=Model(); V=C('5a35c8')
    for s_ in(-1,1): m.add(tube([(s_*.95,0,0),(s_*.95,0,3.3)],.085,10),V,21); m.add(lathe([(0,0),(.2,0),(.17,.14),(0,.16)],14,(s_*.95,0,0)),YEL); m.add(ball(.14,(s_*.95,0,3.4),u=12,v=8),YEL,22)
    m.add(box((2.04,.12,1.22),(0,.04,2.78),bev=.06,seg=3),V,21); m.add(box((.2,.1,.2),(0,0,3.44),(0,.785,0),bev=.03),YEL,22); return m
def spaar():   # frame with the piggy bank on top
    m=Model(); P_=C('ff86bb'); D_=C('e2558f')
    for s_ in(-1,1): m.add(tube([(s_*.95,0,0),(s_*.95,0,2.3)],.085,10),D_,21); m.add(lathe([(0,0),(.2,0),(.17,.14),(0,.16)],14,(s_*.95,0,0)),YEL)
    m.add(box((2.1,.5,.14),(0,0,2.33),bev=.05),D_,21); m.add(ball((.78,.6,.6),(0,0,3.08),u=24,v=16),P_,21)
    for x in(-.42,.42):
        for y in(-.24,.24): m.add(tube([(x,y,2.36),(x,y,2.72)],.13,10),P_,21)
    m.add(ball((.26,.14,.2),(0,-.58,3.0),u=16,v=10),D_,21); [m.add(ball((.04,.03,.06),(x,-.71,3.0),u=8,v=6),INK) for x in(-.09,.09)]
    for s_ in(-1,1):
        m.add(ball((.085,.05,.11),(s_*.3,-.5,3.28),u=11,v=8),WHT); m.add(ball((.055,.03,.075),(s_*.29,-.54,3.28),u=10,v=7),INK); m.add(lathe([(.17,0),(.12,.16),(0,.32)],10,(s_*.42,-.12,3.52),(0,s_*.5,0)),D_); m.add(ball((.1,.04,.06),(s_*.44,-.44,3.05),u=9,v=6),D_)
    m.add(box((.42,.1,.04),(0,0,3.68),bev=.015),INK); m.add(lathe([(0,-.03),(.24,-.03),(.24,.03),(0,.03)],20,(0,0,3.86),(math.pi/2,0,0)),(1,.6,.05,.25),22); return m
bake(gem(),'gem',ground=False,ao=False);bake(poort(),'poort',rays=16);bake(spaar(),'spaar',rays=20)
bake(hond(),'hond');bake(kat(),'kat');bake(eend(),'eend');bake(draak(),'draak');bake(fiets(),'fiets',rays=24);bake(finish(),'finish',aod=.5,rays=20);bake(wings(),'wings',ground=False);bake(springs(),'springs',ground=False,ao=False);bake(cop_body(),'cop',rays=26);bake(cop_head(0),'cop_m',rays=26,ground=False,aomin=.5);bake(cop_head(1),'cop_f',rays=26,ground=False,aomin=.5);bake(keeper_body(),'keeper',rays=26);bake(keeper_head(),'keeper_h',rays=26,ground=False,aomin=.5)
bake(car(C('ff5c4a'),TIRE),'carA');bake(car(C('19b3a6'),TIRE,load=1),'carB');bake(car(C('ffc21f'),TIRE,load=2),'carC');bake(car(NAVY,TIRE,True),'copcar');bake(bus(C('ff8a2a'),C('c95a10')),'busA',aod=.5);bake(bus(C('4a8cf5'),C('2a5cc0')),'busB',aod=.5)
for n,f in dict(ramp=ramp,barrier=barrier,highbar=highbar,bins=bins,pad=pad).items(): bake(f(),n)
for n,f in dict(coin=coin,magnet=it_magnet,fly=it_wing,spring=it_spring,turbo=it_turbo).items(): bake(f(),n,ao=False)
bake(house(5.9,4,6.0,'d9694a','fff3e0','7a4a52','stap',door='2f6f5a'),'houseA',aod=.6,rays=20);bake(house(5.9,4,7.6,'7fcdbb','fffaf0','c25a3a','plat',door='e2703a',shopf='ff8a2a'),'houseB',aod=.6,rays=20);bake(house(5.9,4,5.8,'ffd36e','fffaf0','a8487e','klok',door='b4306a'),'houseC',aod=.6,rays=20);bake(house(5.9,4,7.8,'b79af0','fff6ff','4a5ab8','hals',door='3a3f9a'),'houseD',aod=.6,rays=20);bake(shop(),'shop',aod=.6,rays=20)
bake(house(5.9,4,6.0,'d9694a','fff3e0','7a4a52','stap',door='2f6f5a',lo=True),'houseA_',aod=.6,rays=16);bake(house(5.9,4,7.6,'7fcdbb','fffaf0','c25a3a','plat',door='e2703a',shopf='ff8a2a',lo=True),'houseB_',aod=.6,rays=16);bake(house(5.9,4,5.8,'ffd36e','fffaf0','a8487e','klok',door='b4306a',lo=True),'houseC_',aod=.6,rays=16);bake(house(5.9,4,7.8,'b79af0','fff6ff','4a5ab8','hals',door='3a3f9a',lo=True),'houseD_',aod=.6,rays=16)
bake(molen(),'molen',aod=.8,rays=16);bake(wieken(),'wieken',ground=False,ao=False);bake(tulpen(),'tulpen',rays=16);bake(toren(),'toren',aod=.8,rays=16);bake(vuurtoren(),'vuurtoren',aod=.6,rays=16);bake(boot(),'boot',rays=16);bake(ballon(),'ballon',ground=False,aod=.8,rays=16);bake(slinger(0),'vlag',ground=False,ao=False);bake(slinger(1),'licht',ground=False,ao=False);bake(fietsje(),'fietsje',rays=16);bake(bank(),'bank',rays=16)
bake(tree('7cc850','4e9c3c'),'tree',aod=.8,rays=20);bake(tree('ffb0d0','ec6fa4',2),'blossom',aod=.8,rays=20);bake(palm(),'palm',aod=.6,rays=20);bake(lamp(),'lamp');bake(bush(),'bush');bake(umbrella(),'umbrella')
with open('public/models.js','w') as f:
    f.write('// Generated by art/build.py (Blender). Each model: scale, position int16, normal int8 + part id, colour, index, all base64.\nexport default {\n')
    for k,o in OUT.items(): f.write(f"{k}:{{s:{o['s']:.6f},n:{o['n']},"+','.join(f"{x}:'{base64.b64encode(o[x]).decode()}'" for x in'pqci')+'},\n')
    f.write('};\n')
