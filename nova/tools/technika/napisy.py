# Doplní do atlasu nápisy a drobné vzory. Žádná loga: jen jména a čísla, která jsou na fotkách vozů z Ruzyně čitelná jako text.
from PIL import Image,ImageDraw,ImageFont
O='/tmp/gse/out/';F='/usr/share/fonts/opentype/inter/';a=Image.open(O+'atlas0.png');X,Y=512,1024;MODRA=(20,63,148);d=ImageDraw.Draw(a);d.rectangle((X,Y,X+1023,Y+511),fill=(255,255,255,0))
def text(x,y,w,h,s,barva,font='Inter-Bold.otf',bg=None,vyska=.8,zarov='c'):
    t=Image.new('RGBA',(w*4,h*4),(*barva,0) if bg is None else (*bg,255));q=ImageDraw.Draw(t);R=s.split('\n');n=1000
    while True:
        f=ImageFont.truetype(F+font,n);B=[q.textbbox((0,0),r,font=f) for r in R]
        if max(b[2]-b[0] for b in B)<=w*4-12 and n*len(R)*1.04<=h*4/vyska*1.0:break
        n-=4
    for i,(r,b) in enumerate(zip(R,B)):
        cy=h*4*(i+.5)/len(R);x0=(w*4-(b[2]-b[0]))/2-b[0] if zarov=='c' else 6-b[0];q.text((x0,cy-(b[1]+b[3])/2),r,font=f,fill=(*barva,255))
    a.paste(t.resize((w,h),Image.LANCZOS),(X+x,Y+y))
text(0,0,400,64,'Prague Airport',MODRA,'Inter-BoldItalic.otf');text(400,0,300,64,'cobus 3000',(58,60,62),'Inter-ExtraBoldItalic.otf');text(700,0,300,64,'cobus 3000',(196,198,200),'Inter-ExtraBoldItalic.otf')
text(0,64,260,48,'DOUGLAS',(24,25,27),'Inter-ExtraBold.otf');text(260,64,120,48,'1208',(24,25,27));text(390,64,110,48,'420',(250,250,250))
text(0,112,380,110,'CZECH AIRLINES\nHANDLING',(16,44,116),'Inter-ExtraBold.otf',zarov='l')
text(512,64,440,64,'59  LETIŠTĚ',(255,168,40),'Inter-Medium.otf',bg=(9,9,10),vyska=1.1);text(512,128,260,60,'HASIČI',(248,248,248),'Inter-ExtraBold.otf');text(512,188,380,56,'LETIŠTĚ PRAHA',(248,248,248))
text(512,250,360,110,'Welcome to\nPrague Airport',MODRA,'Inter-MediumItalic.otf',zarov='l');text(900,160,120,40,'TAXI',(20,20,20),'Inter-ExtraBold.otf',bg=(246,196,36))
def pruhy(x,y,w,h,c1,c2,k):
    t=Image.new('RGBA',(w*4,h*4),(*c1,255));q=ImageDraw.Draw(t);s=k*4
    for i in range(-h*4,w*4+h*4,2*s):q.polygon([(i,0),(i+s,0),(i+s-h*4,h*4),(i-h*4,h*4)],fill=(*c2,255))
    a.paste(t.resize((w,h),Image.LANCZOS),(X+x,Y+y))
pruhy(0,240,500,40,(238,190,20),(22,22,23),26);pruhy(0,284,500,40,(240,240,238),(206,26,24),32)
d.rectangle((X+900,Y+128,X+1010,Y+153),fill=(244,244,242,255));d.rectangle((X+900,Y+128,X+908,Y+153),fill=(28,60,170,255))
for i in range(16):d.rectangle((X,Y+330+i*8,X+127,Y+337+i*8),fill=(34,36,38,255));d.rectangle((X,Y+334+i*8,X+127,Y+337+i*8),fill=(92,96,98,255))
for i in range(8):
    for j in range(8):d.ellipse((X+140+i*16+2,Y+330+j*16+2,X+140+i*16+13,Y+330+j*16+13),fill=(16,17,18,255))
# catering: jméno firmy obyčejným písmem (ne její logo) a šachovnice; cisterna: tabulka a pruh oblohy s mraky
text(512,368,300,92,'dnata',(28,92,178),'Inter-Medium.otf',vyska=1.0);d=ImageDraw.Draw(a);d.rectangle((X+820,Y+368,X+907,Y+455),fill=(240,240,238,255))
for i in range(4):
    for j in range(4):
        if (i+j)%2==0:d.rectangle((X+820+i*22,Y+368+j*22,X+841+i*22,Y+389+j*22),fill=(196,24,30,255))
text(920,368,100,36,'JET A-1',(246,246,246),'Inter-ExtraBold.otf',bg=(18,19,21),vyska=1.3)
import numpy as np;g=np.random.default_rng(7);w_,h_=508*3,44*3;yy,xx=np.mgrid[:h_,:w_];pole=np.zeros((h_,w_))
for i in range(46):
    cx,cy,sx=g.uniform(0,w_),h_*(.28+.55*g.random()),g.uniform(36,92)
    for q in range(6):pole=np.maximum(pole,np.exp(-(((xx-cx-g.normal(0,sx*.5))/(sx*.42))**2+((yy-cy+abs(g.normal(0,6)))/(sx*.13))**2)))
t=np.clip((pole-.35)/.4,0,1)[...,None]*.72;mod=np.array([38,146,196])*(1-.12*(yy/h_))[...,None];nebe=Image.fromarray(np.clip(mod*(1-t)+np.array([214,232,238])*t,0,255).astype('u1')).resize((508,44),Image.LANCZOS).convert('RGBA');a.paste(nebe,(X,Y+466))
a.save(O+'atlas.png');b=a.copy()
# průhledné díry dostanou barvu okolí, ať na hranách nesvítí bílý lem
a.save(O+'technika.webp',quality=86,alpha_quality=90,method=6,exact=True);import os;print(os.path.getsize(O+'technika.webp'))
