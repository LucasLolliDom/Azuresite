"""O mesmo jazz do vídeo 05, no tamanho do passo a passo (06): começo calmo na explicação, a banda entra junto com o passo 1 e segue até o fim.
Uso: python3 guia.py                                              o corte do vídeo 06 (gs1-jazz-guia)
     python3 guia.py nome "0-7 14-34 44-52 24-28 48-55.02"        outro corte, em trilha/nome.mp3
Compassos do original (150 bpm, 1,6 s cada), emendados no tempo forte. 0 a 14 é a parte calma, 14 a respirada, 16 a entrada da banda,
32 a 48 outra parte calma, 48 a 52 a banda cheia, e em 52,8 vem a última batida: é onde o ponto da assinatura entra."""
import os,subprocess,sys,numpy as np
SR=48000; A=os.path.dirname(os.path.abspath(__file__)); C=1.6
FORMA=[(0,9),(1,34),(44,52),(24,32),(48,52),(24,32),(48,55.02)]
NOME=sys.argv[1] if len(sys.argv)>1 else 'gs1-jazz-guia'
if len(sys.argv)>2: FORMA=[tuple(map(float,x.split('-'))) for x in sys.argv[2].split()]
def onde(b): # segundo em que o compasso b do original cai no corte novo
    p=0
    for a,z in FORMA:
        if a<=b<z: return (p+b-a)*C
        p+=z-a
def le(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float).copy()
y=le(A+'/build/musica/C.mp3'); y/=np.sqrt((y[5*SR:20*SR]**2).mean())/.09
e=np.ones(len(y)); a,z=int(22.4*SR),int(24*SR); e[a:z]=0; w=int(.35*SR); e[a:a+w]=np.linspace(1,0,w)**2; w=int(.02*SR); e[z-w:z]=np.linspace(0,1,w); y*=e[:,None] # a respirada antes de a banda entrar
r=int(.09*SR); o=np.zeros((0,2))
for a,z in FORMA:
    i=int(round(a*C*SR)); s=y[i:min(len(y),int(round(z*C*SR))+r)].copy()
    if len(o): s[:240]*=np.linspace(0,1,240)[:,None]; cauda=o[-r:]*np.linspace(1,0,r)[:,None]**1.5; o=o[:-r]; s[:r]+=cauda
    o=np.vstack([o,s])
# as partes calmas ficam um pouco mais presentes, para o fundo não sumir enquanto a voz explica
t=np.arange(len(o))/SR; k=np.interp(t,[0,37.9,38.38,38.4,63.9,64.5,73.3,73.6,1e3],[1.7,1.7,1.5,1,1,1.4,1.4,1,1])
if len(sys.argv)>2: b=np.concatenate([np.arange(int(round((z-a)*100)))/100+a for a,z in FORMA]); g=np.where(b<16,1.7,np.where((b>=32)&(b<47.8),1.4,1.)); k=np.interp(t,np.arange(len(g))*C/100,np.convolve(np.pad(g,(12,12),'edge'),np.ones(25)/25,'valid'))
F=np.fft.rfft(o,axis=0); f=np.fft.rfftfreq(len(o),1/SR); claro=np.fft.irfft(F*(1+1.3/(1+(320/np.maximum(f,1))**4))[:,None],len(o),axis=0); m=np.clip((k-1)/.4,0,1)[:,None] # ali é quase só contrabaixo: abre os médios, para tocar também na caixinha do celular
o=(o*(1-m)+claro*m)*k[:,None]
raw=o.astype(np.float32).tobytes(); L=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af','ebur128=framelog=quiet','-f','null','-'],input=raw,capture_output=True).stderr.decode(); lu=float(L.split('I:')[-1].split('LUFS')[0])
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-','-af',f'volume={-14.5-lu}dB,alimiter=limit=0.84:attack=3:release=60:level=0','-ar','48000','-b:a','192k',A+f'/trilha/{NOME}.mp3'],input=raw,check=True); print(round(len(o)/SR,1),'s, a banda entra em',round(onde(16),2),'e a última batida em',round(onde(52.78),2))
