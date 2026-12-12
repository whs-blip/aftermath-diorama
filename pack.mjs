import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS,EXTTextureWebP} from '@gltf-transform/extensions'
import {draco} from '@gltf-transform/functions'
import dr from 'draco3dgltf'
import fs from 'node:fs'
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.encoder':await dr.createEncoderModule()})
const doc=await io.read('base.glb')
doc.createExtension(EXTTextureWebP).setRequired(true)
const map=name=>doc.createTexture(name).setImage(fs.readFileSync(name+'.webp')).setMimeType('image/webp')
const paint=doc.getRoot().listMaterials().find(m=>m.getName()==='paint')
paint.setBaseColorFactor([1,1,1,1]).setBaseColorTexture(map('camo')).setMetallicRoughnessTexture(map('orm')).setRoughnessFactor(1).setMetallicFactor(.72)
await doc.transform(draco({quantizePosition:15}))
await io.write('Leopard.glb',doc)
