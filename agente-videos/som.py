"""Junta voz, trilha e efeitos, grava a legenda .srt e fecha o mp4. Uso: python3 som.py 01-reajuste-de-precos [saida.mp4]
Os efeitos (clique, tecla, pop...) são sintetizados aqui: custo zero e nenhum direito de terceiros."""
import json, os, subprocess, sys, wave, numpy as np
A=os.path.dirname(os.path.abspath(__file__)); id=sys.argv[1]; SR=48000; rng=np.random.default_rng(7)
M=json.load(open(f'{A}/build/{id}.json')); R=json.load(open(f'{A}/roteiros/{id}.json')); N=int(M['dur']*SR)
def le(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).copy()
t=lambda d:np.arange(int(d*SR))/SR
env=lambda x,a,d:np.minimum(1,x/a)*np.exp(-x/d)
def ruido(d,lo,hi):
    n=int(d*SR); F=np.fft.rfft(rng.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR); F*=np.exp(-((np.log(f+1)-np.log((lo*hi)**.5))/np.log(hi/lo)*1.7)**2); y=np.fft.irfft(F,n); return y/np.abs(y).max()
def nota(f,d,dec,h=(1,.35,.12)): x=t(d); return sum(a*np.sin(2*np.pi*f*(i*3+1 if i else 1)*x)*np.exp(-x/(dec/(1+i*1.6))) for i,a in enumerate(h))*np.minimum(1,x/.002)
def clique(): x=t(.07); return .55*ruido(.07,1800,7000)*env(x,.0004,.006)+.6*np.sin(2*np.pi*1250*x)*env(x,.0005,.012)+.35*np.sin(2*np.pi*420*x)*env(x,.001,.02)
def tecla(): x=t(.06); return (.5*ruido(.06,1500,6000)*env(x,.0004,.007)+.3*np.sin(2*np.pi*rng.uniform(560,700)*x)*env(x,.0006,.014))*rng.uniform(.75,1)
def teclao(): x=t(.2); return .6*ruido(.2,700,4200)*env(x,.0005,.012)+.8*np.sin(2*np.pi*185*x)*env(x,.001,.045)+.25*np.concatenate([np.zeros(int(.09*SR)),(ruido(.11,1500,6000)*env(t(.11),.0005,.01))])[:len(x)]
def pop(): x=t(.16); return .7*np.sin(2*np.pi*(420*x+900*x**2))*env(x,.002,.035)
def tique(): x=t(.05); return .4*np.sin(2*np.pi*1900*x)*env(x,.0005,.01)+.2*ruido(.05,3000,9000)*env(x,.0003,.004)
def whoosh(): x=t(.7); return .5*ruido(.7,350,3800)*np.exp(-((x-.26)/.13)**2)
def passo(): return .5*nota(523.25,.9,.28)+.3*np.concatenate([np.zeros(int(.07*SR)),nota(783.99,.83,.3)])[:int(.9*SR)]
def sucesso():
    y=np.zeros(int(1.2*SR)); 
    for i,f in enumerate((659.25,783.99,1046.5)): k=int(i*.085*SR); s=nota(f,1,.32); y[k:k+len(s)]+=.4*s
    return y
def cascata():
    y=np.zeros(int(.9*SR))
    for i in range(16): k=int(i*.034*SR); s=tique()*(.35+.65*i/16); y[k:k+len(s)]+=s
    return y
def final():
    y=np.zeros(int(2.6*SR))
    for i,f in enumerate((261.63,392,523.25,783.99)): k=int(i*.03*SR); s=nota(f,2.4,.8); y[k:k+len(s)]+=.32*s
    return y
def grave(): x=t(1.4); return .9*np.sin(2*np.pi*(46*x+9*(1-np.exp(-x*14))/1.4))*env(x,.004,.34)+.12*ruido(1.4,120,900)*env(x,.003,.12)
def bip(): x=t(.13); return .8*np.sign(np.sin(2*np.pi*2730*x))*np.minimum(1,x/.002)*np.minimum(1,(.13-x)/.012)*.35+.5*np.sin(2*np.pi*2730*x)*np.minimum(1,x/.002)*np.minimum(1,(.13-x)/.012)
def sobe(): x=t(2.2); e=np.minimum(1,(x/1.1)**2)*np.minimum(1,np.maximum(0,(2.2-x)/.9))**1.4; return (.5*ruido(2.2,250,2600)+.28*ruido(2.2,1800,9000)*(x/2.2)+.3*np.sin(2*np.pi*(70*x+38*x**2)))*e
def baque(): x=t(.28); return (.8*np.sin(2*np.pi*(74*x+5*(1-np.exp(-x*40))/1.))*env(x,.002,.06)+.35*ruido(.28,180,1500)*env(x,.0008,.022))*rng.uniform(.6,1)
FX={f.__name__:f for f in (bip,sobe,baque,clique,tecla,teclao,pop,tique,whoosh,passo,sucesso,cascata,final,grave)}
GAN={'bip':.3,'sobe':.34,'baque':.3,'clique':.34,'tecla':.17,'teclao':.4,'pop':.2,'tique':.16,'whoosh':.16,'passo':.2,'sucesso':.26,'cascata':.17,'final':.24,'grave':.42}
voz=np.zeros((N+SR,2)); fx=np.zeros((N+3*SR,2))
for f in M['falas']:
    y=le(f"{A}/voz/{f['id']}.mp3")[:int((f['d']+.05)*SR)]; y*=.115/np.sqrt((y[np.abs(y)>.01]**2).mean()); y[-480:]*=np.linspace(1,0,480)[:,None]; k=int(f['t']*SR); voz[k:k+len(y)]+=y[:len(voz)-k]
