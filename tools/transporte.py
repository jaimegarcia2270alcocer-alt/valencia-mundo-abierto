"""Prepara los aviones y barcos libres (CC0) de OpenGameArt para el juego.

Uso: python3 tools/transporte.py CARPETA_ORIGINALES   (necesita Blender como módulo: pip install bpy)
Los originales no se suben; sus páginas están en src/modelos/LICENCIAS.md.
"""
import bpy, sys, mathutils, pathlib
from math import pi
D = sys.argv[-1].rstrip('/') + '/'; OUT = str(pathlib.Path(__file__).parent.parent / 'src/modelos/transporte') + '/'
def color(m):
    if not m: return (.6,.6,.6)
    c=m.diffuse_color[:3]
    if m.use_nodes and m.node_tree:
        for n in m.node_tree.nodes:
            if n.type=='BSDF_PRINCIPLED' or n.type=='BSDF_DIFFUSE':
                c=n.inputs[0].default_value[:3]
    return tuple(c)
def suelto(objs,nombre,cajas=lambda o:False,esc=1,tinte={}):
    """malla unica con color por vertice; con «cajas» cada objeto se cambia por su caja"""
    V=[];F=[];C=[]
    dg=bpy.context.evaluated_depsgraph_get()
    for o in objs:
        e=o.evaluated_get(dg); me=e.to_mesh(); M=o.matrix_world; b=len(V)
        if not me.polygons: continue
        if cajas(o):
            P=[M@mathutils.Vector(c) for c in o.bound_box]; mats=[color(m) for m in o.data.materials]; V+=P
            for q in ((0,1,2,3),(7,6,5,4),(4,5,1,0),(3,2,6,7),(1,5,6,2),(4,0,3,7)): F.append([b+i for i in q]); C.append(tinte.get(o.data.materials[0].name,mats[0]))
        else:
            V+=[M@v.co for v in me.vertices]
            for p in me.polygons: F.append([b+i for i in (p.vertices if M.determinant()>0 else reversed(p.vertices))]); m=o.data.materials[p.material_index] if len(o.data.materials) else None; C.append(tinte.get(m.name if m else '',color(m)))
    me=bpy.data.meshes.new(nombre); me.from_pydata([v*esc for v in V],[],F); a=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
    for p,c in zip(me.polygons,C):
        for l in p.loop_indices: a.data[l].color=(*c,1)
    o=bpy.data.objects.new(nombre,me); bpy.context.scene.collection.objects.link(o); return o
def saca(objs,f,girar=0):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
        if girar: o.matrix_world=mathutils.Matrix.Rotation(girar,4,'Z')@o.matrix_world
    bpy.ops.export_scene.gltf(filepath=OUT+f,export_format='GLB',use_selection=True,export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_materials='NONE',export_apply=True,export_yup=True,export_animations=False,export_texcoords=True)
for f,n,body in [('passengerjet_gear_down.blend','reactor','Body'),('private_jet_gear_down.blend','avioneta','Plane Body')]:
    bpy.ops.wm.open_mainfile(filepath=D+f,use_scripts=False)
    L=[o for o in bpy.data.objects if o.type=='MESH']
    esc={'reactor':2.0,'avioneta':1.55}[n]
    T={'Misc':(.55,.56,.57),'Tyre':(.03,.03,.03),'Hub':(.5,.5,.5),'Engine':(.82,.83,.84),'EngineShiny':(.5,.52,.54)}
    r=suelto([o for o in L if o.name!=body],n+'-piezas',esc=esc,tinte=T)
    b=bpy.data.objects[body]; b.matrix_world=mathutils.Matrix.Scale(esc,4)@b.matrix_world
    if n=='reactor':
        a=b.data.color_attributes.new('Col','FLOAT_COLOR','CORNER'); b.data.color_attributes.active_color=a
        for p in b.data.polygons:
            c=b.matrix_world@p.center; cola=c.z>3.6 and abs(c.y)<1.1
            for l in p.loop_indices: a.data[l].color=(.80,.24,.03,1) if cola else (1,1,1,1)
    print(n,len(b.data.polygons),len(r.data.polygons), [round(v,1) for v in b.dimensions])
    bpy.context.view_layer.update(); saca([b],n+'-cuerpo.glb'); saca([r],n+'-piezas.glb')
