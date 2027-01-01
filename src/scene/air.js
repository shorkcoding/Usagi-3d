import {
  BufferGeometry,
  Float32BufferAttribute,
  ShaderMaterial,
  Mesh,
} from "../../vendor/three.js";
// Một lượt vẽ cho cả lớp cánh hoa, đom đóm hoặc ánh sáng lấp lánh trên mặt nước.
export function air(scene) {
  const geo = new BufferGeometry(),
    quad = [],
    xyz = [];
  for (let i = 0; i < 42; i++) {
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [1, 1],
      [-1, 1],
      [-1, -1],
    ]) {
      quad.push(x, y);
      xyz.push(
        (i * 0.618034) % 1,
        (i * i * 0.39743 + i * 0.1934 + 0.16) % 1,
        (i * 0.7219 + 0.41) % 1,
      );
    }
  }
  geo.setAttribute("corner", new Float32BufferAttribute(quad, 2));
  geo.setAttribute("position", new Float32BufferAttribute(xyz, 3));
  const uniforms = {
    kind: { value: 0 },
    u: { value: 0 },
    t: { value: 0 },
    f: { value: 0 },
    h: { value: 0 },
  };
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms,
    vertexShader: `
 attribute vec2 corner;uniform float t,u,f,h,kind;
 varying float a,spin;varying vec2 uvAir;
 void main(){
 vec3 q=position;
 float pulse=sin(t*(1.4+q.z)+q.y*36.);
 float x=q.x,y=q.y;
 float size=h*(.04+q.z*.048);
 spin=q.x*13.+t*q.z;
 if(kind<1.5){
 y=fract(q.y+t*(.037+.04*q.z));
 x+=.046*sin(t*1.18+q.z*15.)+.026*sin(8.*y);
 a=.68+.23*pulse;
 }else if(kind<2.5){
 y=f-h*(.4+.51*y);
 size*=.81;
 a=pow(max(0.,pulse),3.);
 }else{
 y*=.76;x+=.019*sin(t*.49+q.z*15.);y+=.026*pulse;
 size*=1.42;
 a=.38+.35*pulse;
 }
 gl_Position=vec4(2.*x-1.,1.-2.*y,.78,1.);
 uvAir=corner;gl_Position.xy+=corner*size*vec2(u,1.);
 }`,
    fragmentShader: `
 varying float a,spin;varying vec2 uvAir;
 uniform float kind;
 void main(){
 vec2 p=uvAir;
 vec3 c=vec3(1.,.95,.70);
 float alpha;
 if(kind<1.5){
 p=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p;
 p.x*=1.75+.6*sin(spin);
 alpha=1.-smoothstep(.66,.88,length(p));
 c=vec3(1.,.76+.12*cos(spin),.84);
 }else if(kind<2.5){
 c=vec3(1.,1.,.96);
 alpha=1.-smoothstep(.78,.97,length(p)+abs(p.x*p.y)*10.);
 }else{
 alpha=.48*exp(-dot(p,p)*4.)+.52*(1.-smoothstep(.18,.33,length(p)));
 }
 gl_FragColor=vec4(c,alpha*a);
 }`,
  });
  const dots = new Mesh(geo, mat);
  dots.frustumCulled = false;
  dots.renderOrder = -9;
  scene.add(dots);
  return (key, night, enabled, view, t) => {
    const k =
      key === "sakura"
        ? 1
        : key === "beach"
          ? 2
          : night || key === "room" || key === "island"
            ? 3
            : 0;
    dots.visible = enabled && !!k;
    if (!dots.visible) return;
    uniforms.kind.value = k;
    uniforms.t.value = t;
    uniforms.u.value = view.height / view.width;
    uniforms.f.value = view.floor / view.height;
    uniforms.h.value = view.unit / view.height;
  };
}
