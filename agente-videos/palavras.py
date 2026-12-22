"""Mede cada narração: duração útil e o instante de cada palavra. Gera voz/tempos.js, usado para casar imagem e voz."""
import json, subprocess, sys, glob, os, numpy as np
from faster_whisper import WhisperModel
aqui=os.path.dirname(os.path.abspath(__file__)); arq=f'{aqui}/voz/tempos.json'
textos={}
for r in sorted(glob.glob(f'{aqui}/roteiros/*.json')):
    for f in json.load(open(r))['falas']: textos[f['id']]=f['texto']
T=json.load(open(arq)) if os.path.exists(arq) else {}
m=None
for id,texto in textos.items():
    mp3=f'{aqui}/voz/{id}.mp3'
    if not os.path.exists(mp3) or T.get(id,{}).get('texto')==texto: continue
    m=m or WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=4)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',mp3,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout,np.float32)
    viva=np.where(np.abs(x)>.012)[0]; d=min(len(x),viva[-1]+1600)/16000
    seg,_=m.transcribe(x,language='pt',word_timestamps=True,initial_prompt=texto,beam_size=5)
    p=[[w.word.strip(),round(float(w.start),2)] for s in seg for w in s.words]
    T[id]={'d':round(float(d),2),'texto':texto,'p':p}; print(id,T[id]['d'],' '.join(w for w,_ in p),flush=True)
json.dump(T,open(arq,'w'),ensure_ascii=False)
open(f'{aqui}/voz/tempos.js','w').write('window.VOZ='+json.dumps(T,ensure_ascii=False)+';\n')
