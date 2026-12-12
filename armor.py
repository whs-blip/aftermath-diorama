import bpy as b, math,random,os
from math import sin,cos,pi
from mathutils import Vector
from mathutils.bvhtree import BVHTree
b.ops.wm.read_factory_settings(use_empty=True)
random.seed(31)
colors=['888e68','282727','46473d','565940','161b1c','98cfe3','b7afa0','a87335']
mats=[]
for i,c in enumerate(colors):
 m=b.data.materials.new('paint' if not i else c)
 m.diffuse_color=(*[(v/255)**2.2 for v in bytes.fromhex(c)],1)
 m.metallic=.35 if i!=1 else .1
 m.roughness=.54
 mats.append(m)
V=[];F=[];M=[]
def solid(a,d,m):
 n=len(a);k=len(V)
 V.extend((x,-z,y) for x,y,z in a+d)
 F.extend([list(range(k,k+n)),list(range(k+n,k+n*2))])
 for i in range(n):
  j=(i+1)%n;F.append([k+i,k+j,k+j+n,k+i+n])
 M.extend([m]*(n+2))
def plate(p,y,h,m=0,s=1,d=0):
 solid([(x,y,z) for x,z in p],[(x*s,y+h,z+d) for x,z in p],m)
def box(x,y,z,w,h,l,m=0):
 plate([(x+i*w/2,z+j*l/2) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]],y-h/2,h,m)
def cyl(x,y,z,r,l,m=0,axis=1,n=16):
 def ring(t):
  a=[]
  for i in range(n):
   p=[r*cos(i*2*pi/n),r*sin(i*2*pi/n)];p.insert(axis,t*l/2)
   a.append((p[0]+x,p[1]+y,p[2]+z))
  return a
 solid(ring(-1),ring(1),m)
def finish(name):
 me=b.data.meshes.new(name);me.from_pydata(V,[],F);me.update()
 for m in mats:me.materials.append(m)
 for p,i in zip(me.polygons,M):p.material_index=i
 V.clear();F.clear();M.clear()
 o=b.data.objects.new(name,me);b.context.collection.objects.link(o);b.context.view_layer.objects.active=o
 b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.mesh.normals_make_consistent(inside=False);b.ops.object.mode_set(mode='OBJECT')
 mod=o.modifiers.new('wear','BEVEL');mod.width=.012;mod.segments=1;mod.use_clamp_overlap=False;mod.material=2;mod.angle_limit=.6
 b.ops.object.modifier_apply(modifier=mod.name)
 return o
box(0,.91,0,2.74,.95,6.96,2)
plate([(-1.73,-3.76),(1.73,-3.76),(1.73,3.69),(-1.73,3.69)],1.16,.47,0,1,-.69)
for s in [-1,1]:
 x=s*1.46
 for i in range(11):
  z=-3.34+i*.66
  box(s*1.79,1.222,z,.18,.69,.644,0 if i>5 else 3)
  box(s*1.79,.82,z,.12,.14,.644,1)
  for j in [-1,1]:box(s*1.891,1.46,z+.22*j,.04,.076,.094,2)
 for z in [-2.96,-1.98]:
  cyl(.74*s,1.647,z,.476,.061,4,1,32)
  for i in range(-6,7):box(.74*s,1.69,z+i*.067,2*math.sqrt(.212-(i*.067)**2),.036,.031,2)
 box(x,1.53,3.05,.42,.25,.34,2);cyl(x,1.54,3.23,.114,.05,6,2)
 for i in range(3):box(x+(i-1)*.113,1.54,3.27,.019,.263,.032,3)
 box(.83*s,1.649,2.45,1.1,.054,.83)
