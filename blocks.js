// Six street modules. All measurements are local to the 12.2 m road segment.
export function buildBlocks({box,iron,rod,V,part,tube,metal,hot,flush,modules,rock,grit}){
 const dark=0x34464b,steel=0x839295,rust=0x954629,cream=0xe6d5aa,yellow=0xe2a12f
 const pole=(x,z,h)=>rod(V(x,.15,z),V(x,h,z),.117,dark)
 const disc=(x,y,z,r,h,c)=>part(tube,metal,c,x,y,z,r*2,h,r*2)
 const bulb=(x,y,z,w,h,d)=>part(tube,hot,0xffde8a,x,y,z,w,h,d)
 // Crossing, signal gantries, crosswalk and refuge bollards
 for(const s of [-1,1]){
  pole(4.53*s,-2.5*s,4.7)
  iron(dark,3.11*s,4.62,-2.5*s,2.92,.135,.134)
  iron(dark,1.91*s,4.09,-2.5*s,.46,1.23,.32)
  for(let j=0;j<3;j++)part(tube,j===0?hot:metal,[0xff4115,0x614624,0x183d36][j],1.91*s,4.46-.37*j,-2.5*s+.178,.258,.073,.258,Math.PI/2)
  for(let i=0;i<7;i++){
   const z=-3.15+i*1.03
   disc(s*4.34,.48,z,.084,.67,dark);disc(s*4.34,.74,z,.088,.105,yellow)
  }
  for(let i=0;i<4;i++)box(cream,s*(.51+i*.98),.009,0,.58,.008,2.88)
  box(cream,0,.009,2.04*s,7.65,.009,.16)
  for(let k=0;k<4;k++)box(0x9d9488,s*5.36,.16,-1.54+k*1.02,1.72,.03,.97)
 }
 flush(modules[1])
 // Industrial yard
 for(let s of [-1,1]){
  for(let j=0;j<3;j++){
   let z=j*3.62-3.68,h=2.25+((j+s+2)%3)*1.05
   if(s<0){
    disc(-5.03,h/2+.15,z,1.03,h,steel)
    for(let k=0;k<5;k++)disc(-5.03,.24+k*(h-.17)/4,z,1.07,.084,k===3?rust:dark)
    disc(-5.03,h+.26,z,.37,.25,dark)
    rod(V(-5,h+.46,z),V(-5,h+.46,z+1.24),.17,rust)
    rod(V(-5,h+.46,z+1.24),V(-5,.18,z+1.24),.17,rust)
   }else{
    box(j===1?0x416770:rust,5.18,1.09,z,1.92,1.87,3.45)
    for(let i=0;i<15;i++)iron(j===1?0x678b91:0xbe6945,6.16,1.09,z-1.55+i*.22,.041,1.69,.064)
    for(let i of [-1,1])iron(dark,5.18,1.09+i*.91,z,2,.085,3.53)
   }
  }
  for(let y of [.42,.77])rod(V(3.96*s,y,-5.8),V(3.96*s,y,5.8),.084,yellow)
  for(let j=-5;j<=5;j+=2)pole(s*3.96,j,.81)
 }
 flush(modules[2])
 // Disused station with trussed platform roof and track
 for(let i=-10;i<=10;i++)box(0x5c4235,5.16,.2,i*.56,1.96,.138,.19)
 for(let x of [4.49,5.83])iron(steel,x,.32,0,.105,.134,12.16)
 box(0x948773,-5,.37,0,2.23,.46,11.68)
 box(yellow,-4.01,.624,0,.137,.022,11.68)
 for(let z of [-4.85,-1.64,1.64,4.85]){
  pole(-5.47,z,3.85)
  rod(V(-5.47,2.36,z),V(-3.96,3.5,z),.095,steel)
  iron(dark,-4.97,3.6,z,2.47,.167,.146,0,0,-.15)
  bulb(-4.6,3.36,z,.27,.09,.32)
 }
 for(let j=0;j<53;j++)if(j<31||j>36)iron(j%4===1?0x557578:0x456165,-4.99,3.79,j*.206-5.4,2.48,.1,.201,0,0,-.15)
 for(let z of [-3.3,.36,3.46]){
  box(0xa46a3b,-4.83,.995,z,.54,.091,1.8)
  for(let d of [-.64,.64])iron(dark,-4.83,.81,z+d,.4,.38,.09)
 }
 flush(modules[3])
 // Arched steel bridge
 for(let s of [-1,1]){
  let x=5.48*s,last
  for(let j=0;j<=12;j++){
   const z=j-6,y=1.16+3.35*(1-z*z/36),p=V(x,y,z)
   if(last)rod(last,p,.32,0x39747a)
   rod(p,V(x,.18,z),.081,dark)
   if(j<12)rod(p,V(x,.21,z+1),.072,steel)
   last=p
  }
  for(const h of [.36,1.03])iron(0x47767a,x,h,0,.24,.22,12.2)
  for(const z of [-5.67,5.67]){
   box(0x918976,x,.95,z,.72,1.64,.62)
   bulb(x,1.84,z,.33,.23,.33)
  }
 }
 flush(modules[4])
 // Pines with radial tiers of branches
 let seed=352
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let s of [-1,1]){
  for(let i=0;i<10;i++){
   let x=s*(4.3+rand()*1.38),z=i*1.15-5.27,h=1.8+rand()*3.68
   rod(V(x,.05,z),V(x,h,z),.16,0x724830,grit)
   for(let j=0;j<9;j++)for(let k=0;k<7;k++){
    const a=k*.897+j*1.3,r=(1-j/10)*(.44+.38*rand())
    part(rock,grit,[0x355a42,0x426649,0x5c794b,0x2a523d][k%4],x+r*.58*Math.sin(a),h*(.33+j*.081),z+r*.58*Math.cos(a),r*.78,.34,r*1.65,.48,a)
   }
   part(rock,grit,0x5c794b,x,h,z,.33,.64,.33)
  }
  for(let j=0;j<5;j++){
   const z=-5+j*2.5
   iron(cream,3.85*s,.58,z,.136,.92,.145)
   iron(0x283037,3.85*s,.89,z,.14,.19,.154)
  }
 }
 flush(modules[5])
}
