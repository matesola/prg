// přehraje nahrávku přes live.js a pilot.js a zapíše dráhy letadel do /tmp/pohyb.json; OTOC=o0|p1|o1 ji přetočí na dráhu 06, 12 nebo 30
import fs from 'fs'
import {Live,index,ZPOZDENI} from '../../src/live.js'
import * as P from '../../src/pilot.js'

import {toScene,toMap} from '../../src/kit.js'
import {run,off} from '../../src/runway.js'
const geo=JSON.parse(fs.readFileSync('public/geo.json'));let t0=performance.now();console.log('síť',index(geo),(performance.now()-t0).toFixed(0)+' ms')
const L=fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(x=>JSON.parse(x)),FPS=+(process.argv[3]||20)
if(process.env.OTOC){const KX=111320*Math.cos(50.1008*Math.PI/180),KY=110540,n=+process.env.OTOC[1],f=process.env.OTOC[0]==='o',D=[3711,3241],dir=m=>{const a=toMap(...run(m,0)),b=toMap(...run(m,100));return Math.atan2(b[0]-a[0],-(b[1]-a[1]))*57.29578};for(const d of L)for(const a of d.ac){const x=(a.lon-14.26)*KX,y=-(a.lat-50.1008)*KY;let[s,b]=off(0,...toScene(x,y));if(f){s=D[n]-s;b=-b}const[u,v]=toMap(...run(n,s,b));a.lon=14.26+u/KX;a.lat=50.1008-v/KY;if(a.tr!=null)a.tr=(a.tr+dir(n)-dir(0)+(f?180:0)+720)%360}}
let now=L[0].mam;const l=new Live({clock:()=>now});l.qnh=+(process.argv[4]||1001);let i=0,cpu=0,nad=0,kr=0,mx=0;const R=new Map()
const per=globalThis.performance.now.bind(performance);let vt=0;
const end=L.at(-1).mam;const orig=performance.now.bind(performance);Object.defineProperty(globalThis.performance,'now',{value:()=>now*1000,configurable:true})
while(now<end+20){while(i<L.length&&L[i].mam<=now)l.data(L[i++]);const a=orig();const o=l.step(1/FPS);const d=orig()-a;cpu+=d;kr++;mx=Math.max(mx,d);if(d>2)nad++
 for(const q of o){let r=R.get(q.h);if(!r)R.set(q.h,r={h:q.h,f:q.f,ty:q.type,S:[],B:new Map()});r.S.push([l.now()-ZPOZDENI,q.x,q.y,q.z,q.hd,q.v,q.pitch,q.ba,q.gnd?1:0,q.back?1:0,q.vr])}
 for(const q of l.ac.values()){const r=R.get(q.h);if(r)for(const b of q.B)r.B.set(b.t,[b.t,b.x,b.y,b.agl,b.tr,b.gs,b.gnd?1:0,b.vr])}
 now+=1/FPS}
console.log('snímky nad 2 ms:',nad,'z',kr);console.log('krok',(cpu/kr).toFixed(3),'ms, nejhorší',mx.toFixed(1))
fs.writeFileSync('/tmp/pohyb.json',JSON.stringify([...R.values()].map(r=>({...r,B:[...r.B.values()].sort((a,b)=>a[0]-b[0])}))))
