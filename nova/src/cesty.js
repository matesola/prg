import {clamp} from './kit.js'
import {povrch} from './nadjezd.js'
// Cesty pro vozy: lomená čára se zaoblenými rohy, rychlost podle oblouků, poloha vozu podle zadní a přední nápravy.
export function cesta(P,r0=7){ // P: [x,z,r?,y?]
 const X=[],Z=[],Y=[],R=[],put=(x,z,y,r)=>{const n=X.length;if(n&&Math.hypot(x-X[n-1],z-Z[n-1])<.02)return;/* R[i]: poloměr úseku, který v bodě i končí */X.push(x);Z.push(z);Y.push(y);R.push(r)}
 const l=P.length;for(let i=0;i<l;i++){const[x,z,r=r0,y=0]=P[i];if(!i||i===l-1){put(x,z,y,1e3);continue}const a=P[i-1],b=P[i+1],ux=a[0]-x,uz=a[1]-z,vx=b[0]-x,vz=b[1]-z,lu=Math.hypot(ux,uz),lv=Math.hypot(vx,vz),c=clamp((ux*vx+uz*vz)/(lu*lv),-1,1),th=Math.acos(c);if(th>3.1){put(x,z,y,1e3);continue}
  let d=r/Math.tan(th/2);const m=Math.min(lu*(i===1?.98:.5),lv*(i===l-2?.98:.5));if(d>m)d=m;const rr=d*Math.tan(th/2),s=[x+ux/lu*d,z+uz/lu*d],e=[x+vx/lv*d,z+vz/lv*d],bx=ux/lu+vx/lv,bz=uz/lu+vz/lv,bl=Math.hypot(bx,bz),h=Math.hypot(rr,d),cx=x+bx/bl*h,cz=z+bz/bl*h,a0=Math.atan2(s[1]-cz,s[0]-cx);let da=Math.atan2(e[1]-cz,e[0]-cx)-a0;da=(da+Math.PI*3)%(Math.PI*2)-Math.PI;const n=Math.max(2,Math.ceil(Math.abs(da)*rr/.6));for(let j=0;j<=n;j++)put(cx+Math.cos(a0+da*j/n)*rr,cz+Math.sin(a0+da*j/n)*rr,y,j?rr:1e3)}
 // výška terénu: rovné úseky se rozdělí po osmi metrech, ať vůz kopíruje svah
 for(let i=X.length-1;i>0;i--){const D=Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]),m=Math.ceil(D/8);if(m<2||!Array.from({length:m+1},(_,j)=>j/m).some(t=>povrch(X[i-1]+(X[i]-X[i-1])*t,Z[i-1]+(Z[i]-Z[i-1])*t)>0))continue;for(let j=m-1;j>0;j--){const t=j/m;X.splice(i,0,X[i-1]+(X[i+m-1-j]-X[i-1])*t);Z.splice(i,0,Z[i-1]+(Z[i+m-1-j]-Z[i-1])*t);Y.splice(i,0,Y[i-1]+(Y[i+m-1-j]-Y[i-1])*t);R.splice(i,0,R[i+m-1-j])}}
 for(let i=0;i<X.length;i++)Y[i]+=povrch(X[i],Z[i])
 const n=X.length,S=[0];for(let i=1;i<n;i++)S.push(S[i-1]+Math.hypot(X[i]-X[i-1],Z[i]-Z[i-1]));const L=S[n-1];let k=0
 // bod na cestě; za konci pokračuje rovně
 const at=(s,o)=>{let i;if(s<=0)i=0;else if(s>=L)i=n-2;else{if(s<S[k]||k>n-2)k=0;while(k<n-2&&S[k+1]<s)k++;i=k}const t=(s-S[i])/(S[i+1]-S[i]);o[0]=X[i]+(X[i+1]-X[i])*t;o[1]=Z[i]+(Z[i+1]-Z[i])*t;o[2]=Y[i]+(Y[i+1]-Y[i])*clamp(t);return o}
 const polomer=s=>{if(s>=L||s<0)return 1e3;let a=0,b=n-1;while(b-a>1){const m=a+b>>1;S[m]<s?a=m:b=m}return R[b]};return{L,at,polomer}}
