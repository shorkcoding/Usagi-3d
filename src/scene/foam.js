import { foldedTowel } from "./bath-towel.js";
import * as T from "../../vendor/three.js";
import { group } from "./art.js";
import { createTub } from "./bathtub.js";
import { patches } from "../config/bath.js";
import { pulse } from "../character/meal-styles.js";
const vert = `
varying vec2 p;
void main(){
 p=uv*2.-1.;
 gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
}`;
const frag = `
varying vec2 p;
float edge(float r,float v){
 float a=clamp(fwidth(v)*.61,.012,.13);
 return 1.-smoothstep(r-a,r+a,v);
}
void main(){
 float d=length(p), a=edge(.977,d);
 if(a<.01)discard;
 vec3 milk=vec3(1.,.999,.997);
 vec3 c=vec3(.32,.646,.772);
 #ifdef FOAM
   float shade=edge(.83,length(p-vec2(-.105,.24)));
   c=mix(vec3(.812,.94,1.),vec3(.975,.995,1.),shade);
   c=mix(c,milk,edge(.11,length(p-vec2(-.48,.31))));
 #endif
 #ifdef BALL
   vec3 pearl=mix(vec3(.36,.77,.985),vec3(.91,.68,.94),smoothstep(-.5,.33,p.y));
   vec3 rim=mix(pearl,milk,.56);
   c=mix(pearl,rim,smoothstep(.72,.96,d));
   float shine=edge(.234,length(p-vec2(-.375,.498)))+edge(.112,length(p-vec2(-.641,.19)));
   shine+=edge(.073,abs(d-.72))*(1.-smoothstep(.17,.58,abs(p.x-.39)))*step(p.y,-.2);
   c=mix(c,milk,min(1.,shine));
   a*=min(1.,.16+.42*smoothstep(.32,.83,d)+.43*smoothstep(.82,.94,d)+shine);
 #endif
 #ifdef WATER
   c=mix(vec3(.23,.717,.986),vec3(.68,.953,1.),edge(.76,d));
   c=mix(c,milk,edge(.235,length(p-vec2(-.336,.348))));
 #endif
 #ifdef LIGHT
   float h=abs(p.x)+abs(p.y)+abs(6.*p.x*p.y);
   a*=edge(.97,h);
   c=mix(vec3(1.,.67,.185),milk,edge(.62,h));
 #endif
 gl_FragColor=vec4(c,a);
}`;
// Cập nhật theo nhóm, không tạo thêm lưới khi đang chà hoặc xả.
function batch(root, type, n, order) {
  const quad = new T.PlaneGeometry(2, 2);
  const material = new T.ShaderMaterial({
    defines: { [type]: 1 },
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new T.InstancedMesh(quad, material, n);
  mesh.name = type;
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(mesh);
  const obj = new T.Object3D();
  return {
    mesh,
    begin() {
      mesh.count = 0;
    },
    place(x, y, z, rx, ry = rx, a = 0) {
      if (rx < 0.002 || mesh.count >= n) return;
      obj.position.set(x, y, z);
      obj.scale.set(rx, ry, 1);
      obj.rotation.z = a;
      obj.updateMatrix();
      mesh.setMatrixAt(mesh.count++, obj.matrix);
    },
    commit() {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = mesh.count > 0;
    },
  };
}
export function createFoam(scene, body, ears) {
  const tub = group(scene),
    coat = group(body);
  tub.name = "Bath";
  coat.name = "Lather";
  const duck = createTub(tub),
    towel = foldedTowel(coat);
  const anchor = new T.Vector3();
  const border = batch(coat, "EDGE", 150, 10),
    white = batch(coat, "FOAM", 150, 11),
    bubbles = batch(tub, "BALL", 74, 13),
    drops = batch(tub, "WATER", 66, 14),
    glints = batch(tub, "LIGHT", 22, 15);
  const lists = [border, white, bubbles, drops, glints];
  const globs = patches.map((_, i) =>
    Array.from({ length: 3 }, (_, j) => {
      const angle = i * 1.675 + j * 2.1;
      return [
        Math.cos(angle) * 0.786,
        Math.sin(angle) * 0.62,
        0.394 + 0.139 * Math.cos(i + j * 4),
      ];
    }),
  );
  function puff(x, y, r) {
    if (r < 0.007) return;
    border.place(x, y - 0.485, 0.726, r + 0.008);
    white.place(x, y - 0.481, 0.73, r);
  }
  function draw(s, reduced) {
    const t = reduced ? 0 : s.time,
      age = s.time - s.finished;
    for (const b of lists) b.begin();
    duck(t, reduced, s);
    towel(s, reduced);
    for (const ear of ears) ear.updateMatrix();
    for (let i = 0; i < s.cells.length; i++) {
      const c = s.cells[i];
      if (c.wet > 0 && !reduced && i % 2 === 0) {
        const k = 1 - c.wet;
        const size = 0.021 * Math.sin(Math.PI * k);
        drops.place(
          c.x + 0.014 * Math.sin(6 * k + i),
          c.y - 0.485 - 0.251 * k * k,
          0.88,
          size,
          size * (1.12 + 0.84 * k),
          0,
        );
      }
      if (c.size < 0.034) continue;
      const r = c.r * c.size * (1 + 0.038 * Math.sin(t * 4.8 + i));
      let x = c.x,
        y = c.y + 0.006 * Math.sin(t * 3.2 + 2 * i);
      if (c.y > 1.606) {
        const ear = ears[c.x < 0 ? 0 : 1];
        anchor
          .set(x - ear.position.x, y - 0.485 - ear.position.y, 0.018)
          .applyMatrix4(ear.matrix);
        x = anchor.x;
        y = anchor.y + 0.485;
      }
      puff(x, y, r);
      const clump = globs[i];
      for (let j = 0; j < 3; j++) {
        const d = clump[j];
        puff(x + d[0] * r, y + d[1] * r, r * d[2]);
      }
      if (i % 3 === 1)
        bubbles.place(x - 0.73 * r, y - 0.485 + 0.83 * r, 0.756, r * 0.425);
    }
    // Bóng xà phòng đổi màu bay dần khỏi tay, vỡ thành nét sáng.
    const spread = 0.55 + 0.43 * Math.min(1, s.total / 12);
    for (let i = 0; i < 17; i++) {
      const u = (i * 0.5813 + t * (0.143 + 0.023 * (i % 4))) % 1;
      const fade = pulse(0, 0.12, 0.87, 1, u);
      const x =
        (i % 2 ? 1 : -1) *
        (0.72 + (0.44 * (i % 5)) / 4 + 0.085 * Math.sin(6 * u + i * 2));
      const y = -0.27 + 2.019 * u;
      const r = (0.038 + 0.018 * (i % 4)) * fade * spread;
      bubbles.place(x, y, 1.033, r);
      if (u > 0.881)
        glints.place(x, y, 1.04, 0.077 * Math.sin((u - 0.881) * 26.4));
    }
    if (s.scrub > 0.03 && !reduced) {
      for (let i = 0; i < 9; i++) {
        const k = (t * 1.53 + 0.664 * i) % 1;
        const sign = i % 2 ? 1 : -1;
        bubbles.place(
          s.x + sign * (0.065 + 0.195 * k + 0.043 * (i % 4)),
          s.y - 0.448 + 0.304 * k,
          0.961,
          0.041 * s.scrub * Math.sin(Math.PI * k),
        );
      }
    }
    if (s.water > 0.03 && !reduced) {
      for (let i = 0; i < 20; i++) {
        const k = (t * (1.67 + 0.31 * (i % 4)) + 0.583 * i) % 1;
        const sign = i % 2 ? 1 : -1;
        const r = (0.008 + 0.004 * (i % 3)) * s.water * Math.sin(Math.PI * k);
        const x = s.x + sign * (0.051 + 0.079 * (i % 3) + 0.218 * k);
        const y = s.y - 0.475 + 0.464 * k - (0.582 + 0.182 * (i % 3)) * k * k;
        drops.place(x, y, 0.95, r, r * 1.84, sign * (2.33 * k - 0.845));
      }
    }
    if (s.done && !reduced) {
      for (let i = 0; i < 16; i++) {
        const k = (age - 0.12 * (i % 3)) / 0.692;
        if (k > 0 && k < 1) {
          const sign = i % 2 ? 1 : -1,
            r = 0.023 * Math.sin(k * Math.PI);
          drops.place(
            sign * (0.431 + 0.071 * (i % 3) + 0.548 * k),
            0.458 + 0.155 * (i % 5) + k - 0.975 * k * k,
            1,
            r,
            r * 1.94,
            sign * (2 * k - 1.05),
          );
        }
      }
    }
    if (s.done)
      for (let i = 0; i < 10; i++) {
        const y = 0.011 + 0.174 * i;
        const x = (i % 2 ? -1 : 1) * (i < 7 ? 0.731 : 0.446);
        const r =
          (0.059 + 0.02 * (i % 2)) *
          (reduced ? 0.69 : 0.44 + 0.56 * Math.sin(age * 5 + i * 7.3));
        glints.place(x, y, 1, r, 1.18 * r, 0.18 * Math.sin(t + i));
      }
    for (const b of lists) b.commit();
  }
  return {
    draw,
    show(on) {
      tub.visible = coat.visible = on;
    },
    dispose() {
      for (const b of lists) b.mesh.dispose();
    },
  };
}
