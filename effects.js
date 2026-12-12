import * as T from 'three/webgpu'
export function contact(scene,clip,pools){
 const tread=new T.InstancedMesh(new T.BoxGeometry(.49,.008,.113),new T.MeshStandardMaterial({color:0x21170f,roughness:.25,transparent:true,opacity:.83,depthWrite:false}),168)
 tread.frustumCulled=false;clip.add(tread)
 const splash=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({roughness:.21,metalness:.2}),180)
 splash.frustumCulled=false;scene.add(splash)
 const dummy=new T.Object3D(),tint=new T.Color(),particles=[]
 let low=Infinity,high=-Infinity,previous=0,accum=0
 return function(dt,travel,offset,speed,sound){
  low=Math.min(low,travel-2.77);high=Math.max(high,travel+2.77)
  const worldStart=Math.max(low,offset-6.1),worldEnd=Math.min(high,offset+6.1)
  let index=0
  for(let k=Math.ceil(worldStart/.172);k*.172<worldEnd;k++)for(let s of [-1,1]){
   dummy.position.set(-.25+s*1.46,.008,k*.172-offset)
   dummy.scale.setScalar(1);dummy.rotation.set(0,.024*Math.sin(k*173),0);dummy.updateMatrix()
   tread.setMatrixAt(index++,dummy.matrix)
  }
  tread.count=index;tread.instanceMatrix.needsUpdate=true
  const edge=travel+Math.sign(speed)*2.76,z=((edge+6.1)%12.2+12.2)%12.2-6.1
  accum+=Math.abs(speed)*dt
  if(accum>.068){
   accum%=.068
   let wet=false
   for(const s of [-1,1]){
    const x=-.25+s*1.46
    const water=pools.some(([u,v,r])=>Math.hypot(x-u,(z-v)/.76)<r+.17)
    wet||=water
    for(let i=0;i<(water?12:2);i++){
     const strength=(water?1.12:.49)*Math.sqrt(Math.abs(speed))
     particles.push({x,y:.07,z:edge,vx:s*strength*(.54+Math.random()*1.27),vy:strength*(.76+Math.random()*1.69),vz:Math.random()*2-1,r:.009+Math.random()*.023,water})
    }
   }
   if(wet&&!previous)sound?.splash(edge-offset)
   previous=wet
  }
  if(particles.length>180)particles.splice(0,particles.length-180)
  let visible=0
  for(let i=particles.length-1;i>=0;i--){
   const p=particles[i]
   p.x+=dt*p.vx;p.z+=dt*p.vz;p.y+=dt*p.vy;p.vy-=dt*9.81
   if(p.y<0||Math.abs(p.z-offset)>6.09){particles.splice(i,1);continue}
   dummy.position.set(p.x,p.y,p.z-offset);dummy.rotation.set(0,0,-Math.atan2(p.vx,p.vy))
   dummy.scale.set(p.r,p.r*(1+Math.abs(p.vy)*.92),p.r)
   dummy.updateMatrix();splash.setMatrixAt(visible,dummy.matrix)
   splash.setColorAt(visible++,tint.set(p.water?0x75b7d2:0x805333))
  }
  splash.count=visible;splash.instanceMatrix.needsUpdate=true
  if(splash.instanceColor)splash.instanceColor.needsUpdate=true
 }
}
