# Přenese nátěr na společný arch 2048 × 1216 (plášť trupu, kýl zleva a zprava, winglet).
import sys,os,json
import numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import vyroba as V
W,HT,OUT,FG=V.W,V.HT,V.OUT,V.FG
_n={}
def geo(m):
    V.rozmer(m)
    if m not in _n:_n[m]=np.load(OUT+('a320-cfm' if m=='a320' else 'b738-cfm')+'.npz'),json.load(open(OUT+('a320-cfm' if m=='a320' else 'b738-cfm')+'.rig.json'))
    return _n[m]
def hotovo(d):return V.vypln(d)
def puvodni(m,png,rez=4096):               # nátěr namalovaný přímo pro tenhle model
    g,_=geo(m);s=g['liv'];src=np.asarray(Image.open(png).convert('RGB').resize((rez,rez),Image.LANCZOS) if m=='a320' else Image.open(png).convert('RGB'));d=np.zeros((V.H,W,4),np.uint8);U=g['U0'][s].copy();U[...,1]=1-U[...,1];nm=g['name'][s];o=np.argsort(~np.isin(nm,['Rudder','rudder'])*1+2*(~g['fin'][s]|(abs(g['N'][s].mean(1)[:,0])>.7)),kind='stable');V.raster(d,g['uv'][s][o],U[o],src);return hotovo(d)
# dnešní nátěry (boční průmět): u, v podle délky a výšky, změřeno na modelech FR24 s chybou pod milimetr
PRU={'a319':((.02608,.42664,-.03128,.21828),(-.02608,.57257,-.03127,.38726),1.6,2.13),'a320':((.02608,.41661,-.03129,.21952),(-.02608,.5831,-.03129,.38954),0,0),'a321':((.02238,.44454,-.02239,.16092),(-.02238,.55455,-.02237,.35626),-4.27,-2.67)}
PRED,ZAD=(-9.6,-6.1),(4.85,9.8)            # úseky, kde se trup zkracuje nebo prodlužuje
def tah(z,typ):                            # délka na A320 -> délka na A319 a A321
    a,b=PRU[typ][2:];z=np.asarray(z,float);return z+a*np.clip((PRED[1]-z)/(PRED[1]-PRED[0]),0,1)-b*np.clip((z-ZAD[0])/(ZAD[1]-ZAD[0]),0,1)
def pozadi(src):                            # pozadí kolem bočních pásů nahradí nejbližší barvou nátěru
    from scipy import ndimage as nd
    a=src.astype(int);bg=(a.max(2)<10)|(a.min(2)>250);l,n=nd.label(bg);e=set(np.unique(np.r_[l[0],l[-1],l[:,0],l[:,-1]]))-{0};big={i for i,c in enumerate(np.bincount(l.ravel())) if c>60000 and i};m=np.isin(l,list(e|big));m=nd.binary_dilation(m,iterations=3);i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);return src[i[0],i[1]]
def prumet(typ,webp,bile,dz=3.35,dy=2.36,kyl=None):
    g,inf=geo('a320');s=g['liv'];P=g['P'][s];fin=g['fin'][s];k=g['k'][s];L,Rr=PRU[typ][:2];z=tah(P[:,:,2],typ)+dz;y=P[:,:,1]+dy;C=P.mean(1);n=g['N'][s].mean(1);left=np.where(abs(C[:,0])>.03,C[:,0],-n[:,0]*0+C[:,0])<0;U=np.zeros((len(P),3,2))
    for m,c,(v0,v1) in((left,L,(.066,.212) if typ!='a321' else (.066,.16)),(~left,Rr,(.236,.379) if typ!='a321' else (.262,.352))):U[m,:,0]=np.clip(c[0]*z[m]+c[1],.004,.996);U[m,:,1]=np.clip(c[2]*y[m]+c[3],v0,v1)
    src=np.asarray(Image.open(webp).convert('RGB').resize((2048,2048),Image.LANCZOS));src=src if bile else pozadi(src);d=np.zeros((V.H,W,4),np.uint8);q=~fin&(k!=3);V.raster(d,g['uv'][s][q],U[q],src)
    return d,(P,fin,k,n,g['uv'][s],src)
