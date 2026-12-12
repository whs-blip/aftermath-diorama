import fs from 'node:fs'
import {build} from 'esbuild'
const dir='node_modules/three/examples/jsm/libs/draco/gltf/'
const files={}
const licenses=['THREE-LICENSE.txt','DRACO-LICENSE.txt'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
for(const f of ['Leopard.glb','road.webp','norm.webp','wet.webp','stone.webp','draco_wasm_wrapper.js','draco_decoder.wasm']){
 const buf=fs.readFileSync((f.startsWith('draco')?dir:'')+f)
 files[f]=buf.toString('base64')
}
let result=await build({entryPoints:['scene.js'],alias:{three:'three'},plugins:[{name:'gpu',setup(b){b.onResolve({filter:/^three$/},()=>({path:process.cwd()+'/node_modules/three/build/three.webgpu.js'}))}}],bundle:true,format:'esm',minify:true,write:false})
fs.writeFileSync('Aftermath.html',fs.readFileSync('index.html','utf8').replace('BUNDLE',()=>('/*!\n'+licenses+'\n*/\nconst assets='+JSON.stringify(files)+';'+result.outputFiles[0].text.replaceAll('</script','<\\/script'))))
