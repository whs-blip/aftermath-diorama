import * as T from 'three/webgpu'

export function drivetrain(tank){
 const wheel=tank.getObjectByName('Wheel')
 wheel.removeFromParent()
 const wheels=wheel.children.map(part=>{
  const o=new T.InstancedMesh(part.geometry,part.material,18)
  o.castShadow=o.receiveShadow=true;tank.add(o);return o
 })
 const path=new T.CatmullRomCurve3([
  [-2.62,.087],[0,.087],[2.62,.087],[2.96,.162],[3.56,.454],[3.76,.84],[3.6,1.146],[3.28,1.267],
  [0,1.267],[-3.28,1.267],[-3.6,1.146],[-3.76,.84],[-3.56,.454],[-2.96,.162]
 ].map(([z,y])=>new T.Vector3(0,y,z)),true)
 const length=path.getLength(),n=Math.round(length/.172)
 const belt=new T.InstancedMesh(new T.BoxGeometry(.668,.102,length/n*.94),new T.MeshStandardMaterial({color:0x534c40,metalness:.62,roughness:.47}),n*2)
 const pads=new T.InstancedMesh(new T.BoxGeometry(.497,.052,length/n*.73),new T.MeshStandardMaterial({color:0x242426}),n*2)
 for(const mesh of [pads,belt]){mesh.castShadow=mesh.receiveShadow=true;tank.add(mesh)}
 const pivot=new T.Object3D(),axis=new T.Vector3(),point=new T.Vector3()
 function roll(distance){
  let k=0
  for(const side of [-1,1])for(let i=0;i<9;i++){
   const end=i===0||i===8
   pivot.position.set(side*1.46,end?.84:.53,end?(i?3.29:-3.29):(i-4)*.86)
   pivot.rotation.set(distance/.406,side===1?0:Math.PI,0)
   pivot.updateMatrix()
   for(const o of wheels)o.setMatrixAt(k,pivot.matrix)
   k++
  }
  for(let i=0;i<n;i++){
   const u=T.MathUtils.euclideanModulo(i/n-distance/length,1)
   path.getPointAt(u,point);path.getTangentAt(u,axis)
   pivot.rotation.set(Math.atan2(-axis.y,axis.z),0,0)
   for(let j=0;j<2;j++){
    pivot.position.set(j?1.46:-1.46,point.y,point.z)
    pivot.updateMatrix();belt.setMatrixAt(i+j*n,pivot.matrix)
    pivot.translateY(-.062);pivot.updateMatrix();pads.setMatrixAt(i+j*n,pivot.matrix)
   }
  }
  for(const o of [...wheels,belt,pads])o.instanceMatrix.needsUpdate=true
 }
 roll(0)
 return roll
}