KYL={'a319':((-.03399,.77196,-.03396,1.13429),(.03398,.22715,-.03397,1.1342),-3.1),'a320':((-.03399,.87815,-.03396,1.13394),(.03398,.12096,-.03397,1.13381),0),'a321':((-.04016,1.07088,-.03651,1.14234),(.04016,-.06854,-.03651,1.14233),1.27)}
def stary(typ,webp,tip=None,okna=False,bile=False):               # nátěr v rozložení dnešních modelů: bok průmětem, kýl zvlášť
    d,(P,fin,k,n,uv,src)=prumet(typ,webp,bile);R_,L_,dz=KYL[typ];U=np.zeros((len(P),3,2));C=P.mean(1);right=np.where(abs(C[:,0])>.012,C[:,0],n[:,0])>0;z=P[:,:,2]+3.9+dz;y=(P[:,:,1]-1.62)*1.09+4.0;top=10.75 if typ!='a321' else 10.35
    y=np.minimum(y,top)
    for m,c in((right,R_),(~right,L_)):U[m,:,0]=c[0]*z[m]+c[1];U[m,:,1]=c[2]*y[m]+c[3]
    # mimo obrys kýlu ve zdroji nesmí prosáknout pozadí: bod se posune k ose kýlu
    nm=geo('a320')[0]['name'][geo('a320')[0]['liv']];q=np.flatnonzero(fin);q=q[np.argsort((nm[q]!='Rudder')*1+2*(abs(n[q][:,0])>.7),kind='stable')];V.raster(d,uv[q],np.clip(U[q],0,.999),src);t=k==3
    if t.any():
        x0,y0,x1,y1=1280,HT,W,V.H;c=np.array(tip or (235,236,238));d[y0:y1,x0:x1,:3]=c;d[y0:y1,x0:x1,3]=255
    d=hotovo(d);N=cisty('a320');lum=N[:HT].mean(2);xz=(np.arange(W)+.5)/W*37.606-18.803;sed=N[:HT].max(2)-N[:HT].min(2)<34;okna=(lum<(120 if okna else -1))&sed;kab=(lum<150)&sed&(xz<-15.2)[None,:]
    # předloha má přední dveře jinde a v jiném tvaru: její obrys a uříznutý znak před nimi pryč, dveře z modelu
    from scipy import ndimage as nd
    for A,g_ in((slice(214,302),27),(slice(158,214),27 if typ=='a319' else 61)):
        for ys in(slice(140,346),slice(358,564)):q=d[ys,A.start-30:A.stop].copy();d[ys,A]=np.stack([nd.median_filter(q[...,c],size=g_,mode='nearest') for c in range(3)],-1)[:,30:]
    A=slice(214,314);l=N[:HT,A].mean(2,keepdims=True);f=np.clip(l/np.maximum(nd.median_filter(l[...,0],size=25)[...,None],1),.25,1.05);f[[*range(0,140),*range(564,HT)]]=1;d[:HT,A]=np.clip(d[:HT,A]*f,0,255).astype(np.uint8)
    for ys,o in((slice(0,104),106),(slice(600,HT),597)):d[ys,1765:]=d[o,1765:][None]
    for ys,o in((slice(0,82),84),(slice(622,HT),620)):d[ys,:166]=d[o,:166][None]
    for m in(okna&(xz>-13.2)[None,:]&(xz<10.3)[None,:],kab):d[:HT][m]=N[:HT][m]
    return d
def bezhvezdy(q):                            # většina předloh má u předních dveří logo Star Alliance, na neutrální trup nepatří
    for a,b in((208,252),(448,492)):q[a:b,198:241]=np.median(q[a:b,198:241].reshape(-1,3),0)
def cisty(m):                                # čistý trup bez aerolinky: medián nátěrů
    f=OUT+m+'-cisty.png'
    if not os.path.exists(f):
        q=puvodni(m,OUT+'neutral.png' if m=='a320' else FG+'yv/Models/Liveries-800/blnk.png')
        if m=='a320':bezhvezdy(q)
        Image.fromarray(q).save(f)
    return np.asarray(Image.open(f).convert('RGB'))
