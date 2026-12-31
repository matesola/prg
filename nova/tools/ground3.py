# Provozní plocha a pojezdové dráhy: značení jako křivky (trace.py), nápisy v jednom obrázku a podklad, ze kterého je vyfocené značení odstraněné.
# Výstup public/nova/t/{cary.json,napisy.webp,mid.webp,zapad.webp,sever.webp}. Podklad: Ortofoto ČR © ČÚZK, CC BY 4.0
import sys,json,math,pickle;from frame import *
from PIL import ImageFont,ImageDraw
OUT='../../public/nova/t/';U0,W0,R=-520,-700,.125
A=np.load('ref/op.npy',mmap_mode='r');S=A.shape[:2]
out,wo,wl=pickle.load(open('ref/cary.pkl','rb'))
# ---- nápisy: [u, w středu černého pole, směr čtení ve stupních, pole zleva doprava]; * je černé pole, šipka patří k písmenu
SIGN=json.load(open('napisy.json'))
F='/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf';Q=32   # bodů na metr
YE,BK,WH,RD,BU=(243,212,112),(38,36,34),(240,240,236),(196,62,56),(74,146,206)
tiles={};quads=[]
def glyph(d,im,s,cx,cy,h,col,squeeze=.5,mw=1e9):
    f=ImageFont.truetype(F,200);b=f.getbbox(s);t=Image.new('L',(b[2]-b[0]+8,b[3]-b[1]+8),0);ImageDraw.Draw(t).text((4-b[0],4-b[1]),s,font=f,fill=255);k=h/200/.73;t=t.resize((max(1,int(min(mw,t.width*k*squeeze))),max(1,int(t.height*k))),Image.LANCZOS);im.paste(Image.new('RGB',t.size,col),(int(cx-t.width/2),int(cy-t.height/2)),t);return t.width
def arrow(d,cx,cy,a,L,col):
    c,s=math.cos(a),math.sin(a);p=lambda x,y:(cx+x*c-y*s,cy+x*s+y*c);d.line([p(-L/2,0),p(L/2-4,0)],fill=col,width=6);d.polygon([p(L/2,0),p(L/2-15,-9),p(L/2-15,9)],fill=col)
AR={'←':180,'→':0,'↑':-90,'↖':-135,'↗':-45,'↘':45,'↙':135}
def sign(cells):
    H=5.3;w=[]
    for c in cells:
        t=c.strip('*←→↑↖↗↘↙');w.append(3.2 if c==t else (2.4 if len(t)==1 else 3.7) if c[0]=='*' else (4.7 if len(t)==1 else 5.5))
    im=Image.new('RGB',(int(sum(w)*Q),int(H*Q)),YE);d=ImageDraw.Draw(im);x=0;ce=0
    for c,k in zip(cells,w):
        t=c.strip('*←→↑↖↗↘↙');bl=c[0]=='*';x1=x+k*Q
        if bl:d.rectangle([x,0,x1,im.height],fill=WH);d.rectangle([x+4,4,x1-4,im.height-5],fill=BK);glyph(d,im,t,(x+x1)/2,im.height/2,im.height*.68,YE,.5,k*Q*(.56 if len(t)==1 else .66));ce=(x+x1)/2/Q
        else:
            ar=([q for q in c if q in AR] or [None])[0]
            if ar is None:glyph(d,im,t,x+k*Q/2,im.height/2,im.height*.62,BK,.5,k*Q*.45);d.rectangle([x,0,x1,im.height-1],outline=(120,92,40),width=2);x=x1;continue
            left=c[0] in AR;ax=x+k*Q*(.24 if left else .76);tx=x+k*Q*(.67 if left else .33);glyph(d,im,t,tx,im.height/2,im.height*.62,BK,.5,k*Q*(.33 if len(t)==1 else .44));arrow(d,ax,im.height/2,math.radians(AR[ar]),46,BK);d.rectangle([x,0,x1,im.height-1],outline=(120,92,40),width=2)
        x=x1
    return im,ce-sum(w)/2
