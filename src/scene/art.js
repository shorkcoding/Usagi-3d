import { relief } from "../character/wardrobe/fabric.js";
import * as T from "../../vendor/three.js";
import { inkVertex, celFragment } from "./ink.js";
export const v3 = (x, y, z) => new T.Vector3(x, y, z);
export function group(parent, x = 0, y = 0, z = 0) {
  const b = new T.Group();
  b.position.set(x, y, z);
  parent.add(b);
  return b;
}
export function add(parent, g, m, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(g, m);
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
const unit = new T.SphereGeometry(1, 36, 24);
export function oval(p, m, x, y, z, a, b, c) {
  const o = add(p, unit, m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
export const srgb = (hex) => new T.Color(hex).convertLinearToSRGB();
export const shared = {
  pullL: { value: v3() },
  pullR: { value: v3() },
  puff: { value: v3() },
  look: { value: 0 },
  suit: { value: 0 },
  cheek: { value: 0 },
  shine: { value: 0 },
};
const vertex = `
uniform vec3 pullL,pullR,puff;
#ifdef FLEX
attribute float alongArm;
#endif
uniform float suit,look;
varying vec3 n, local;
#ifdef BAND
attribute vec2 seamDist;
varying vec2 selve;
#endif
${inkVertex}
#ifdef BODY
attribute vec3 jacket;
attribute vec3 jacketNormal;
#endif
#ifdef EAR
attribute vec3 earRest;
#endif
float weight(vec3 p, float s){
 vec3 d=(p-vec3(.489*s,.477,.45))*vec3(3.1,4.57,1.75);
 return exp(-dot(d,d))*smoothstep(.08,.27,abs(p.x));
}
void main(){
 vec3 p=position, norm=normal;
 local=p;
 #ifdef FLEX
 local=vec3(.458+alongArm,.118,0.);
 #endif
 #ifdef BAND
 selve=seamDist;
 #endif
 #ifdef EAR
 local=earRest;
 #endif
 #ifdef BODY
 p+=jacket*suit;
 norm=mix(normal,jacketNormal,suit);
 #endif
 ${relief}
 #ifdef SOFT
 vec3 dl=(pullL+puff.x*vec3(-.146,-.026,.082))*weight(position,-1.);
 vec3 dr=(pullR+puff.y*vec3(.146,-.026,.082))*weight(position,1.);
 vec3 delta=dl+dr;
 vec3 gl=-2.*(position-vec3(-.489,.477,.45))*vec3(9.61,20.88,3.06);
 vec3 gr=-2.*(position-vec3(.489,.477,.45))*vec3(9.61,20.88,3.06);
 norm=norm-gl*dot(norm,dl)-gr*dot(norm,dr);
 p+=delta;
 #endif
 n=normalMatrix*norm;
 vec4 v=modelViewMatrix*vec4(p,1.);
 inkOffset(v, n, p);
 gl_Position=projectionMatrix*v;
}`;
export function paint(light, dark, options = "") {
  let defines = {};
  for (const word of options.split(" ")) if (word) defines[word] = 1;
  return new T.ShaderMaterial({
    defines,
    uniforms: {
      ...shared,
      lightColor: { value: srgb(light) },
      darkColor: { value: srgb(dark) },
    },
    vertexShader: vertex,
    fragmentShader: celFragment,
  });
}
// Vỏ nét mực dùng cùng lưới, trọng số má và hình học áo với lớp màu.
export function outline(mesh, width = 0.023, color = "#40261e") {
  const border = paint(color, color);
  border.side = T.BackSide;
  border.defines = { ...mesh.material.defines, INK: 1 };
  border.uniforms.thickness = { value: width };
  const edge = add(mesh, mesh.geometry, border);
  edge.name = mesh.name + "Ink";
  edge.raycast = () => {};
  return edge;
}

export function charm(star = true) {
  const cross = star ? 80 : 86,
    profile = 18,
    verts = [],
    tris = [],
    a = [];
  if (star) {
    const corners = [];
    for (let i = 0; i < 10; i++) {
      const t = Math.PI * 0.5 + (Math.PI * i) / 5,
        r = i % 2 ? 0.57 : 1.1;
      corners.push([Math.cos(t) * r, Math.sin(t) * r]);
    }
    for (let i = 0; i < 10; i++) {
      const p = corners[(i + 9) % 10],
        q = corners[i],
        r = corners[(i + 1) % 10],
        f = i % 2 ? 0.21 : 0.32;
      for (let j = 0; j < 8; j++) {
        const t = j / 8;
        a.push(
          [0, 1].map(
            (k) =>
              q[k] + f * ((p[k] - q[k]) * (1 - t) ** 2 + (r[k] - q[k]) * t * t),
          ),
        );
      }
    }
  } else {
    for (let i = 0; i < cross; i++) {
      const t = (-Math.PI * 2 * i) / cross;
      a.push([
        Math.sin(t) ** 3,
        (13 * Math.cos(t) -
          5 * Math.cos(2 * t) -
          2 * Math.cos(3 * t) -
          Math.cos(4 * t) +
          2) /
          16,
      ]);
    }
  }
  for (let j = 0; j <= profile; j++) {
    const phi = (Math.PI * j) / profile,
      s = Math.sin(phi);
    for (let i = 0; i < cross; i++) {
      const [x, y] = a[i],
        v = verts.length / 3,
        k = v + (i === cross - 1 ? 1 - cross : 1);
      const smooth = 0.1 * (1 - s);
      verts.push(
        (x * s) / (1 + smooth),
        (y * s) / (1 + smooth),
        0.46 * Math.cos(phi),
      );
      if (j < profile) tris.push(v, v + cross, k, k, v + cross, k + cross);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geo.setIndex(tris);
  geo.computeVertexNormals();
  const normals = geo.attributes.normal;
  for (let i = 0; i < cross; i++) {
    normals.setXYZ(i, 0, 0, 1);
    normals.setXYZ(profile * cross + i, 0, 0, -1);
  }
  return geo;
}
export const starMesh = charm(),
  heartMesh = charm(false);
export function badge(p, star, mat, x, y, z, s, angle) {
  let b = add(p, star ? starMesh : heartMesh, mat, x, y, z);
  b.scale.setScalar(s);
  b.rotation.z = angle;
  return b;
}
