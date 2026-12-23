"""Ajusta uma música nova ao vídeo: acha as batidas, a entrada da banda e a última nota, corta e emenda no tempo forte.
Uso: python3 trilha.py H receber-jazz-quente 14.4 71
     (build/musica/H.mp3 vira trilha/receber-jazz-quente.mp3, com a banda entrando em 14,4 s e a última nota perto de 71 s)
     python3 trilha.py H            só mostra o mapa: andamento, onde a música muda e onde acaba
A ordem é: a voz primeiro (python3 tomada.py NN), depois a música nos tempos dela, e por fim a imagem no tempo das duas."""
import os,subprocess,sys,numpy as np
A=os.path.dirname(os.path.abspath(__file__)); SR=48000; sr=22050; H=256; fr=sr/H
def le(f,s,c): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac',str(c),'-ar',str(s),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
arq=f'{A}/build/musica/{sys.argv[1]}.mp3'; y=le(arq,sr,1); X=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(np.pad(y,(0,2048)),2048)[::H]*np.hanning(2048),axis=1)); q=np.fft.rfftfreq(2048,1/sr)
o=np.maximum(0,np.diff(np.log1p(X*20),axis=0)).sum(1); o=np.maximum(0,o-np.convolve(o,np.ones(87)/87,'same')); T=len(o)
# batidas: andamento entre 88 e 180, depois programação dinâmica
p=max(((o[(f+np.arange(int((T-f)/(60/b*fr))-1)*60/b*fr).astype(int)].mean()*(1-.12*abs(np.log2(b/135))),b) for b in np.arange(88,180,.25) for f in np.linspace(0,60/b*fr,14,endpoint=False)))[1]; P=60/p*fr
C=np.zeros(T); B=np.full(T,-1)
for t in range(T):
    r=np.arange(int(t-1.25*P),int(t-.75*P))
    if r[0]<0: C[t]=o[t]; continue
    v=C[r]-400*np.log((t-r)/P)**2; B[t]=r[v.argmax()]; C[t]=o[t]+v.max()
t=int(T-P+np.argmax(C[int(T-P):])); bt=[]
while t>=0: bt.append(t); t=B[t]
bt=np.array(bt[::-1]); seg=bt/fr
ed=np.geomspace(60,10500,13); E=np.stack([np.log(X[:,(q>=a)&(q<b)].mean(1)+1e-4) for a,b in zip(ed,ed[1:])],1); n=(np.round(12*np.log2(np.maximum(q,1)/440))%12).astype(int); W=(q>60)&(q<2200); cr=np.stack([X[:,W&(n==k)].sum(1) for k in range(12)],1); cr/=np.linalg.norm(cr,axis=1,keepdims=True)+1e-9
M=lambda F:np.array([F[a:b].mean(0) for a,b in zip(bt,bt[1:])]); Eb,Cb=M(E),M(cr); nb=len(Eb)
nov=np.array([0]*8+[np.linalg.norm(Eb[i:i+8].mean(0)-Eb[i-8:i].mean(0))*np.sign(Eb[i:i+8].mean()-Eb[i-8:i].mean()) for i in range(8,nb-7)]+[0]*7)
ent=max((i for i in range(8,nb) if 8<seg[i]<32),key=lambda i:nov[i]); e=np.sqrt(np.convolve(y**2,np.ones(1100)/1100,'same'))[::H]; vivo=np.nonzero(e>.25*np.percentile(e,90))[0][-1]; ult=max((i for i in range(len(bt)) if vivo-2.6*fr<bt[i]<=vivo+.1*fr),key=lambda i:o[max(0,bt[i]-3):bt[i]+4].max())
print(f'andamento {60/np.median(np.diff(seg)):.0f}, {len(y)/sr:.1f} s; a banda entra em {seg[ent]:.2f}; última nota em {seg[ult]:.2f}; mudanças:',' '.join(f'{seg[i]:.1f}({nov[i]:+.1f})' for i in range(8,nb-7) if abs(nov[i])>1.5 and abs(nov[i])==abs(nov[max(0,i-5):i+6]).max()))
if len(sys.argv)<5: sys.exit()
nome,banda,fim=sys.argv[2],float(sys.argv[3]),float(sys.argv[4]); D=np.median(np.diff(seg)); comp=4
def custo(i,j): # sai na batida i e segue na j: o que tocava antes de i tem de combinar com o que vinha antes de j, e o depois também
    k=range(-4,4); g=[(a,b) for a,b in ((i+x,j+x) for x in k) if 0<=a<nb and 0<=b<nb]; return np.mean([1-Cb[a]@Cb[b]+.12*np.linalg.norm(Eb[a]-Eb[b]) for a,b in g])
def salta(lo,hi,r): # melhor batida para pular r batidas (negativo: volta e repete)
    return min(((custo(i,i+r),i,i+r) for i in range(lo,hi) if 0<=i+r<nb),default=(9,0,0))
r1=int(round((seg[ent]-banda)/D/comp))*comp; partes=[]; ini=0
if r1: c,i,j=salta(4,ent-r1-3,r1); partes.append((ini,i)); ini=j; print(f'corta {r1/comp:.0f} compassos em {seg[i]:.1f} s (diferença {c:.2f})')
dif=fim-(seg[ult]-r1*D); r2=-int(round(dif/D/comp))*comp
while r2: # estica ou encurta depois da entrada, em saltos de até 8 compassos
    r=int(np.sign(r2))*min(abs(r2),32); c,i,j=salta(max(ini,ent)+12+max(0,-r)-(0 if r<0 else 8),ult-10-max(0,r),r); partes.append((ini,i)); ini=j; r2-=r; print(f'{"repete" if r<0 else "corta"} {abs(r)/comp:.0f} compassos em {seg[i]:.1f} s (diferença {c:.2f})')
partes.append((ini,None)); z=le(arq,SR,2).reshape(-1,2); f=int(.05*SR); s=np.zeros((0,2)); onde={}
for a,b in partes:
    x=z[int((seg[a] if a else 0)*SR)-(f//2 if a else 0):(int(seg[b]*SR)+f//2) if b else None].copy(); base=len(s)-(f if len(s) else 0)
    for nome_,m in (('banda',ent),('fim',ult)):
        if a<=m and (b is None or m<b): onde[nome_]=(base/SR+(f/2/SR if a else 0)+seg[m]-(seg[a] if a else 0))
    if len(s): k=np.linspace(0,np.pi/2,f)[:,None]; s[-f:]=s[-f:]*np.cos(k)+x[:f]*np.sin(k); x=x[f:]
    s=np.vstack([s,x])
d=onde['banda']-banda; s=s[int(d*SR):] if d>0 else np.vstack([np.zeros((int(-d*SR),2)),s]); q0=int(.03*SR); s[:q0]*=np.linspace(0,1,q0)[:,None]
raw=s.astype(np.float32).tobytes(); L=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','ebur128=framelog=quiet','-f','null','-'],input=raw,capture_output=True).stderr.decode(); lu=float(L.split('I:')[-1].split('LUFS')[0])
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af',f'volume={-14.5-lu}dB,alimiter=limit=0.84:attack=3:release=60:level=0','-ar','48000','-b:a','192k',f'{A}/trilha/{nome}.mp3'],input=raw,check=True)
print(f'trilha/{nome}.mp3: {len(s)/SR:.2f} s, banda em {onde["banda"]-d:.2f}, última nota em {onde["fim"]-d:.2f}')