// průběh jízdy ze s0 do s1: rozjezd, zpomalení do oblouků, dobrzdění; vrací čas a polohu v čase
export function jizda(c,s0,s1,{v=5.5,a=.9,vz=null,start=0,cil=0}={}){const D=s1-s0,d=Math.sign(D)||1,n=Math.max(2,Math.ceil(Math.abs(D)/.7)),h=Math.abs(D)/n,W=[];for(let i=0;i<=n;i++){const s=s0+D*i/n,r=Math.min(c.polomer(s),c.polomer(s+3),c.polomer(s-1));let m=Math.min(v,Math.sqrt(1.05*r));if(vz)m=Math.min(m,vz(s));W.push(m)}W[0]=start;W[n]=cil;for(let i=1;i<=n;i++)W[i]=Math.min(W[i],Math.sqrt(W[i-1]**2+2*a*h));for(let i=n-1;i>=0;i--)W[i]=Math.min(W[i],Math.sqrt(W[i+1]**2+2*a*h));const T=[0];for(let i=1;i<=n;i++)T.push(T[i-1]+2*h/Math.max(W[i]+W[i-1],.05))
 return{T:T[n],s:t=>{if(t<=0)return s0;if(t>=T[n])return s1;let lo=0,hi=n;while(hi-lo>1){const m=lo+hi>>1;T[m]<=t?lo=m:hi=m}const dt=T[hi]-T[lo],u=t-T[lo],acc=(W[hi]-W[lo])/dt;return s0+d*(lo*h+W[lo]*u+.5*acc*u*u)},v:t=>{if(t<=0||t>=T[n])return 0;let lo=0,hi=n;while(hi-lo>1){const m=lo+hi>>1;T[m]<=t?lo=m:hi=m}return d*(W[lo]+(W[hi]-W[lo])*(t-T[lo])/(T[hi]-T[lo]))}}}
const A=[0,0,0],B=[0,0,0]
// postaví vůz tak, aby zadní náprava byla na s a přední na s + rozvor
export function naCestu(vuz,c,s,roll=true){const D=vuz.D,w=D.zp-D.zz;c.at(s,A);c.at(s+w,B);const h=Math.atan2(B[0]-A[0],B[1]-A[1]),dy=B[2]-A[2],sk=-Math.atan2(dy,w);const ch=vuz.poloz(A[0]-Math.sin(h)*D.zz,A[1]-Math.cos(h)*D.zz,h,A[2]-dy/w*D.zz,sk);if(roll&&vuz.s!=null){vuz.ujel+=s-vuz.s}vuz.s=s
 if(D.kola.some(k=>k.s)){c.at(s+w+1,A);let st=Math.atan2(A[0]-B[0],A[1]-B[1])-h;st=(st+Math.PI*3)%(Math.PI*2)-Math.PI;st=clamp(st,-.7,.7);if(Math.abs(st-vuz.steer)>.004){vuz.steer=st;vuz.dirty=true}}return ch}
// souprava: tahač a vozíky zavěšené za sebou na téže cestě
export function souprava(voz,c,s){let ch=naCestu(voz[0],c,s),z=s,prev=voz[0];for(let i=1;i<voz.length;i++){const v=voz[i],D=v.D,P=prev.D,f=z-(P.zz-P.hak)-(D.oje?.l||0),r=f-(D.zp-D.zz);ch=naCestu(v,c,r)||ch;z=r;/* návěs sedí čepem v točnici, oj nemá */if(!D.oje){prev=v;continue}const hx=prev.x+Math.sin(prev.ry)*P.hak,hz=prev.z+Math.cos(prev.ry)*P.hak,fx=v.x+Math.sin(v.ry)*D.zp,fz=v.z+Math.cos(v.ry)*D.zp;let o=Math.atan2(hx-fx,hz-fz)-v.ry;o=(o+Math.PI*3)%(Math.PI*2)-Math.PI;v.nastav({oje:clamp(o,-1.2,1.2)});prev=v}return ch}
