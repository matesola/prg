# Malba širokotrupých a regionálních typů, pokračování malba.py (spouští se odtamtud). Výsledek jde do nova/src/natery_mal_si.js.
import sys
M=sys.modules['__main__'];Arch,mek,moc,hx,np,Image,L_=M.Arch,M.mek,M.moc,M.hx,M.np,M.Image,M.L_
SI={}
def nater(k):
    def d(f):SI[k]=f;return f
    return d
def si(v,cisty=None,rig=None):return Arch('si',cisty or f'si-{v}-cisty',rig or 'si-'+v,3072,896,640,960)
def gondoly(s,c,zn=1.):                            # kryty motorů
    o=s.a[896:1536,1920:3072];l=np.clip(s.l[896:1536,1920:3072],0,1);o[:]=hx(c)*l
def konce(s,c):o=s.a[1536:1792];o[:]=hx(c)*np.clip(s.l[1536:1792],0,1)
def zrc(r,H=896):return [r[0],H-r[3],r[2],H-r[1]]
def reg(s,od,v,c,vys=.42,dl=2.3):                  # obdélník imatrikulace v metrech
    px=s.W/s.L;th=np.arccos(np.clip(v/s.R,-1,1));y=s.HT/2-th*(s.HT/2-4)/np.pi;h=vys*(s.HT/2-4)/np.pi/s.R;r=[round(od*px,1),round(y-h/2,1),round((od+dl)*px,1),round(y+h/2,1)];return r,zrc(r,s.HT),c
@nater('789-NOS')
def _():
    s=si('789');B,C='#86bfe9','#d8232e';h=lambda S:-.35-.5*np.clip(1-S/7,0,1)+2.6*np.clip((S-36)/20,0,1)**1.9
    s.vrstva(lambda S,V,b:(mek(V-h(S),.5),hx(B)),'t');s.vse(B,'k')
    s.vrstva(lambda S,V,b:(mek(.03+.10*np.clip((S-34)/14,0,1)*np.clip((60-S)/8,0,1)-abs(V-(-.1+3.4*moc((S-33)/22,1.9))))*(S>33.5),hx(C)),'t')
    s.text([('neos',C)],8.6,1.35,1.85,M.MON(800),obr=6,sirka=6.6);gondoly(s,'#e9ecef');return s,reg(s,45.2,1.75,'#33475c')
def starlux(v):
    s=si(v);k=s.L/65.4;Z,T,S_='#b0863c','#8a5f2a','#2e3138';a,b,y0,y1=s.fin;h=lambda S:-1.35+1.15*np.sin(np.clip((S/k-3)/34,0,1)*np.pi)**1.2*(S/k<20)+1.15*np.clip(1-abs(S/k-20)/17,0,1)**1.1*(S/k>=20)*1.-.55*np.clip((S/k-34)/10,0,1)+3.0*moc((S/k-44)/20,1.8)
    s.vrstva(lambda S,V,b_:(mek(h(S)-V),hx(Z)),'t');s.vrstva(lambda S,V,b_:(mek(h(S)-.62*np.clip(np.minimum(S/k-4,62-S/k)/10,0,1)-.10-V),np.full(3,246.)),'t');s.vrstva(lambda S,V,b_:(mek(h(S)-.62*np.clip(np.minimum(S/k-4,62-S/k)/10,0,1)-.34-V),hx(S_)),'t')
    def ky(S,V,b_,y,c=Z):x=(S-a)/(b-a);u=(V-y0)/(y1-y0);q=x-.53-.46*(u-.3);return mek((.085-abs(q))*(b-a))*mek((.062-abs(u-y))*(y1-y0))
    s.vrstva(lambda S,V,b_:(ky(S,V,b_,.68),hx(T)),'k');s.vrstva(lambda S,V,b_:(ky(S,V,b_,.50),hx(Z)),'k');s.vrstva(lambda S,V,b_:(mek((S-(b-6.6))*.55-(V-y0)*1.0+.2),hx(Z)),'k')
    s.text([('STARLUX','#34363c')],11.6*k,1.75,1.35,M.ROB(600),obr=5,sirka=13.2*k);gondoly(s,S_);konce(s,S_);return s,reg(s,46.5*k,1.9,'#34363c')
SI['359-SJX']=lambda:starlux('359');SI['35K-SJX']=lambda:starlux('35K')
@nater('333-VJC')
def _():
    s=si('333');C,Z='#c8141e','#f2b233';a,b,y0,y1=s.fin;s.vse(C,'k')
    s.vrstva(lambda S,V,bk:(mek((S-27.5)-1.6*np.sin(V*.9)-.9*(V+3)*.6,.1),hx(C)),'t')
    for i in range(7):                            # zlaté prameny na přechodu červené a bílé a v patě kýlu
        s.vrstva(lambda S,V,bk,i=i:(mek((.07+.05*(i%3))*np.clip((S-20)/5,0,1)*np.clip((37-S)/6,0,1)-abs(V-(-1.5+.52*i+.75*np.sin((S-21)/5.2+i*.55)))),hx(Z) if i%2 else hx('#e2761f')),'t');s.vrstva(lambda S,V,bk,i=i:(mek(.10-abs((V-y0)*.62-(b-S)*.86+1.2+i*.62))*(V-y0<5.5-i*.35),hx(Z)),'k')
    s.text([('VietJetAir.com','#ffffff')],38.2,1.35,.95,M.SANI,obr=3,sirka=11.5);gondoly(s,C);konce(s,C);return s,reg(s,52.3,.2,'#ffffff')