for s in M['sons']:
    y=FX[s['n']]()*GAN[s['n']]*s['v']; k=int(s['t']*SR); p=rng.uniform(-.12,.12); e=min(len(y),len(fx)-k)
    if e>0: fx[k:k+e,0]+=y[:e]*(1-p); fx[k:k+e,1]+=y[:e]*(1+p)
voz=voz[:N]; fx=fx[:N]; mus=np.zeros((N,2))
if M.get('trilha'):
    y=le(f"{A}/trilha/{M['trilha']}.mp3")[int(M.get('trilhaDe',0)*SR):][:N]; mus[:len(y)]=y; mus*=.1/np.sqrt((mus**2).mean()); mus*=M.get('volume',1); q=int(M.get('fade',2.2)*SR); mus[-q:]*=np.linspace(1,0,q)[:,None]**1.5
    if M['falas']: # a trilha abaixa sob a voz
        e=np.sqrt(np.convolve((voz**2).mean(1),np.ones(2400)/2400,'same')); alvo=np.where(e>.012,.42,1.); b=600; a=np.repeat(alvo[::b],b)[:N]; g=np.empty(len(alvo[::b])); v=1.
        for i,x in enumerate(alvo[::b]): v+=(x-v)*(.16 if x<v else .025); g[i]=v
        if M.get('vozAcima'): # a voz fica sempre N dB acima da trilha: onde a banda cresce, a trilha desce mais, e já começa a descer antes da fala
            m=(mus**2).mean(1); m=np.add.reduceat(m,np.arange(0,N,b))[:len(g)]/b; m=np.sqrt(np.convolve(m,np.ones(32)/32,'same')); fala=np.zeros(len(g),bool)
            for f in M['falas']: fala[int((f['t']-.2)*SR/b):int((f['t']+f['d']-.12)*SR/b)]=True
            alvo2=np.where(fala,np.clip(.115/10**(M['vozAcima']/20)/np.maximum(m,1e-4),.2,.42),1.); v=1.
            for i,x in enumerate(alvo2): v+=(x-v)*(.26 if x<v else .03); g[i]=v
        mus*=np.interp(np.arange(N),np.arange(len(g))*b,g)[:,None]
    for f in M.get('trilhaPausas',[]): # respiros da trilha: [inicio, fim]
        i0,i1=int(f[0]*SR),int(f[1]*SR); r=int(.12*SR); w=np.ones(N); w[i0:i1]=.06; w=np.convolve(w,np.ones(r)/r,'same'); mus*=w[:,None]
mix=voz+fx+mus; mix=np.tanh(mix*1.15)/1.15
wav=f'{A}/build/{id}.wav'
with wave.open(wav,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
def ts(x): return f'{int(x//3600):02d}:{int(x%3600//60):02d}:{int(x%60):02d},{int(round(x%1*1000))%1000:03d}'
if M['falas']: # legenda em blocos curtos, no tempo das palavras
    L=[]
    for f in M['falas']:
        ps=f['texto'].split(); ws=f['p']; tt=lambda i:f['t']+ws[min(len(ws)-1,round(i*len(ws)/len(ps)))][1]; b=[]; ini=0
        for i,p in enumerate(ps):
            b.append(p); txt=' '.join(b)
            if i==len(ps)-1 or (p[-1] in '.?!:' and len(txt)>14) or (len(txt)>46 and not any(x[-1] in '.?!:' for x in ps[i+1:i+3])) or (p[-1]==',' and len(txt)>30): L.append([tt(ini) if ini else f['t'],None,txt]); ini=i+1; b=[]
        L[-1][1]=f['t']+f['d']
    for i,l in enumerate(L):
        if l[1] is None: l[1]=L[i+1][0]-.02
    open(f'{A}/build/{id}.srt','w').write('\n'.join(f'{i+1}\n{ts(a)} --> {ts(b)}\n{x}\n' for i,(a,b,x) in enumerate(L)))
mudo=f'{A}/build/{id}.mudo.mp4'; sai=sys.argv[2] if len(sys.argv)>2 else f'{A}/build/{id}.mp4'
if os.path.exists(mudo):
    subprocess.run(['ffmpeg','-v','error','-y','-i',mudo,'-i',wav,'-af','loudnorm=I=-15:TP=-1.5:LRA=11','-ar','48000','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',sai],check=True)
    print(sai,round(os.path.getsize(sai)/1e6,1),'MB')
    if os.path.getsize(sai)>18e6: # anexo de e-mail: o Gmail aceita 25 MB já codificados, então a cópia leve fica abaixo de 18
        leve=sai.replace('.mp4','.email.mp4'); dur=N/SR; k=int(16.5e6*8/dur/1000)-128
        subprocess.run(['ffmpeg','-v','error','-y','-i',sai,'-r','30','-c:v','libx264','-preset','fast','-b:v',f'{k}k','-maxrate',f'{int(k*1.5)}k','-bufsize',f'{k*2}k','-c:a','aac','-b:a','128k','-movflags','+faststart',leve],check=True)
        print(leve,round(os.path.getsize(leve)/1e6,1),'MB')
