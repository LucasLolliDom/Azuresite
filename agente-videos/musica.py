"""Compõe trilhas originais na ElevenLabs, com as partes nos tempos do roteiro. Uso: python3 musica.py C build/musica/C   (--saldo mostra o uso do plano)
Gasta créditos do plano da ElevenLabs, até 2.800 por trilha de 75 s (o contador da ElevenLabs atrasa: confira com --saldo no dia seguinte). A e B: primeiras versões, eletrônicas, recusadas. C: jazz. D: rock. E: clássica. F: swing com clarinete e violino, recusada por ser aguda. G: samba-jazz, com flauta. H: jazz quente de piano, sax tenor e trombone.
Melodia sempre no grave ou no médio: nada de violino, flauta ou clarinete na frente (lista AGUDO).
Cada vídeo tem a sua música: copie a mais próxima, troque instrumentos, tom e melodia, e acerte as durações pelos tempos da voz.
Depois rode bips.py, que põe os bips do leitor (tirados da A) e fecha o volume."""
import json,sys,urllib.request,urllib.error,os
G=['instrumental','polished modern commercial film score','tight and punchy mix','120 BPM','straight 4/4 groove']
P={
'A':[ # a batida nasce dos sons da loja
 ('[Intro]\n{a single barcode scanner beep becomes the rhythm}',10000,G+['cinematic organic electronic','rhythm built from everyday work sounds: barcode scanner beeps, keyboard clicks, tape measure snaps, taps on wood','sparse and curious','warm felt piano single notes','D major','lots of space']),
 ('[Groove]',18000,['full percussive groove made of clicks, claps, snaps and wood knocks','warm round electric bass enters','syncopated muted piano chords','light kick drum','confident and playful','leaves room in the midrange for a narrator']),
 ('[Break]\n{everything drops out, one beep, then a fast riser}',3000,['sudden stop','one scanner beep in silence','reverse swell','fast rising tension']),
 ('[Drop]\n{huge release}',24000,['big uplifting release','deep punchy kick and sub bass','wide warm synth chords','brass-like synth stabs','driving claps','brick and metal percussion hits','triumphant, optimistic, premium tech launch energy']),
 ('[Breakdown]',16000,['drums drop back to soft ticks','held warm pad','gentle felt piano','calm, honest and serious','low energy']),
 ('[Return]',14000,['full groove comes back stronger','bass and claps','bright plucked melody hook','joyful momentum','building to a finish']),
 ('[Ending]\n{final hit, then one last scanner beep}',9000,['last big chord hit','clean resolved ending','natural decay','single beep at the very end'])],
'B':[ # piano e palmas, mais emocional e cinematográfica
 ('[Intro]',10000,G+['cinematic indie electronic','rhythmic repeating felt piano ostinato','soft finger snaps','intimate, close and human','A major','minimal']),
 ('[Build]',18000,['piano ostinato with syncopated rhythm','hand claps and foot stomps','plucked strings pizzicato','round bass joins','growing curiosity and momentum','leaves room in the midrange for a narrator']),
 ('[Break]\n{breath and riser}',3000,['sudden stop','one held breath','reverse piano swell','fast rising tension']),
 ('[Drop]\n{full band enters at once}',24000,['big emotional release','live drums with a tight dry snare','deep bass','soaring strings','bright piano chords','stomps and claps','uplifting, proud, human, premium brand film']),
 ('[Breakdown]',16000,['only soft piano and warm strings','no drums','calm, honest and sincere','low energy']),
 ('[Return]',14000,['full drums and claps return','strings and piano melody together','joyful, confident momentum','building to a finish']),
 ('[Ending]',9000,['final big chord','clean resolved ending','piano rings out naturally'])],
'C':[ # jazz: 150 BPM, compasso de 1,6 s
 ('[Theme]',22400,['instrumental','upbeat small-group jazz swing','150 BPM','live acoustic band recorded in a warm room','walking upright bass','brushed drums with crisp ride cymbal','playful piano comping','finger snaps','light, witty and charming','leaves room for a narrator','F major']),
 ('[Break]\n{the band stops dead, only a short drum pickup}',3200,['sudden stop','silence','short snare and tom pickup fill','anticipation']),
 ('[Shout chorus]\n{full horns enter at once}',25600,['joyful big band shout chorus','punchy trumpets, trombones and saxophones','swinging full drum kit with sticks','walking bass','bright piano','celebratory, stylish, energetic']),
 ('[Quiet chorus]',16000,['drops down to upright bass, brushes and sparse piano','soft muted trumpet','relaxed and intimate','low volume']),
 ('[Last chorus]',12800,['full big band returns','call and response horns','swinging drums','exuberant, building to a finish']),
 ('[Ending]\n{classic jazz button ending}',8000,['tight horn hits','final short chord','clean ending'])],
'D':[ # rock: 140 BPM, compasso de 1,714 s
 ('[Groove]',22286,['instrumental','feel-good indie garage rock','140 BPM','live band in a room, dry vintage recording','tight punchy acoustic drum kit','picked electric bass riff','clean palm-muted electric guitar','hand claps and tambourine','cool, confident and catchy','leaves room for a narrator','E major']),
 ('[Break]\n{the band stops dead, only drumsticks count in}',3429,['sudden stop','silence','drumstick count-in','short tom fill','anticipation']),
 ('[Chorus]\n{full band slams in}',24000,['big joyful rock chorus','crunchy electric guitars with a catchy riff','driving live drums and open hi-hats','bouncy bass','upright rock and roll piano','hand claps','energetic, fun, uplifting']),
 ('[Bridge]',17143,['only bass, soft hi-hat and clean guitar','laid back','low volume','calm']),
 ('[Last chorus]',13714,['full band returns louder','guitar riff and piano together','tambourine and claps','exuberant, building to a finish']),
 ('[Ending]\n{tight band ending}',8000,['final guitar chord hit','drum fill','clean ending'])],
'E':[ # clássico: 120 BPM, compasso de 2 s
 ('[Theme]',22000,['instrumental','playful light classical orchestra','120 BPM','pizzicato strings','bouncing bassoon and clarinet','staccato flute melody','triangle and woodblock ticks','witty, elegant and curious','natural concert hall recording','leaves room for a narrator','C major']),
 ('[Break]\n{the orchestra stops, a timpani roll grows}',4000,['sudden stop','silence','growing timpani roll','rising string run','anticipation']),
 ('[Tutti]\n{full orchestra enters at once}',24000,['grand joyful orchestral tutti in the style of a lively comic opera overture','galloping strings','bright trumpets and french horns','timpani and cymbal crashes','triumphant, festive, energetic']),
 ('[Quiet variation]',16000,['only soft strings, harp and solo clarinet','gentle and sincere','low volume']),
 ('[Finale]',14000,['full orchestra returns','fast strings and brass fanfare','accelerating excitement','building to a finish']),
 ('[Ending]\n{two classic final chords}',8000,['tutti final chords','clean grand ending'])],
'F':[ # vídeo 08, swing de clube: clarinete, vibrafone e violão. 150 BPM, compasso de 1,6 s: entra em 14,4 s e fecha em 70,4 s
 ('[Theme]',14400,['instrumental','hot club swing jazz combo','150 BPM','live acoustic band recorded in a warm room','rhythm acoustic guitar playing la pompe','walking upright bass','soft brushes','solo clarinet playing a light, curious and catchy melody','intimate and charming','leaves room for a narrator','G major']),
 ('[Chorus]\n{the whole band comes in together, smiling}',19200,['joyful swinging chorus','clarinet and vibraphone play the melody together','violin answers','full brushed drum kit and crisp ride cymbal','walking bass','elegant, happy, feet tapping','G major']),
 ('[Solo]',12800,['relaxed vibraphone solo','upright bass and brushes','light guitar comping','warm and cool','lower volume']),
 ('[Last chorus]',24000,['full band returns','clarinet, violin and small brass section together','swinging drums with sticks','exuberant and stylish','building naturally to a finish']),
 ('[Ending]\n{classic swing tag ending, last chord rings out}',4800,['short tag','final chord together','natural room decay'])],
'G':[ # vídeo 08, samba-jazz de trio com sopros. 100 BPM, compasso de 2,4 s: entra em 14,4 s e fecha em 69,6 s
 ('[Theme]',14400,['instrumental','brazilian samba jazz trio','100 BPM','live acoustic band recorded in a warm room','piano with syncopated bossa nova chords','upright bass','soft brushes on snare and light rim clicks','nylon guitar','sunny, sophisticated and relaxed','leaves room for a narrator','F major']),
 ('[Chorus]\n{flute and brass enter with the main melody}',19200,['bright samba jazz chorus','flute, trumpet and trombone play a catchy melody together','swinging samba drums on ride cymbal','piano comping','bouncy upright bass','joyful, elegant, brazilian','F major']),
 ('[Solo]',14400,['cool piano solo','bass and brushes','light nylon guitar','lower volume','smooth and warm']),
 ('[Last chorus]',21600,['full band returns','flute and brass with the main melody','lively samba drums','exuberant, festive, building naturally to a finish']),
 ('[Ending]\n{tight final brass chord, piano rings out}',4800,['final chord together','natural room decay'])],
'H':[ # vídeo 08, jazz quente de piano, contrabaixo, sax tenor e trombone, tudo no grave e no médio. 150 BPM, compasso de 1,6 s: entra em 14,4 s e fecha em 70,4 s
 ('[Theme]',14400,['instrumental','warm small-group jazz swing','150 BPM','live acoustic band recorded in a warm room','piano plays a light and catchy melody in the middle register','walking upright bass','soft brushed drums','light, witty and charming','dark, round, mellow tone','leaves room for a narrator','B flat major']),
 ('[Chorus]\n{the whole band comes in together}',19200,['joyful swinging chorus','tenor saxophone and trombone play the melody together in a low warm register','swinging full drum kit','walking bass','piano comping','stylish, happy, feet tapping','round warm sound','B flat major']),
 ('[Solo]',12800,['relaxed piano solo in the middle register','upright bass and brushes','lower volume','warm and cool']),
 ('[Last chorus]',24000,['full band returns','tenor saxophone, baritone saxophone and trombone together','swinging drums with sticks','exuberant and stylish','warm low brass','building naturally to a finish']),
 ('[Ending]\n{classic jazz ending, last chord rings out}',4800,['short tag','final chord together on piano and low brass','natural room decay'])]}
