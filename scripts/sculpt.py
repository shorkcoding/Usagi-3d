"""Tạo lại lưới cơ sở v3 nếu cần đổi tỉ lệ bằng Python + numpy.
python scripts/sculpt.py
Không cần chạy để chơi hoặc build web. Dùng các chi tách sẵn từ bản v2.
"""
import json, struct
from pathlib import Path
import numpy as np

source=Path(__file__).with_name("base-v2.glb").read_bytes()
size=struct.unpack_from("<I",source,12)[0]
old=json.loads(source[20:20+size])
def read(i):
    a=old["accessors"][i]
    b=old["bufferViews"][a["bufferView"]]
    dtype,cols={5126:("<f4",3),5123:("<u2",1)}[a["componentType"]]
    return np.frombuffer(source,dtype,count=a["count"]*cols,offset=28+size+b["byteOffset"]).reshape(-1,3).copy()

model=dict(asset=dict(version="2.0", generator="Usagi Studio 3 • new silhouette, reshaped limbs, pompom tail",extras=old['asset']['extras']),
           scene=0,scenes=[dict(nodes=[])],meshes=[],nodes=[],buffers=[],bufferViews=[],accessors=[],
           materials=[dict(name=name,pbrMetallicRoughness=dict(baseColorFactor=c,metallicFactor=0,roughnessFactor=1)) for name,c in
                      [('Vanilla',[1,.866,.55,1]),('White',[1,1,1,1])]])
data=bytearray()
def store(array):
    i=len(model["accessors"])
    is_index=array.ndim==1
    a=array.astype("<u2" if is_index else "<f4")
    info=dict(bufferView=i,componentType=5123 if is_index else 5126,count=len(a),type="SCALAR" if is_index else "VEC3")
    if not is_index: info.update(min=a.min(0).tolist(), max=a.max(0).tolist())
    model["accessors"].append(info)
    model["bufferViews"].append(dict(buffer=0,byteOffset=len(data),byteLength=a.nbytes))
    data.extend(a.tobytes())
    data.extend(bytes(-len(data)%4))
    return i

def part(name,points,faces,material=0,center=None):
    assert len(points)<65535 and faces.min()>=0 and faces.max()<len(points)
    a,b,c=points[faces].transpose(1,0,2)
    n=np.cross(b-a,c-a)
    norm=np.zeros_like(points)
    for index in faces.T: np.add.at(norm,index,n)
    norm/=np.maximum(1e-10,np.linalg.norm(norm,axis=1)[:,None])
    prim=dict(attributes=dict(POSITION=store(points),NORMAL=store(norm)),indices=store(faces.flatten()),material=material)
    i=len(model['nodes'])
    model['scenes'][0]['nodes'].append(i)
    model["meshes"].append(dict(name=name,primitives=[prim]))
    model["nodes"].append(dict(mesh=i,name=name,**(dict(translation=center) if center else {})))
    print(name,len(points),len(faces))

def round_mesh(profile,res):
    # Mỗi vòng có chiều ngang, cao độ và chiều sâu riêng. Hai đầu dùng đỉnh chung.
    vertices=[[0,profile[0][1],0]]
    faces=[]
    for row,(width,y,depth) in enumerate(profile[1:-1]):
        start=len(vertices)
        for j in range(res):
            t=2*np.pi*j/res
            vertices.append([width*np.cos(t),y,depth*np.sin(t)])
            a,b=start+j,start+(j+1)%res
            if row==0: faces.append([0,b,a])
            else: faces.extend([[a-res,b-res,a],[a,b-res,b]])
    for j in range(res): faces.append([start+j,start+(j+1)%res,len(vertices)])
    vertices.append([0,profile[-1][1],0])
    return np.array(vertices), np.array(faces)

def sculpt():
    # Các đoạn Bézier nối từ đỉnh đầu xuống bụng, liên tục qua vai.
    crown=(0,1.147,0)
    curve=[crown]
    for b,c,d,count in [
        ((.425,1.147,.384),(.727,.908,.64),(.727,.548,.64),33),
        ((.727,.363,.64),(.658,.242,.59),(.555,.155,.508),22),
        ((.515,.121,.476),(.519,.083,.46),(.513,.034,.45),9),
        ((.481,-.227,.409),(.334,-.359,.325),(0,-.359,0),28)]:
        a=curve[-1]
        for t in np.linspace(0,1,count+1)[1:]:
            u=1-t
            curve.append(np.dot([u**3,3*t*u*u,3*t*t*u,t**3],[a,b,c,d]))
    return round_mesh(curve,128)

part("Body",*sculpt())
for mesh in old["meshes"]:
    name=mesh['name']
    if name=="Body": continue
    p=mesh["primitives"][0]
    points=read(p["attributes"]["POSITION"])
    faces=read(p["indices"]).astype(int)
    x,y,z=points.T
    side=1 if name.endswith("R") else -1
    if name.startswith("Leg"):
        x[:]=(x-side*.174)*.585+side*.184
        y[:]=-.463+(y+.485)*.925
        z[:]*=.68
    elif name.startswith("Arm"):
        # Ép theo chiều vuông góc với cánh tay, giữ tròn đầu bàn tay.
        u,v=x*side-.458,y-.118
        short=.58*u+.815*v
        x[:]=side*(.477+u-.58*short*.408)
        y[:]=.108+v-.815*short*.408
        z[:]*=.72
    else:
        x[:]=side*(.102+(x*side-.145)*.794)
        y[:]=1.12+(y-1.12)*.966
        z[:]*=.86
    part(name,points,faces)
r=.133
part("WhiteTail",*round_mesh([(r*np.sin(t), r*np.cos(t),r*np.sin(t)) for t in np.linspace(0,np.pi,33)],48),material=1,center=[0,-.092,-.492])
model['buffers'].append(dict(byteLength=len(data)))
h=json.dumps(model,separators=(',',':')).encode()
h+=b' '*(-len(h)%4)
out=Path(__file__).resolve().parents[1]/"assets/models/usagi.glb"
out.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(data)+28+len(h),len(h),b'JSON')+h+struct.pack('<I4s',len(data),b'BIN\0')+data)

