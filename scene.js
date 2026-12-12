import {buildBlocks} from './blocks.js'
import {contact} from './effects.js'
import {verge} from './grass.js'
import {drivetrain} from './motion.js'
import {soundscape} from './sound.js'
import * as T from 'three/webgpu'
import {positionWorld,uv,sin,uniform,vec3,mix,normalView,positionViewDirection} from 'three/tsl'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
const $=id=>document.getElementById(id),V=(...p)=>new T.Vector3(...p),pi=Math.PI,tau=pi*2
let seed=172
const R=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(R(0,a.length))]
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.15,160),renderer=new T.WebGPURenderer({antialias:!location.search.includes('lite'),forceWebGL:location.search.includes('gl'),alpha:true})
await renderer.init()
if(renderer.backend.isWebGPUBackend)renderer.onDeviceLost=()=>{const url=new URL(location.href);url.searchParams.set('gl','1');location.replace(url)}

renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.09
document.body.prepend(renderer.domElement)
$('backend').textContent=renderer.backend.isWebGPUBackend?'WEBGPU':'WEBGL 2'
const orbit=new OrbitControls(cam,renderer.domElement)
orbit.maxPolarAngle=pi*.54;orbit.minDistance=6;orbit.maxDistance=160
function home(){
 cam.fov=26;cam.updateProjectionMatrix()
 orbit.target.set(0,.46,0);cam.position.copy(V(.74,.72,1).normalize().multiplyScalar(Math.max(innerWidth<1080?45:41,44/cam.aspect))).add(orbit.target);orbit.update()
}
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setDrawingBufferSize(innerWidth,innerHeight,Math.min(devicePixelRatio,2,Math.sqrt(3800000/(innerWidth*innerHeight))));home()}
onresize()
const add=(o,x=0,y=0,z=0,parent=scene)=>{parent.add(o);o.position.set(x,y,z);return o}
const tex=async(name,srgb=true)=>{const t=await new T.TextureLoader().loadAsync('data:image/webp;base64,'+assets[name+'.webp']);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const [stone,road,norm,wet]=await Promise.all([tex('stone'),tex('road'),tex('norm',false),tex('wet',false)])
const dr=new DRACOLoader()
const bytes=f=>Uint8Array.from(atob(assets[f]),s=>s.charCodeAt(0))
dr._loadLibrary=async(url,type)=>{const f=url.split('/').pop();return type==='text'?atob(assets[f]):bytes(f).buffer}
const tank=(await new GLTFLoader().setDRACOLoader(dr).parseAsync(bytes('Leopard.glb').buffer,'')).scene
dr.dispose()
add(tank,-.25,-.006,-1.91)
const carriage=add(new T.Group())
const turret=tank.getObjectByName('Turret'),barrel=tank.getObjectByName('Barrel'),scope=tank.getObjectByName('Scope')
turret.add(barrel,scope);turret.rotation.y=-.154
tank.traverse(o=>{if(o.isMesh){o.material.roughness=Math.min(.61,o.material.roughness);o.castShadow=o.receiveShadow=true}})
const sun=add(new T.DirectionalLight(0xb1d9ff,3.24),-2.7,6,-7)
sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:36});sun.shadow.normalBias=.018;sun.shadow.bias=-.0002
const skyLight=add(new T.HemisphereLight(0xacc9e7,0xaaa298,.82),0,1,0)
add(new T.DirectionalLight(0xc3ddff,.78),-2,6,4)
add(new T.DirectionalLight(0x9abbd6,.57),6,3,4)
add(new T.DirectionalLight(0xa7bfd7,.54),4,-5,6)
const mat=(color,other)=>new T.MeshStandardMaterial({color,roughness:.84,...other})
const mesh=(geo,m,x,y,z,parent)=>add(new T.Mesh(geo,m),x,y,z,parent)
const batch=new Map(),dummy=new T.Object3D(),cube=new T.BoxGeometry(),rock=new T.DodecahedronGeometry(.5),chip=new T.IcosahedronGeometry(.5),tube=new T.CylinderGeometry(.5,.5,1,16),ring=new T.TorusGeometry(.45,.05,8,32)
const grit=mat(0xffffff,{map:stone}),metal=mat(0xffffff,{metalness:.48,roughness:.44}),gold=mat(0xffffff,{metalness:.65,roughness:.22,emissive:0x67400b})
function part(geo,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 const k=geo.uuid+m.uuid
 if(!batch.has(k))batch.set(k,{geo,m,items:[]})
 dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix()
 batch.get(k).items.push([dummy.matrix.clone(),new T.Color(c)])
}
const box=(c,...a)=>part(cube,grit,c,...a),iron=(c,...a)=>part(cube,metal,c,...a)
function rod(a,b,r,c,m=metal){
 const v=b.clone().sub(a),p=a.clone().lerp(b,.5),rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),v.clone().normalize()))
 part(tube,m,c,...p.toArray(),r,v.length(),r,rot.x,rot.y,rot.z)
}
function canvasMap(fn,size=256){
 const el=document.createElement('canvas');el.width=el.height=size;fn(el.getContext('2d'),size);return new T.CanvasTexture(el)
}
const marking=canvasMap((g,n)=>{
 g.fillStyle='#e8e4ce';g.font='bold 117px sans-serif';g.textAlign='center';g.fillText('207',128,167)
 for(let i=0;i<2100;i++)g.clearRect(R(0,n),R(0,n),R(1,5),R(1,4))
})
for(let side of [-1,1]){
 const id=mesh(new T.PlaneGeometry(.62,.57),new T.MeshBasicMaterial({map:marking,transparent:true,opacity:.81,depthWrite:false}),side*1.73,2.24,-1.116,turret)
 id.rotation.y=side*pi/2
}
seed=172
// Small display-space dither keeps the dark radial gradient smooth.
const grain=canvasMap(g=>{
 const pixels=g.createImageData(256,256)
 for(let i=0;i<pixels.data.length;i+=4){
  const gray=128+125*(Math.random()-Math.random())
  pixels.data.set([gray,gray,gray,255],i)
 }
 g.putImageData(pixels,0,0)
})
document.body.style.setProperty('--grain','url('+grain.image.toDataURL()+')')
grain.dispose()
const halo=canvasMap(g=>{let f=g.createRadialGradient(128,128,0,128,128,128);for(let [r,a] of [[0,1],[.18,.63],[.56,.15],[1,0]])f.addColorStop(r,'rgba(255,255,255,'+a+')');g.fillStyle=f;g.fillRect(0,0,256,256)})
function stain(x,z,w,h,a,y=.014,c=0x090604){
 const o=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:halo,color:c,transparent:true,opacity:a,depthWrite:false}),x,y,z);o.rotation.x=-pi/2;return o
}
stain(0,0,22,19,.74,-3.52,0x040a11)
carriage.add(stain(-.25,-.72,7.3,10,.98))
for(let s of [-1,1])carriage.add(stain(-.25+s*1.46,-.72,2.2,9.4,.88))
const pools=[[.7,4.47,1.24],[2.93,-1.38,.94],[-2.97,1.2,.71],[-2.61,5.59,.42]]
// The slab stays fixed. Only the two intersecting modules enter the cutaway.
const roadClip=add(new T.ClippingGroup())
roadClip.clippingPlanes=[new T.Plane(V(0,0,1),6.1),new T.Plane(V(0,0,-1),6.1)]
roadClip.clipShadows=true
const modules=Array.from({length:6},()=>add(new T.Group(),0,0,0,roadClip))
const surface=new T.Group(),first=modules[0]
function flush(parent){
 for(let {geo,m,items} of batch.values()){
  let o=add(new T.InstancedMesh(geo,m,items.length),0,0,0,parent)
  items.forEach(([matrix,c],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,c)})
  o.castShadow=o.receiveShadow=true
 }
 batch.clear()
}
const clock=uniform(0),vehicleZ=uniform(0),wake=uniform(0)
const traffic=contact(scene,roadClip,pools)
const segmentSize=12.2,labels=['旧城废墟','十字路口','工业厂区','废弃车站','钢拱桥','林间公路']
let offset=0,travel=-1.91,stage=0,cruising=false
const mod=(n,m)=>((n%m)+m)%m
function stream(dt){
 offset=travel-tank.position.z
 stage=Math.floor((travel+6.1)/segmentSize)
 const center=Math.floor(offset/segmentSize)
 for(let i=0;i<6;i++){
  const block=modules[i],n=center+mod(i-center,6)
  const z=n*segmentSize-offset
  block.visible=Math.abs(z)<12.19999
  block.position.z=z
  if(!block.visible)continue
  if(block.userData.number!==n){
   block.userData.number=n
   const scatter=block.userData.scatter
   let seed=n*4919+913
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let j=0;j<96;j++){
    const side=j%2?1:-1
    dummy.position.set(side*(2.3+random()*1.48),.044,random()*11.8-5.9)
    dummy.rotation.set(random(),random()*3,random())
    dummy.scale.setScalar(.04+random()*.18);dummy.updateMatrix()
    scatter.setMatrixAt(j,dummy.matrix)
   }
   scatter.instanceMatrix.needsUpdate=true
  }
 }
 vehicleZ.value=tank.position.z;wake.value=T.MathUtils.damp(wake.value,velocity,1.6,dt)
 traffic(dt,travel,offset,velocity,mixBus)
 $('district').textContent=labels[mod(stage,6)]+'  /  '+(travel+1.91).toFixed(1)+' m'
 const z=first.position.z
 for(const light of [fire,ruin,bulb,bulb.target])light.position.z=light.userData.base+z
}

