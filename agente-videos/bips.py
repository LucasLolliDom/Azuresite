"""Põe os bips do leitor nas trilhas: abrem sozinhos, seguem baixinho com a banda, um toca na parada e outro fecha."""
import os,subprocess,numpy as np
SR=48000; A=os.path.dirname(os.path.abspath(__file__)); R=A+'/trilha/'; M=A+'/build/musica/'
def le(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float).copy()
b=le(M+'A.mp3')[int(.0*SR):int(.42*SR)].mean(1); k=np.argmax(np.abs(b)>.02); b=b[max(0,k-40):]; b*=np.minimum(1,(len(b)-np.arange(len(b)))/(.12*SR)); b/=np.abs(b).max()
S=np.abs(np.fft.rfft(b*np.hanning(len(b)),8*len(b))); fq=np.arange(len(S))*SR/(8*len(b)); f0=fq[np.argmax(S*((fq>2000)&(fq<6000)))]; print('bip',round(f0),'Hz, dura',round(len(b)/SR,2))
NOM='C C# D Eb E F F# G Ab A Bb B'.split(); MA=np.array([6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88])
def tom(y):
    m=y.mean(1)[::4]; n=16384; h=np.zeros(12); fr=np.fft.rfftfreq(n,4/SR); ok=(fr>80)&(fr<2000); pc=np.round(12*np.log2(fr[ok]/261.63)).astype(int)%12
    for i in range(0,len(m)-n,n): h+=np.bincount(pc,np.abs(np.fft.rfft(m[i:i+n]*np.hanning(n)))[ok],12)
    return int(np.argmax([np.corrcoef(np.roll(MA,q),h)[0,1] for q in range(12)]))
#            bpm, batidas entre bips, bips sozinhos, estouro (s no original), mudo (s no original)
C={'C':('gs1-jazz',150,2,6,25.6,(22.4,24.0)),'D':('gs1-rock',140,2,4,27.43,None),'E':('gs1-classica',120,2,4,28.0,None)}
# o jazz segue o roteiro: calmaria curta (6 compassos), a banda volta para os ganhos (12) e fecha. Compassos do original, emendados no tempo forte
FORMA={'C':(1.6,[(0,34),(44,52),(24,32),(48,99)])}
def monta(y,c,partes):
    r=int(.09*SR); o=np.zeros((0,2))
    for a,z in partes:
        i=int(round(a*c*SR)); s=y[i:min(len(y),int(round(z*c*SR))+r)].copy() # sobra um rabicho, que some por baixo da parte seguinte
        if len(o): s[:240]*=np.linspace(0,1,240)[:,None]; cauda=o[-r:]*np.linspace(1,0,r)[:,None]**1.5; o=o[:-r]; s[:r]+=cauda
        o=np.vstack([o,s])
    return o
for k,(nome,bpm,p,n0,dro,mudo) in C.items():
    y=le(M+k+'.mp3'); q=60/bpm; t0=tom(y); op=[(261.63*2**(((t0+g)%12)/12+o_),(t0+g)%12) for g in (0,4,7) for o_ in (2,3,4)]; f,alvo=min(op,key=lambda z:abs(np.log2(z[0]/f0))); r=f/f0; x=np.interp(np.arange(0,len(b)-1,r),np.arange(len(b)),b)
    y/=np.sqrt((y[int(5*SR):int(20*SR)]**2).mean())/.09
    if k in FORMA: y=monta(y,*FORMA[k])
    if mudo: a,z=[int(v*SR) for v in mudo]; e=np.ones(len(y)); e[a:z]=0; w=int(.35*SR); e[a:a+w]=np.linspace(1,0,w)**2; w=int(.02*SR); e[z-w:z]=np.linspace(0,1,w); y*=e[:,None]
    e=np.ones(len(y)); d=int((dro-.03)*SR); e[:d]={'C':.95,'D':.68,'E':.95}[k]; y*=e[:,None]
    lead=n0*p*q; o=np.zeros((int(lead*SR)+len(y),2)); o[int(lead*SR):]+=y
    def bip(t,g):
        i=int(t*SR); s=x[:max(0,len(o)-i)]; o[i:i+len(s)]+=s[:,None]*g
    G=1.9 if k=='C' else 1 # no vídeo 05 a abertura é só o bip: ele precisa aparecer
    for i in range(n0): bip(i*p*q,.26*G)
    for i in range(8): bip(lead+i*p*q,.26*(.55-.045*i))
    bip(lead+dro-2+.28,.3*G**.6)
    v=np.sqrt((y**2).mean(1)); fim=lead+(np.nonzero(np.convolve(v,np.ones(2400)/2400,'same')>.012)[0][-1])/SR; o=o[:int((fim+1.5)*SR)] if len(o)>int((fim+1.5)*SR) else np.vstack([o,np.zeros((int((fim+1.5)*SR)-len(o),2))]); bip(fim+.35,.2*G)
    raw=o.astype(np.float32).tobytes(); L=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','ebur128=framelog=quiet','-f','null','-'],input=raw,capture_output=True).stderr.decode(); lu=float(L.split('I:')[-1].split('LUFS')[0]); 
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af',f'volume={-14.5-lu}dB,alimiter=limit=0.84:attack=3:release=60:level=0','-ar','48000','-b:a','192k',R+nome+'.mp3'],input=raw,check=True)
    print(nome,round(len(o)/SR,1),'s, tom',NOM[t0],', bip',NOM[alvo],round(f),'Hz, estouro em',round(lead+dro,2),'s, último bip em',round(fim+.35,2))
