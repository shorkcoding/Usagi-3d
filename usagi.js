import * as T from './three.js';
import {add,group,oval,v3,paint,shared,badge} from './art.js';
const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
const tau=Math.PI*2;
function fitSuit(geo){
 const p=geo.attributes.position,n=geo.attributes.normal;
 const deltas=new Float32Array(p.array.length);
 const jacket=geo.clone(),q=jacket.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const h=(Math.abs(x/.574)**2.23+Math.abs((y-.600)/.407)**2.23)**(1/2.23);
  const d=Math.max(h,1.6-smooth((z+.1)/.3));
  const height=(.041+.014*Math.exp(-(((d-1.085)/.069)**2)))*smooth((d-.966)/.132);
  const k=i*3;
  for(let j=0;j<3;j++)q.array[k+j]+=deltas[k+j]=n.array[k+j]*height;
 }
 jacket.computeVertexNormals();
 geo.setAttribute('jacket',new T.BufferAttribute(deltas,3));
 geo.setAttribute('jacketNormal',jacket.attributes.normal.clone());jacket.dispose();
}
export async function createUsagi(scene){
 const gltf=await new T.GLTFLoader().loadAsync('./usagi.glb');
 const pieces=gltf.scene;
 const spin=group(scene,0,.566,0),turn=group(spin),body=group(turn,0,-.566,0);
 const butter=type=>paint('#fff2c4','#e6ac6b','PLUSH '+type);
 const coat=butter('BODY SOFT'),fur=butter(''),earM=butter('EAR'),foot=butter('FOOT');
 const ink=paint('#442620','#25131a','SOFT'),brown=paint('#563027','#3f1c19','SOFT');
 const velvet=paint('#3c201e','#190f13','GLOSS'),milk=paint('#fffefa','#fff6d8');
 const cheekM=paint('#85433d','#662f30','SOFT'),tongue=paint('#ff99a1','#e97077','GLOSS');
 const take=(key,parent,material)=>{
  let mesh=pieces.getObjectByName(key);mesh.material.dispose();mesh.material=material;parent.add(mesh);return mesh;
 };
 const base=take('Body',body,coat);fitSuit(base.geometry);
 base.updateWorldMatrix(true,false);
 base.layers.enable(1);
 const ray=new T.Raycaster(v3(0,0,2),v3(0,0,-1));
 function surface(x,y){
  ray.ray.origin.set(x,y,2);
  const hit=ray.intersectObject(base,false)[0];if(!hit)throw Error('face out of bounds');
  return hit.point.z;
 }
 function line(parent,pts,r,material=ink,dz=.006){
  const path=pts.map(([x,y])=>v3(x,y,surface(x,y)+dz));
  const tube=new T.TubeGeometry(new T.CatmullRomCurve3(path),Math.max(10,pts.length*4),r,10,false);
  add(parent,tube,material);
  for(const p of [path[0],path[path.length-1]]){
   const cap=new T.SphereGeometry(r,12,10);cap.translate(p.x,p.y,p.z);add(parent,cap,material);
  }
 }
 const mouth=group(body),snooze=group(body);
 line(snooze,[[-.051,.467],[-.03,.449],[0,.471],[.03,.449],[.051,.467]],.012);
 const resting=[];
 line(mouth,[[-.081,.483],[-.071,.457],[-.046,.447],[-.017,.456],[0,.488],[.015,.457],[.044,.447],[.07,.459],[.081,.482]],.0143);
 line(mouth,[[-.042,.448],[-.035,.408],[-.018,.387],[.003,.385],[.026,.402],[.034,.445]],.013,ink,.004);
 oval(mouth,velvet,-.004,.429,surface(0,.424)+.005,.041,.048,.012);
 oval(mouth,tongue,-.006,.419,surface(0,.419)+.017,.024,.026,.008);
 line(mouth,[[-.032,.359],[-.022,.344],[-.004,.338]],.0096,brown,.005);
 const arms=[],ears=[],feet=[],eyes=[],closed=[],anchors=[];
 const extras=group(body);
 const toast=paint('#965134','#632d28','GLOSS'),pearl=paint('#fffdf3','#e3cfb0','GLOSS');
 for(let y of [.035,-.125]){
  const b=group(extras,0,y,surface(0,y)+.049);
  b.rotation.x=y<0?.42:0;
  oval(b,toast,0,0,0,.053,.053,.021);
  oval(b,pearl,0,0,.012,.032,.032,.016);
  for(const t of [-1,1])oval(b,toast,t*.011,0,.028,.0055,.006,.002);
 }
 const pawAnchor=group(scene);
 for(let i=0;i<2;i++){
  const s=i?1:-1,L=i?'R':'L';
  const arm=group(body,s*.458,.118,.018);
  take('Arm'+L,arm,fur).position.copy(arm.position).multiplyScalar(-1);
  const leg=group(body,s*.174,-.27,.005);
  take('Leg'+L,leg,foot).position.copy(leg.position).multiplyScalar(-1);
  const ear=group(body,s*.138,1.12,-.04);
  take('Ear'+L,ear,earM).position.copy(ear.position).multiplyScalar(-1);
  arms.push(arm);ears.push(ear);feet.push(leg);
  if(i)arm.add(pawAnchor);
  line(body,[[.15,.926],[.203,.928],[.270,.903],[.335,.851],[.389,.78],[.414,.697]].map(([x,y])=>[x*s,y]),.0157,brown);
  const eye=group(body,.209*s,.613,surface(.209*s,.613)+.002);
  eye.rotation.y=.257*s;eye.rotation.x=-.096;
  oval(eye,velvet,0,0,0,.076,.078,.037);
  oval(eye,milk,-.016,.024,.034,.023,.022,.006);
  oval(eye,milk,.020,-.031,.032,.011,.009,.004);
  eyes.push(eye);
  const lid=group(body);
  line(lid,[[.153,.603],[.181,.626],[.21,.635],[.24,.625],[.268,.601]].map(([x,y])=>[x*s,y]),.0145);
  closed.push(lid);
  const sleepy=group(body);
  line(sleepy,[[.151,.615],[.178,.596],[.213,.589],[.246,.597],[.268,.615]].map(([x,y])=>[x*s,y]),.013);
  resting.push(sleepy);
  for(let j=-1;j<2;j++){
   const x=.411*s+.046*j,y=.47-.005*Math.abs(j);
   line(body,[[x-.012,y-.025],[x-.003,y+.001],[x+.014,y+.024]],.0105,cheekM,.0045);
  }
  anchors.push(group(body,.411*s,.467,surface(.411*s,.467)));
 }
 const pillow=group(pawAnchor,.181,-.165,.018);
 const white=paint('#ffffff','#dbcdb8','GLOSS');
 const puff=badge(pillow,true,white,0,0,0,.198,-.39);
 puff.rotation.x=-.3;
 // A separate local space keeps the soft hood, cuffs and charm attached to the pose.
 for(const limb of [...arms,...feet,...ears])limb.children[0].layers.enable(1);
 const pulls=[shared.pullL.value,shared.pullR.value],targets=[v3(),v3()],vels=[v3(),v3()];
 const weights=[1,0,0,0,0], tmp=v3();
 let pose=0,dressed=false,started=-10,blinkAt=3.1,elapsed=0;
 function update(dt,time,reduce,jumpHeight){
  elapsed=time;
  const t=reduce?0:time,age=time-started;
  const speed=reduce?1:1-Math.exp(-dt*10);
  for(let i=0;i<5;i++)weights[i]+=((i===pose?1:0)-weights[i])*speed;
  let pinch=0;
  for(let i=0;i<2;i++){
   const p=pulls[i],u=targets[i],v=vels[i];
   if(reduce){p.copy(u);v.setScalar(0);}
   else{
    const steps=Math.ceil(dt*120);
    for(let j=0;j<steps;j++){
     const h=dt/steps,k=u.lengthSq()?40:22;
     v.addScaledVector(tmp.subVectors(u,p),h*k*k).multiplyScalar(Math.exp(-h*(k===40?52:17)));
     p.addScaledVector(v,h);
    }
   }
   pinch=Math.max(pinch,sat(p.length()*6));
  }
  shared.cheek.value=pinch;
  shared.suit.value+=((dressed?1:0)-shared.suit.value)*(reduce?1:1-Math.exp(-dt*17));
  const cloth=shared.suit.value;
  extras.visible=pillow.visible=cloth>.025;
  extras.scale.x=extras.scale.y=Math.max(.01,cloth);pillow.scale.setScalar(Math.max(.01,cloth));
  const [,wave,hop,flip,sleep]=weights;
  const breath=Math.sin(t*2.61),sway=Math.sin(t*2);
  const cycle=reduce?.48:((age+.02)%1.36)/1.36;
  const leap=sat((cycle-.135)/.649);
  const rise=hop*4*leap*(1-leap), squash=hop*(1-smooth(Math.abs(cycle-.105)*10)+.72*(1-smooth(Math.abs(cycle-.823)*10)));
  const angle=flip*Math.PI-.136*wave-.115*rise+sleep*(.22+.026*breath);
  const bounce=reduce?0:Math.sin(age*14)*Math.exp(-age*6)*.07;
  const h=1+.009*breath-.115*squash+.022*rise-.074*sleep-.024*pinch+bounce;
  turn.scale.set(1-(h-1)*.63,h,1-(h-1)*.32);
  turn.rotation.z=angle;
  turn.rotation.x=sleep*.205;
  turn.position.y=1.051*(h-1)+jumpHeight*rise+.018*wave+.007*sleep+.064*flip+.11*Math.sin(flip*Math.PI);
  turn.position.x=.018*sway*wave;
  if(t-blinkAt>.19)blinkAt=t+3.26+.92*Math.sin(t*.68);
  const blink=reduce?0:Math.max(0,1-Math.abs(t-blinkAt-.093)*10.75);
  for(let i=0;i<2;i++){
   const s=i?1:-1,wiggle=i?Math.sin(t*8):0;
   arms[i].rotation.z=s*((i?1.40+wiggle*.265:.095)*wave+1.11*hop+.32*flip-.19*sleep-.23*cloth);
   arms[i].rotation.y=-s*(wave*(i?.60:.08)+hop*.29+sleep*.75+cloth*.22);
   arms[i].rotation.x=wave*i*.61+hop*.32;
   arms[i].position.x=s*(.458+(i?.015:.01)*wave+.036*hop+.008*cloth);
   arms[i].position.z=.018+wave*(i?.137:.015)+hop*.107+sleep*.179+cloth*.064;
   arms[i].scale.setScalar(1+cloth*.08+.29*wave*i+.17*hop);
   feet[i].rotation.z=s*(.07+.21*wave*i+.55*hop+.14*flip);
   feet[i].rotation.x=-sleep*.42-hop*(i?.8:-.18);
   feet[i].position.y=-.27+rise*(i?.045:.015);
   ears[i].rotation.z=-s*(.024+hop*.23+wave*.065+sleep*.19)+.023*breath+.028*wave*wiggle;
   ears[i].rotation.x=sleep*.55+rise*.21;
   ears[i].scale.set(1+cloth*.13,1-.045*flip-.06*squash+.015*cloth,1+.13*cloth);
   const squish=sat(pulls[i].length()*6.2);
   const close=sleep>.51||hop>.63||squish>.41;
   const asleep=sleep>.51&&pinch<.25;
   resting[i].visible=asleep;eyes[i].visible=!close;closed[i].visible=close&&!asleep;
   eyes[i].scale.y=Math.max(.035,1-blink*.98-.43*squish);
   eyes[i].scale.x=1+.08*squish;
  }
  mouth.visible=sleep<=.51||pinch>=.25;snooze.visible=!mouth.visible;
  return rise;
 }
 return {spin,turn,anchors,pawAnchor,targets,update,body,weights,
  pose(i){pose=i;started=elapsed},
  dress(on){dressed=on},
  reset(){weights.fill(0);weights[pose]=1;started=0;blinkAt=3.1;for(const p of [...targets,...pulls,...vels])p.setScalar(0);}
 };
}
