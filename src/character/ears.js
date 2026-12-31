// Uốn cả lưới và pháp tuyến quanh một cung. Màu hồng, viền mực và
// vùng tương tác dùng chung lưới nên đều đi theo tai khi nhảy.
export function createEarBend(ear) {
  const geo = ear.children[0].geometry;
  const pos = geo.attributes.position,
    norm = geo.attributes.normal;
  geo.setAttribute("earRest", pos.clone());
  const base = geo.attributes.earRest.array,
    normal = norm.array.slice();
  const pivot = ear.position.clone();
  geo.computeBoundingSphere();
  geo.boundingSphere.radius += 0.21;
  geo.boundingBox = null;
  let previous = 0;
  return function bend(angle) {
    if (Math.abs(angle) < 0.001) angle = 0;
    if (angle === previous) return;
    previous = angle;
    if (!angle) {
      pos.array.set(base);
      norm.array.set(normal);
    } else {
      const curvature = angle / 0.558;
      for (let i = 0; i < base.length; i += 3) {
        const height = base[i + 1] - pivot.y;
        if (height <= 0) continue;
        const a = curvature * height,
          c = Math.cos(a),
          s = Math.sin(a);
        const x = base[i] - pivot.x;
        pos.array[i] = pivot.x + (1 - c) / curvature + x * c;
        pos.array[i + 1] = pivot.y + s / curvature - x * s;
        norm.array[i] = normal[i] * c + normal[i + 1] * s;
        norm.array[i + 1] = normal[i + 1] * c - normal[i] * s;
      }
    }
    pos.needsUpdate = norm.needsUpdate = true;
  };
}