cyl(0,1.638,0,1.35,.185,2,1,40)
finish('Hull')
plate([(-1.42,-2.57),(1.42,-2.57),(1.58,.8),(.71,1.94),(-.71,1.94),(-1.58,.8)],1.73,.89,0,.91)
for s in [-1,1]:
 p=[(s*x,z) for x,z in [(.42,1.34),(1.48,.36),(1.68,.97),(.44,2.32)]]
 plate(p,1.84,.37,0,1,.32);plate([(x,z+.32) for x,z in p],2.21,.45,0,.94,-.76)
 for i in range(4):
  z=.504-i*.81
  box(s*1.547,2.193,z,.252,.743,.79)
  box(s*1.68,2.24,z,.036,.41,.65,3)
  for j in [-1,1]:box(s*1.71,2.24,z+.24*j,.036,.47,.037,2)
 for j in range(8):cyl(s*(1.44+.078*(j%2)),2.62,.76-j*.13,.061,.21,2)
 x=s*.762
 for r,y,h,m in [(.5,2.639,.08,2),(.436,2.71,.09,0),(.366,2.77,.05,3)]:cyl(x,y,-.34,r,h,m,1,32)
 box(x,2.82,-.36,.24,.07,.052,2)
 for j in range(6):box(x+(j-2.5)*.124,2.709,.137,.098,.115,.121,4)
 cyl(s*1.25,2.75,-1.63,.084,.27,2);cyl(s*1.25,3.53,-1.63,.012,1.52,4,1,8)
 box(s*.76,2.664,-1.66,1.204,.102,1.048)
 for j in range(4):box(s*.76,2.725,-1.36-j*.21,1.11,.037,.029,2)
box(0,2.19,1.68,.86,.77,.92)
box(.85,2.65,.83,.62,.308,.472);box(.85,2.664,1.073,.49,.17,.04,4);box(.85,2.67,1.097,.345,.112,.012,5)
finish('Turret')
for z,r,l,m in [(2.19,.31,.41,2),(2.57,.217,.46,0),(3.51,.168,1.58,0),(4.59,.229,.702,3),(5.987,.142,2.134,0),(7.073,.172,.235,2),(7.198,.109,.021,4)]:
 cyl(0,2.219,z,r,l,m,2,32)
for z in [2.81,3.63,4.23,4.94,5.81,6.71]:cyl(0,2.219,z,.181,.059,2,2)
finish('Barrel')
cyl(0,2.819,0,.187,.43,2);box(0,3.066,0,.462,.37,.392);box(0,3.075,.206,.358,.158,.031,4);box(0,3.08,.226,.284,.102,.014,5)
finish('Scope').location=(.21,.81,0)
for r,l,m in [(.406,.49,1),(.342,.52,3),(.278,.54,2),(.218,.56,0),(.117,.61,3)]:
 cyl(0,0,0,r,l,m,0,24)
for j in range(8):cyl(.3,.17*sin(j*pi/4),.17*cos(j*pi/4),.023,.04,2,0,6)
finish('Wheel').location=(1.46,2.61,.52)
objs=list(b.context.scene.objects)
trees=[BVHTree.FromPolygons([o.location+v.co for v in o.data.vertices],[p.vertices[:] for p in o.data.polygons]) for o in objs]
for o in objs:
 me=o.data;uv=me.uv_layers.new();col=me.color_attributes.new(name='AO',type='FLOAT_COLOR',domain='POINT')
 for v in me.vertices:
  pos=v.co+o.location;n=v.normal
  a=0
  for j in range(6):
   ray=n+Vector([random.uniform(-.91,.91) for _ in range(3)])
   a+=any(t.ray_cast(pos+n*.009,ray,.62)[0] is not None for t in trees)
  k=(1-.129*a)*min(1,.39+pos.z*.49)
  col.data[v.index].color=(k,k,k,1)
 for loop in me.loops:
  x,y,z=me.vertices[loop.vertex_index].co
  uv.data[loop.index].uv=((x+z*.65)/4,(y+z*.78)/4)
b.ops.export_scene.gltf(filepath=os.path.abspath('base.glb'),export_vertex_color='ACTIVE')
