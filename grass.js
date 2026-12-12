import * as T from 'three/webgpu'
import {attribute,positionLocal,sin,vec3,modelPosition,smoothstep} from 'three/tsl'

// Each leaf has a folded center vein, a curved spine and a fixed root.
export function verge(clock,vehicleZ,wake){
 let seed=723
 const rand=(a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pos=[],color=[],flex=[],indices=[]
 const greens=[0x7e993d,0x9fae51,0x66853a,0x879e4d,0x61753f,0xa7a24e]
 function leaf(x,y,z,h,a,bend,width,broad,dry){
  const dx=Math.sin(a),dz=Math.cos(a),turn=rand(-.2,.2)
  const pigment=new T.Color(dry?0xc09954:greens[Math.floor(rand(0,greens.length))])
  const start=pos.length/3
  for(let j=0;j<=5;j++){
   const t=j/5,w=width*(broad?Math.pow(Math.sin(t*Math.PI),.75):1-t**1.6)
   const reach=h*(.16*t+bend*t*t)
   const height=h*(t-bend*t*t*t*.52)
   const shade=pigment.clone().multiplyScalar(.16+1.21*t)
   if(t>.75)shade.lerp(new T.Color(0xe7c16d),dry?.57:.17)
   for(let side=-1;side<=1;side++){
    const off=w*side+h*turn*t*t
    pos.push(x+dx*reach+dz*off,y+height+(side===0?w*.45:0),z+dz*reach-dx*off)
    color.push(...shade.clone().multiplyScalar(side===0?1.23:1).toArray())
    flex.push(t*t*h)
    const v=start+j*3+side+1
    if(j&&side<1)indices.push(v-3,v,v+1,v-3,v+1,v-2)
   }
  }
 }
 function tuft(x,z,size){
  const y=Math.abs(x)<3.94?-.008:Math.abs(x)<4.2?.157:.127
  const phase=rand(0,6.28)
  for(let i=0;i<22;i++){
   const angle=phase+i*2.4,broad=i%5===1,lean=broad?rand(.72,1.35):rand(.08,.93)
   leaf(x+rand(-.064,.064),y,z+rand(-.052,.052),size*rand(.56,1.35),angle,lean,broad?.038:rand(.007,.019),broad,rand()<.135)
  }
  if(rand()<.4){
   const h=size*1.39
   leaf(x,y,z,h,phase,.1,.006,false,true)
   for(let j=0;j<7;j++){
    const u=.67+j*.036
    leaf(x+h*(.16*u+.1*u*u)*Math.sin(phase),y+h*(u-.052*u**3),z+h*(.16*u+.1*u*u)*Math.cos(phase),.074,phase+j*2.4,.47,.009,true,true)
   }
  }
 }
 for(const s of [-1,1]){
  for(const [edge,z,r] of [[3.89,5.54,.52],[4.22,2.55,.8],[3.88,.8,.6],[5.24,-1.55,.79],[4.21,-3.88,.63],[5.29,5.39,.36],[3.88,-5.5,.45],[6.09,2.24,.58]]){
   const center=z+rand(-.23,.23)
   for(let j=-4;j<=4;j++)tuft(s*(edge+rand(-.036,.035)),center+r*j/4,rand(.29,.57)*(1-.14*Math.abs(j)))
  }
  for(let j=0;j<12;j++)tuft(-.25+s*rand(1.58,1.88),rand(-5.9,5.9),rand(.18,.42))
  for(let i=0;i<32;i++)tuft(s*rand(4.18,6.15),Math.round(rand(-7,7))*.762,rand(.11,.32))
 }
 const geo=new T.BufferGeometry()
 for(const [name,array,n] of [['position',pos,3],['color',color,3],['flex',flex,1]])geo.setAttribute(name,new T.Float32BufferAttribute(array,n))
 geo.setIndex(indices);geo.computeVertexNormals()
 const m=new T.MeshStandardNodeMaterial({vertexColors:true,side:T.DoubleSide,roughness:.69})
 const gust=sin(positionLocal.z.mul(1.73).add(clock.mul(2.48))).mul(.078).add(sin(clock.mul(.84)).mul(.063)).add(.14)
 const dz=positionLocal.z.add(modelPosition.z).sub(vehicleZ)
 const under=smoothstep(.27,.57,positionLocal.x.add(.25).abs().sub(1.46).abs()).oneMinus()
 const press=smoothstep(2.72,3.26,dz.abs()).oneMinus()
 const after=smoothstep(2.6,5.8,dz.abs()).oneMinus().mul(wake.mul(dz).negate().clamp(0,1))
 const bend=under.mul(press.max(after))
 const lay=vec3(bend.mul(.26),bend.mul(-.86),bend.mul(.55)).mul(attribute('flex','float').sqrt()).mul(.51)
 m.positionNode=positionLocal.add(lay).add(vec3(gust.negate(),0,positionLocal.x.add(clock.mul(2)).sin().mul(.047)).mul(attribute('flex','float')))
 const grass=new T.Mesh(geo,m);grass.castShadow=grass.receiveShadow=true
 return grass
}
