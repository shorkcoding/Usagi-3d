import * as T from "../../vendor/three.js";
import { outline, add, paint, badge } from "../scene/art.js";
export function environment(scene) {
  const gold = paint("#ffe570", "#ff9a20", "CANDY"),
    pink = paint("#ffb6bb", "#f06272", "CANDY");
  const toys = [
    [-1.16, 1.09, 0.14, 0.29, true],
    [1.11, 0.28, 0.127, -0.29, true],
    [-0.98, 0.215, 0.079, -0.37, false],
    [1.51, 0.787, 0.08, 0.21, false],
  ];
  const props = toys.map(([x, y, s, r, k]) =>
    badge(scene, k, k ? gold : pink, x, y, -0.66, s, r),
  );
  props.forEach((obj, i) =>
    outline(obj, i < 2 ? 0.011 : 0.008, i < 2 ? "#b97532" : "#d45e71"),
  );
  const shadow = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    uniforms: { fade: { value: 1 } },
    vertexShader:
      "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `varying vec2 v;uniform float fade;void main(){
   float a=dot(v,v);vec2 d=(abs(v)-vec2(.199,.014))*vec2(9.,4.);
   gl_FragColor=vec4(.117,.211,.028,(.18*exp(-a*4.7)+.25*(1.-smoothstep(.30,.35,a))+.25*exp(-dot(d,d))*fade)*fade*(1.-smoothstep(.76,1.,a)));
   #include <colorspace_fragment>
  }`,
  });
  const floor = add(
    scene,
    new T.PlaneGeometry(1.76, 0.295),
    shadow,
    0,
    -0.477,
    -0.8,
  );
  return (t, lift, ratio, reduce, travel, bathing, showToys = true) => {
    floor.visible = !bathing;
    if (bathing) {
      for (const p of props) p.visible = false;
      return;
    }
    floor.position.x = travel.x;
    floor.scale.x = travel.size * (1 - lift * 0.15);
    floor.scale.y = travel.size;
    shadow.uniforms.fade.value = 1 - lift * 0.53;
    for (let i = 0; i < props.length; i++) {
      let p = props[i],
        a = toys[i],
        w = reduce ? 0 : Math.sin(t * 1.72 + i * 2.1);
      p.position.x = Math.sign(a[0]) * Math.min(Math.abs(a[0]), ratio * 0.41);
      p.position.y = a[1] + 0.029 * w;
      p.rotation.set(0.12, 0.275 * w + 0.18, a[3] + 0.085 * w);
      p.scale.setScalar(a[2] * Math.min(1, ratio / 3.35));
      p.visible = showToys && (ratio > 2.7 || i < 2);
      p.position.x += Math.sign(a[0]) * travel.amount * 0.4;
      p.scale.multiplyScalar(1 - 0.72 * travel.amount);
      if (ratio < 2.7) p.position.y = (i ? 0.089 : 1.324) + 0.028 * w;
    }
  };
}