def plain(s,h,col,sq=.62,bg=None,pad=.0,edge=None):
    f=ImageFont.truetype(F,200);b=f.getbbox(s);w=int((b[2]-b[0])*h*Q/200/.73*sq+pad*2*Q)+6;H=int((h+pad*2)*Q)+6;im=Image.new('RGBA',(w,H),(*(bg or col),255 if bg else 0));m=Image.new('L',(w,H),0);g=Image.new('RGB',(w,H),(0,0,0));glyph(None,g,s,w/2,H/2,h*Q,(255,255,255),sq);m=g.convert('L')
    if bg and edge:ImageDraw.Draw(im).rectangle([0,0,w-1,H-1],outline=(*edge,255),width=8)
    im.paste(Image.new('RGBA',(w,H),(*col,255)),(0,0),m);
    if not bg:im=Image.merge('RGBA',(*Image.new('RGB',(w,H),col).split(),m))
    return im
def pointer(s,flip):   # modrý ukazatel: číslo stání a hrot k němu; flip = hrot je pro čtenáře vlevo
    h=1.55;t=plain(s,1.35,WH,.72);w=int(t.width+2.5*Q);H=int(h*Q);im=Image.new('RGBA',(w,H),(*WH,0));d=ImageDraw.Draw(im);x=t.width-4;d.polygon([(x,2),(w-22,2),(w-2,H/2),(w-22,H-3),(x,H-3)],fill=(*BU,255))
    if flip:im=im.transpose(Image.FLIP_LEFT_RIGHT)
    im.alpha_composite(t,(w-t.width if flip else 0,(H-t.height)//2));return im
def put(key,make,u,w,th,dx=0,dy=0):
    if key not in tiles:tiles[key]=make()
    im=tiles[key];c,s=math.cos(math.radians(th)),math.sin(math.radians(th));quads.append([key,u-dx*c+dy*s,w-dx*s-dy*c,th,im.width/Q,im.height/Q])
off={}
for u,w,th,cells in SIGN['pole']:
    k='|'.join(cells)
    if k not in off:im,o=sign(cells);tiles[k]=im.convert('RGBA');off[k]=o
    put(k,None,u,w,th,off[k])
for u,w,th,s,h in SIGN['text']:put('t'+s+str(h),lambda:plain(s,h,(243,212,122)),u,w,th)
for u,w,th,s in SIGN['bile']:put('w'+s,lambda:plain(s,1.7,WH),u,w,th)
for u,w,th,s in SIGN['cervena']:put('r'+s,lambda:plain(s,3.6,WH,.52,RD,.75,(226,178,96) if 'RWY' in s else None),u,w,th)
for u,w,th,s,p in SIGN['stani']:   # p: směr hrotu; čte se ve směru th
    fl=math.cos(math.radians(p-th))<-.7;side=abs(math.cos(math.radians(p-th)))<.7
    put('s'+s+('<' if fl else '>'),lambda:pointer(s,fl),u,w,th)
# ---- atlas
AW=2048;x=y=rowh=0;pos={}
for k,im in sorted(tiles.items(),key=lambda t:-t[1].height):
    if x+im.width+4>AW:x=0;y+=rowh+4;rowh=0
    pos[k]=(x,y);x+=im.width+4;rowh=max(rowh,im.height)
AH=(y+rowh+3)//4*4;at=Image.new('RGBA',(AW,AH),(200,190,170,0))
for k,(x,y) in pos.items():at.paste(tiles[k],(x,y))
at.save(OUT+'napisy.webp',quality=88,method=6,alpha_quality=90,exact=True);print('atlas',at.size,len(tiles),'nápisů',len(quads))
# ---- čáry
# oblouky, které kvůli křižovatce končí kousek před cílem, se dotáhnou ve svém směru až na čáru, do které ústí
def finish(o):
    o=[list(x) for x in o];o=[x[:3]+[[tuple(p) for p in x[3]]]+x[4:] for x in o]
    G={}
    for i,x in enumerate(o):
        if x[4] or x[2]<6:continue
        q=np.array(x[3],float);D=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))];t=np.arange(0,D[-1],.25)
        for a,b in zip(np.interp(t,D,q[:,0]),np.interp(t,D,q[:,1])):G.setdefault((int(a//2),int(b//2)),[]).append((a,b,i))
    n=0
    for i,x in enumerate(o):
        if str(x[0]) not in 'YOB' or x[4] or x[2]<12:continue
        for e in(0,1):
            p=x[3][::-1] if e==0 else x[3];b=np.array(p[-1],float);a=np.array(p[-2],float);j=len(p)-2
            while np.hypot(*(b-a))<1.5 and j>0:j-=1;a=np.array(p[j],float)
            t=(b-a)/max(np.hypot(*(b-a)),1e-6);bend=0
            if len(p)>3:
                c=np.array(p[max(0,j-1)],float);v=a-c;l=np.hypot(*v)
                if l>.5:bend=np.arctan2(v[0]*t[1]-v[1]*t[0],v@t)/(l+np.hypot(*(b-a)))*2;bend=float(np.clip(bend,-.05,.05))
            def hit(q,lim):
                m=None
                for da in(-1,0,1):
                    for db in(-1,0,1):
                        for u,w,k in G.get((int(q[0]//2)+da,int(q[1]//2)+db),()):
                            if k!=i:
                                g=math.hypot(u-q[0],w-q[1])
                                if g<lim and (m is None or g<m[0]):m=(g,u,w)
                return m
            if hit(b,.2):continue
            q=b.copy();path=[]
            for k in range(1,46):
                an=bend*.25;t=np.array([t[0]*math.cos(an)-t[1]*math.sin(an),t[0]*math.sin(an)+t[1]*math.cos(an)]);q=q+t*.25;path.append(tuple(np.round(q,2)));h=hit(q,.22)
                if h and k>1:
                    p=list(p)+path[1::4]+[(round(h[1],2),round(h[2],2))];x[3]=p[::-1] if e==0 else p;n+=1;break
    print('dotaženo',n);return [tuple(x) for x in o]
DASH=[(c,[p,q],w,(a,b)) for c,p,q,w,a,b in SIGN['carkovane']]
J=lambda p:[int(round(v*20)) for a in p for v in a]
def inbox(p,b):return b[0]<=p[0]<=b[1] and b[2]<=p[1]<=b[3]
drop=[(-41,206,-149.5,-103)]   # stará osa stání 17 až 20: po přestavbě jsou jinde
C=[]
g8=cv2.resize(cv2.dilate(np.unpackbits(np.load('ref/masky.npz')['arr_2'])[:S[0]*S[1]].reshape(S),np.ones((37,37),np.uint8)),None,fx=.5,fy=.5,interpolation=cv2.INTER_NEAREST)
def res(p,st=1.):
    p=np.array(p,float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t=np.arange(0,d[-1]+.01,st);return np.stack([np.interp(t,d,p[:,i]) for i in(0,1)],1)
lawn=lambda p:np.mean([g8[int(np.clip((b-W0)*4,0,g8.shape[0]-1)),int(np.clip((a-U0)*4,0,g8.shape[1]-1))] for a,b in res(p)])
def under(p,e=.5):   # leží čára uvnitř nějakého nápisu?
    q=res(p);h=np.zeros(len(q),bool)
    for _,u,w,th,a,b in quads:
        c,s=math.cos(math.radians(th)),math.sin(math.radians(th));x=(q[:,0]-u)*c+(q[:,1]-w)*s;y=-(q[:,0]-u)*s+(q[:,1]-w)*c;h|=(np.abs(x)<a/2+e)&(np.abs(y)<b/2+e)
    return h.mean()
# hlavní osy H, G a D jsou přímky: proložím je jednou čarou místo úseků vychýlených v křižovatkách
AX=[]
for u0,a,b in((-48.6,-560,90),(-196.8,-352,232),(-348.6,-48,232)):
    q=np.concatenate([res(p,.5) for k,w,l,p,ds in out if str(k)=='Y']);t=q[(np.abs(q[:,0]-u0)<1.6)&(q[:,1]>a)&(q[:,1]<b)]
    for _ in range(4):
        f=np.polyfit(t[:,1],t[:,0],1);e=np.abs(t[:,0]-np.polyval(f,t[:,1]));t=t[e<max(.12,np.percentile(e,80))]
    A0,B0=t[:,1].min(),t[:,1].max();AX.append((f,A0,B0));C.append(['Y',.3,0,J([(np.polyval(f,A0),A0),(np.polyval(f,B0),B0)])]);print('osa',round(float(np.polyval(f,A0)),2),round(float(np.polyval(f,B0)),2),A0,B0,'odchylka',round(float(np.percentile(np.abs(t[:,0]-np.polyval(f,t[:,1])),90)),2))
def onaxis(p):
    q=res(p,.5);return max([np.mean((q[:,1]>=a-1)&(q[:,1]<=b+1)&(np.abs(q[:,0]-np.polyval(f,q[:,1]))<.45)) for f,a,b in AX])
SKIP=np.zeros((S[0]//4+1,S[1]//4+1),np.uint8);cv2.fillPoly(SKIP,[np.array([((u-U0)*2,(w-W0)*2) for u,w in((-265,-374),(-243,-376),(-236,-345),(-248,-318),(-262,-298),(-306,-284),(-306,-298),(-284,-330))],np.int32)],1);cv2.fillPoly(SKIP,[np.array([((u-U0)*2,(w-W0)*2) for u,w in((-361,-322),(-355,-323),(-343,-296),(-349,-294))],np.int32)],1)
cv2.fillPoly(SKIP,[np.array([((u-U0)*2,(w-W0)*2) for u,w in((-256,-313),(-245,-311),(-245,-304),(-256,-306))],np.int32)],1)
skip=lambda p:np.mean([SKIP[int((b-W0)*2),int((a-U0)*2)] for a,b in res(p)])
oldst=lambda p:all(inbox(a,(-41,206,-149.5,-103)) for a in p) and np.ptp([a[0] for a in p])<3
def bad(o):
    k,w,l,p,ds=o;k=str(k);return under(p)>.5 or l<30 and under(p,.9)>.35 or lawn(p)>.45 or skip(p)>.6 or onaxis(p)>.85 or k=='R' and l<7 and under(p,2.5)>.3
out=finish([o for o in out if not bad(o)]+[('Y',.3,99,[(float(np.polyval(f,a)),a),(float(np.polyval(f,b)),b)],0) for f,a,b in AX])[:-len(AX)]
from runway_marks import inz,from_uw,N6
def rebuilt(p):   # staveniště 2026 a dráha 06/24 mají čáry v drahy.json
    q=res(p);b=from_uw(N6,q[:,0],q[:,1])[1];return (inz.contains_points(q)|(np.abs(b)<27)).mean()>.5
for k,w,l,p,ds in out:
    if rebuilt(p):continue
    k=str(k);v=np.ptp([a[0] for a in p])
    if k=='Y' and v<3 and all(inbox(a,(-41,206,-176,-102)) for a in p) and min(a[1] for a in p)>-148:continue
    if any(all(math.hypot(*(np.array(a)-(np.array(P)+np.clip((np.array(a)-P)@(np.array(Q_)-P)/((np.array(Q_)-P)@(np.array(Q_)-P)),0,1)*(np.array(Q_)-P))))<1.1 for a in p) for _,(P,Q_),_,_ in DASH):continue
    taxi=k in'BO' or l>60 and w>.3;C.append([k,.30 if taxi else .2,ds if ds else 0,J(p)])
for c,(p,q),w,(a,b) in DASH:C.append([c,w,(a,b),J([p,q])])
def ondash(p):
    c=np.mean(p,0)
    for _,(P,Q_),_,_ in DASH:
        P=np.array(P,float);v=np.array(Q_)-P;t=np.clip((c-P)@v/(v@v),0,1)
        if np.hypot(*(c-P-v*t))<.75:return True
    return False
for c,p,q,w in SIGN['plne']:C.append([c,w,0,J([p,q])])
for P0 in SIGN['zebrik']:
    P_=np.array(P0,float);n=[];
    for i in range(len(P_)):
        t=[(P_[j+1]-P_[j])/np.hypot(*(P_[j+1]-P_[j])) for j in(i-1,i) if 0<=j<len(P_)-1];m_=np.mean(t,0);m_/=np.hypot(*m_);n.append(np.array([-m_[1],m_[0]])/(m_@t[0]))
    for s_ in(-.75,.75):C.append(['Y',.3,0,J([a+b*s_ for a,b in zip(P_,n)])])
    for a,b in zip(P_,P_[1:]):
        L=np.hypot(*(b-a));t=(b-a)/L;nn=np.array([-t[1],t[0]]);x=1.6
        while x<L-1:
            for e in(-.25,.25):C.append(['Y',.3,0,J([a+t*(x+e)-nn*.75,a+t*(x+e)+nn*.75])])
            x+=3.1
for a,b,n in SIGN['drzeni']:
    a,b,n=map(np.array,(a,b,n))
    for o,ds in((0,0),(.6,0),(1.2,(.9,.9)),(1.8,(.9,.9))):C.append(['Y',.3,ds,J([a+n*o,b+n*o])])
for p,z in wl:
    if not rebuilt(p) and under(p)<.5 and lawn(p)<.4 and not oldst(p):C.append(['Z' if z else 'W',.3,0,J(p)])
for p in wo:
    if not rebuilt(p) and not ondash(p) and under(p)<.5 and lawn(p)<.4 and not oldst(p):C.append(['W',.3,0,J(p)])
json.dump({'q':[[round(v,2) for v in q[1:]]+[*pos[q[0]],tiles[q[0]].width,tiles[q[0]].height] for q in quads],'a':[AW,AH],'c':C},open(OUT+'cary.json','w'),separators=(',',':'));print('čar',len(C))
# ---- podklad: pod vším, co se kreslí znovu, se fotka dopočítá z okolí
m=np.zeros(S,np.uint8);px=lambda u,w:(int((u-U0)/R*8),int((w-W0)/R*8))
for c in C:
    p=np.array(c[3]).reshape(-1,2)/20;cv2.polylines(m,[np.array([px(*a) for a in p],np.int32)],False,255,int((c[1]+(.75 if c[0]!='W' else .5))/R),cv2.LINE_8,3)
for k,w,l,p,ds in out:
    if lawn(p)<.45 and not skip(p)>.6:cv2.polylines(m,[np.array([px(*a) for a in p],np.int32)],False,255,8,cv2.LINE_8,3)
for k,u,w,th,a,b in quads:
    c,s=math.cos(math.radians(th)),math.sin(math.radians(th));e=.5;g=2.4 if k[0]=='t' else 1.2 if k[0]=='s' else .5;q=[(u+x*c-y*s,w+x*s+y*c) for x,y in((-a/2-g,-b/2-e),(a/2+g,-b/2-e),(a/2+g,b/2+e),(-a/2-g,b/2+e))];cv2.fillPoly(m,[np.array([px(*t) for t in q],np.int32)],255,cv2.LINE_8,3)
# vyfocené stíny vysokých stožárů: ve scéně mají stožáry vlastní, živý stín
import re
for u,w in json.loads(re.search(r'MASTS=(\[\[.*?\]\])',open('../src/field.js').read())[1])[10:]:
    if 200<u:continue
    o,v=((2.6,-.2),(26.9,-20.2)) if w in(-183.1,126.1) else ((0,0),(28.4,-23.6));e=(u+v[0],w+v[1]);cv2.line(m,px(u+o[0],w+o[1]),px(*e),255,int(2.6/R/1),cv2.LINE_8,3);cv2.circle(m,px(u+v[0]-.8,w+v[1]+.7),int(3.6/R*8),255,-1,cv2.LINE_8,3);cv2.circle(m,px(u-.4,w+.6),int(3.2/R*8),255,-1,cv2.LINE_8,3)   # i vyfocený stožár sám
for u,w,a,b in SIGN['smazat']:cv2.rectangle(m,*[tuple(int(v/8) for v in px(*q)) for q in((u-a/2,w-b/2),(u+a/2,w+b/2))],255,-1)   # stará čísla stání 17 až 20
# kolem prstů A a B: otištěná letadla, mosty, technika a jejich stíny pryč; ve scéně stojí skutečné modely
UK=json.load(open('uklid.json'));AA=math.radians(29.2);TA=lambda p:(97.1+p[0]*math.cos(AA)-p[1]*math.sin(AA),-608.75+p[0]*math.sin(AA)+p[1]*math.cos(AA))
BIG=[[tuple(q) for q in p] for p in UK['velkeB']]+[[TA(q) for q in p] for p in UK['velkeA']];SHA=[[tuple(q) for q in p] for p in UK['stinB']]+[[TA(q) for q in p] for p in UK['stinA']]
rng=np.random.default_rng(3)
def sheet(b,r,fn,q,clones=()):
    a0,a1,b0,b1=b;im=np.array(A[int((b0-W0)/R):int((b1-W0)/R),int((a0-U0)/R):int((a1-U0)/R)]);mm=m[int((b0-W0)/R):int((b1-W0)/R),int((a0-U0)/R):int((a1-U0)/R)]
    n=(int(round((a1-a0)/r)),int(round((b1-b0)/r)));im=cv2.resize(im,n,interpolation=cv2.INTER_AREA).astype(np.float32);k=(cv2.resize(mm,n,interpolation=cv2.INTER_AREA)>20).astype(np.float32);g=1-k;acc=np.zeros_like(im);ws=np.zeros_like(k)+1e-6;left=np.ones_like(k)
    for sg in(.6,1.6,4,9):
        d=cv2.GaussianBlur(g,(0,0),sg/r);f=cv2.GaussianBlur(im*g[...,None],(0,0),sg/r)/np.maximum(d,1e-4)[...,None];t=np.clip(d/.28,0,1)*left;acc+=f*t[...,None];ws+=t;left*=1-np.clip(d/.28,0,1)
    fill=acc/ws[...,None]*(1+.018*cv2.GaussianBlur(rng.normal(0,1,k.shape).astype(np.float32),(0,0),.8))[...,None];ks=cv2.GaussianBlur(k,(0,0),.7)[...,None];im=im*(1-ks)+fill*ks
    P=lambda u,w:(int((u-a0)/r),int((w-b0)/r))
    if fn in('mid.webp','sever.webp'):
        pl=lambda L:cv2.GaussianBlur(np.max([cv2.fillPoly(np.zeros(k.shape,np.uint8),[np.array([P(*q) for q in p],np.int32)],1) for p in L],0).astype(np.float32),(0,0),1.2/r)
        sh=pl(SHA);lum=im@np.float32((.114,.587,.299));w=np.clip((108-cv2.GaussianBlur(lum,(0,0),.5/r))/22,0,1)*np.clip(sh*2-.6,0,1);dk=(w>.6)
        if dk.any():im=im*(1+w[...,None]*(np.float32((122,124,124))/np.median(im[dk],0)-1))
        kb=pl(BIG);near=cv2.GaussianBlur((kb>.3).astype(np.float32),(0,0),7/r)>.12;lum=im@np.float32((.114,.587,.299));dk=cv2.dilate((near&(cv2.GaussianBlur(lum,(0,0),.7/r)<138)).astype(np.uint8),np.ones((int(2.4/r),)*2,np.uint8)).astype(np.float32);kb=np.maximum(kb,cv2.GaussianBlur(dk,(0,0),.8/r));g2=(1-k)*(kb<.02)*(lum<222);acc=np.zeros_like(im);ws=np.full(k.shape,1e-6,np.float32);left=np.ones_like(k);s=4;small=lambda a:cv2.resize(a,None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA);gi,gg=small(im*g2[...,None]),small(g2);acc=np.zeros_like(gi);ws=np.full(gg.shape,1e-6,np.float32);left=np.ones_like(gg)
        for sg in(3,8,20,45):
            d=cv2.GaussianBlur(gg,(0,0),sg/r/s);f=cv2.GaussianBlur(gi,(0,0),sg/r/s)/np.maximum(d,1e-4)[...,None];t=np.clip(d/.25,0,1)*left;acc+=f*t[...,None];ws+=t;left*=1-np.clip(d/.25,0,1)
        low=cv2.resize(acc/ws[...,None],(k.shape[1],k.shape[0]),interpolation=cv2.INTER_LINEAR)
        src=cv2.resize(np.array(A[int((-419-W0)/R):int((-373-W0)/R),int((-10-U0)/R):int((62-U0)/R)]).astype(np.float32),None,fx=R/r,fy=R/r,interpolation=cv2.INTER_AREA);hp=np.clip(src-cv2.GaussianBlur(src,(0,0),5/r),-9,9);hp=np.vstack([np.hstack([hp,hp[:,::-1]]),np.hstack([hp[::-1],hp[::-1,::-1]])]);hp=np.tile(hp,(k.shape[0]//hp.shape[0]+1,k.shape[1]//hp.shape[1]+1,1))[:k.shape[0],:k.shape[1]]
        im=im*(1-kb[...,None])+(low+hp)*kb[...,None]
        ro=np.max([cv2.fillPoly(np.zeros(k.shape,np.uint8),[np.array([P(*q) for q in p],np.int32)],255) for p in [[tuple(q) for q in p] for p in UK['silniceB']]+[[TA(q) for q in p] for p in UK['silniceA']]],0).astype(np.float32)/255;ro=cv2.GaussianBlur(ro,(0,0),.25/r)[...,None]
        ns=cv2.GaussianBlur(rng.normal(0,1,k.shape).astype(np.float32),(0,0),1.)*.03+cv2.resize(rng.normal(0,.03,(k.shape[0]//40+1,k.shape[1]//40+1)).astype(np.float32),(k.shape[1],k.shape[0]),interpolation=cv2.INTER_CUBIC);im=im*(1-ro)+np.float32((116,119,120))*(1+ns)[...,None]*ro
    if fn=='sever.webp':   # u prstu A zůstal po vyjasněných stínech modrý nádech; beton dostane teplotu okolí, jas zůstane
        kk=cv2.GaussianBlur((cv2.dilate((np.maximum(pl(SHA),pl(BIG))>.02).astype(np.uint8),np.ones((int(26/r),)*2,np.uint8))).astype(np.float32),(0,0),5/r);lum=im@np.float32((.114,.587,.299));bl=cv2.GaussianBlur(im[...,0]-im[...,2],(0,0),.8/r);z=np.clip((bl+4)/8,0,1)*np.clip((lum-96)/14,0,1)*np.clip((60-bl)/20,0,1)*np.clip((206-lum)/10,0,1)*kk;cil=lum[...,None]*np.float32((.955,1.,1.020));im=im*(1-z[...,None])+cil*z[...,None]
    for u0,u1,w0,w1,du,dw in clones:
        f=2.5;x0,y0=P(u0,w0);x1,y1=P(u1,w1);sx,sy=int(du/r),int(dw/r);src=im[y0+sy:y1+sy,x0+sx:x1+sx].copy();h,w=src.shape[:2];e=lambda n:np.clip(np.minimum(np.arange(n),n-1-np.arange(n))/(f/r),0,1);kk=np.minimum.outer(e(h),e(w))[...,None];im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-kk)+src*kk
    if fn=='zapad.webp':   # úseky B, J, C a L po přestavbě 2026
        from runway_marks import finish
        im=finish(np.clip(im,0,255).astype(np.uint8),lambda u,w:((u-a0)/r,(w-b0)/r),r)
    if fn:Image.fromarray(np.clip(im,0,255).astype(np.uint8)[:,:,::-1]).save(OUT+fn,quality=q,method=6);print(fn,n)
    return im
np.save('ref/op_near.npy',sheet((-40,216,-150,106),.125,None,0))
sheet((-120,560,-420,330),.25,'mid.webp',78,((98,146,-395,-333,-50,0),(126,196,-258,-186,-66,0),(262,306,72,112,45,0),(398,452,70,120,-88,0),(356,402,70,120,-45,0),(440,492,70,120,-130,0),(-12,34,72,118,60,0)))
sheet((-520,-120,-700,330),.3,'zapad.webp',78,((-450,-382,84,144,0,-62),(-302,-236,14,66,0,-54),(-302,-236,76,118,0,42),(-302,-236,262,312,66,2),(-154,-126,-293,-260,0,46),(-259,-243,-316,-301,9,-21),(-264,-240,-368,-334,-26,14)))
sheet((-120,560,-700,-420),.3,'sever.webp',78,((140,186,-520,-476,-42,-19),(208,252,-622,-586,-46,-22)))
