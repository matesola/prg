import math
KX=111320*math.cos(math.radians(50.1008));KY=110540
def ll(x,y):return 14.26+x/KX,50.1008-y/KY
def bbox(x0,y0,x1,y1):
    a=ll(x0,y1);b=ll(x1,y0);return f"{a[0]:.8f},{a[1]:.8f},{b[0]:.8f},{b[1]:.8f}"
