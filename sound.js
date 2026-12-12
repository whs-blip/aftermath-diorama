// All beds and one-shots share the same wet/dry mix in live and offline playback.
export function soundscape(ctx,pan){
 const rate=ctx.sampleRate
 const gain=(value)=>new GainNode(ctx,{gain:value})
 const bus=gain(1),master=gain(.0001),send=new ConvolverNode(ctx)
 const glue=new DynamicsCompressorNode(ctx,{threshold:-14,knee:18,ratio:3.2,attack:.008,release:.22})
 const limit=new DynamicsCompressorNode(ctx,{threshold:-1.5,knee:0,ratio:20,attack:.001,release:.05})
 const high=new BiquadFilterNode(ctx,{type:'highshelf',frequency:6200,gain:-4.5})
 bus.connect(glue).connect(high).connect(limit).connect(gain(.75)).connect(master).connect(ctx.destination)
 const ir=ctx.createBuffer(2,Math.floor(rate*1.68),rate)
 for(let side=0;side<2;side++){
  const data=ir.getChannelData(side)
  for(let i=0;i<data.length;i++)data[i]=i<rate*.025?0:(Math.random()*2-1)*Math.exp(-i*4.7/rate)
  for(let d of [.053,.116,.201])data[Math.floor(rate*(d+side*.009))]=6
 }
 send.buffer=ir;send.connect(gain(.31)).connect(bus)
 const bank={}
 for(const color of ['white','brown']){
  const buf=ctx.createBuffer(1,rate*12,rate),data=buf.getChannelData(0)
  let state=0
  for(let i=0;i<data.length;i++){
   const n=Math.random()*2-1
   state=(state+.023*n)/1.023
   data[i]=color==='white'?n:state*2.8
  }
  const cross=Math.floor(.06*rate)
  for(let i=0;i<cross;i++){
   const a=i/cross*Math.PI/2
   data[i]=data[i]*Math.sin(a)+data[data.length-cross+i]*Math.cos(a)
  }
  bank[color]=buf
 }
 let time=ctx.currentTime,next=0,crackle=.03
 const ambient=[]
 function voice(color,type,hz,q,level,pos,duration=0,delay=0,attack=.004){
  const at=time+delay,loop=!duration
  const src=new AudioBufferSourceNode(ctx,{buffer:bank[color],loop,loopEnd:11.94})
  const band=new BiquadFilterNode(ctx,{type,frequency:hz,Q:q})
  const levelNode=gain(.0001),stereo=new StereoPannerNode(ctx,{pan:typeof pos==='number'?pos:pan(...pos)})
  src.connect(band).connect(levelNode).connect(stereo)
  stereo.connect(bus);stereo.connect(send)
  const env=levelNode.gain
  env.setValueAtTime(.0001,at);env.linearRampToValueAtTime(level,at+attack)
  src.start(at,Math.random()*(11.9-duration))
  if(loop)ambient.push({band,stereo,pos,env,level})
  else{env.exponentialRampToValueAtTime(.0001,at+duration);src.stop(at+duration+.01)}
 }
 voice('brown','lowpass',222,.7,.39,-.32)
 voice('white','bandpass',2300,.58,.056,-.82)
 voice('white','bandpass',1600,.56,.068,.84)
 voice('brown','bandpass',392,.8,.22,[3.32,1.92])
 voice('brown','bandpass',65,6,.38,[0,-1])
 voice('brown','bandpass',130,8,.17,[0,-1])
 function tick(t,dt,at=ctx.currentTime,speed=0,z=-1,rain=1,block=0){
  time=at
  if(t>=next){
   next=t+.051
   ambient.forEach(({band,stereo,pos,env,level},i)=>{
    if(i===1||i===2)env.setTargetAtTime(level*(.08+rain*.92),at,.17)
    if(i===3){pos[1]=1.92+block;env.setTargetAtTime(level*Math.max(0,1-Math.abs(pos[1])/6),at,.15)}
    if(i>=4){pos[1]=z;band.frequency.setTargetAtTime((i===4?65:130)*(1+.42*speed),at,.095)}
    if(Array.isArray(pos))stereo.pan.setTargetAtTime(pan(...pos),at,.062)
    if(i===0)band.frequency.setTargetAtTime(210+64*Math.sin(t*.84)+34*Math.sin(t*.46),at,.07)
    if(i>=4)env.setTargetAtTime(level*(1+speed*.79)*(1+.21*Math.sin(t*16)+.1*Math.sin(t*21)),at,.05)
   })
  }
  if(Math.abs(block+1.92)>6)return
  crackle-=dt
  if(crackle<=0){
   crackle=.038-Math.log(1-Math.random())*.19
   voice('white','highpass',2900+Math.random()*2800,.7,.045+Math.random()*.078,[3.32,1.92+block],.026)
  }
 }
 return {
  tick,
  mute(off){let p=master.gain;p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(off?.0001:.94,ctx.currentTime,off?.08:.16)},
  splash(z){
   voice('white','bandpass',1750,.42,.28,[1,z],.74,0,.056)
   voice('brown','lowpass',560,.68,.65,[1,z],.64)
  },
  clank(z){
   voice('brown','bandpass',250+Math.random()*40,2,.44,[0,z],.18)
   voice('white','bandpass',1140+Math.random()*270,7,.16,[0,z],.115)
  },
  drip(x,z){voice('white','bandpass',950+Math.random()*2200,9,.21,[x,z],.114)},
  impact(x,z){
   voice('white','highpass',2800,.6,.38,[x,z],.097)
   for(let f of [812,1470,2722])voice('white','bandpass',f*(.94+Math.random()*.12),19,.65,[x,z],.45+Math.random()*.43)
   voice('white','bandpass',3450,5,.29,pan(x,z)>.1?-.8:.8,.34,.065)
  },
  blast(x,z,near){
   const p=[x,z]
   voice('white','lowpass',near?4600:920,.71,.74,p,.32)
   voice('brown','lowpass',194,.9,2.45,p,2.36,.012,.032)
   voice('brown','bandpass',78,1.25,2.19,p,2.93,.051,.064)
   for(let i=0;i<3;i++)voice('white','lowpass',790-i*126,.8,.69/(i+1),i%2?.78:-.72,.97,.154+i*.183,.016)
  },
  thunder(){
   for(let i=0;i<4;i++)voice('brown','lowpass',310-i*54,.76,1.13-i*.14,-.67+i*.32,3.79,1.12+i*.32,.084+i*.071)
  }
 }
}
