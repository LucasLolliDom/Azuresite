"""Grava a narração na ElevenLabs com uma voz brasileira nativa.

  python3 voz.py teste ID1 ID2 ...     mesma frase em várias vozes, para comparar (build/vozes/teste-ID.mp3)
  python3 voz.py grava 01 04           grava as falas desses roteiros, cada um com a voz indicada no próprio arquivo
  python3 voz.py grava a02 p01         grava só essas falas

A chave vem de ELEVENLABS_API_KEY. Na nuvem, o ambiente coloca a chave verdadeira sozinho.
Depois de gravar: python3 palavras.py (mede as palavras) e gere os vídeos de novo.
"""
import glob, json, os, re, sys, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
A=os.path.dirname(os.path.abspath(__file__)); MODELO='eleven_v4'
FRASE='No Azure, isso leva quatro passos. Escolha a filial e a família, defina o reajuste, confira os preços e aplique. São setenta e um produtos de uma vez.'
# Como dizer nomes que a voz erra (alfabeto fonético entre barras). Vale para todos os vídeos; a legenda não muda.
PRONUNCIA={'Azure':'/aˈzuɾi/','Geder':'Géder','GS1':'gê ésse um','iMendes':'i Mêndes','CMSys':'cê eme sis'}
def diz(t): return re.sub(r'\b('+'|'.join(PRONUNCIA)+r')\b',lambda m:PRONUNCIA[m[0]],t)
def fala(texto,voz,arq):
    corpo=json.dumps({'text':diz(texto),'model_id':MODELO,'language_code':'pt'}).encode()
    r=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{voz}?output_format=mp3_44100_128',corpo,{'xi-api-key':os.environ.get('ELEVENLABS_API_KEY','ambiente'),'Content-Type':'application/json'})
    try: d=urllib.request.urlopen(r,timeout=90).read()
    except urllib.error.HTTPError as e: sys.exit(f'{e.code}: {e.read().decode()[:400]}')
    os.makedirs(os.path.dirname(arq),exist_ok=True); open(arq,'wb').write(d); print(arq,len(texto),'caracteres')
if len(sys.argv)<3: sys.exit(__doc__)
if sys.argv[1]=='teste':
    for v in sys.argv[2:]: fala(FRASE,v,f'{A}/build/vozes/teste-{v}.mp3')
elif sys.argv[1]=='grava':
    T=json.load(open(f'{A}/voz/tempos.json')); L=[]
    for r in sorted(glob.glob(f'{A}/roteiros/*.json')):
        d=json.load(open(r)); todas=os.path.basename(r)[:2] in sys.argv[2:]
        for f in d['falas'] if d.get('voz') else []:
            if todas or f['id'] in sys.argv[2:]: L.append((f['texto'],d['voz']['id'],f"{A}/voz/{f['id']}.mp3")); T.pop(f['id'],None)
    with ThreadPoolExecutor(4) as e: list(e.map(lambda x:fala(*x),L))
    json.dump(T,open(f'{A}/voz/tempos.json','w'),ensure_ascii=False) # força medir de novo
else: sys.exit(__doc__)
