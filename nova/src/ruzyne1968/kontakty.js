// Místa na letadle, kterých se dotýká pozemní technika. Souřadnice stání: a doprava od osy, b od přídě k ocasu, y nad zemí, metry.
// DOČASNÉ: délka a rozpětí jsou z data/rozmery.csv, všechno ostatní je ODHAD (fotografie F1 a obvyklé proporce). Až LETADLA dodají modely,
// zavolají nastavKontakt(typ, {...}) s hodnotami změřenými na modelu a odhad:false.
// dvere: [a boku, b, práh], naklad: totéž pro zavazadlový prostor, kola: [a, b, poloměr podvozku], motor: [a, b, poloměr zakázané zóny], schody: druh
const K={
 'Tu-104A':{L:38.85,S:34.54,dvere:[{k:'predni',a:-1.7,b:8.2,prah:3.9,schody:'vysoke'},{k:'zadni',a:-1.5,b:29.5,prah:3.9,schody:'vysoke'}],naklad:{a:1.5,b:11.6,prah:1.75},kola:[[0,4.8,.8],[-5.6,18.4,1.7],[5.6,18.4,1.7]],motor:[[-2.6,13.6,1.4],[2.6,13.6,1.4]]},
 'Caravelle':{L:32.01,S:34.3,dvere:[{k:'predni',a:-1.55,b:6.4,prah:2.6,schody:'nizke'},{k:'ocas',a:0,b:25.4,prah:2.3,schody:'vlastni'}],naklad:{a:1.45,b:9.2,prah:1.45},kola:[[0,4.6,.6],[-2.6,16.6,1],[2.6,16.6,1]],motor:[[-2.7,23.8,1.2],[2.7,23.8,1.2]]},
 'Il-18':{L:37.4,S:35.9,dvere:[{k:'predni',a:-1.6,b:9.0,prah:3.1,schody:'vysoke'},{k:'zadni',a:-1.5,b:26.0,prah:3.1,schody:'vysoke'}],naklad:{a:1.5,b:11.8,prah:1.6},kola:[[0,5.2,.7],[-4.5,18.0,1.2],[4.5,18.0,1.2]],motor:[[-4.5,13.2,2.5],[4.5,13.2,2.5],[-9,14.2,2.5],[9,14.2,2.5]]},
 'Tu-124':{L:30.58,S:25.55,dvere:[{k:'predni',a:-1.4,b:6.6,prah:2.5,schody:'nizke'},{k:'zadni',a:-1.3,b:22.4,prah:2.5,schody:'nizke'}],naklad:{a:1.3,b:9.4,prah:1.4},kola:[[0,4.2,.6],[-4.5,14.2,1.3],[4.5,14.2,1.3]],motor:[[-2.1,11.2,1.2],[2.1,11.2,1.2]]},
 'Il-62':{L:53.12,S:43.2,dvere:[{k:'predni',a:-1.9,b:7.6,prah:3.5,schody:'siroke'},{k:'stredni',a:-1.9,b:20.4,prah:3.5,schody:'siroke'}],naklad:{a:1.8,b:12.6,prah:1.9},kola:[[0,6.4,.9],[-3.4,31.2,1.8],[3.4,31.2,1.8]],motor:[[-3.6,42,1.6],[3.6,42,1.6]]},
 'Comet 4C':{L:35.97,S:35,dvere:[{k:'predni',a:-1.5,b:6.6,prah:3.0,schody:'nizke'},{k:'zadni',a:-1.5,b:26.6,prah:3.0,schody:'nizke'}],naklad:{a:1.4,b:10.2,prah:1.6},kola:[[0,5.0,.7],[-4.3,19.2,1.5],[4.3,19.2,1.5]],motor:[[-2.2,13.2,1.3],[2.2,13.2,1.3]]}
}
K['Tu-104']=K['Tu-104A'];for(const k in K)K[k].odhad=true
// typ bez údajů (DC-8, 707 a další) zatím stojí bez obsluhy, náhradní hodnoty se nevymýšlejí
export const kontakt=typ=>K[typ]||null
export function nastavKontakt(typ,o){K[typ]={odhad:false,...o}}
