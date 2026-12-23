"""Grava a narração de um vídeo em leitura corrida e corta por frase. A voz fica mais natural do que gravar frase por frase.
Uso: python3 tomada.py 08 [tomadas por bloco, padrão 2]   Depois: python3 palavras.py
Cada bloco tem até 480 letras. Fica a tomada com o texto certo e o timbre mais perto dos vídeos já aprovados; as outras ficam em build/tomadas/."""
import difflib,glob,json,os,re,subprocess,sys,unicodedata,numpy as np
from concurrent.futures import ThreadPoolExecutor
from faster_whisper import WhisperModel
A=os.path.dirname(os.path.abspath(__file__)); g={'__file__':A+'/voz.py'}; exec(open(A+'/voz.py').read().split('if len(sys.argv)<3')[0],g)
R=json.load(open(glob.glob(f'{A}/roteiros/{sys.argv[1]}-*.json')[0])); K=int(sys.argv[2]) if len(sys.argv)>2 else 2; B=A+'/build/tomadas'; os.makedirs(B,exist_ok=True); SR=24000
REF=np.array([214,-15.7,-17.9]) # tom (Hz), presença e brilho (dB) da Fernanda nos vídeos aprovados
def le(f,sr=SR): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def timbre(y):
    F=np.abs(np.fft.rfft(y))**2; q=np.fft.rfftfreq(len(y),1/SR); b=lambda a,c:10*np.log10(F[(q>=a)&(q<c)].sum()+1e-12); P=[]
    for i in range(0,len(y)-1920,480):
        x=y[i:i+1920]
        if np.sqrt((x**2).mean())<.02: continue
        a=np.fft.irfft(np.abs(np.fft.rfft((x-x.mean())*np.hanning(1920),8192))**2); k=63+int(np.argmax(a[63:200]))
        if a[k]>.5*a[0]: P.append(SR/k)
    return np.array([np.median(P),b(2000,5000)-b(80,11000),b(5000,11000)-b(80,11000)])
N=lambda s:re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower())); blocos=[[]]
for f in R['falas']:
    if sum(len(x['texto']) for x in blocos[-1])+len(f['texto'])>480: blocos.append([])
    blocos[-1].append(f)
arq=lambda b,k:f'{B}/{sys.argv[1]}-{b}-{k}.mp3'
with ThreadPoolExecutor(4) as e: list(e.map(lambda x:g['fala'](' '.join(f['texto'] for f in blocos[x[0]]),R['voz']['id'],arq(*x)),[(b,k) for b in range(len(blocos)) for k in range(K) if not os.path.exists(arq(b,k))]))
m=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
def mede(b,k):
    f=arq(b,k); w=[(x.word.strip(),x.start,x.end) for s in m.transcribe(le(f,16000),language='pt',word_timestamps=True,beam_size=2)[0] for x in s.words]; L=blocos[b]
    esp=[(N(p),i) for i,x in enumerate(L) for p in x['texto'].split()]; s=difflib.SequenceMatcher(None,[a for a,_ in esp],[N(a) for a,_,_ in w],autojunk=False); de={c.a+q:c.b+q for c in s.get_matching_blocks() for q in range(c.size)}
    y=le(f); e=np.sqrt(np.convolve(y**2,np.ones(480)/480,'same'))[::240]; q=e<.006; cs=[0.]
    for z in range(len(L)-1): # corta na maior pausa entre a última palavra de uma frase e a primeira da outra
        a=max(w[de[i]][1] for i,(_,n) in enumerate(esp) if n==z and i in de); c=min(w[de[i]][2] for i,(_,n) in enumerate(esp) if n==z+1 and i in de); i=int(a*100); best=(0,int(c*100))
        while i<min(int(c*100)+5,len(q)):
            j=i
            while j<len(q) and q[j]: j+=1
            if j-i>best[0]: best=(j-i,(i+j)//2)
            i=j+1
        cs.append(best[1]/100)
    t=timbre(y); nota=abs(t[0]-REF[0])/12+abs(t[1]-REF[1])/2+abs(t[2]-REF[2])/2+(1-s.ratio())*20
    print(f'bloco {b} tomada {k}: nota {nota:.2f} (menor é melhor), tom {t[0]:.0f}, presença {t[1]:.1f}, brilho {t[2]:.1f}, {len(y)/SR:.1f} s |',' '.join(x for x,_,_ in w),flush=True); return nota,cs+[len(y)/SR],y
for b,L in enumerate(blocos):
    k,(_,cs,y)=min(((k,mede(b,k)) for k in range(K)),key=lambda x:x[1][0]); print('  fica a tomada',k)
    for x,a,c in zip(L,cs,cs[1:]): # começa 40 ms antes da voz, termina 120 ms depois
        z=y[int(a*SR):int(c*SR)]; v=np.where(np.sqrt(np.convolve(z**2,np.ones(240)/240,'same'))>.008)[0]; i=max(0,v[0]/SR-.04); o=min(len(z)/SR,v[-1]/SR+.12)
        subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{a+i:.3f}','-to',f'{a+o:.3f}','-i',arq(b,k),'-af',f'afade=t=in:d=0.015,afade=t=out:st={o-i-.06:.3f}:d=0.06','-b:a','256k',f"{A}/voz/{x['id']}.mp3"],check=True)
