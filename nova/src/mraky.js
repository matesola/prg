import * as T from 'three'
// MRAKY podle lanovka.app (src/page.html, oddíl MRAKY 29. 12. 2026): druhy oblačnosti kreslí sama obloha, žádné kreslení navíc.
// Nízká vrstva = kupy, při velkém pokrytí souvislá deka, střední = beránci, vysoká = řasy. Druh je odhad podle výšky základny, ne pozorování.
// Vzor je jedna dlaždice 256 × 256, obrázek public/nova/t/mraky.png z nova/tools/mraky.mjs (dřív se počítal při startu a zdržoval ho; než se načte, je obloha bez kup), hodnoty jsou srovnané podle pořadí, takže práh odpovídá pokrytí v procentech.
// Stín kup na zemi (field.js) bere tentýž vzor posunutý ve směru slunce, sedí tedy s oblohou.
// mk: nízká, střední, vysoká (0 až 1), mokro (déšť, sníh, bouřka); mp: kamera v rovině mraků (x, z děleno výškou), posun větrem; mz: posun stínu ke slunci a jeho síla
export const MRAK=(()=>{const tex=new T.TextureLoader().load('/nova/t/mraky.png');tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4
 return{tex,H:1100,mk:new T.Vector4(),mp:new T.Vector4(),mz:new T.Vector3(),bl:new T.Vector4(0,1,0,0)/* blesk: síla, směr x, z */}})()
// hustota kup v bodě roviny mraků a jejich krytí
export const MRAK_GLSL=`uniform sampler2D mt;uniform vec4 mk,mp;
float mrN(vec2 p){vec2 q=p*.083+vec2(mp.z*.0009,mp.z*.00025);return texture2D(mt,q).r+(texture2D(mt,q*3.7+.21).r-.5)*.26+(texture2D(mt,q*11.3+.47).r-.5)*.09;}
float mrA(float n){float k=1.-mk.x;return mix(smoothstep(k,k+.12,n),1.,smoothstep(.78,.92,mk.x));}
`