def delka(img,typ):                         # nátěr z A320 na A319 nebo A321: čisté úseky s okénky se vynechají nebo zopakují
    g,i=geo('a320');z0,z1=i['z0'],i['z1'];a,b=PRU[typ][2:];n0,n1=z0+a,z1-b;zt=n0+(np.arange(W)+.5)/W*(n1-n0);zs=np.array(zt);pit=.533
    if a>0:                                  # kratší: vypadne úsek před a za křídlem
        f=lambda z:np.where(z<PRED[1]-1.9+0,z-a,z);zs=np.where(zt<-7.2,zt-a,zt);zs=np.where(zs>6.2,zs+b,zs)
    else:
        A,B=-a,-b;zs=np.where(zt<-7.2-A,zt+A,np.where(zt<-7.2,-7.2-pit*4+((zt+7.2)%(pit*4)),zt));zs=np.where(zt>6.2+B,zt-B,np.where(zt>6.2,6.2+((zt-6.2)%(pit*3))-0,zs))
    c=np.clip(((zs-z0)/(z1-z0)*W).astype(int),0,W-1);o=img.copy();o[:HT]=img[:HT][:,c];return o
# rámečky s imatrikulací předlohy ve výřezu zádi: (sloupec dlaždice není potřeba) x0,y0,x1,y1 v dlaždici 438 × 214,6
REG={'a320-AEE':(356,96,418,114),'a320-AFR':(300,150,362,174),'a320-AUA':(342,140,401,158),'a320-BAW':(299,90,358,106),'a320-CSA':(133,75,193,94),'a320-DLH':(366,103,419,119),'a320-EIN':(316,104,360,118),'a320-EZY':(320,112,376,126),'a320-FIN':(318,151,371,165),'a320-IBE':(288,105,346,125),'a320-QTR':(299,90,350,106),'a320-SAS':(368,102,429,120),'a320-SWR':(297,72,352,106),'a320-TAP':(155,80,243,111),'a320-VLG':(288,105,346,127),'a320-WZZ':(168,144,228,162),
 'b738-AEA':(256,143,330,166),'b738-ELY':(255,129,305,147),'b738-ENT':(258,128,309,146),'b738-EXS':(211,138,274,156),'b738-FDB':(387,83,448,100),'b738-KLM':(255,131,319,150),'b738-LOT':(205,96,254,114),'b738-MSR':(103,110,150,134),'b738-NAX':(100,101,154,133),'b738-PGT':(269,132,334,153),'b738-ROT':(285,131,339,149),'b738-RYR':(269,132,320,150),'b738-SAS':(268,90,322,108),'b738-SXS':(269,90,331,113),'b738-THY':(103,117,156,142),'b738-TRA':(269,97,328,116),'b738-TVS':(105,115,156,143)}
