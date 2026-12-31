// Překlápěcí tabule: písmena v pevných okénkách, při změně se lístky protočí. Předlohou jsou nádražní a letištní tabule Pragotron.
const ABC='ABCDEFGHIJKLMNOPRSTUVZ0123456789',KLID=matchMedia('(prefers-reduced-motion: reduce)').matches,esc=c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]||c
export const okna=(t,n,tr='')=>`<span class="fl ${tr}" aria-hidden="true">${[...String(t).toUpperCase().slice(0,n).padEnd(n)].map(c=>`<i>${c===' '?'':esc(c)}</i>`).join('')}</span>`
const bezi=new Map();let raf=0
// protočí okénka řádku: od je text, který tu byl předtím
export function protoc(el,od='',zpozd=0){if(KLID||!el)return;const l=[...el.children];l.forEach((i,k)=>{const cil=i.textContent,b=(od[k]||' ').trim();if(cil===b)return;const n=cil?2+(k*7+cil.charCodeAt(0))%4:1;bezi.set(i,{cil,n,t:performance.now()+zpozd+k*16});i.textContent=b});if(!raf&&bezi.size)raf=requestAnimationFrame(krok)}
function krok(t){for(const[i,q]of bezi){if(!i.isConnected){bezi.delete(i);continue}if(t<q.t)continue;q.t=t+46;i.classList.toggle('z');if(--q.n<=0){i.textContent=q.cil;i.classList.remove('z');bezi.delete(i)}else i.textContent=ABC[Math.random()*ABC.length|0]}raf=bezi.size?requestAnimationFrame(krok):0}
export const text=el=>[...el.children].map(i=>bezi.get(i)?.cil??i.textContent).map(c=>c||' ').join('')
