# Nátěry Dash 8-400: čistý a Luxair z předlohy FGMEMBERS/Q400, SkyAlps namalovaný podle fotek 9H-SOP (jetphotos 12274591 a 12313399), bez kulatého znaku na kýlu
import sys;sys.path.insert(0,__file__.rsplit('/',2)[0]);import siroke_natery as N,numpy as np,os
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
M='/tmp/wb/Q400/Models/';HT,HK,W=N.HT,N.HK,N.W
def dira(q,prah=70):                             # pod kýlem a křídlem je předloha černá: dobarví se z okolí
    m=nd.binary_dilation(q.max(2)<prah,iterations=7);i=nd.distance_transform_edt(m,return_distances=False,return_indices=True);r=q[i[0],i[1]];f=nd.gaussian_filter(r,(9,9,0));r[m]=f[m];q[:]=r
def zaceli(o):dira(o[:HT,:190],205);dira(o[:HT,200:]);dira(o[HT:HT+HK,1920+90:2496]);dira(o[HT:HT+HK,2496+90:])
def napis(casti,f,vyska,sirka):                  # [(text, barva nahoře, barva dole)] -> RGBA nápis přesné velikosti
    F=ImageFont.truetype(f,300);w=int(sum(F.getlength(t) for t,*_ in casti))+60;m=Image.new('RGBA',(w,460));x=30
    for t,a,b in casti:
        l=Image.new('L',m.size);ImageDraw.Draw(l).text((x,20),t,font=F,fill=255);k=np.linspace(0,1,460)[:,None,None];g=np.broadcast_to(np.array(a)*(1-k)+np.array(b)*k,(460,w,3)).astype(np.uint8);m.paste(Image.fromarray(g),(0,0),l);x+=F.getlength(t)
    return m.crop(m.getbbox()).resize((sirka,vyska),Image.LANCZOS)
def poloz(o,n,x,y,X0=0,Y0=0,V=HT):               # levý bok převrácený svisle, pravý zrcadlově vodorovně (viz N.zr)
    for im,yy in((n.transpose(Image.FLIP_TOP_BOTTOM),y),(n.transpose(Image.FLIP_LEFT_RIGHT),V-y-n.size[1])):
        x0=X0 if yy==y else X0+(576 if V==HK else 0);q=np.asarray(im).astype(np.float32);a=q[...,3:]/255;s=o[Y0+yy:Y0+yy+q.shape[0],x0+x:x0+x+q.shape[1]];s[:]=s*(1-a)+q[...,:3]*a
FT='/usr/share/fonts/truetype/google-fonts/Poppins-BoldItalic.ttf';SV,SD,ST,TM,NOC=(156,206,34),(104,178,44),(24,128,56),(12,88,50),(8,42,34);SEDA=(52,60,58)
def skyalps(o):
    poloz(o,napis([('sky',SV,SD),('alps',ST,TM)],FT,172,700),560,146)
    poloz(o,napis([('sky',SD,ST),('alps',ST,TM),('.com',SEDA,SEDA)],FT,104,350),150,92,1920,HT,HK)
    y,x=np.mgrid[0:HT,0:W];k=abs(y-HT/2)/(HT/2);m=np.clip((x-(2585-95*k**1.5+130*np.clip(1-k/.22,0,1)))/3+.5,0,1)[...,None];stin=o[:HT]/235;c=np.array(NOC)*(1-.0*k[...,None]);o[:HT]=o[:HT]*(1-m)+c*np.clip(stin,.6,1.05)*m
    # kýl: světle zelená nahoře přechází do tmavé, u paty hřeben se smrky (vlastní kresba)
    t=np.linspace(0,1,HK);g=np.stack([np.interp(t,[0,.12,.45,.8,1],[(186,214,78)[i],(176,208,66)[i],(96,170,52)[i],(22,98,56)[i],NOC[i]]) for i in range(3)],1)[:,None,:];rng=np.random.default_rng(7)
    for X in(0,960):
        rng=np.random.default_rng(7);S=Image.new('L',(960,HK));d=ImageDraw.Draw(S);x=-20
        while x<980:
            h=rng.uniform(70,210)*(1-.25*abs(x-560)/560);w=h*.3;y0=HK-rng.uniform(40,90)
            for i in range(5):a=i/5;d.polygon([(x,y0-h*(1-a*.72)),(x-w*(.25+.16*i),y0-h*(.62-a*.62)),(x+w*(.25+.16*i),y0-h*(.62-a*.62))],fill=255)
            d.rectangle((x-w,y0-h*.12,x+w,HK),fill=255);x+=rng.uniform(26,58)
        s=np.asarray(S).astype(np.float32)[...,None]/255;q=o[HT:HT+HK,X:X+960];st=np.clip(q/232,.0,1.04);tm=q.max(2,keepdims=True)<60;c=g*(1-s*.82)+np.array(NOC)*s*.82;q[:]=np.where(tm,q,c*st)
if __name__=='__main__':
    os.makedirs('/tmp/wb/o',exist_ok=True)
    for a,f in(('cisty','Q400_Paintkit.png'),('LGL','Liveries/luxair2.png'),('SWU','Q400_Paintkit.png')):
        o=N.pec('DH4',{'*':M+f});zaceli(o) if a!='LGL' else None
        if a=='SWU':skyalps(o)
        np.save(f'/tmp/wb/o/DH4-{a}.npy',np.clip(o,0,255).astype(np.uint8));N._t.clear();print('DH4',a,flush=True)