const paving=new T.PlaneGeometry(12.6,12.2,180,180)
const pos=paving.attributes.position
for(let i=0;i<pos.count;i++){
 const x=pos.getX(i),z=-pos.getY(i)
 let height=-.026*Math.exp(-(((Math.abs(x+.25)-1.47)/.33)**2))
 for(let [u,v,r] of pools)height-=.122*Math.max(0,1-Math.hypot(x-u,(z-v)/.76)/r)
 pos.setZ(i,height)
}
paving.computeVertexNormals()
const street=mesh(paving,mat(0xffffff,{map:road,normalMap:norm,normalScale:new T.Vector2(.42,.42),roughnessMap:wet,roughness:.77,metalness:.08}),0,0,0)
surface.add(street);street.rotation.x=-pi/2;street.receiveShadow=true
const layers=[[.18,0x393939],[.26,0xbab2a2],[.39,0x908678],[1.16,0x664939],[.82,0x32373b]]
let y=-.006
for(let [i,[h,c]] of layers.entries()){
 box(c,0,y-h/2-(i===0?.066:0),0,12.59,i===0?h-.132:h,12.19)
 if(i===0)for(let s of [-1,1]){box(c,6.264*s,-.092,0,.07,.18,12.2);box(c,0,-.092,6.066*s,12.6,.18,.068)}
 for(let s of [-1,1])for(let side of [0,1]){
  for(let j=0;j<[180,96,495,405,117][i];j++){
   let u=R(-6.03,6.03),v=y-R(.05,.96)*h,w=R(.045,.19),d=R(.04,.125),a=w*.72
   let col=pick([[0x414140,0x656056],[0xada699,0xe7dacb],[0xc5b6a1,0x978675,0xe1d4c1,0x847e75],[0x976745,0x734b30,0x563a2c,0xb27952,0x96614c],[0x47505a,0x252b32,0x606469,0x393d45]][i])
   if(i===4){w=R(.37,1.17);a=R(.18,.49);d=.35}
   if(i===3&&j%6===0)w*=1.8
   part(i===3&&j%6===0?cube:pick([chip,rock]),grit,col,side?s*6.28:u,v,side?u:s*6.08,w,a,d,R(-.35,.35),side*pi/2+R(-.22,.22),R(-.5,.5))
  }
 }
 y-=h
}
for(const [x,y,r,col] of [[2.98,-1.41,.414,0x74523d],[1.95,-1.2,.135,0xb38045],[1.58,-1.2,.124,0x687175]]){
 for(let s of [-1,1]){
  part(ring,metal,col,x,y,s*6.18,r*2.26,r*2.26,1.8*r)
  rod(V(x,y,s*6.09),V(x,y,s*6.155),r*1.93,0x08090a)
 }
}
for(let [v,r] of [[1.43,.255],[.77,.13],[-3.94,.32]]){
 for(let s of [-1,1]){
  part(ring,metal,0x885236,s*6.39,-1.48,v,r*2.24,r*2.24,1.7*r,0,pi/2)
  rod(V(s*6.28,-1.48,v),V(s*6.37,-1.48,v),r*1.95,0x100f0e)
 }
}
flush(scene)
for(let x of [-1,1])for(let i=0;i<16;i++){
 let z=-5.715+i*.762
 box(0xb3b2a7,x*4.06,.086,z,.255,.175,.744)
 for(let j=0;j<2;j++)box(pick([0x979693,0xa5a49f,0x858787]),x*(4.72+j*1.049),.068,z,1.031,.142,.743,R(-.012,.012))
}
flush(surface)
const originalStart=scene.children.length
const brick=[0xb15b3c,0xa9583e,0x853f2c,0x7a4435,0xd2885a,0x945641,0xa16b52],steel=0x403d39
for(let side of [0,1]){
 for(let i=0;i<14;i++){
  const h=Math.round(29-i*1.69+R(-2,3))
  for(let j=0;j<h;j++){
   let u=i*.391+(j%2)*.194
   if(u>1.23&&u<2.59&&j>=6&&j<=15)continue
   let x=-5.68+(side?0:u),z=-5.48+(side?u+.38:0)
   box(pick(brick),x,.245+j*.186,z,.381,.177,.365,0,side*pi/2,R(-.012,.012))
   if(j===h-1&&R()<.34){
    let p=V(x,.29+j*.186,z)
    for(let k=0;k<3;k++){let q=p.clone().add(V(R(-.19,.19),R(.12,.38),R(-.18,.18)));rod(p,q,.026,0x633b29);p=q}
   }
  }
 }
 for(let j of [6,16])box(0xb7ac96,-5.68+(side?0:1.96),.24+j*.186,-5.48+(side?2.34:0),1.66,.176,.49,0,side*pi/2)
}
for(let [x,z,r,h] of [[-4.7,-4.38,2.28,1.72],[-4.98,-1.3,1.68,.88],[-3.59,-5.13,1.25,.74],[-4.82,4.88,1.07,.41],[5.2,-4.8,1.16,.61]]){
 stain(x,z,5,5,.78,.16)
 for(let i=0;i<360;i++){
  const t=R(0,tau),a=R(0,r),u=x+a*Math.cos(t),v=z+a*Math.sin(t),w=R(.084,.45)
  if(Math.abs(u)>6.12||Math.abs(v)>5.92)continue
  part(i%4===0?cube:pick([chip,rock]),grit,i%3===0?pick(brick):pick([0xc7b8a2,0x918171,0x5d584e,0x716559]),u,(Math.abs(u)>4?.145:0)+R(.23,1)*h*(1-a/r)+.058,v,w,w*.58,w*.69,R(-1,1),t,R(-1,1))
 }
}
for(let i=0;i<460;i++){
 let x=R(-6,6),z=R(-6,6)
 if(Math.abs(x)<2)continue
 let w=R(.027,.196)
 part(chip,grit,pick([0x8d8478,0x4f483d,0xbb8262]),x,(Math.abs(x)>3.96?.15:0)+.018,z,w,w*.61,w,R(),R(),R())
}
for(let [x,z,t] of [[4.94,3.81,.26],[5.1,1.18,-.08],[-4.6,1.15,-.32]]){
 const geo=new T.ExtrudeGeometry(new T.Shape([[-.36,0],[.36,0],[.36,.19],[.143,.51],[.11,.91],[-.11,.91],[-.143,.51],[-.36,.19]].map(p=>new T.Vector2(...p))),{depth:2.23,bevelEnabled:false})
 geo.translate(0,0,-1.115)
 part(geo,grit,0xccc6b6,x,.149,z,1,1,1,0,t)
 for(let s of [-1,1])for(let j=-3;j<=3;j++){
  const a=j*.281
  part(cube,grit,j%2?0x242322:0xffb632,x+Math.sin(t)*a+Math.cos(t)*s*.139,.843,z+Math.cos(t)*a-Math.sin(t)*s*.139,.021,.284,.252,.32,t)
 }
 stain(x,z,1.8,3.8,.79,.159)
}
for(let [x,z] of [[-4.12,3.26],[3.67,5.08],[3.62,-4.66]]){
 for(let i=0;i<3;i++){
  const rot=new T.Euler(.73,i*tau/3+.25,0,'YXZ')
  for(let j of [-1,0,1]){
   let p=V(.078*j,0,0).applyEuler(rot),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(rot))
   iron(steel,x+p.x,.71+p.y,z+p.z,j?.028:.15,1.92,j?.168:.035,e.x,e.y,e.z)
  }
 }
 stain(x,z,2.45,2,.65)
}
for(let s of [-1,1]){
 let last
 for(let i=0;i<340;i++){
  let t=i*.32,p=V(s*5.74+.314*Math.cos(t),.53+.314*Math.sin(t),-.48+i*.018)
  if(last)rod(last,p,.015,steel)
  if(i%7===0)rod(p.clone().addScalar(-.05),p.clone().addScalar(.05),.016,steel)
  last=p
 }
}
flush(first)
first.add(...scene.children.slice(originalStart))
const waterStart=scene.children.length
surface.add(verge(clock,vehicleZ,wake))
for(let [x,z,r] of pools){
 let shape=new T.Shape()
 for(let i=0;i<44;i++){
  let a=i*tau/44,w=r*R(.91,1.06)
  shape[i?'lineTo':'moveTo'](w*Math.cos(a),w*.76*Math.sin(a))
  part(chip,grit,0x47423c,x+w*Math.cos(a),.026,z-w*.76*Math.sin(a),R(.11,.34),R(.054,.17),.16,R(),a)
 }
 stain(x,z,3*r,2.3*r,1)
 let water=new T.MeshStandardNodeMaterial({roughness:.13,metalness:.38,transparent:true,opacity:.76,depthWrite:false})
 let f=sin(positionWorld.z.mul(57).add(clock.mul(2)).add(sin(positionWorld.x.mul(21).sub(clock)))).mul(.5).add(.5)
 let sheen=sin(positionWorld.x.mul(4).add(positionWorld.z.mul(8)).add(f.mul(.43))).mul(.5).add(.5)
 water.colorNode=mix(vec3(.024,.056,.061),vec3(.32,.48,.61),sheen.pow(5).mul(.37))
 water.emissiveNode=vec3(f.pow(29),f.add(.012).pow(22),f.pow(13)).mul(.023)
 let o=mesh(new T.ShapeGeometry(shape),water,x,.019,z);o.rotation.x=-pi/2
 for(let j=0;j<53;j++)part(chip,grit,0x93816e,x+R(-r*.75,r*.75),-.023,z+R(-r*.48,r*.48),.108,R(.042,.138),.09,R(),R())
}
flush(surface)
surface.add(...scene.children.slice(waterStart))
const fireStart=scene.children.length
for(let i=0;i<95;i++){
 let x=R(1.73,3.41),z=R(.12,3.81)
 part(tube,gold,0xffbf42,x,.033,z,.049,.16,.049,pi/2,R(0,6))
}
function glow(x,y,z,size,c,a=1,parent=scene){
 let o=add(new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,opacity:a,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})),x,y,z,parent)
 o.scale.setScalar(size);return o
}
const lamp=V(3.58,5.34,-1.9)
let last=V(5.38,.14,-1.9)
for(let p of [V(5.38,.83,-1.9),V(5.06,4.91,-1.9),V(4.87,5.39,-1.9),V(4.6,5.52,-1.9),V(3.58,5.52,-1.9)]){
 rod(last,p,last.y<.3?.27:last.y<1?.13:.092,0x555b56);last=p
}
iron(steel,3.58,5.49,-1.9,.96,.19,.435,0,.2)
const hot=new T.MeshBasicMaterial({color:0xffdc92,toneMapped:false})
part(cube,hot,0xffffff,...lamp.toArray(),.85,.107,.351,0,.2)
const lampGlow=glow(...lamp.toArray(),3.5,0xff982c),shaftPower=uniform(.037)
const bulb=add(new T.SpotLight(0xff9e36,142,8,.408,.72),...lamp.toArray())
bulb.target=add(new T.Object3D(),lamp.x,0,lamp.z)
let cone=new T.MeshBasicNodeMaterial({color:0xffaf3e,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
cone.opacityNode=uv().y.pow(1.12).mul(shaftPower)
for(let i=0;i<6;i++)mesh(new T.ConeGeometry(.54+i*.36,5.3,48,1,true),cone,lamp.x,2.65,lamp.z)
const bx=3.32,bz=1.92
rod(V(bx,0,bz),V(bx,.89,bz),.663,0x994225,grit)
for(let y of [.06,.29,.64,.89])part(ring,metal,steel,bx,y,bz,.737,.737,.63,pi/2)
const fire=add(new T.PointLight(0xff5d13,14,5),bx,1.28,bz)
glow(bx,1.15,bz,3.6,0xff621a,.62)
const flames=Array.from({length:29},(_,i)=>glow(bx,1,bz,.45,i%3?0xff6614:0xffda57))
flush(first)
first.add(...scene.children.slice(fireStart).filter(o=>!o.isLight&&o!==bulb.target))
const smokeTex=canvasMap(g=>{for(let i=0;i<630;i++){let x=R(-1,1),y=R(-1,1);g.globalAlpha=.12*Math.max(0,1-x*x-y*y);g.drawImage(halo.image,90+x*93,90+y*93,76,76)}})
function puff(){
 return add(new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,color:0x303741,depthWrite:false})))
}
// Wind-driven rain. Short trails terminate on the road or the vehicle roof.
const rainCount=1550,lines=new T.BufferGeometry()
const rainPos=new T.BufferAttribute(new Float32Array(rainCount*6),3)
const rainTint=new T.BufferAttribute(new Float32Array(rainCount*6),3)
lines.setAttribute('position',rainPos);lines.setAttribute('color',rainTint)
const shower=add(new T.LineSegments(lines,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending})))
shower.frustumCulled=false
const drops=Array.from({length:rainCount},()=>[R(-6,6),R(-6,6),R(),R(6.4,8.8),R(.07,.22)])
const fogBank=Array.from({length:13},(_,i)=>{
 const o=puff();o.material.color.set(i<4?0x8aa6bf:0xadc3d1)
 return o
})
const ash=Array.from({length:24},()=>glow(0,0,0,.08,0xff9933))
const rippleColor=new T.Color()
const glints=new T.InstancedMesh(new T.RingGeometry(.89,1,24),new T.MeshBasicMaterial({color:0x9dcfe1,transparent:true,opacity:.45,depthWrite:false,blending:T.AdditiveBlending}),52)
add(glints);glints.frustumCulled=false
const ripples=Array.from({length:52},(_,i)=>{
 const [x,z,r]=pools[i%4],angle=R(0,tau),d=R(.03,r*.82)
 return [x+d*Math.cos(angle),z+.74*d*Math.sin(angle),R(),R(.65,1.8)]
})
const ruin=add(new T.PointLight(0xff7e32,29,5.6),-4.46,1.68,-4.29)
first.add(glow(-4.59,1.56,-4.4,3.5,0xff571c,.68))
const lightning=add(new T.DirectionalLight(0xc4dcff,0),-2,6,-6)
const impact=add(new T.PointLight(0xffaa45,0,3))

