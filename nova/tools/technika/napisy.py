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
a.save(O+'atlas.png');b=a.copy()
# průhledné díry dostanou barvu okolí, ať na hranách nesvítí bílý lem
a.save(O+'technika.webp',quality=86,alpha_quality=90,method=6,exact=True);import os;print(os.path.getsize(O+'technika.webp'))
