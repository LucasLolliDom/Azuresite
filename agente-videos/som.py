"""Junta voz e música, grava a legenda .srt e fecha o mp4. Uso: python3 som.py 01-reajuste-de-precos [saida.mp4]
Regra da casa: só voz e música. Nenhum efeito sonoro (clique, tecla, pop, whoosh, bip), nem em vídeo antigo que ainda peça um.
  --partes PASTA   grava também voz.mp3 e musica.mp3 separadas, para o painel de aprovação, e ondas.json com o desenho das duas
  --mix JSON       o volume que o Geder escolheu no painel: {"falas":1.2,"musica":0.8,"trechos":[{"t":5,"ate":9,"falas":1,"musica":0.5}]}
  --so-som         para no .wav, sem fechar o mp4
Antes de fechar o mp4 ele roda o instrumentos.py no .wav: se acusar efeito sonoro, o vídeo não fecha."""
import argparse, json, os, subprocess, sys, numpy as np
P=argparse.ArgumentParser(); P.add_argument('id'); P.add_argument('sai',nargs='?'); P.add_argument('--partes'); P.add_argument('--mix',type=json.loads,default={}); P.add_argument('--so-som',action='store_true'); P=P.parse_args()
A=os.path.dirname(os.path.abspath(__file__)); id=P.id; SR=48000
M=json.load(open(f'{A}/build/{id}.json')); R=json.load(open(f'{A}/roteiros/{id}.json')); N=int(M['dur']*SR)
def le(f):
    r=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,np.float32).reshape(-1,2).copy()
voz=np.zeros((N+SR,2))
for f in M['falas']:
    y=le(f"{A}/voz/{f['id']}.mp3")[:int((f['d']+.05)*SR)]; y*=.115/np.sqrt((y[np.abs(y)>.01]**2).mean()); y[-480:]*=np.linspace(1,0,480)[:,None]; k=int(f['t']*SR); voz[k:k+len(y)]+=y[:len(voz)-k]
voz=voz[:N]; mus=np.zeros((N,2))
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
def mede(y): return float(subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','ebur128=framelog=quiet','-f','null','-'],input=y.astype(np.float32).tobytes(),capture_output=True).stderr.decode().split('I:')[-1].split('LUFS')[0])
G=10**((-15-mede(voz+mus))/20); voz*=G; mus*=G # o volume final é fixo, então mexer na voz ou na música muda só o que se pediu
def ganho(c): # o volume geral vezes o de cada trecho, com 0,2 s para subir ou descer
    g=np.full(N,float(P.mix.get(c,1))); r=.1
    for x in P.mix.get('trechos',[]): t=np.arange(N)/SR; g*=np.interp(t,[x['t']-r,x['t']+r,x['ate']-r,x['ate']+r],[1,x.get(c,1),x.get(c,1),1])
    return g[:,None]
mix=voz*ganho('falas')+mus*ganho('musica')
wav=f'{A}/build/{id}.wav'
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','alimiter=limit=0.84:attack=3:release=60:level=0','-ar',str(SR),'-c:a','pcm_s16le',wav],input=mix.astype(np.float32).tobytes(),check=True)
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
mudo=f'{A}/build/{id}.mudo.mp4'; sai=P.sai or f'{A}/build/{id}.mp4'
r=subprocess.run([sys.executable,f'{A}/instrumentos.py',wav]).returncode
if r: sys.exit('Achei efeito sonoro. Como aqui só entram voz e música, ele veio de dentro da música: troque a trilha. O mp4 não foi fechado.' if r==3 else 'Não consegui conferir o som, então o mp4 não foi fechado.')
if P.partes: # as duas partes, pela metade do volume para nenhum pico estourar: quem toca multiplica por 2
    os.makedirs(P.partes,exist_ok=True); onda={}
    for nome,y,canais,taxa in (('voz',voz,1,'96k'),('musica',mus,2,'160k')):
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-ac',str(canais),'-b:a',taxa,f'{P.partes}/{nome}.mp3'],input=(y/2).astype(np.float32).tobytes(),check=True)
        e=np.sqrt(np.array([(z**2).mean() for z in np.array_split(y,900)])); onda[nome]=[round(float(v),2) for v in np.minimum(1,e/np.percentile(e,99))]
    json.dump(onda,open(f'{P.partes}/ondas.json','w'),separators=(',',':'))
if os.path.exists(mudo) and not P.so_som:
    subprocess.run(['ffmpeg','-v','error','-y','-i',mudo,'-i',wav,'-ar','48000','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',sai],check=True)
    print(sai,round(os.path.getsize(sai)/1e6,1),'MB')
    if os.path.getsize(sai)>18e6: # anexo de e-mail: o Gmail aceita 25 MB já codificados, então a cópia leve fica abaixo de 18
        leve=sai.replace('.mp4','.email.mp4'); dur=N/SR; k=int(16.5e6*8/dur/1000)-128
        subprocess.run(['ffmpeg','-v','error','-y','-i',sai,'-r','30','-c:v','libx264','-preset','fast','-b:v',f'{k}k','-maxrate',f'{int(k*1.5)}k','-bufsize',f'{k*2}k','-c:a','aac','-b:a','128k','-movflags','+faststart',leve],check=True)
        print(leve,round(os.path.getsize(leve)/1e6,1),'MB')
