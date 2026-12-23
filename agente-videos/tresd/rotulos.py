"""Desenha os rótulos fictícios (saco de cimento e lata), sem marca de ninguém."""
import re,subprocess,os
from PIL import Image,ImageDraw,ImageFont
A=os.path.dirname(os.path.abspath(__file__)); F=lambda t:ImageFont.truetype('/tmp/inter.ttf',t)
L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011']; G=[''.join(str(1-int(c)) for c in x[::-1]) for x in L]; s='7891234567895'
bits='101'+''.join((L if p=='L' else G)[int(d)] for d,p in zip(s[1:7],'LGLGLG'))+'01010'+''.join(''.join(str(1-int(c)) for c in L[int(d)]) for d in s[7:])+'101'
def barras(d,x,y,w,h,fundo):
    d.rounded_rectangle((x-18,y-14,x+w+18,y+h+14),10,fill=fundo); m=w/95
    for i,b in enumerate(bits):
        if b=='1': d.rectangle((x+i*m,y,x+(i+1)*m,y+h),fill='#0b0d12')
im=Image.new('RGB',(1320,880),'#d9d2c4'); d=ImageDraw.Draw(im); d.rectangle((0,560,1320,800),fill='#1450d6'); d.text((70,588),'CIMENTO',font=F(150),fill='#fff'); d.text((830,640),'50 kg',font=F(84),fill='#ffad0a'); d.rectangle((0,120,1320,360),fill='#1450d6'); d.text((70,150),'CIMENTO',font=F(150),fill='#fff'); im.save(A+'/saco.png')
im=Image.new('RGB',(2048,512),'#1450d6'); d=ImageDraw.Draw(im); d.rectangle((0,0,2048,26),fill='#ffad0a')
for o in (0,1024): d.text((o+110,120),'Tinta acrílica',font=F(104),fill='#fff'); d.text((o+112,262),'Fosca branca, 18 L',font=F(50),fill='#c9d8ff'); barras(d,o+112,366,250,92,'#fff')
im.save(A+'/rotulo.png')
# frente inteira do saco, para o retrato do produto
im=Image.new('RGB',(1320,880),'#ddd6c8'); d=ImageDraw.Draw(im); d.rectangle((0,190,1320,590),fill='#1450d6'); d.rectangle((0,172,1320,190),fill='#ffad0a'); d.text((110,250),'CIMENTO',font=F(196),fill='#fff'); d.text((114,474),'Uso geral',font=F(64),fill='#c9d8ff'); d.text((110,642),'50 kg',font=F(104),fill='#1450d6'); barras(d,900,640,290,110,'#fff'); im.save(A+'/saco-frente.png')
