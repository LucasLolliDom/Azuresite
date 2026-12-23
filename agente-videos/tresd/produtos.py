"""Retrato de cada produto da serra, em fundo transparente (a sombra é do vídeo), para a abertura, a ficha e a comparação do vídeo 05.
Uso: python produtos.py SAIDA lata,saco,tijolo,tubo,bloco,vergalhao [amostras]"""
import sys,os
AQ=os.path.dirname(os.path.abspath(__file__)); sai,nomes,am=sys.argv[1],sys.argv[2].split(','),int((sys.argv+['24'])[3]); sys.argv=['materiais.py',sai]
fonte=open(AQ+'/materiais.py').read().split('# ---------- montagem')[0].replace('os.path.abspath(__file__)',repr(AQ+'/materiais.py')); exec(fonte)
FRENTE=mat('saco frente','',img=AQ+'/saco-frente.png',rug=.62,ruido=14,relevo=.35)
def ob(me,loc=(0,0,0),rot=(0,0,0),filhos=()):
    o=bpy.data.objects.new(me.name,me); S.collection.objects.link(o); o.location=loc; o.rotation_euler=[math.radians(r) for r in rot]
    for f in filhos: c=bpy.data.objects.new(f.name,f); S.collection.objects.link(c); c.parent=o
    return o
def monta(n):
    """devolve (centro do olhar, altura do quadro em metros)"""
    if n=='lata': ob(CORPO,rot=(0,0,192),filhos=(FAIXA,)); return (0,0,.18),.50
    if n=='saco':
        s=SAC.copy(); u=s.uv_layers.active; s.materials.clear(); s.materials.append(FRENTE)
        for lp in s.loops: c=s.vertices[lp.vertex_index].co; u.data[lp.index].uv=(c.x/.66+.5,c.y/.44+.5)
        ob(s,(0,.02,.22),(74,0,0)); return (0,0,.22),.72
    if n=='tijolo': ob(TIJOLO,(-.02,0,0),(0,0,24)); return (0,0,.095),.44
    if n=='bloco': ob(BLOCO,(0,0,0),(0,0,24)); return (0,0,.093),.52
    if n=='tubo':
        for c in range(3):
            for i in range(3-c): ob(TUBO,((i-1)*.152+c*.076,.6,c*.1315))
        return (0,0,.2),.62
    for c in range(5):
        for i in range(9-c): ob(VERG,((i-4)*.0262+c*.0131,.7,c*.0228))
    return (0,0,.085),.50
def luz(loc,alvo,pot,t,cor='#ffffff'):
    d=bpy.data.lights.new('l','AREA'); d.energy=pot; d.color=rgb(cor)[:3]; d.size=t; o=bpy.data.objects.new('l',d); S.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(alvo)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
R=S.render; R.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=am; C.use_denoising=True; C.max_bounces=3; C.use_adaptive_sampling=True; C.adaptive_threshold=.03; R.threads_mode='FIXED'; R.threads=2
R.film_transparent=True; R.resolution_x=R.resolution_y=800; R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; S.view_settings.view_transform='Standard'; S.view_settings.look='None'; S.view_settings.exposure=-.25
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.75
os.makedirs(sai,exist_ok=True)
for n in nomes:
    for o in list(S.collection.objects): bpy.data.objects.remove(o)
    alvo,alt=monta(n); cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); S.collection.objects.link(cam); S.camera=cam; cd.lens=70; d=alt*70/36
    p=Vector(alvo)+Vector((0,-d*.975,d*.22)); cam.location=p; cam.rotation_euler=(Vector(alvo)-p).to_track_quat('-Z','Y').to_euler(); k=alt/.5
    luz((-1.6*k,-1.6*k,2.2*k),alvo,48*k*k,1.3*k); luz((1.9*k,-.6*k,1.3*k),alvo,20*k*k,1.0*k,'#e6efff'); luz((.3*k,1.9*k,1.9*k),alvo,38*k*k,1.2*k)
    R.filepath=f'{sai}/{n}.png'; bpy.ops.render.render(write_still=True); print('PRODUTO',n,flush=True)