CUB=11.8
COL=[(.62,.08,.05),(.06,.16,.42),(.75,.42,.05),(.10,.33,.18),(.55,.55,.52),(.35,.07,.06)]
for f,n in [('container-ship-full.blend1_.blend','portacontenedores'),('container-ship-empty.blend','mercante')]:
    bpy.ops.wm.open_mainfile(filepath=D+f,use_scripts=False)
    L=[o for o in bpy.data.objects if o.type=='MESH' and not o.hide_render and len(o.data.polygons) and 'glass' not in str([m.name for m in o.data.materials if m]) and not o.name.startswith(('Circle','Cylinder.0','window'))]
    T={'body.001':(.80,.80,.76),'body color':(.03,.06,.12) if n=='portacontenedores' else (.05,.05,.05),'Material.001':(.45,.06,.04),'deck':(.30,.14,.10),'body.002':(.75,.75,.72),'crain':(.75,.45,.08)}
    for o in []: print(n,o.name,[round(v,2) for v in o.dimensions],len(o.data.polygons)) if not o.name.startswith('crate') else 0
    crates=[o for o in L if o.name.startswith('crate')]; print('contenedores',len(crates))
    r=suelto([o for o in L if not o.name.startswith('crate')],n,tinte=T)
    objs=[r]
    if crates:
        import random; random.seed(4)
        for c in COL:
            pass
        V=[];F=[];C=[]
        for i,o in enumerate(crates):
            P=[o.matrix_world@mathutils.Vector(c) for c in o.bound_box]; b=len(V); V+=P; c=random.choice(COL)
            for q in ((0,1,2,3),(7,6,5,4),(4,5,1,0),(3,2,6,7),(1,5,6,2),(4,0,3,7)): F.append([b+j for j in q]); C.append(c)
        me=bpy.data.meshes.new('c'); me.from_pydata(V,[],F); a=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        for p,c in zip(me.polygons,C):
            for l in p.loop_indices: a.data[l].color=(*c,1)
        k=bpy.data.objects.new('c',me); bpy.context.scene.collection.objects.link(k); bpy.context.view_layer.update(); k.data.update(); bpy.context.view_layer.objects.active=k; k.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); objs.append(k)
    S=mathutils.Matrix.Diagonal((17.5,29,24,1))@mathutils.Matrix.Translation((-.645,1.06,.2)); R=mathutils.Matrix.Rotation(-pi/2,4,'Z')
    for o in objs: o.matrix_world=R@S@o.matrix_world
    bpy.context.view_layer.update()
    pol=[p for p in r.data.polygons]; dk=sorted({round((r.matrix_world@p.center).z,1) for p in pol if r.data.color_attributes['Col'].data[p.loop_indices[0]].color[0]<.31 and r.data.color_attributes['Col'].data[p.loop_indices[0]].color[0]>.29}); print('alturas',n,dk)
    if n=='mercante':
        Z=CUB; V=[];F=[];C=[]
        def caja(x0,y0,x1,y1,z0,z1,c):
            b=len(V); V.extend([(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)])
            for q in ((3,2,1,0),(4,5,6,7),(0,1,5,4),(2,3,7,6),(1,2,6,5),(3,0,4,7)): F.append([b+j for j in q]); C.append(c)
        for x in (-22,-4,14,32): caja(x,-7,x+13,7,Z,Z+1.7,(.16,.24,.19)); caja(x+.6,-6.4,x+12.4,6.4,Z+1.7,Z+2.1,(.42,.36,.24)); caja(x+6,-6.4,x+6.3,6.4,Z+2.1,Z+2.25,(.12,.12,.12))
        for x in (-6.5,29.5):
            caja(x-1.4,-3.4,x+1.4,3.4,Z,Z+3,(.75,.74,.68)); 
            for y in (-2.6,2.6): caja(x-.35,y-.35,x+.35,y+.35,Z+3,Z+17,(.78,.55,.18))
            caja(x-.3,-3.2,x+.3,3.2,Z+15,Z+15.7,(.78,.55,.18))
            for e in (-1,1):
                for k in range(10): a=k/10; caja(x+e*(1+a*12)-.65,-.25,x+e*(1+a*12)+.65,.25,Z+4+a*9-.3,Z+4+a*9+.35,(.82,.80,.74))
        me=bpy.data.meshes.new('h'); me.from_pydata(V,[],F); a=me.color_attributes.new('Col','FLOAT_COLOR','CORNER')
        for p,c in zip(me.polygons,C):
            for l in p.loop_indices: a.data[l].color=(*c,1)
        k=bpy.data.objects.new('h',me); bpy.context.scene.collection.objects.link(k); objs.append(k); bpy.context.view_layer.update()
    saca(objs,n+'.glb')
