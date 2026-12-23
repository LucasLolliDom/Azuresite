/* A virada: o leitor passa no código de barras, as barras acendem, giram e viram riscos de luz; os riscos assentam no fundo azul do site
   enquanto os materiais de construção sobem do chão, e o logo nasce por trás do ponto mais alto.
   Os materiais vêm de tresd/materiais.py (Blender, feito aqui, sem crédito). Tudo é função do tempo. */
class Serra{
  constructor(el,cod,{x=480,y=210,w=960,h=360,t}){
    Object.assign(this,{x,y,w,h,t}); this.el=$(el); const m=w/95; this.B=ean13(cod).map(([a,n])=>({x:x+(a+n/2)*m,w:n*m}));
    this.el.insertAdjacentHTML('beforeend','<canvas class="rs" width="640" height="360"></canvas><canvas class="rn" width="1920" height="1080"></canvas><div class="sol"></div><div class="atras"></div><div class="monte"><img class="mv"><img class="mf" src="../tresd/serra.webp"><canvas class="lt" width="1920" height="670"></canvas></div><div class="bruma"><i></i><i></i><i></i></div><canvas class="rf" width="640" height="360"></canvas>');
    const r=(s=>()=>(s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,((s^s>>>13)>>>0)/4294967296))(11), az=['#1f6bff','#2f7cff','#5b9bff','#1450d6','#7fb0ff'];
    // riscos: deslocamento lateral, avanço, comprimento, largura, curva, cor, atraso
    this.R=this.B.map((b,i)=>({b,off:(b.x-960)*1.55+(r()-.5)*60,vai:900+r()*1500,ini:0,len:1500+r()*1500,lar:b.w*(.35+r()*.5),cur:.05+r()*.05,cor:az[i%4],at:Math.abs(i-14.5)/15*.13}));
    for(let i=0;i<46;i++) this.R.push({off:-820+r()*1640,vai:2600+r()*2200,ini:-3400-r()*1200,len:900+r()*2100,lar:2+r()*r()*20,cur:.04+r()*.07,cor:az[(r()*5)|0],at:.1+r()*.75,livre:true,perto:r()>.86});
    CLIPES.push(async t=>this.desenha(t)); this.leitor={x:-9,a:0}}
  risco(c,k,p,q,z,lar,alfa){ // um risco é uma curva suave, clara no meio e apagada nas pontas
    const N=22, th=(-90+68*p.g)*Math.PI/180, dx=Math.cos(th),dy=Math.sin(th),nx=-dy,ny=dx, cx=960,cy=390+70*p.g, off=(q.b?(q.b.x-960)*(1-p.g)+q.off*p.g:q.off), len=this.h*(1-p.e)+q.len*p.e, av=q.ini+q.vai*p.v, P=[];
    for(let i=0;i<=N;i++){const u=i/N-.5, s=u*len+av; P.push([(cx+dx*s+nx*(off+q.cur*p.g*s*s/1100))*k,(cy+dy*s+ny*(off+q.cur*p.g*s*s/1100))*k])}
    const g=c.createLinearGradient(...P[0],...P[N]), t=Math.round(alfa*255).toString(16).padStart(2,'0'), f=p.e; g.addColorStop(0,q.cor+(f>.02?'00':t)); g.addColorStop(.28,q.cor+t); g.addColorStop(.72,q.cor+t); g.addColorStop(1,q.cor+(f>.02?'00':t));
    const tra=new Path2D; tra.moveTo(...P[0]); for(let i=1;i<N;i++) tra.quadraticCurveTo(...P[i],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2); tra.lineTo(...P[N]);
    c.strokeStyle=g; if(!z){c.lineWidth=lar*k; c.stroke(tra); return} // z: quanto o traço já é luz (0 = barra chapada)
    for(const [w,o] of [[1,1-.72*z],[.62,.5*z],[.3,.6*z]]){c.globalAlpha=o; c.lineWidth=Math.max(.8,lar*w*k); c.stroke(tra)} const h=c.createLinearGradient(...P[0],...P[N]); h.addColorStop(.12,'#ffffff00'); h.addColorStop(.5+.2*Math.sin(q.off),'#f2f7ff'+t); h.addColorStop(.9,'#ffffff00'); c.globalAlpha=.85*z; c.strokeStyle=h; c.lineWidth=Math.max(.9,lar*.11*k); c.stroke(tra); c.globalAlpha=1}
  async desenha(t){const T=this.t, a=t-T; if(a<-.6||a>12){$('.claro',this.el.parentNode).style.clipPath=a>0?'inset(0 0 0 100%)':''; return this.luz()} const lim=v=>Math.max(0,Math.min(1,v)), sai=v=>1-(1-v)**3, io=v=>v<.5?4*v**3:1-(-2*v+2)**3/2;
    const [s,n,f]=['.rs','.rn','.rf'].map(q=>$(q,this.el).getContext('2d')); for(const c of [s,n,f]){c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation='source-over'; c.clearRect(0,0,c.canvas.width,c.canvas.height); c.globalCompositeOperation='lighter'}
    const X=this.varre(a), some=1-lim((a-2.0)/1.5); // o leitor cruza a tela e apaga o branco por onde passa
    $('.claro',this.el.parentNode).style.clipPath=`inset(0 0 0 ${Math.max(0,X)}px)`;
    if(a>0&&some>0) for(const q of this.R){
      if(q.b){ if(q.b.x>X) continue; const j=a-.62-q.at, p={g:io(lim(j/1.15)),e:sai(lim(j/1.3)),v:lim(j/2.4)**1.6}, br=lim((X-q.b.x)/120), l=q.b.w*(1-p.e)+q.lar*p.e;
        this.risco(s,1/3,p,q,0,l*2.6+30,(.12+.1*p.e)*br*some); this.risco(n,1,p,q,p.e,l*(1+.5*p.e),(.95-.2*p.e)*br*some)}
      else{const j=(a-.7-q.at)/2.1; if(j<=0||j>=1) continue; const p={g:1,e:1,v:sai(j)}, al=Math.min(1,j*6)*(1-j)**.8;
        if(q.perto) this.risco(f,1/3,p,q,0,q.lar*3+26,.5*al); else{this.risco(s,1/3,p,q,0,q.lar*3+16,.26*al); this.risco(n,1,p,q,1,q.lar*.9,.9*al)}}}
    if(X>0&&X<1920){const g=n.createLinearGradient(X-190,0,X+16,0); g.addColorStop(0,'#1f6bff00'); g.addColorStop(.86,'#1f6bff66'); g.addColorStop(.925,'#dfeaff'); g.addColorStop(.96,'#ffffff'); g.addColorStop(1,'#ffffff00'); n.fillStyle=g; n.fillRect(X-190,0,206,1080)}
    await this.luz()}
  varre(a){const k=Math.max(0,Math.min(1,a/.62)), e=k<.5?2*k*k:1-(-2*k+2)**2/2; return -20+1980*e}
  async luz(){const L=this.leitor; if(L.a>0&&!this.X) await this.prepara(); const c=$('.lt',this.el), g=c.getContext('2d'); if(!this.X||L.a<=0){if(this.sujo){g.clearRect(0,0,1920,670); this.sujo=0} return} this.sujo=1;
    const D=this.D??=g.createImageData(1920,670), d=D.data, P=this.X, n=P.length; for(let i=0,j=0;i<n;i++,j+=4){const v=L.x-P[i]; let a=0; if(v>-.012&&v<1.5){a=v<.016?1:v<.05?.34*(1-(v-.016)/.034)+.16:.16*(1-(v-.05)/1.45)**2} if(a>0){const q=a>.5?1:0; d[j]=q?225:70; d[j+1]=q?236:130; d[j+2]=255; d[j+3]=a*L.a*255*this.M[i]} else d[j+3]=0} g.putImageData(D,0,0)}
  async prepara(){const [px,al]=await Promise.all(['../tresd/lado.png','../tresd/serra.webp'].map(async u=>{const i=new Image; i.src=u; await i.decode(); const c=new OffscreenCanvas(1920,670).getContext('2d',{willReadFrequently:true}); c.drawImage(i,0,0,1920,670); return c.getImageData(0,0,1920,670).data})); const N=1920*670; this.X=new Float32Array(N); this.M=new Float32Array(N); for(let i=0;i<N;i++){this.X[i]=(px[i*4]*256+px[i*4+1])/65535*12-6; this.M[i]=al[i*4+3]/255}}
  /* quadros do Blender em sequência; no último, entra a imagem em alta e a câmera segue avançando devagar */
  monta(t0,{fps=30,n=96}={}){const v=$('.mv',this.el), f=$('.mf',this.el), fim=t0+(n-1)/fps; gsap.set(f,{autoAlpha:0}); tl.to(f,{autoAlpha:1,duration:.25,ease:'none'},fim-.02).fromTo($('.monte',this.el),{scale:1},{scale:1.035,duration:6,ease:'sine.inOut'},fim-.6);
    gsap.set(v,{visibility:'hidden'}); CLIPES.push(t=>{if(t<t0-.4||t>fim+1) return; const k=Math.max(1,Math.min(n,1+Math.floor((t-t0)*fps+1e-6))), u=`../build/clipes/serra/${String(k).padStart(4,'0')}.webp`; v.style.visibility=t<t0?'hidden':'visible'; if(v.dataset.s!==u){v.dataset.s=u; v.src=u; return v.decode()}})}
  /* a luz do leitor corre pelos materiais, de um lado ao outro, colada no relevo */
  passa(t,d=2.2,de=-5,ate=5){const L=this.leitor; tl.fromTo(L,{x:de},{x:ate,duration:d,ease:'sine.inOut',immediateRender:false},t).fromTo(L,{a:0},{a:1,duration:.25,ease:'none',immediateRender:false},t).to(L,{a:0,duration:.35,ease:'none'},t+d-.35)}
}