for(let side of [-1,1]){
 const p=V(side*1.46-.25,1.55,2.59)
 const light=add(new T.SpotLight(0xffe7b0,24,5.3,.48,.84),...p.toArray())
 light.target=add(new T.Object3D(),p.x+side*.18,0,5.46)
 carriage.add(light,light.target,glow(...p.toArray(),.55,0xfff1c9,1.62))
 carriage.add(glow(...p.toArray(),1.63,0xffc57b,.42))
 const shaft=new T.MeshBasicNodeMaterial({color:0xffd9a6,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 shaft.opacityNode=uv().y.pow(2.35).mul(.22).mul(normalView.dot(positionViewDirection).abs())
 const axis=p.clone().sub(light.target.position)
 for(let i=0;i<3;i++){
  const o=mesh(new T.CylinderGeometry(.085,.52+i*.32,axis.length(),24,1,true),shaft,...p.clone().lerp(light.target.position,.5).toArray())
  carriage.add(o)
  o.quaternion.setFromUnitVectors(V(0,1,0),axis.clone().normalize())
 }
}
function edgeFade(o){return T.MathUtils.smoothstep(6.1-Math.abs(o.position.z),0,1)}
function weather(t,dt){
 const wind=.86+.21*Math.sin(t*.84)+.15*Math.sin(t*.46)
 const storm=t%17.7-1.68
 const strike=storm<0?0:Math.exp(-storm*9)+(storm>.218?.62*Math.exp(-(storm-.218)*15):0)
 lightning.intensity=strike*6.8*rain
 document.body.style.setProperty('--sky',String(.42*strike*rain))
 if(rain>.5&&storm>=0&&storm<dt)mixBus?.thunder()
 const flicker=1-.68*Math.pow(Math.max(0,Math.cos(t*.79+1.9)),120)*(.5+.5*Math.sin(t*57))
 bulb.intensity=384*flicker
 lampGlow.material.opacity=flicker*edgeFade(bulb)
 shaftPower.value=.054*flicker*edgeFade(bulb)
 ruin.intensity=19+6*Math.sin(t*9.8)+3*Math.cos(t*23)
 for(let i=0;i<rainCount;i++){
  const [u,z,offset,speed,length]=drops[i],y=7.8*(1-(t*speed/7.8+offset)%1)
  const x=u+(y-4)*.17*wind
  const floor=Math.abs(x+.25)<1.97&&Math.abs(z-tank.position.z)<3.84?(Math.abs(z-tank.position.z)<2.5?2.71:1.6):.15
  const fade=Math.min(1,Math.max(0,7.7-y),Math.max(0,(y-floor)*3))
  const warm=Math.max(0,1-Math.hypot(x-3.58,z+1.9-first.position.z)/2.2)*Math.min(1,Math.max(0,5.4-y))
  rainPos.setXYZ(i*2,x,y,z);rainPos.setXYZ(i*2+1,x+.17*wind*length,y+length,z)
  rainTint.setXYZ(i*2,(.39+warm*2)*fade,(.59+warm)*fade,.76*fade)
 }
 rainPos.needsUpdate=rainTint.needsUpdate=true
 ripples.forEach(([x,z,start,rate],i)=>{
  const a=(t*rate+start)%1
  const local=mod(z-offset+6.1,12.2)-6.1
  dummy.position.set(x,.031,local);dummy.rotation.set(-pi/2,0,0);dummy.scale.setScalar(.005+a*.127)
  dummy.updateMatrix();glints.setMatrixAt(i,dummy.matrix)
  glints.setColorAt(i,rippleColor.setScalar((1-a)**2))
  if(i%4===0&&a<rate*dt&&Math.random()<.32*rain)mixBus?.drip(x,local)
 })
 glints.instanceMatrix.needsUpdate=glints.instanceColor.needsUpdate=true
 fogBank.forEach((o,i)=>{
  const a=(t*.082+i*.618)%1
  o.position.set(5.7-11.4*a,.28+.26*Math.sin(a*3+i)+i%3*.23,i<4?3.74+i*.38:-5.4+i%5*.88)
  o.scale.set(4.8,1.32+i%3*.28,1);o.material.opacity=(.13+haze*.48)*Math.sin(a*pi)
 })
 ash.forEach((o,i)=>{
  const a=(t*(.29+i%5*.038)+i*.618)%1,h=i<20
  o.position.set((h?bx:-4.66)-wind*a*a*1.31+.26*Math.sin(i*41+a*6),(h?1.18:1.48)+a*(2.4+i%6*.22),(h?bz:-4.14)+.31*Math.cos(i+a*7))
  o.scale.set(.058,.098,1);o.material.opacity=1-a*a
 })
}

const smoke=Array.from({length:17},puff)
const laser=glow(0,3.08,.27,.56,0xff260a,1,scope)
const ray=mesh(new T.CylinderGeometry(.006,.006,7,6),new T.MeshBasicMaterial({color:0xff1e09,transparent:true,opacity:.61}),0,3.08,3.72,scope)
ray.rotation.x=pi/2
first.add(...ash,...smoke)
for(const light of [fire,ruin,bulb,bulb.target])light.userData.base=light.position.z
buildBlocks({box,iron,rod,V,part,tube,metal,hot,flush,modules,rock,grit})
for(const [i,block] of modules.entries()){
 block.add(i===0?surface:surface.clone())
 const scatter=add(new T.InstancedMesh(chip,mat(0x72665a),96),0,0,0,block)
 scatter.frustumCulled=false;block.userData.scatter=scatter
}
let paused=false,audio,mixBus,audible=false
function icon(id,path,title){$(id).innerHTML='<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>';if(title)$(id).title=title;$(id).ariaLabel=$(id).title}
function buttons(){
 icon('pause',paused?'M6 4L19 12 6 20Z':'M8 5V19 M16 5V19',paused?'播放':'暂停')
 icon('sound','M3 9H7L12 5V19L7 15H3Z '+(audible?'M16 9Q19 12 16 15 M19 5Q25 12 19 19':'M16 10L21 15M21 10L16 15'),audible?'静音':'开启声音')
 $('sound').setAttribute('aria-pressed',String(audible))
 mixBus?.mute(!audible||paused)
}
buttons()
icon('forward','M5 15L12 8L19 15 M5 9L12 2L19 9')
icon('reverse','M5 9L12 16L19 9 M5 15L12 22L19 15')
icon('reset','M4 10A8 8 0 1 1 5 17 M4 4V10H10')
icon('full','M4 9V4H9 M15 4H20V9 M20 15V20H15 M9 20H4V15')
$('reset').onclick=()=>{$('lens').value='free';orbit.enabled=true;home()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('pause').onclick=()=>{paused=!paused;buttons()}
function pan(x,z){
 const relative=V(x,1,z).sub(orbit.target).applyQuaternion(cam.quaternion.clone().invert())
 return Math.max(-.95,Math.min(.95,relative.x/5.1))
}
$('sound').onclick=()=>{
 audio??=new AudioContext()
 audio.resume()
 mixBus??=soundscape(audio,pan)
 audible=!audible;buttons()
}
document.addEventListener('keydown',e=>{if(!e.repeat&&e.code==='KeyH')document.body.classList.toggle('clean')
 if(!e.repeat&&e.code==='KeyM'&&!e.metaKey&&!e.ctrlKey)$('sound').click()})
document.addEventListener('visibilitychange',()=>{
 prev=performance.now()
 if(document.hidden)audio?.suspend()
 else if(audible)audio?.resume()
})
const flash=add(new T.PointLight(0xff821d,0,9)),burst=glow(0,0,0,4,0xffab4e)
const particles=Array.from({length:48},(_,i)=>({o:i<20?puff():glow(0,0,0,1,i%3?0xff7113:0xffdf64),v:V(R(-1,1),R(.05,1),R(-1,1)),s:R(.45,1.22)}))
const sparks=Array.from({length:45},()=>({o:mesh(new T.BoxGeometry(.021,.021,1),hot),v:V(R(-4,5),R(1,5),R(0,6))}))
const tracer=mesh(new T.BoxGeometry(.029,.029,2.88),hot)
const chassis=new T.Group()
tank.add(chassis)
chassis.add(tank.getObjectByName('Hull'),turret)
const roll=drivetrain(tank)
const forward=$('forward'),reverse=$('reverse')
$('cruise').onclick=()=>{
 if(cruising)brake()
 else{drive(1);cruising=true;$('cruise').classList.add('active')}
}
let velocity=0,direction=0,goal=.13,stepTravel=0
function drive(sign){
 brake();direction=sign
}
function brake(){
 direction=0;goal=null;cruising=false;$('cruise').classList.remove('active')
}
for(const [button,sign] of [[forward,1],[reverse,-1]]){
 function nudge(){goal=travel+sign*.46}
 let pressed=0
 button.onpointerdown=e=>{
  pressed=e.timeStamp
  button.setPointerCapture(e.pointerId)
  drive(sign)
 }
 button.onpointerup=e=>{
  if(direction!==sign)return
  brake()
  if(e.timeStamp-pressed<210)nudge()
 }
 button.onlostpointercapture=()=>{if(direction===sign)brake()}
 button.onclick=e=>{if(!e.detail){brake();nudge()}}
}
const keys={KeyW:1,ArrowUp:1,KeyS:-1,ArrowDown:-1}
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.target.tagName==='SELECT'&&e.code!=='KeyW'&&e.code!=='KeyS')return
 if(keys[e.code]){
  e.preventDefault()
  if(!e.repeat)drive(keys[e.code])
 }else if(e.code==='Space'&&(!e.target.closest('button')||cruising)){e.preventDefault();brake()}
})
window.addEventListener('keyup',e=>{if(keys[e.code]===direction)brake()})
window.addEventListener('blur',()=>{if(!cruising)brake()})
function move(dt){
 const before=travel
 const remaining=goal===null?0:goal-before
 const desired=direction*2.48||Math.sign(remaining)*Math.min(.88,Math.sqrt(5.8*Math.abs(remaining)))
 const accel=Math.abs(desired)>Math.abs(velocity)&&desired*velocity>=0?1.84:3.8
 velocity+=T.MathUtils.clamp(desired-velocity,-dt*accel,dt*accel)
 let next=before+dt*velocity
 if(goal!==null&&remaining*(goal-next)<=0){next=goal;velocity=0;brake()}
 travel=next
 tank.position.z=T.MathUtils.clamp(travel,-1.91,.13)
 const dz=travel-before
 if(dz!==0){
  roll(travel+1.91)
  stepTravel+=Math.abs(dz)
  if(stepTravel>=.172){stepTravel%=.172;mixBus?.clank(tank.position.z)}
 }
 carriage.position.z=tank.position.z+.72
 const bump=Math.min(1,Math.abs(velocity))*(.014*Math.sin(travel*7)+.008*Math.cos(travel*13))
 chassis.position.y=bump
 chassis.rotation.x=T.MathUtils.damp(chassis.rotation.x,bump*.46-(desired-velocity)*.009,5,dt)
 carriage.position.y=bump-chassis.rotation.x*3.3
 stream(dt)
 forward.classList.toggle('active',velocity>.02)
 reverse.classList.toggle('active',velocity<-.02)
}

