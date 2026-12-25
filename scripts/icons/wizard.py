"""The wizard's hat. It is the drawing that set the style of all icons."""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
S=1600; K=S/100
INK=(58,40,22); rng=np.random.default_rng(7)
def bez(p,n=60):
    out=[]; p=[np.array(q,float) for q in p]
    for i in range(0,len(p)-1,3):
        a,b,c,d=p[i:i+4]; t=np.linspace(0,1,n)[:,None]; u=1-t
        out.append(u**3*a+3*u*u*t*b+3*u*t*t*c+t**3*d)
    return np.vstack([o if i==0 else o[1:] for i,o in enumerate(out)])
def even(P,n):
    s=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]; q=np.linspace(0,s[-1],n)
    return np.c_[np.interp(q,s,P[:,0]),np.interp(q,s,P[:,1])]
# --- The subject on a grid of 100 by 100 ---
LEFT=even(bez([(30,65),(38,48),(36,24),(53,13),(64,6),(77,12),(83,28)]),300)
RIGHT=even(bez([(71,65),(67,51),(62,41),(63,32),(64,25),(74,22),(83,28)]),300)
BRIM=bez([(5,73),(13,61),(24,62),(33,60),(44,63),(58,63),(68,60),(78,61),(89,61),(95,72),(86,86),(66,88),(50,88),(32,88),(14,87),(5,73)])
def across(t,n=50,sag=6.5):
    i=t*299; a=np.array([np.interp(i,range(300),LEFT[:,k]) for k in(0,1)]); b=np.array([np.interp(i,range(300),RIGHT[:,k]) for k in(0,1)])
    u=np.linspace(0,1,n)[:,None]; w=np.hypot(*(b-a)); d=b-a; nrm=np.array([-d[1],d[0]])/(w+1e-6)
    return a+(b-a)*u+nrm*(4*u*(1-u))*sag*w/42
CONE=np.vstack([LEFT,RIGHT[::-1],across(0)[::-1]])
def star(cx,cy,R,r=.42,n=5,rot=-90):
    a=np.radians(rot+np.arange(n*2)*180/n); q=np.where(np.arange(n*2)%2==0,R,R*r); return np.c_[cx+q*np.cos(a),cy+q*np.sin(a)]
STAR=star(50.5,43,8.2,rot=-82); SPARK=[star(20,34,7,.2,4),star(88,48,5,.2,4),star(27,17,3.6,.2,4)]
def mask(): return Image.new('L',(S,S),0)
def poly(im,P,v=255): ImageDraw.Draw(im).polygon([tuple(p) for p in np.asarray(P)*K],fill=v)
def arr(im): return np.asarray(im,float)/255
def region(P): m=mask(); poly(m,P); return m
def ribbon(im,P,w,v=255):
    """A line with a width for every point."""
    P=np.asarray(P,float); d=np.gradient(P,axis=0); d/=np.hypot(*d.T)[:,None]+1e-9; n=np.c_[-d[:,1],d[:,0]]; w=np.broadcast_to(w,len(P))[:,None]/2
    poly(im,np.vstack([P+n*w,(P-n*w)[::-1]]),v)
    dr=ImageDraw.Draw(im)
    for q,r in ((P[0],w[0,0]),(P[-1],w[-1,0])): dr.ellipse([*( (q-r)*K),*((q+r)*K)],fill=v)
def blur(a,r): return arr(Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)))
def noise(scale,seed=1):
    g=np.random.default_rng(seed); n=max(2,int(S/scale)); im=Image.fromarray((g.random((n,n))*255).astype('uint8')).resize((S,S),Image.BICUBIC); return arr(im)
