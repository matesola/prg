// Rytmus letiště: kolik toho na zemi jezdí a chodí podle pražského času a hlášeného počasí.
// Doložené: v noci (22 až 6) je v Praze na hodinu asi čtvrtina denních pohybů (Zpráva o hlukové situaci za rok 2025: 341,8 ve dne, 41,8 v noci),
// poslední trolejbus 59 odjíždí z letiště ve 23.32 a první přijíždí asi v půl šesté, při bouřce do pěti kilometrů se odbavení přerušuje.
// Rozložení uvnitř noci je odhad, průměr osmi nočních hodin dává tu čtvrtinu.
const HODINY=[.12,.10,.10,.12,.30,.75,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,.35,.20]
export const DEN={p:1,h:12,dest:false,snih:false,mraz:false,bourka:false,trol:true,skok:0}
export function rytmus(min,wx={}){const h=min/60%24,t=wx.temp
 // odmrazuje se nejčastěji mezi nulou a minus pěti, ve velkém mrazu je vzduch suchý
 return{p:HODINY[Math.floor(h)],h,dest:!!wx.rain,snih:!!wx.snow,mraz:!!wx.snow||t!=null&&t<=0&&t>-12,bourka:/\s[+-]?TS[A-Z]*(\s|$)/.test(wx.raw||''),trol:h>=5.4&&h<23.7}}
// stálé pseudonáhodné číslo 0 až 1
export const los2=(a,b=0)=>{const s=Math.sin(a*91.7+b*37.3+4.1)*43758.5453;return s-Math.floor(s)}
