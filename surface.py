import numpy as np
from PIL import Image,ImageDraw
np.random.seed(13)
N=1024
def noise(s):
 return np.asarray(Image.fromarray(np.random.randn(s,s).astype('f')).resize((N,N),Image.Resampling.BICUBIC))
def save(a,name):
 Image.fromarray(np.clip(a,0,255).astype('uint8')).save(name+'.webp',quality=91)
def rgb(a):return a[:,:,None]
n=noise(7)+noise(17)*.45+noise(38)*.19+noise(120)*.074
grain=noise(N)*16+noise(143)*6+noise(32)*7
save(np.select([rgb(n<-.74),rgb(n>.58)],[[54,52,45],[114,85,60]],default=[112,119,85])+rgb(grain),'camo')
save(np.stack([grain*0+255,grain+182,grain+120],2),'orm')
save(rgb(185+noise(8)*13+grain*1.86)*[1,.99,.968],'stone')
N=2048
x,z=np.meshgrid(np.linspace(-6.3,6.3,N),np.linspace(-6.1,6.1,N))
n=noise(10)+.6*noise(34)+noise(106)*.36+noise(293)*.3
g=noise(N)*17+noise(555)*6
r=np.abs(np.abs(x+.25)-1.47)+n*.043
mud=np.clip((.5-r)*4,0,1)
track=(np.cos(z*36)>.12)*(r<.32)
a=rgb(64+g+n*8)*[.89,.96,1]+rgb(mud*(1-.57*track))*[39,20,4]
mark=((abs(x-2.85)<.067)|(abs(x+3.32)<.064)|((abs(x+.1)<.079)&(z%3<1.46)))&(n+g*.057>-.78)
a+=rgb(mark)*[105,97,75]
cr=Image.new('L',(N,N));d=ImageDraw.Draw(cr)
def crack(x,y,ang,w):
 for i in range(26):
  t=ang+np.random.randn()*.64
  u=x+np.sin(t)*11;v=y+np.cos(t)*11
  d.line((x,y,u,v),255,int(w))
  if w>1 and np.random.rand()<.061:crack(u,v,t+1,w-1)
  x,y=u,v
for _ in range(98):crack(*np.random.rand(2)*N,np.random.rand()*6.28,3)
c=np.asarray(cr)/255
save(a*rgb(1-.7*c),'road')
save(255*np.clip(.47+.22*n+.28*mud+.003*g,.17,1),'wet')
dy,dx=np.gradient(.002*g+.32*n-.75*c-.13*track)
save(np.stack([128-270*dx,128+270*dy,255+0*dx],2),'norm')
