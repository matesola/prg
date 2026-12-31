// Oblečené postavy ze stavebnice humanforge (těla, oblečení a vlasy MakeHuman, CC0): vypíše díly každé postavy v klidové póze.
// Vstup: /tmp/lide/hfr (github.com/abdulrehman043/humanforge), výstup /tmp/lide/out/postavy.{json,bin}
import {loadHumanPackage,HumanAvatar} from './hf.mjs';import * as T from 'three';import fs from 'fs'
import {OSOBY} from './osoby.mjs'
const A='/tmp/lide/hfr/assets/human',pkg=await loadHumanPackage(A,{fetch:async u=>{const b=fs.readFileSync(u);return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},loadTexture:async()=>new T.Texture()})
const out=[],buf=[];let off=0;const put=a=>{const b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);buf.push(b);const o=off;off+=b.length;return[o,a.length]}
for(const [n,o] of Object.entries(OSOBY)){const c={gender:o.z?0:1,age:.2,muscle:.52,weight:.5,height:.5,proportions:.6,african:0,asian:0,caucasian:1,eyebrowColor:'#3b2a1e',eyelashes:null,...o.telo,skin:o.kuze,hair:o.vlasy,eyebrows:'eyebrow001',clothes:o.sat}
 const a=new HumanAvatar(pkg);await a.setConfig(c)
 const B=a.bones,D=[]
 a.group.traverse(m=>{if(!m.isSkinnedMesh||m.userData.softPass||/teeth|tongue|lashes/.test(m.name))return;const g=m.geometry
  D.push({n:m.name,p:put(Float32Array.from(g.attributes.position.array)),nr:put(Float32Array.from(g.attributes.normal.array)),uv:put(Float32Array.from(g.attributes.uv.array)),si:put(Uint16Array.from(g.attributes.skinIndex.array)),sw:put(Float32Array.from(g.attributes.skinWeight.array)),ix:put(Uint32Array.from(g.index.array))})})
 out.push({n,z:o.z||0,mal:o.mal||'',kuze:o.kuze,kosti:B.map(b=>({n:b.name.replace('mixamorig:',''),p:b.parent?.isBone?B.indexOf(b.parent):-1,m:b.matrixWorld.toArray()})),dily:D})
 console.log(n,D.map(d=>d.n+':'+d.ix[1]/3).join(' '),'výška',a.metrics().height.toFixed(2))}
fs.writeFileSync('/tmp/lide/out/postavy.json',JSON.stringify(out));fs.writeFileSync('/tmp/lide/out/postavy.bin',Buffer.concat(buf));console.log(off)
