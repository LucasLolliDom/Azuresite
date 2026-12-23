"""Troca só um trecho de um vídeo já renderizado: acha os quadros-chave em volta, renderiza esse pedaço e emenda sem recomprimir o resto.
Uso: python3 remenda.py ID DE ATE   (segundos; depois rode som.py ID). Só vale quando nada mudou fora do trecho."""
import os,subprocess,sys
A=os.path.dirname(os.path.abspath(__file__)); id,de,ate=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]); B=f'{A}/build/'; M=B+id+'.mudo.mp4'; base=B+id+'.base.mp4'
roda=lambda *c:subprocess.run(c,check=True,capture_output=True,text=True).stdout
conta=lambda f:int(roda('ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets','-of','csv=p=0',f).strip().strip(','))
K=[round(float(x.strip(','))*60) for x in roda('ffprobe','-v','error','-select_streams','v','-skip_frame','nokey','-show_entries','frame=pts_time','-of','csv=p=0',M).split()]; N=conta(M)
a=max(k for k in K if k<=de*60); b=min([k for k in K if k>=ate*60]+[N]); os.rename(M,base)
try:
    roda('node',A+'/render.mjs',id,'--de',str(a/60),'--ate',str(b/60)); novo=B+id+'.novo.mp4'; os.rename(M,novo); assert conta(novo)==b-a,(conta(novo),b-a)
    cortes=','.join(str(x) for x in (a,b) if 0<x<N); roda('ffmpeg','-v','error','-y','-i',base,'-c','copy','-f','segment','-segment_frames',cortes,'-reset_timestamps','1',B+id+'.p%d.mp4')
    n=len(cortes.split(','))+1; P=[f'{B}{id}.p{i}.mp4' for i in range(n)]; meio=1 if a>0 else 0; L=list(P); L[meio]=novo
    open(B+id+'.txt','w').write('\n'.join(f"file '{f}'" for f in L)); roda('ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',B+id+'.txt','-c','copy',M); assert conta(M)==N,(conta(M),N)
except BaseException: os.replace(base,M); raise
for f in P+[novo,B+id+'.txt',base]: os.remove(f)
print(f'{id}: quadros {a} a {b} trocados, total {N}')
