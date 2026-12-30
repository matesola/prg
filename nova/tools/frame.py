# Osa prstu C: u míří od severozápadního čela k Terminálu 2, w kolmo na jihozápad. Nová stání 17 až 20 leží na straně −w.
import numpy as np,cv2,math
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
A=math.radians(34.8);U=(math.cos(A),math.sin(A));W=(-math.sin(A),math.cos(A));O=(158.0,-683.0)
NEAR=(0,-840,480,-440);TERM=(-100,-1240,900,-240);FAR=(-3000,-3000,3000,2400);PRSTD=(220,-540,600,-210);PRIJ=(420,-645,710,-405);PARK=(450,-695,790,-405)
# Server ČÚZK dorovnává výřez na čtvercové body v Mercatoru: na šířku vrátí o 0,7 % víc, než se žádá.
ASP=111320*math.cos(math.radians(50.1008))/(110540*math.cos(math.radians(50.1075)))
def world(u,w):return O[0]+u*U[0]+w*W[0],O[1]+u*U[1]+w*W[1]
def uw(x,y):return (x-O[0])*U[0]+(y-O[1])*U[1],(x-O[0])*W[0]+(y-O[1])*W[1]
def rect(img,box,u0,u1,w0,w1,res,interp=cv2.INTER_CUBIC):
    x0,y0,x1,y1=box;H,Wd=img.shape[:2];nu=int(round((u1-u0)/res));nw=int(round((w1-w0)/res))
    uu,ww=np.meshgrid(u0+(np.arange(nu)+.5)*res,w0+(np.arange(nw)+.5)*res);x,y=world(uu,ww)
    return cv2.remap(img,(((x-(x0+x1)/2)/(x1-x0)/ASP+.5)*Wd-.5).astype(np.float32),((y-y0)/(y1-y0)*H-.5).astype(np.float32),interp,borderMode=cv2.BORDER_REPLICATE)
load=lambda p:np.array(Image.open(p))

