import * as T from './three.js';
import {createUsagi} from './usagi.js';
import {effects,environment} from './effects.js';
import {meadow} from './meadow.js';
const $=id=>document.getElementById(id);
const canvas=$('stage'),labels=['Đứng','Vẫy tay','Nhảy','Lộn ngược','Ngủ'],dock=$('dock');
const icons=labels.map((name,i)=>{
 const wave=i===1,hop=i===2,flip=i===3,nap=i===4;
 const tilt=wave?10:hop?-8:flip?180:nap?-17:0;
 const label=document.createElement('button');label.type='button';
 label.setAttribute('aria-pressed',String(!i));
 label.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#603c30" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">
 <g transform="rotate(${tilt} 40 40) translate(0 ${hop?-4:nap?3:0})">
 <g fill="#fff0bd">
 <path d="M33 24C31 13 31 3 35 3C39 3 39 12 39 23L41 23C41 13 42 3 46 3C50 3 49 14 47 24C66 27 74 48 59 58Q57 67 50 70L49 74Q46 78 44 74L43 71H36Q34 78 31 75L30 70Q23 66 21 58C7 48 14 27 33 24Z"/>
 <path d="${hop?'M20 60Q9 59 8 51Q8 47 12 48L20 54M60 60Q68 59 71 51Q72 46 67 47L60 54':wave?'M21 54Q12 60 16 63Q18 64 22 60M57 56Q62 48 68 47Q75 49 61 61':nap?'M26 60Q34 53 33 60Q32 63 29 63M51 61Q47 55 46 60L48 63':'M20 55Q12 62 16 64Q18 65 22 60M60 55Q68 62 64 64Q61 65 58 59'}"/>
 </g>
 <path d="M35 10L36 23M45 10L44 23" stroke="#ffb8b2" stroke-width="2.6"/>
 <g stroke="none" fill="#ffa8a3"><ellipse cx="25" cy="49.5" rx="5" ry="3.4"/><ellipse cx="55" cy="49.5" rx="5" ry="3.4"/></g>
 <path d="M23 41Q24 35 32 33M48 33Q56 35 57 41" stroke-width="2.25"/>
 ${nap||hop?`<path d="M29 45q3 ${nap?4:-5} 6 0M45 45q3 ${nap?4:-5} 6 0"/>`:'<g fill="#4b3027" stroke="none"><circle cx="32" cy="45" r="3.2"/><circle cx="48" cy="45" r="3.2"/></g>'}
 <path d="M36 50q2 4 4 0q2 4 4 0" stroke-width="2.1"/>
 ${nap?'':'<path d="M38 52q2 8 4 0" fill="#ff8c8e" stroke-width="1.9"/>'}
 </g>${nap?'<path d="M56 29h6l-6 7h6M64 14h9l-9 10h9" stroke="#779bce" stroke-width="3.4"/>':wave?'<path d="M67 30Q75 35 72 44M73 27Q80 32 79 38" stroke="#ee9960"/>':hop?'<path d="M18 77Q40 72 62 77" stroke="#c9a477" stroke-width="2.3" stroke-dasharray="5 5"/>':''}
 </svg><span>${name}</span>`;
 $('poses').append(label);return label;
});
let audioOn=false,ctx;
function pop(freq=490){
 if(!audioOn||!window.AudioContext)return;
 ctx??=new AudioContext();ctx.resume();
 const o=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime;
 o.type='sine';o.frequency.setValueAtTime(freq*.58,t);o.frequency.exponentialRampToValueAtTime(freq*1.25,t+.048);o.frequency.exponentialRampToValueAtTime(freq,t+.112);
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.105,t+.014);gain.gain.exponentialRampToValueAtTime(.0001,t+.185);
 o.connect(gain).connect(ctx.destination);o.start();o.stop(t+.19);o.onended=()=>{o.disconnect();gain.disconnect()};
}
let toast;
function notify(s){clearTimeout(toast);$('notice').textContent=s;$('notice').classList.add('show');toast=setTimeout(()=>$('notice').classList.remove('show'),1800)}
async function main(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 renderer.info.autoReset=false;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.1,24);
 camera.position.z=6;camera.updateMatrixWorld(true);
 const rabbit=await createUsagi(scene);
 const animateRoom=environment(scene),fx=effects(renderer,scene,camera);
 let W,H,U,F,time=0,last=0,angle=0,goal=0,pose=0,suit=false,paused=false,capture=false,frameId;
 let reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const points=[new T.Vector3(),new T.Vector3()],drags=new Map(),pinching=[false,false];
 const bubble=$('bubble');
 function size(){
  W=canvas.clientWidth;H=canvas.clientHeight;
  const dpr=Math.min(window.devicePixelRatio,2,Math.sqrt(3300000/(W*H)));
  renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);
  const dockY=dock.getBoundingClientRect().top;
  const small=H<=560&&W>H, portrait=W/H<.76;
  const headroom=small?H*.116:portrait?Math.max(98,H*.147):H*.103;
  const space=small?H*.05:Math.max(55,H*.089);
  const room=dockY-space-headroom;
  U=Math.min(room/2.192,W/(portrait?2.12:2.75));
  F=headroom+U*2.192+(room-2.192*U)*.59;
  F=Math.min(F,dockY-space);
  camera.top=F/U-.485;camera.bottom=camera.top-H/U;camera.right=W/U*.5;camera.left=-camera.right;
  camera.updateProjectionMatrix();
  document.body.style.setProperty('--floor',F+'px');
  document.body.style.setProperty('--dock-top',dockY+'px');
  document.body.style.setProperty('--u',U+'px');
  scene.background?.dispose();scene.background=meadow(W,H,F,U,dpr);fx.resize();
  if(paused)render(0);
 }
 function motion(){
  $('reduce').checked=reduce;fx.setReducedMotion(reduce);
 }
 motion();size();
 let resizeTimer;const resize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(size,72)};
 new ResizeObserver(resize).observe(dock);
 window.addEventListener('resize',resize);
 function project(){
  for(let i=0;i<2;i++){
   const p=rabbit.anchors[i].getWorldPosition(points[i]);
   const visible=p.z>.057;
   p.project(camera);p.x=(p.x+1)*W/2;p.y=(1-p.y)*H/2;p.z=visible?1:0;
  }
 }
 function hit(x,y){
  let dist=Math.max(29,U*.208),side=-1;
  for(let i=0;i<2;i++){
   const p=points[i],d=Math.hypot(x-p.x,(y-p.y)*1.12);
   if(p.z&&d<dist){side=i;dist=d}
  }
  return side;
 }
 function pull(i,dx,dy){
  const a=rabbit.turn.rotation.z,c=Math.cos(angle),r=Math.sin(angle);
  const s=i===0?-1:1;
  let x=(Math.cos(a)*dx*c-Math.sin(a)*dy)/U,y=(-Math.sin(a)*dx*c-Math.cos(a)*dy)/U;
  x=s*Math.max(-.084,Math.min(.40,x*s+.078));y=Math.max(-.18,Math.min(.205,y));
  rabbit.targets[i].set(x,y,.096+.28*Math.abs(x)+Math.max(-.08,Math.min(.25,dx*r/U)));
 }
 function hideHint(){bubble.classList.add('hidden')}
 function faceFront(){goal=Math.round(goal/(Math.PI*2))*Math.PI*2}
 function choose(i){
  pose=i;rabbit.pose(i);faceFront();hideHint();
  icons.forEach((e,index)=>e.setAttribute('aria-pressed',String(i===index)));
  if(i===0){bubble.classList.remove('hidden')}
  fx.trigger('pose');pop(495+i*63);
 }
 icons.forEach((e,i)=>e.onclick=()=>choose(i));
 function clothes(on){
  suit=on;rabbit.dress(suit);hideHint();
  $('suit').setAttribute('aria-pressed',String(suit));$('suit').querySelector('span').textContent=suit?'Cởi đồ':'Mặc đồ';
  fx.trigger('suit');pop(suit?802:417);
 }
 $('suit').onclick=()=>clothes(!suit);
 $('audio').onclick=()=>{
  audioOn=!audioOn;
  $('audio').setAttribute('aria-pressed',String(audioOn));
  $('audio').title=audioOn?'Tắt âm thanh':'Bật âm thanh';
  $('audio').setAttribute('aria-label',$('audio').title);pop();
 };
 $('photo').onclick=()=>{capture=true;pop(681);if(paused)render(0)};
 $('help').onclick=()=>$('guide').showModal();
 $('guide').onclick=e=>{if(e.target===$('guide')&&e.offsetX<0)$('guide').close()};
 $('reduce').onchange=()=>{reduce=$('reduce').checked;motion()};
 canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  const side=hit(e.clientX,e.clientY);
  if(side>=0&&pinching[side])return;
  canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';
  drags.set(e.pointerId,{x:e.clientX,y:e.clientY,side,origin:goal,start:time});
  if(side>=0){
   pinching[side]=true;hideHint();pull(side,0,0);pop(645);
  }
 };
 canvas.onpointermove=e=>{
  const d=drags.get(e.pointerId);
  if(!d){canvas.style.cursor=hit(e.clientX,e.clientY)>=0?'pointer':'grab';return}
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(d.side>=0)pull(d.side,dx,dy);
  else if(!pinching[0]&&!pinching[1]&&Math.abs(dx)>2){
   goal=d.origin+dx/U*2.75;hideHint();
  }
 };
 let previous=-1;
 function release(e){
  const d=drags.get(e.pointerId);if(!d)return;
  drags.delete(e.pointerId);canvas.style.cursor='grab';
  if(d.side>=0){
   const i=d.side;pinching[i]=false;
   if(time-d.start<.105&&e.type==='pointerup'){
    pull(i,(i?1:-1)*U*.083,-U*.013);
    setTimeout(()=>{if(!pinching[i])rabbit.targets[i].setScalar(0)},136);
   }else rabbit.targets[i].setScalar(0);
   if(e.type==='pointerup'){fx.trigger('cheek',rabbit.anchors[i]);pop(830)}
  }else if(e.type==='pointerup'&&time-d.start<.32&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<9){
   if(time-previous<.35)faceFront();
   previous=time;
  }
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,release);
 canvas.addEventListener('keydown',e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){goal+=e.key==='ArrowRight'?.34:-.34;hideHint()}
  if(e.key==='Home')faceFront();
  if(e.code==='Space'&&!e.repeat){
   e.preventDefault();faceFront();hideHint();pull(1,U*.18,-U*.06);
   setTimeout(()=>{if(!pinching[1])rabbit.targets[1].setScalar(0);fx.trigger('cheek',rabbit.anchors[1]);pop(808)},330);
  }
 });
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();notify('Đang khôi phục hình ảnh…')});
 canvas.addEventListener('webglcontextrestored',size);
 function render(dt){
  time+=dt;
  angle+=(goal-angle)*(reduce?1:1-Math.exp(-dt*(drags.size?31:11)));
  rabbit.spin.rotation.y=angle;
  const lift=rabbit.update(dt,time,reduce,Math.max(.085,Math.min(.207,F/U-2.345)));
  project();
  animateRoom(time,lift,W/U,reduce);
  fx.update(dt);fx.draw();
  if(capture){
   capture=false;const shot=document.createElement('a');shot.href=canvas.toDataURL('image/png');shot.download='Usagi-'+(pose+1)+(suit?'-tho-vang':'')+'.png';shot.click();notify('Đã chụp ảnh!');
  }
 }
 function animate(now){
  const dt=Math.min(.058,(now-last)*.001);last=now;
  if(!paused&&!document.hidden&&!$('guide').open)render(dt);
  frameId=requestAnimationFrame(animate);
 }
 render(0);document.body.classList.add('ready');frameId=requestAnimationFrame(animate);
 if(['localhost','127.0.0.1'].includes(location.hostname)&&location.search.includes('qa')){
  window.__THREE_GAME_TEST_HOOKS__={
   setState(i){choose(i);rabbit.reset();time=0;angle=goal=0;render(0);return {state:i}},
   setPausedForScreenshot(on){paused=on},setReducedMotion(on){reduce=on;motion()},
   step(t){render(t)},bloom:fx.bloom,info(){return {W,H,U,F,draws:renderer.info.render.calls,tris:renderer.info.render.triangles,angle,pose,suit,time,points:points.map(p=>p.toArray()),pulls:rabbit.targets.map(p=>p.toArray())}}
  };
 }
 window.addEventListener('pagehide',e=>{
  if(e.persisted)return;
  cancelAnimationFrame(frameId);scene.background.dispose();fx.dispose();
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});renderer.dispose();ctx?.close();
 });
}
main().catch(err=>{console.error(err);$('loading').querySelector('span').textContent='Chưa mở được Usagi. Hãy bật WebGL 2 trong trình duyệt rồi tải lại trang.'});
