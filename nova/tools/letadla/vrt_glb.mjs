// Vrtulník: surový GLB z vrtulnik.py -> svaření, zjednodušení a komprese Draco. Spouští se v /tmp/fg/node: node vrt_glb.mjs vrt-ec135 <cesta k public/m4>
import {NodeIO} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';import {weld,simplify,draco,prune} from '@gltf-transform/functions';import {MeshoptSimplifier} from 'meshoptimizer';import dr from 'draco3dgltf';import fs from 'fs'
const [,,name,out]=process.argv;await MeshoptSimplifier.ready
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'draco3d.encoder':await dr.createEncoderModule(),'draco3d.decoder':await dr.createDecoderModule()})
for(const [lod,ratio,error] of [[0,.75,.0006],[1,.16,.006]]){const doc=await io.read('/tmp/fg/out/'+name+'.glb');await doc.transform(weld({}),simplify({simplifier:MeshoptSimplifier,ratio,error,lockBorder:false}),prune(),draco({method:'edgebreaker',quantizePosition:14,quantizeNormal:9,quantizeTexcoord:13,quantizeColor:8}))
 const f=`${out}/${name}-${lod}.glb`;await io.write(f,doc);console.log(lod,doc.getRoot().listMeshes().map(m=>m.getName()+' '+m.listPrimitives()[0].getIndices().getCount()/3).join(', '),fs.statSync(f).size)}
