"""Desenha os rótulos fictícios (saco de cimento e lata), sem marca de ninguém."""
import re,subprocess,os
from PIL import Image,ImageDraw,ImageFont
A=os.path.dirname(os.path.abspath(__file__)); F=lambda t:ImageFont.truetype('/tmp/inter.ttf',t)
L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011']; G=[''.join(str(1-int(c)) for c in x[::-1]) for x in L]; s='7891234567895'
def ean(s): return '101'+''.join((L if p=='L' else G)[int(d)] for d,p in zip(s[1:7],'LGLGLG'))+'01010'+''.join(''.join(str(1-int(c)) for c in L[int(d)]) for d in s[7:])+'101'
bits=ean(s)
def barras(d,x,y,w,h,fundo,bits=bits):
    d.rounded_rectangle((x-18,y-14,x+w+18,y+h+14),10,fill=fundo); m=w/95
    for i,b in enumerate(bits):
        if b=='1': d.rectangle((x+i*m,y,x+(i+1)*m,y+h),fill='#0b0d12')
im=Image.new('RGB',(1320,880),'#d9d2c4'); d=ImageDraw.Draw(im); d.rectangle((0,560,1320,800),fill='#1450d6'); d.text((70,588),'CIMENTO',font=F(150),fill='#fff'); d.text((830,640),'50 kg',font=F(84),fill='#ffad0a'); d.rectangle((0,120,1320,360),fill='#1450d6'); d.text((70,150),'CIMENTO',font=F(150),fill='#fff'); im.save(A+'/saco.png')
im=Image.new('RGB',(2048,512),'#1450d6'); d=ImageDraw.Draw(im); d.rectangle((0,0,2048,26),fill='#ffad0a')
for o in (0,1024): d.text((o+110,120),'Tinta acrílica',font=F(104),fill='#fff'); d.text((o+112,262),'Fosca branca, 18 L',font=F(50),fill='#c9d8ff'); barras(d,o+112,366,250,92,'#fff')
im.save(A+'/rotulo.png')
# frente inteira do saco, para o retrato do produto
im=Image.new('RGB',(1320,880),'#ddd6c8'); d=ImageDraw.Draw(im); d.rectangle((0,190,1320,590),fill='#1450d6'); d.rectangle((0,172,1320,190),fill='#ffad0a'); d.text((110,250),'CIMENTO',font=F(196),fill='#fff'); d.text((114,474),'Uso geral',font=F(64),fill='#c9d8ff'); d.text((110,642),'50 kg',font=F(104),fill='#1450d6'); barras(d,900,640,290,110,'#fff'); im.save(A+'/saco-frente.png')

# ---------- vídeo 07: autopeças, maquiagem e caixas de qualquer loja
def nova(w,h,cor): i=Image.new('RGB',(w,h),cor); return i,ImageDraw.Draw(i)
im,d=nova(1120,700,'#12235c'); d.rectangle((0,0,1120,26),fill='#fff'); d.text((64,84),'Óleo de motor',font=F(136),fill='#fff'); d.text((64,268),'5W30',font=F(210),fill='#ffb21a'); d.text((68,560),'Sintético, 1 L',font=F(62),fill='#c9d8ff'); barras(d,700,560,330,84,'#fff'); im.save(A+'/oleo.png')
im,d=nova(1300,640,'#1450d6'); d.rectangle((0,614,1300,640),fill='#ffad0a'); d.text((70,70),'Bateria',font=F(190),fill='#fff'); d.text((74,316),'60 Ah, 12 V',font=F(104),fill='#c9d8ff'); barras(d,820,474,400,92,'#fff',ean('7891234568069')); im.save(A+'/bateria.png')
im,d=nova(620,700,'#fbf3ec'); d.text((60,120),'Base',font=F(170),fill='#2b1a16'); d.text((62,316),'líquida',font=F(128),fill='#2b1a16'); d.rectangle((64,494,190,502),fill='#c98d63'); d.text((62,540),'Matte, 30 ml',font=F(62),fill='#8a6249'); im.save(A+'/base.png')
def carton(nome,fundo,fita,etq,tinta,cod):
    im,d=nova(1160,800,fundo)
    if fita: d.rectangle((520,0,640,800),fill=fita)
    d.rounded_rectangle((640,440,1090,730),18,fill=etq); d.rectangle((676,476,900,496),fill=tinta); d.rectangle((676,514,820,530),fill='#b9c0cc'); barras(d,690,572,350,126,etq,ean(cod))
    for k,x in enumerate((84,214)): # setas de "este lado para cima"
        d.polygon([(x+45,560),(x+90,620),(x+62,620),(x+62,716),(x+28,716),(x+28,620),(x,620)],fill=tinta if fundo!='#1450d6' else '#fff')
    im.save(f'{A}/{nome}.png')
carton('caixa-parda','#b98a58','#a97b4b','#fff','#5b3d1f','7891234567123'); carton('caixa-branca','#e9edf4',None,'#fff','#1450d6','7891234567246'); carton('caixa-azul','#1450d6',None,'#fff','#12235c','7891234567369')
# etiqueta neutra: só dois traços no lugar do texto e o código de barras
im,d=nova(1000,620,'#ffffff'); d.rounded_rectangle((80,76,620,112),18,fill='#c3ccda'); d.rounded_rectangle((80,140,430,170),15,fill='#dde3ec'); barras(d,80,250,840,290,'#ffffff'); im.save(A+'/etiqueta.png')
