import * as T from './three.js';
export const v3=(x,y,z)=>new T.Vector3(x,y,z);
export function group(parent,x=0,y=0,z=0){
 const b=new T.Group(); b.position.set(x,y,z); parent.add(b);return b;
}
export function add(parent,g,m,x=0,y=0,z=0){
 const obj=new T.Mesh(g,m);obj.position.set(x,y,z);parent.add(obj);return obj;
}
const unit=new T.SphereGeometry(1,36,24);
export function oval(p,m,x,y,z,a,b,c){
 const o=add(p,unit,m,x,y,z);o.scale.set(a,b,c);return o;
}
export const srgb=hex=>new T.Color(hex).convertLinearToSRGB();
export const shared={pullL:{value:v3()},pullR:{value:v3()},suit:{value:0},cheek:{value:0},shine:{value:0}};
// Model-space falloff keeps the drawn details and the surface attached while stretching.
const vertex=`
uniform vec3 pullL,pullR;
uniform float suit;
varying vec3 n, local, viewPos;
varying float fold;
#ifdef BODY
attribute vec3 jacket;
attribute vec3 jacketNormal;
#endif
float weight(vec3 p, float s){
 vec3 d=(p-vec3(.489*s,.477,.45))*vec3(3.1,4.57,1.75);
 return exp(-dot(d,d))*smoothstep(.08,.27,abs(p.x));
}
void main(){
 vec3 p=position, norm=normal;
 local=p;fold=0.;
 #ifdef BODY
 p+=jacket*suit;
 norm=mix(normal,jacketNormal,suit);
 #endif
 #ifdef SOFT
 vec3 dl=pullL*weight(position,-1.);
 vec3 dr=pullR*weight(position,1.);
 vec3 delta=dl+dr;
 vec3 gl=-2.*(position-vec3(-.489,.477,.45))*vec3(9.61,20.88,3.06);
 vec3 gr=-2.*(position-vec3(.489,.477,.45))*vec3(9.61,20.88,3.06);
 norm=norm-gl*dot(norm,dl)-gr*dot(norm,dr);
 p+=delta;
 #endif
 n=normalMatrix*norm;
 vec4 v=modelViewMatrix*vec4(p,1.);
 viewPos=v.xyz;
 gl_Position=projectionMatrix*v;
}`;
const fragment=`
uniform vec3 lightColor,darkColor;
uniform float shine,suit,cheek;
varying vec3 n,local,viewPos;
float sat(float v){return clamp(v,0.,1.);}
float sq(float x){return x*x;}
void main(){
 vec3 N=normalize(n+vec3(1e-5));
 float diffuse=dot(N,vec3(-.45,.65,.61));
 float light=smoothstep(-.82,.80,diffuse)*.74+.26*sat(.56+N.y*.64);
 float rim=pow(max(.0001,1.-abs(N.z)),2.0);
 vec3 c=mix(darkColor,lightColor,light);
 float ao=0.;
 #ifdef PLUSH
 vec3 cloth=mix(vec3(.93,.545,.16),vec3(1.,.905,.46),light);
 float dressed=suit;
 #ifdef BODY
 vec2 h=abs((local.xy-vec2(0.,.600))/vec2(.574,.407));
 float edge=pow(max(.0001,pow(max(h.x,.0001),2.23)+pow(max(h.y,.0001),2.23)),1./2.23);
 edge=max(edge,1.6-smoothstep(-.1,.20,local.z));
 dressed*=smoothstep(.981,1.015,edge);
 float border=1.-smoothstep(.0001,.060,abs(edge-1.004));
 ao+=suit*border*.36;
 cloth+=.05*(1.-smoothstep(.01,.065,abs(edge-1.095)));
 // Warm occlusion at the ear roots, under the cheeks and next to the paws.
 vec3 ears=(vec3(abs(local.x),local.yz)-vec3(.14,1.175,-.045))*vec3(5.,11.,5.);
 ao+=.23*exp(-dot(ears,ears));
 ao+=.18*exp(-sq((local.y-.135)*15.));
 vec3 arm=(vec3(abs(local.x),local.yz)-vec3(.51,.083,.01))*vec3(6.,6.,6.);
 ao+=.20*exp(-dot(arm,arm));
 vec2 uv=(vec2(abs(local.x),local.y)-vec2(.411,.468))/vec2(.144,.094);
 float blush=length(uv);
 float pink=(1.-smoothstep(.55,1.09,blush))*.66+(1.-smoothstep(.83,1.65,blush))*.24;
 pink*=smoothstep(.10,.38,local.z);
 c=mix(c,mix(vec3(.99,.64,.66),vec3(1.,.49,.54),cheek),pink);
 #endif
 #ifdef EAR
 vec2 ea=vec2((abs(local.x)-(.154-(local.y-1.24)*.07))/.055,(local.y-1.382)/.261);
 float v=1.-smoothstep(.83,1.04,length(ea));
 c=mix(c,mix(vec3(.91,.52,.50),vec3(1.,.735,.738),light),v*smoothstep(-.05,.018,local.z));
 ao+=.18*(1.-smoothstep(1.135,1.24,local.y));
 #endif
 #ifdef FOOT
 ao+=.18*smoothstep(-.425,-.321,local.y);
 #endif
 c=mix(c,cloth,dressed);
 c+=vec3(.035,.028,.015)*pow(max(.0001,diffuse),6.);
 c-=ao*vec3(.47,.69,.66);
 c+=rim*vec3(.098,.132,.12)*(.6+.4*N.y)+shine*rim*.16;
 // A very fine matte toy finish.
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 c+=(grain-.5)*.021;
 #endif
 #ifdef GLOSS
 c+=.12*pow(max(.0001,dot(N,vec3(-.34,.52,.783))),15.);
 c+=rim*.033;
 #endif
 gl_FragColor=vec4(sRGBTransferEOTF(vec4(clamp(c,0.,1.),1.)).rgb,1.);
 #include <colorspace_fragment>
}`;
export function paint(light,dark,options=''){
 let defines={};for(const word of options.split(' '))if(word)defines[word]=1;
 return new T.ShaderMaterial({defines,uniforms:{...shared,lightColor:{value:srgb(light)},darkColor:{value:srgb(dark)}},vertexShader:vertex,fragmentShader:fragment});
}
// Rounded, inflated five-point charms. Ring sections form a cushion rather than a flat face.
export function charm(star=true){
 const cross=star?80:86, profile=18, verts=[],tris=[],a=[];
 if(star){
  const corners=[];
  for(let i=0;i<10;i++){
   const t=Math.PI*.5+Math.PI*i/5, r=i%2?.57:1.10;
   corners.push([Math.cos(t)*r,Math.sin(t)*r]);
  }
  for(let i=0;i<10;i++){
   const p=corners[(i+9)%10],q=corners[i],r=corners[(i+1)%10],f=i%2?.21:.32;
   for(let j=0;j<8;j++){
    const t=j/8;
    a.push([0,1].map(k=>q[k]+f*((p[k]-q[k])*(1-t)**2+(r[k]-q[k])*t*t)));
   }
  }
 }else{
  for(let i=0;i<cross;i++){
   const t=-Math.PI*2*i/cross;
   a.push([Math.sin(t)**3,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2)/16]);
  }
 }
 for(let j=0;j<=profile;j++){
  const phi=Math.PI*j/profile, s=Math.sin(phi);
  for(let i=0;i<cross;i++){
   const [x,y]=a[i],v=verts.length/3,k=v+(i===cross-1?1-cross:1);
   const smooth=.1*(1-s);
   verts.push(x*s/(1+smooth),y*s/(1+smooth),.46*Math.cos(phi));
   if(j<profile)tris.push(v,v+cross,k,k,v+cross,k+cross);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(tris);geo.computeVertexNormals();
 const normals=geo.attributes.normal;
 for(let i=0;i<cross;i++){
  normals.setXYZ(i,0,0,1);normals.setXYZ(profile*cross+i,0,0,-1);
 }
 return geo;
}
export const starMesh=charm(),heartMesh=charm(false);
export function badge(p,star,mat,x,y,z,s,angle){
 let b=add(p,star?starMesh:heartMesh,mat,x,y,z);b.scale.setScalar(s);b.rotation.z=angle;return b;
}