NEG=['vocals','singing','lyrics','spoken word','electronic','synthesizer','EDM','techno','808','drum machine','sidechain','corporate stock music','ukulele','whistling','sound effects','risers','whoosh','impacts']
AGUDO=['violin','fiddle','string section','flute','piccolo','clarinet','soprano saxophone','high trumpet','high-pitched lead','shrill','piercing','squeaky'] # recusado no vídeo 08: melodia aguda atrás da voz
H={'xi-api-key':os.environ.get('ELEVENLABS_API_KEY','ambiente'),'content-type':'application/json'}
def saldo(): return json.load(urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription',headers=H),timeout=20))['character_count']
if __name__=='__main__':
    if sys.argv[1:2]==['--saldo']: print(saldo()); sys.exit()
    k=sys.argv[1]; sai=sys.argv[2] if len(sys.argv)>2 else k
    corpo=json.dumps({'model_id':'music_v2_5','composition_plan':{'chunks':[{'text':t,'duration_ms':d,'positive_styles':s,'negative_styles':NEG+(AGUDO if k>'G' else []),'context_adherence':'high'} for t,d,s in P[k]]}}).encode()
    try: r=urllib.request.urlopen(urllib.request.Request('https://api.elevenlabs.io/v1/music?output_format=mp3_48000_192',corpo,H),timeout=105); open(sai+'.mp3','wb').write(r.read()); print(sai,'ok',{h:v for h,v in r.headers.items() if 'song' in h.lower() or 'cost' in h.lower() or 'character' in h.lower()})
    except urllib.error.HTTPError as e: print('ERRO',e.code,e.read()[:600])