def rough(P,amp,seed,f=9):
    g=np.random.default_rng(seed); n=len(P); k=max(3,n//f); j=np.c_[np.interp(np.arange(n),np.linspace(0,n,k),g.normal(0,amp,k)),np.interp(np.arange(n),np.linspace(0,n,k),g.normal(0,amp,k))]; return P+j
def save(a,name,col=INK):
    out=np.zeros((S,S,4),'uint8'); out[...,:3]=col; out[...,3]=(np.clip(a,0,1)*255); Image.fromarray(out).resize((320,320),Image.LANCZOS).save(name,optimize=True)

# Woodcut: strong outlines, and cuts that become thinner towards the light
def draw(path):
    a=mask(); cone=region(CONE); brim=region(BRIM)
    # the brim: dark underside at the back, light edge, cuts that follow the round form
    ribbon(a,rough(BRIM,.12,1),1.9)
    lay=mask()
    for i,x in enumerate(np.linspace(-1,1,54)):
        shade=.35+.65*max(0,x*.75+.25)
        top=np.array([50+x*43,72-abs(x)**3*2+0]); bot=np.array([50+x*47,86-9*x*x*x*x-3*abs(x)])
        L=(.35+.6*shade)*(1 if i%2 else .72); P=bot+(top-bot)*np.linspace(0,L,14)[:,None]; P[:,0]+=np.linspace(0,1,14)*-x*2
        ribbon(lay,P,np.linspace(1.15*shade+.25,.05,14))
    lay=Image.fromarray((np.minimum(arr(lay),arr(brim))*255).astype('uint8')); a=Image.fromarray((np.maximum(arr(a),arr(lay))*255).astype('uint8'))
    # the cone
    A=arr(a)*(1-arr(cone)); c=mask()
    for i,t in enumerate(np.linspace(.02,.985,62)):
        P=rough(across(t,60),.05,i+50); w=np.linspace(0,1,60)
        dark=np.clip((w-(.42 if i%2 else .55)+.1*np.sin(t*9))*2.6,0,1); fold=np.exp(-((w-.2-.18*t)/.05)**2)*.55*(t<.75)
        W=np.clip(dark*1.02+fold,0,1.02)*(1.25-.35*t); W[W<.12]=0; ribbon(c,P,np.maximum(W,.001))
    # short cuts on the lit edge
    for i in range(6,285,7):
        p=LEFT[i]; q=across(i/299,30)[4+(i%3)]; ribbon(c,np.linspace(p,q,8),np.linspace(.75,.05,8))
    c=arr(c)*arr(cone); A=np.maximum(A,c); o=mask()
    ribbon(o,rough(LEFT,.1,3),np.linspace(1.7,1.2,300)); ribbon(o,rough(RIGHT,.1,4),np.linspace(2.9,1.6,300)); ribbon(o,across(0),2.2); A=np.maximum(A,arr(o))
    # band: solid black with cut-out lines
    b=mask(); poly(b,np.vstack([across(.012),across(.125)[::-1]])); w=mask()
    for t in (.035,.102): ribbon(w,across(t)[2:-2],.75)
    for k in range(4,48,4): ribbon(w,np.array([across(.05)[k],across(.088)[k+1]]),.7)
    A=np.maximum(A,arr(b)); A=np.where(arr(w)>.5,0,A)
    # star: light, on a dark ground of cuts
    s=mask(); poly(s,star(50.5,43,11.6,.52,rot=-82)); A=np.maximum(A,arr(s)); s=mask(); poly(s,STAR); A=A*(1-arr(s)); s=mask()
    for k in range(5):
        P=STAR[k*2]; q=np.array([50.5,43]); ribbon(s,np.linspace(q,P,6),np.linspace(.9,.1,6))
        poly(s,[q,P,STAR[(k*2+1)%10]])
    A=np.maximum(A,arr(s)*.999)
    s=mask()
    for z in SPARK: poly(s,z)
    A=np.maximum(A,arr(s))
    # worn wood: small gaps in the print
    n=noise(7,3)*.6+noise(22,4)*.4; A=A*(n>.2); save(np.clip((blur(A,1.6)-.38)/.24,0,1),path)

