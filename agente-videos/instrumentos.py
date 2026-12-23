# Diz que instrumentos um classificador (AST, AudioSet) ouve em cada trecho de 10 s. Uso: python3 instrumentos.py trilha/nome.mp3 ...
# Violino recusado no vídeo 08 marcava 46%; as músicas aprovadas marcam 0 ou 1%.
import numpy as np,onnxruntime as ort,json,os,subprocess,sys,urllib.request
D=os.path.dirname(os.path.abspath(__file__))+'/build/ast/'; os.makedirs(D,exist_ok=True) # modelo aberto, 90 MB, baixado uma vez
for n,u in (('config.json','config.json'),('m.onnx','onnx/model_quantized.onnx')):
    if not os.path.exists(D+n): urllib.request.urlretrieve('https://huggingface.co/onnx-community/ast-finetuned-audioset-10-10-0.4593-ONNX/resolve/main/'+u,D+n)
lab={int(k):v for k,v in json.load(open(D+'config.json'))['id2label'].items()}
o=ort.SessionOptions(); o.intra_op_num_threads=4; S=ort.InferenceSession(D+'m.onnx',o,providers=['CPUExecutionProvider']); inp=S.get_inputs()[0].name
mel=lambda f:1127*np.log(1+f/700); e=np.linspace(mel(20),mel(8000),130); fm=mel(np.arange(257)*16000/512); B=np.maximum(0,np.minimum((fm[None]-e[:-2,None])/(e[1:-1]-e[:-2])[:,None],(e[2:,None]-fm[None])/(e[2:]-e[1:-1])[:,None])); B[:,256]=0
def fb(x):
    x=x-x.mean(); F=np.lib.stride_tricks.sliding_window_view(x,400)[::160].copy(); F-=F.mean(1,keepdims=True); F=np.concatenate([F[:,:1]*.03,F[:,1:]-.97*F[:,:-1]],1)*np.hanning(400); L=np.log(np.maximum((np.abs(np.fft.rfft(F,512))**2)@B.T,1.19e-7))[:1024]; L=np.pad(L,((0,1024-len(L)),(0,0))); return ((L+4.2677393)/(2*4.5689974)).astype(np.float32)
Q=['Violin, fiddle','Bowed string instrument','String section','Clarinet','Flute','Saxophone','Trombone','Trumpet','Brass instrument','Piano','Double bass','Swing music','Jazz']
ids=[next((k for k,v in lab.items() if v==q),None) for q in Q]; print('arquivo'.ljust(26),' '.join(q.split(',')[0][:9].rjust(9) for q in Q))
for f in sys.argv[1:]:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); n=163840; P=[]
    for t in range(0,max(1,len(x)-n//2),n): P.append(1/(1+np.exp(-S.run(None,{inp:fb(x[t:t+n])[None]})[0][0])))
    P=np.array(P); nome=f.split('/')[-1][:24]; print(nome.ljust(26),' '.join(f'{100*P[:,i].max():9.0f}' if i is not None else '        -' for i in ids),'  (máximo, %)')
    for i,q in zip(ids[:5],Q[:5]):
        if P[:,i].max()>.03: print('     ',q,'por 10 s:',(100*P[:,i]).round().astype(int).tolist())