let t=.72,prev=performance.now(),origin=V(),lastEvent=-1,lastHit=-1
function update(dt){
 t+=dt;clock.value=t;move(dt);mixBus?.tick(t,dt,undefined,Math.abs(velocity),tank.position.z,rain,first.position.z);weather(t,dt)
 climate(dt);cinema(dt)
 const phase=t%12,lock=phase>=3&&phase<4.6
 scope.rotation.y=lock?0:.94*Math.sin(((phase+7.4)%12)*tau*2/10.4)
 laser.visible=ray.visible=lock
 const shot=phase<8,age=shot?phase-4.5:phase-8.5
 barrel.position.z=shot&&age>0?-.47*Math.exp(-age*6)*Math.min(1,age*30):0
 if(age>=0&&age<2.9){
  if(lastEvent!==shot){
   lastEvent=shot;origin=shot?turret.localToWorld(V(0,2.22,7.21)):V(-2.74,.54,-4.25)
   mixBus?.blast(origin.x,origin.z,shot)
  }
  flash.position.copy(origin);burst.position.copy(origin)
  flash.intensity=420*Math.exp(-age*(shot?11:5))
  burst.material.opacity=Math.exp(-age*(shot?7:3));burst.scale.setScalar(shot?4.4:7)
  particles.forEach(({o,v,s},i)=>{
   let dust=i<20,a=age/s,k=1-Math.exp(-a*3)
   o.position.copy(origin).addScaledVector(v,k*(dust?1.77:1.28))
   if(shot){o.position.x-=k*.31;o.position.z+=k*1.96;if(dust&&i%2)o.position.y=.19+a*.46}
   else o.position.y+=a*1.72
   o.scale.setScalar((dust?1.22+k*1.49:1.82)*s)
   o.material.opacity=dust?Math.min(1,a*6)*Math.max(0,.59-.254*a):Math.max(0,1-a*(shot?2.94:1.19))
   if(dust)o.material.color.set(shot?0x988878:0x393533)
  })
 }else{flash.intensity=burst.material.opacity=0;for(let {o} of particles)o.material.opacity=0}
 const hit=Math.floor(t/3.3),a=t%3.3-.63,p=hit%2?V(1.41,1.31,.74):V(.62,2.38,1.12)
 p.z+=carriage.position.z
 if(a>=0&&lastHit!==hit){lastHit=hit;mixBus?.impact(p.x,p.z)}
 impact.position.copy(p);impact.position.y+=.31;impact.intensity=a>=0?18*Math.exp(-17*a):0
 tracer.visible=a>-.14&&a<.13
 tracer.position.copy(p).addScaledVector(V(1,.25,.56),a*51);tracer.rotation.y=1.053;tracer.rotation.x=-.21
 for(let {o,v} of sparks){
  o.visible=a>=0&&a<.69
  if(!o.visible)continue
  o.position.copy(p).addScaledVector(v,a);o.position.y-=8*a*a
  o.lookAt(o.position.clone().add(v).add(V(0,-16*a,0)));o.scale.z=.31*(1-a/.7);o.visible=o.position.y>0
 }
 fire.intensity=(21+Math.sin(t*19)*3+Math.cos(t*13)*4)*edgeFade(fire)
 ruin.intensity*=edgeFade(ruin);bulb.intensity*=edgeFade(bulb)
 flames.forEach((o,i)=>{
  let a=(t*(.99+i%7*.072)+i*.618)%1
  o.position.set(bx+Math.sin(i*9+a*3)*.193-a*a*.16,.88+a*(.66+i%5*.139),bz+Math.cos(i*7)*.18)
  o.scale.set(.55*(1-a),.84*(1-a),1);o.material.opacity=1-a
 })
 smoke.forEach((o,i)=>{
  let a=(t*.244+i/17)%1
  o.position.set(bx-a*a*1.64+.14*Math.sin(i*3+a*6),1.41+a*3.16,bz-a*.33)
  o.scale.setScalar(.62+2.26*a);o.material.opacity=.51*Math.sin(pi*a);o.material.rotation=a*3+i
 })
}
window.addEventListener('pagehide',event=>{
 if(event.persisted)return
 renderer.setAnimationLoop(null)
 orbit.dispose()
 audio?.close()
 const used=new Set()
 scene.traverse(o=>{
  if(o.geometry)used.add(o.geometry)
  if(o.isInstancedMesh)used.add(o)
  if(o.material){
   used.add(o.material)
   for(const v of Object.values(o.material))if(v?.isTexture)used.add(v)
  }
 })
 used.forEach(v=>{v.dispose();v.image?.close?.()})
 sun.shadow.dispose()
 renderer.dispose()
})
const presets=[
 // sun, skylight, rain, haze, snowfall, daylight, sun color, background
 [3.24,.82,1,0,0,0,0xb1d9ff,0x21394f],
 [1.66,1.74,0,.96,0,.68,0xffdeaf,0x92a7ac],
 [3.7,1.94,0,.26,1,.78,0xe1f4ff,0x849fb6],
 [4.45,1.22,0,.23,0,.43,0xff9953,0x975442],
 [4.6,2.11,.07,.09,0,1,0xffe4bf,0x63899a]
]
let rain=1,haze=0,snow=0,day=0,film=0
const flakes=new T.InstancedMesh(new T.IcosahedronGeometry(.031),new T.MeshBasicMaterial({color:0xe2f5ff,transparent:true}),780)
flakes.frustumCulled=false;scene.add(flakes)
const sky=new T.Color(0x21394f),sunColor=new T.Color(),pale=new T.Color(),streetTone=new T.Color()
const weatherMenu=$('weather'),lens=$('lens')
function climate(dt){
 const mode=weatherMenu.value==='auto'?Math.floor(t/24)%5:Number(weatherMenu.value)
 const [intensity,fill,r,f,s,d,key,bg]=presets[mode]
 if(weatherMenu.selectedIndex===0){
  const label='自动 · '+weatherMenu.options[mode+1].text
  if(weatherMenu.options[0].text!==label)weatherMenu.options[0].text=label
 }
 const k=1-Math.exp(-dt*1.07),approach=(x,y)=>x+(y-x)*k
 rain=approach(rain,r);haze=approach(haze,f);snow=approach(snow,s);day=approach(day,d)
 sun.color.lerp(sunColor.set(key),k);sun.intensity=approach(sun.intensity,intensity)
 skyLight.intensity=approach(skyLight.intensity,fill)
 sun.position.x=approach(sun.position.x,mode===3?-9:-2.7)
 sun.position.y=approach(sun.position.y,mode===3?2.5:6)
 sky.lerp(pale.set(bg),k)
 document.body.style.setProperty('--horizon','#'+sky.getHexString())
 document.body.style.setProperty('--center','#'+pale.copy(sky).multiplyScalar(1.89).getHexString())
 shower.material.opacity=.32*rain;shower.visible=rain>.005
 glints.material.opacity=.45*rain
 bulb.intensity*=1-.8*day;shaftPower.value*=1-.8*day
 street.material.color.copy(streetTone.setRGB(1+snow,1+snow,1+snow))
 street.material.emissive.setRGB(.19*snow,.23*snow,.27*snow)
 street.material.roughness=.77+snow*.22
 flakes.visible=snow>.006;flakes.material.opacity=snow
 if(flakes.visible){
  for(let i=0;i<flakes.count;i++){
   let [x,z,a,v]=drops[i],y=mod(a*8.4-t*v*.127,8.4)
   x+=Math.cos(a*20+t)*.32
   dummy.position.set(x,y,z);dummy.scale.setScalar((Math.abs(x+.25)<1.94&&Math.abs(z-tank.position.z)<3.8&&y<2.5)?0:.32+a)
   dummy.updateMatrix();flakes.setMatrixAt(i,dummy.matrix)
  }
  flakes.instanceMatrix.needsUpdate=true
 }
}
const cameraPoint=V(),look=V()
weatherMenu.onchange=()=>weatherMenu.blur()
lens.onchange=()=>{
 film=0
 orbit.enabled=lens.value==='free'
 if(orbit.enabled)home()
 else cinema(0)
 lens.blur()
}
function cinema(dt){
 const mode=lens.value
 if(mode==='free')return
 const fov=mode==='track'?41:mode==='macro'?34:26
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 film+=dt
 const z=tank.position.z
 if(mode==='film'){
  const a=.65+film*.105,r=37+2*Math.cos(film*.21)
  cameraPoint.set(Math.sin(a)*r,17+4*Math.sin(film*.24),Math.cos(a)*r)
  look.set(0,.65,0)
 }else if(mode==='track'){
  cameraPoint.set(2.75,1.17,6.32)
  look.set(.86,1.14,z+1.23)
 }else if(mode==='macro'){
  cameraPoint.set(2.62,.57,3.76)
  look.set(1.27,.47,z+.64)
 }else{
  cameraPoint.set(3.2,45,6.8);look.set(0,0,0)
 }
 if(cam.aspect<1)cameraPoint.sub(look).multiplyScalar(Math.min(2,1/cam.aspect)).add(look)
 cam.position.copy(cameraPoint);cam.lookAt(look)
}

renderer.setAnimationLoop(()=>{
 let now=performance.now();if(document.hidden){prev=now;return}
 if(!paused)update(Math.min(.1,(now-prev)/1000))
 prev=now;if(location.search.includes('still')&&document.getElementById("status").hidden)return;renderer.render(scene,cam);$('status').hidden=true
})