def imatrikulace(img,k):                    # vymaže namalovanou značku a vrátí místo, velikost a barvu písma pro obě strany
    if k not in REG:return img,None
    from scipy import ndimage as nd
    X0,Y0,X1,Y1=REG[k];s=1314/2118;x0,x1=int(2000-X1/s),int(2000-X0/s);y0,y1=int(682-(Y1/s-14)),int(682-(Y0/s-14));out=img.copy();r=[];w=x1-x0
    q=img[y0:y1,x0+w//4:x1-w//4].astype(float);bg=np.median(q.reshape(-1,3),0);d=np.abs(q-bg).max(2);t=q[d>max(50,d.max()*.75)];c=np.median(t,0)
    for a,b in((704-y1,704-y0),(y0,y1)):
        A,B0,X,Z=max(0,a-14),b+14,x0-90,x1+90;q=img[A:B0,X:Z].astype(float);m=np.abs(q-c).max(2)<75;g=nd.binary_closing(np.pad(m,14),np.ones((5,19)))[14:-14,14:-14];l,n=nd.label(g);best=None
        for e,o in enumerate(nd.find_objects(l)):
            yy,xx=o;ww,hh=xx.stop-xx.start,yy.stop-yy.start
            if hh>1.35*(b-a) or hh<6:continue
            v=-abs(ww-w*.86)/w-abs((xx.start+xx.stop)/2+X-(x0+x1)/2)/w*.8-abs((yy.start+yy.stop)/2+A-(a+b)/2)/20
            if best is None or v>best[0]:best=(v,yy,xx)
        if best is None:best=(0,slice(a-A+2,b-A-2),slice(x0-X+2,x1-X-2))
        _,yy,xx=best
        if xx.stop-xx.start>w*1.05 and best[0]:xx=slice(max(xx.start,x0-3-X),min(xx.stop,x1+3-X))
        r.append([X+xx.start,A+yy.start,X+xx.stop,A+yy.stop]);z=np.zeros(img.shape[:2],bool);z[A+yy.start-3:A+yy.stop+3,X+xx.start-3:X+xx.stop+3]=True
        f=np.abs(img[A-10:B0+10,X-10:Z+10].astype(float)-c).max(2)<150;z[A-10:B0+10,X-10:Z+10]&=nd.binary_dilation(f,iterations=3);ii=nd.distance_transform_edt(z,return_distances=False,return_indices=True);out[z]=img[ii[0],ii[1]][z]
    return out,dict(r=[[int(v) for v in q] for q in r],c=[int(v) for v in c])
def cislo(img):                              # na easyJetu je vedle značky ještě výrobní číslo cizího stroje
    from scipy import ndimage as nd
    z=np.zeros(img.shape[:2],bool)
    for a,b in((172,216),(488,532)):q=img[a:b,1400:1496].astype(int);z[a:b,1400:1496]=nd.binary_dilation((q.max(2)-q.min(2)<40)&(q.max(2)<205),iterations=2)
    for a,b in((204,240),(464,500)):z[a:b,1400:1496]=False
    ii=nd.distance_transform_edt(z,return_distances=False,return_indices=True);o=img.copy();o[z]=img[ii[0],ii[1]][z];return o
def easyjet(img,L=(1082,1430),P=(415,757)):   # dnešní nátěr má na trupu jen „easyJet“, bez „.com“ ze starší předlohy; okénka se doplní podle sousedních
    o=img.copy();g=np.median(img[262:300,1445:1580].reshape(-1,3),0)
    for (x0,x1),(y0,y1),yo,xo in((L,(120,352),239,351),(P,(352,590),465,346)):
        q=img[y0:y1,x0:x1].astype(int);f=q[...,0]-q[...,2]>14
        from scipy import ndimage as nd
        f=nd.binary_dilation(f,iterations=4);o[y0:y1,x0:x1][f]=g;w=img[yo-14:yo+14,xo-11:xo+12].copy()
        for k in range(60):
            x=int(round(xo+29.35*k))
            if x-11>x0 and x+12<x1 and f[yo-14-y0:yo+14-y0,x-11-x0:x+12-x0].mean()>.02:o[yo-14:yo+14,x-11:x+12]=w
    return o
def dvirka(img,m):                          # písmena na dvířkách příďového podvozku patří cizímu letadlu
    g,_=geo(m);V.rozmer(m)
    for n in np.unique(g['name']):
        if n.startswith(('NLGForewardDoor','NLGAftDoor')) and 'Inner' not in n or n in('lhngdoor','rhngdoor'):
            t=g['uv'][g['name']==n]
            for m_ in(t[:,:,1].mean(1)*V.H<HT/2,t[:,:,1].mean(1)*V.H>=HT/2):
                if not m_.any():continue
                u=t[m_].reshape(-1,2)*[W,V.H];a,b=np.floor(u.min(0)).astype(int),np.ceil(u.max(0)).astype(int);a=np.maximum(a,0)
                if b[1]-a[1]<120:q=img[a[1]:b[1],a[0]:b[0]];q[:]=np.median(q.reshape(-1,3),0)
    return img
if __name__=='__main__':
    m3='/home/claude/prg/public/m3/';L=FG+'a320/Models/Liveries/';Y=FG+'yv/Models/Liveries-800/'
    for n,f in dict(t_dlh=lambda:puvodni('a320',L+'PW-NEO/4k/DLH-fuselage.png'),t_wzz=lambda:stary('a320',m3+'a320-WZZ.webp',(198,0,126),True),t_ezy=lambda:stary('a320',m3+'a320-EZY.webp',(255,102,0)),t_wz1=lambda:delka(stary('a320',m3+'a320-WZZ.webp',(198,0,126),True),'a321'),t_tvs=lambda:puvodni('b738',Y+'TVS.png'),t_fdb=lambda:puvodni('b738',Y+'FDB.png')).items():
        Image.fromarray(f()).save(OUT+n+'.png')
    a=[Image.open(OUT+n+'.png').resize((1024,608)) for n in('t_dlh','t_wzz','t_ezy','t_wz1','t_tvs','t_fdb')];o=Image.new('RGB',(2056,1836))
    for i,x in enumerate(a):o.paste(x,(i%2*1032,i//2*614))
    o.save('/tmp/fg/n.jpg',quality=88)
