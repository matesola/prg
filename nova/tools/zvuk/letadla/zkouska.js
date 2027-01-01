// vykreslí zvuk letadla do souboru: dráha z nahrávky provozu nebo zadaná, chování motorů ze skutečného chovani.js
import * as T from 'three'
import {ZvukLetadel} from '../../../src/zvuk_letadel.js'
import {chovani} from '../../../src/chovani.js'
window.vykresli=async({dráha,ud,kam,delka,sr=32000,bez})=>{const c=new OfflineAudioContext(2,sr*delka,sr),g=c.createGain();g.gain.value=.95;let konec=g;const k=c.createDynamicsCompressor();k.threshold.value=-15;k.knee.value=12;k.ratio.value=5;k.attack.value=.012;k.release.value=.3;if(bez)g.connect(c.destination);else g.connect(k).connect(c.destination)
 const P={visible:true,position:new T.Vector3(),rotation:{y:0},userData:{...ud}},s={st:{t:0,w:0,wn:0,n:0,f:0,s:0,b:0,v:0,e:0}};P.userData.stroj=s;P.userData.chovani=chovani(s,{stoj:[.4,.1],zM:5,zN:-8,kola:{m:.55,n:.38}});const Z=new ZvukLetadel(c,g,{planes:new Map([['x',P]])});while(!Z.S)await new Promise(r=>setTimeout(r,20))
 const C=new T.PerspectiveCamera(40,1.6,.1,9000),h=.1,V=[];let i=0;const krok=t=>{const q=dráha[Math.min(dráha.length-1,Math.round(t/h))];P.position.set(q.x,q.y,q.z);P.rotation.y=q.ry;P.userData.chovani.krok(h,{y:q.y,gnd:q.gnd,v:q.v,vr:q.vr,hd:q.ry,drah:q.drah,stoji:q.stoji||0,pitch:q.pitch||0,chce:q.chce||0,motory:q.motory,couva:false});
   C.position.set(...kam);C.lookAt(P.position);C.updateMatrixWorld();Z.krok(C.position,C.matrixWorld.elements,h,i===0);i++;const m=P.userData.chovani;V.push([t,m.rpm,m.tah,P.position.distanceTo(C.position)])}
 for(let t=0;t<delka-.05;t+=h)c.suspend(Math.max(t,0)).then(()=>{krok(t);c.resume()});const b=await c.startRendering();const a=b.getChannelData(0),d=b.getChannelData(1),o=new Int16Array(a.length*2);let sp=0;for(let j=0;j<a.length;j++){sp=Math.max(sp,Math.abs(a[j]),Math.abs(d[j]));o[2*j]=Math.max(-1,Math.min(1,a[j]))*32767;o[2*j+1]=Math.max(-1,Math.min(1,d[j]))*32767}
 const u=new Uint8Array(o.buffer);let z='';for(let j=0;j<u.length;j+=32768)z+=String.fromCharCode(...u.subarray(j,j+32768));return{pcm:btoa(z),sp,V}}