def nakl777(n=None,c='#1e2a4a'):                   # 777F: bez okének, jen přední dveře, vlevo vzadu velká nákladní vrata (poloha vrat je odhad podle fotek)
    s=si('77F','si-772-cisty','si-772');h=448
    for x0,x1 in((770,870),(1690,1850),(2310,2420)):
        for y0,y1 in((150,335),(561,746)):
            o=s.a[y0:y1,x0:x1];t=np.linspace(0,1,y1-y0)[:,None,None];o[:]=s.a[y0-3,x0:x1].max(0)*(1-t)+s.a[y1+2,x0:x1].max(0)*t
    for y0,y1 in((215,290),(606,681)):
        o=s.a[y0:y1,400:2400];l=o.mean(2);o[(l>120)]=252
    s.l=np.clip(s.a.mean(2,keepdims=True)/240,0,1.03)
    def vrata(S,V,b):
        w,y=3.72/2,np.arcsin(np.clip(V/s.R,-1,1))*s.R;d=np.maximum(abs(S-45.6)-w,abs(y-.55)-1.55);return mek(.045-abs(d+.03))*(b<0),np.full(3,120.)
    s.vrstva(vrata,'t')
    if n:s.text([(n,c)],8.2,1.05,1.75,M.SAN);
    return s,reg(s,50.6,1.55,'#23262c',.5,2.6)
SI['77F-cisty']=lambda:nakl777();SI['77F-HLF']=lambda:nakl777('CENTRAL AIRLINES')
@nater('77F-QTR')
def _():
    s,r=nakl777('QATAR','#5c0632');z=np.asarray(Image.open(L_+'si-77W-QTR.webp').convert('RGB')).astype(float);s.a[896:1536,:1920]=z[896:1536,:1920];s.text([('CARGO','#5c0632')],16.5,.62,1.55,M.SAN);gondoly(s,'#d9dadc');return s,r
@nater('77F-THY')
def _():
    s,r=nakl777('TURKISH CARGO','#004a96');z=np.asarray(Image.open(L_+'si-77W-THY.webp').convert('RGB')).astype(float);s.a[896:1536,:1920]=z[896:1536,:1920];return s,r
@nater('ej-190-ASL')                               # Air Serbia: kýl z ATR 72 (předloha FlightGear)
def _():
    s=Arch('ej','ej-190-cisty','ej-190');z=Image.open(L_+'si-AT7-ASL.webp').convert('RGB')
    for x in(0,640):q=np.asarray(z.crop((x//640*960+60,896,x//640*960+955,1530)).resize((640,512),Image.LANCZOS)).astype(float);s.a[704:1216,x:x+640]=q
    s.text([('Air','#041e50'),('SERBIA','#041e50')],6.2,.78,.95*1.0,M.SANI,obr=3);return s,M.N['_rej']
# ---- regionální typy
def pwf(v,od,vys,vv,sir,rg):                       # Private Wings: bílý trup, tmavě modré břicho stoupající k zádi (D-COCA, D-CLAY)
    s=si(v);C='#1b2747';L=s.L
    def f(S,V,b):u=S/L;h=-.60*s.R-.50*s.R*np.clip(1-u/.28,0,1)+1.05*s.R*moc((u-.66)/.34,1.5);return mek(h-V,.02),hx(C)
    s.vrstva(f,'t');s.text([('PRIVATE WINGS',C)],od,vys,vv,M.SANI,obr=2,sirka=sir);return s,C,rg
@nater('B19-PWF')
def _():
    s,C,r=pwf('B19',5.1,.34,.72,3.05,0);o=s.a[896:1536,1920:];o[:]=hx(C)*np.clip(s.l[896:1536,1920:],0,1);return s,reg(s,11.15,.42,C,.28,1.25)
@nater('D38-PWF')
def _():
    s,C,r=pwf('D38',4.9,.36,-.10,2.9,0);return s,reg(s,15.6,.55,C,.42,1.7)
@nater('CR9-SAS')
def _():
    s=si('CR9');B='#0b2a8f';s.vse('#e4e6e9','t');z=Image.open(L_+'a320-SAS.webp').convert('RGB')
    s.vse('#0c2b86','k');a,b,y0,y1=s.fin
    s.vrstva(lambda S,V,bk:(mek((S-(s.L-5.6))-(1.4-V)*.5)*(V>-.2),hx('#0c2b86')),'t')
    f=M.pismo(M.G+'ofl/montserrat/Montserrat-Italic[wght].ttf',150,[800]);from PIL import ImageDraw
    for i,x in((0,0),(1,960)):
        l=Image.new('L',(960,640));ImageDraw.Draw(l).text((500,330),'SAS',font=f,fill=255,anchor='mm');l=l if not i else Image.fromarray(np.asarray(Image.new('L',(960,640)).copy()))
        if i:l=Image.new('L',(960,640));t=Image.new('L',(420,200));ImageDraw.Draw(t).text((210,100),'SAS',font=f,fill=255,anchor='mm');l.paste(t.transpose(Image.FLIP_LEFT_RIGHT),(290,230))
        q=np.asarray(l).astype(float)[...,None]/255;o=s.a[896:1536,x:x+960];o[:]=o*(1-q)+246*q
    s.text([('Scandinavian','#9aa0a8')],6.3,.62,.72,M.MON(600));gondoly(s,'#c8202c');return s,reg(s,22.4,-.12,'#4a4f57',.34,1.5)
