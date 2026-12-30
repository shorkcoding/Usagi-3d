import * as T from './three.js';
import {v3,group,add,shared,paint,badge,starMesh,heartMesh} from './art.js';
// Five beats, adapted from the Three.js VFX kit timeline.
const clamp=x=>Math.min(1,Math.max(0,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const pulse=(x,a,b,c,d)=>smooth(a,b,x)*(1-smooth(c,d,x));
export function environment(scene){
 const gold=paint('#ffe570','#ff9a20','GLOSS'),pink=paint('#ffb6bb','#f06272','GLOSS');
 const toys=[[-1.16,1.09,.14,.29,true],[1.11,.28,.127,-.29,true],[-.98,.215,.079,-.37,false],[1.51,.787,.080,.21,false]];
 const props=toys.map(([x,y,s,r,k])=>badge(scene,k,k?gold:pink,x,y,-.66,s,r));
 const shadow=new T.ShaderMaterial({
  depthWrite:false,transparent:true,uniforms:{fade:{value:1}},
  vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float fade;void main(){
   float a=dot(v,v);vec2 d=(abs(v)-vec2(.199,.014))*vec2(9.,4.);
   gl_FragColor=vec4(.117,.211,.028,(.34*exp(-a*4.7)+.35*exp(-dot(d,d))*fade)*fade*(1.-smoothstep(.76,1.,a)));
   #include <colorspace_fragment>
  }`
 });
 const floor=add(scene,new T.PlaneGeometry(1.76,.295),shadow,0,-.477,-.8);
 return (t,lift,ratio,reduce)=>{
  floor.scale.x=1-lift*.15;shadow.uniforms.fade.value=1-lift*.53;
  for(let i=0;i<props.length;i++){
   let p=props[i],a=toys[i],w=reduce?0:Math.sin(t*1.72+i*2.1);
   p.position.x=Math.sign(a[0])*Math.min(Math.abs(a[0]),ratio*.41);
   p.position.y=a[1]+.029*w;
   p.rotation.set(.12,.275*w+.18,a[3]+.085*w);
   p.scale.setScalar(a[2]*Math.min(1,ratio/3.35));
   p.visible=ratio>2.7||i<2;
   if(ratio<2.7)p.position.y=(i?.089:1.324)+.028*w;
  }
 };
}
function motes(depth,isStar){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{uDepth:{value:depth},high:{value:!!depth},hot:{value:0},alpha:{value:1},palette:{value:new T.Color()}},
  vertexShader:`varying vec3 norm;varying vec4 clip;
   void main(){
    norm=normalMatrix*mat3(instanceMatrix)*normal;
    clip=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
    gl_Position=clip;
   }`,
  fragmentShader:`varying vec3 norm;varying vec4 clip;
   uniform bool high;uniform sampler2D uDepth;
   uniform vec3 palette;uniform float hot,alpha;
   void main(){
    vec3 n=normalize(norm+vec3(.00001));
    vec3 screen=clip.xyz/max(.0001,clip.w)*.5+.5;
    float fade=1.;
    if(high)fade=smoothstep(.0,.004,texture2D(uDepth,screen.xy).r-screen.z);
    float d=clamp(dot(n,vec3(-.43,.59,.67)),0.,1.);
    vec3 c=palette*(.81+.19*d)+.021*d;
    c+=pow(max(.0001,d),7.)*vec3(1.,.88,.59)*hot;
    gl_FragColor=vec4(c,alpha*fade);
    #include <colorspace_fragment>
   }`
 });
}
export function effects(renderer,scene,camera){
 const root=group(scene);
 const rich=renderer.extensions.has('EXT_color_buffer_float')&&!matchMedia('(pointer:coarse)').matches&&window.innerWidth>=800;
 const size=new T.Vector2(), center=v3(),dummy=new T.Object3D(),source=v3(),socket=v3();
 let depth,composer,bloom,post;
 if(rich){
  depth=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)});
  const target=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:Math.min(4,renderer.capabilities.maxSamples)});
  composer=new T.EffectComposer(renderer,target);
  composer.addPass(new T.RenderPass(scene,camera));
  bloom=new T.UnrealBloomPass(new T.Vector2(1,1),.32,.27,1.08);
  composer.addPass(bloom);
  // Localized optical pulse, adapted from ImpactPostPass. No screen flashes or RGB shifts.
  post=new T.ShaderPass({
   uniforms:{tDiffuse:{value:null},center:{value:new T.Vector2()},power:{value:0},aspect:{value:1}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse;uniform vec2 center;uniform float power,aspect;
    void main(){vec2 d=v-center; vec2 p=d*vec2(aspect,1.);
    gl_FragColor=texture2D(tDiffuse,v-d*power*exp(-dot(p,p)*63.));}`
  });
  composer.addPass(post);composer.addPass(new T.OutputPass());
 }
 const bursts=[starMesh,heartMesh].map((geo,i)=>{
  const mat=motes(depth?.depthTexture,!i);
  mat.uniforms.palette.value.set(i?'#ff8b99':'#ffcc37');
  const obj=new T.InstancedMesh(geo,mat,10);obj.frustumCulled=false;
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage);root.add(obj);return obj;
 });
 let age=2,mode='',reduced=false,anchor=null,seed=17;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const paths=Array.from({length:20},(_,i)=>({angle:Math.PI*2*i/20+.17*rand(),speed:.71+.5*rand(),tilt:rand()*6,size:.035+.04*rand()}));
 function evaluateAt(t){
  age=t;
  const end=mode==='cheek'?.92:1.16, u=t/end;
  root.visible=u<1&&!reduced;
  if(!root.visible){shared.shine.value=0;return}
  const gather=pulse(u,0,.095,.139,.205),burst=smooth(.193,.241,u),cool=1-smooth(.65,1,u);
  const spike=pulse(u,.16,.202,.23,.34),emit=1-(1-clamp((u-.195)/.805))**3;
  shared.shine.value=spike;
  if(anchor)anchor.getWorldPosition(socket);else socket.set(0,.52,.15);
  if(u<.2)source.copy(socket);
  if(post){
   center.copy(source).project(camera);
   post.uniforms.center.value.set(.5+.5*center.x,.5+.5*center.y);
   post.uniforms.power.value=spike*.022;
  }
  for(let j=0;j<2;j++){
   const batch=bursts[j],m=batch.material.uniforms;
   m.alpha.value=cool;m.hot.value=rich?1.32*spike+.42:0;
   batch.count=mode==='cheek'?(j?5:3):j?4:10;
   for(let i=0;i<batch.count;i++){
    const p=paths[i*2+j],a=mode==='cheek'?Math.PI*2*(i+j*.47)/batch.count:p.angle;
    let x=0,y=0,z=0;
    if(mode==='cheek'){
     const s=source.x<0?-1:1;
     x=s*(.081+.10*gather+(.095+(.42+.35*Math.cos(a))*p.speed)*emit);
     y=.063*Math.sin(a)+emit*(.23+.37*Math.sin(a))+.24*u;
     z=.075+Math.sin(a)*.092;
    }else{
     const d=.58+.17*gather+emit*p.speed*.76;
     x=d*Math.sin(a);y=d*Math.cos(a)*.78+u*.41;
     z=.55*Math.sin(a*3)+.16;
    }
    dummy.position.set(source.x+x,source.y+y,source.z+z);
    dummy.rotation.set(.13,.59*Math.sin(a+u*4),p.tilt*.26-.55+u*(j?.32:1.75));
    dummy.scale.setScalar(Math.max(.00001,(.46*gather+burst*(1+.53*spike))*cool*p.size*(j?1.43:1.08)));
    dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);
   }
   batch.instanceMatrix.needsUpdate=true;
  }
 }
 function resize(){
  if(!rich)return;
  renderer.getDrawingBufferSize(size);
  const f=Math.min(1,1500/size.x,1100/size.y);
  composer.setSize(Math.floor(size.x*f),Math.floor(size.y*f));depth.setSize(Math.floor(size.x*f*.5),Math.floor(size.y*f*.5));post.uniforms.aspect.value=size.x/size.y;
 }
 return {trigger(type,node){anchor=node;mode=type;evaluateAt(0)},setReducedMotion(on){reduced=on;if(on)evaluateAt(2)},
  update(dt){evaluateAt(age+dt)},evaluateAt,resize,
  draw(){
   renderer.info.reset();
   if(!root.visible||!rich){renderer.render(scene,camera);return}
   root.visible=false;camera.layers.set(1);renderer.setRenderTarget(depth);renderer.render(scene,camera);camera.layers.set(0);
   renderer.setRenderTarget(null);root.visible=true;composer.render(0);
  },
  bloom(on){if(bloom)bloom.enabled=on},
  dispose(){depth?.dispose();composer?.passes.forEach(p=>p.dispose());composer?.dispose();bursts.forEach(b=>{b.material.dispose();b.dispose()})}
 };
}
