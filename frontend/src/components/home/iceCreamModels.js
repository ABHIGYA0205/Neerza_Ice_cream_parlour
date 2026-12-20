import * as THREE from 'three';

const turn = Math.PI * 2;
const up = new THREE.Vector3(0, 1, 0);

function mesh(parent, geometry, color, finish = {}) {
  const material = new THREE.MeshPhongMaterial({ color, shininess: 16, specular: 0x252121, ...finish });
  const piece = new THREE.Mesh(geometry, material);
  parent.add(piece);
  return piece;
}

function surface(width, height, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  return texture;
}

// The criss-cross pattern wraps around the cone and doubles as a height map.
function wafer() {
  return surface(1024, 512, (ctx) => {
    ctx.fillStyle = '#bc6325';
    ctx.fillRect(0, 0, 1024, 512);
    for (const direction of [-1, 1]) {
      for (let x = -1024; x <= 2048; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 890 * direction, 512);
        for (const [width, color] of [[14, '#9c501b'], [10, '#ed9e4d'], [5, '#ffcb7a']]) {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          ctx.stroke();
        }
      }
    }
  });
}

function paper(logo) {
  return surface(1024, 256, (ctx) => {
    ctx.fillStyle = '#fff3d5';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.fillStyle = '#df2641';
    for (let x = 0; x < 1024; x += 64) ctx.fillRect(x, 0, 32, 256);
    for (let x = 0; x <= 1024; x += 512) {
      ctx.beginPath();
      ctx.ellipse(x, 128, 135, 89, 0, 0, turn);
      ctx.fillStyle = '#fff9e6';
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#e59741';
      ctx.stroke();
      if (logo) ctx.drawImage(logo, x - 99, 84, 198, 76);
    }
  });
}

function rim(parent, radius, y, color, thickness = .04) {
  const ring = mesh(parent, new THREE.TorusGeometry(radius, thickness, 8, 64), color);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = y;
}

// Scatter repeat details with one draw call. A fixed sequence keeps them in
// the same places when a visitor switches back to a previous flavour.
function scatter(parent, geometry, count, palette, place) {
  const pieces = new THREE.InstancedMesh(geometry, new THREE.MeshPhongMaterial(), count);
  const point = new THREE.Object3D();
  let seed = 17;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  for (let i = 0; i < count; i++) {
    point.rotation.set(0, 0, 0);
    point.scale.setScalar(.75 + random() * .65);
    place(point, random);
    point.updateMatrix();
    pieces.setMatrixAt(i, point.matrix);
    pieces.setColorAt(i, new THREE.Color(palette[Math.floor(random() * palette.length)]));
  }
  parent.add(pieces);
}

function scoop(parent, color, sauce, chips = false) {
  // One shared, slightly uneven surface keeps the glaze and toppings on the scoop.
  function point(angle, latitude, offset = 0) {
    const x = Math.sin(latitude) * Math.cos(angle);
    const z = Math.sin(latitude) * Math.sin(angle);
    const y = Math.cos(latitude);
    const ripple = Math.sin(x * 9 + y * 3) * Math.cos(z * 7 + y * 6) + .4 * Math.sin(z * 16 + x * 15);
    return new THREE.Vector3(x, .95 * y, z).multiplyScalar(1 + ripple * .026 + offset);
  }

  for (const glaze of [false, true]) {
    const segments = glaze ? 180 : 96;
    const sphere = new THREE.SphereGeometry(1, segments, 40, 0, turn, 0, glaze ? Math.PI / 2 : Math.PI);
    const positions = sphere.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const angle = (i % (segments + 1)) / segments * turn;
      const drip = 1 / (1 + Math.pow(5 * (1 - Math.cos(angle * 8)), 2));
      const edge = .98 + .07 * Math.cos(angle * 5) + drip * (.48 + .25 * Math.sin(angle * 4));
      const row = Math.floor(i / (segments + 1));
      const latitude = row / 40 * (glaze ? edge : Math.PI);
      // Match Three's winding along longitude.
      const vertex = point(Math.PI - angle, latitude, glaze ? (row === 40 ? 0 : .026) : 0);
      positions.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    sphere.computeVertexNormals();
    mesh(parent, sphere, glaze ? sauce : color, glaze ? { shininess: 38, specular: 0x624647 } : {});
  }

  const topping = chips ? new THREE.BoxGeometry(.1, .06, .11) : new THREE.CapsuleGeometry(.022, .09, 3, 6);
  const palette = chips ? [0x512624, 0x88513b, 0xdca971] : [0xff3a59, 0xffcf34, 0x65e7ce, 0xfff8ce, 0xfa8fbe];
  scatter(parent, topping, chips ? 38 : 68, palette, (piece, random) => {
    const normal = point(random() * turn, Math.acos(1 - random() * .40), .057);
    piece.position.copy(normal);
    piece.quaternion.setFromUnitVectors(up, normal.normalize());
    piece.rotateY(random() * turn);
    if (!chips) piece.rotateX(Math.PI / 2);
  });
}

function cone(group) {
  const map = wafer();
  const base = mesh(group, new THREE.CylinderGeometry(.785, .032, 2.26, 64), 0xffffff,
    { map, bumpMap: map, bumpScale: .045 });
  base.position.y = -.85;
  rim(group, .74, .09, 0xedaa5f, .058);
  rim(group, .69, -.04, 0xe69948, .026);
  const top = new THREE.Group();
  group.add(top);
  top.position.y = .66;
  top.scale.setScalar(.96);
  scoop(top, 0xffb0ba, 0x62291f);
  const cherry = mesh(group, new THREE.SphereGeometry(.195, 24, 16), 0xd61532,
    { specular: 0xffbaa2, shininess: 58 });
  cherry.position.set(.09, 1.7, .01);
  const stem = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(.09, 1.85, .01), new THREE.Vector3(.11, 2.04, 0), new THREE.Vector3(.37, 2.12, 0));
  mesh(group, new THREE.TubeGeometry(stem, 12, .017, 6), 0x527226);
}

function sundae(group, logo) {
  const tub = mesh(group, new THREE.CylinderGeometry(1.43, 1.13, 1.49, 64), 0xffffff, { map: paper(logo) });
  tub.position.y = -.72;
  rim(group, 1.43, .01, 0xfff2d7, .075);
  rim(group, 1.13, -1.45, 0xfff2d7);
  mesh(group, new THREE.CylinderGeometry(1.4, 1.4, .09, 64), 0xffdda1);
  for (const side of [-1, 1]) {
    const ball = new THREE.Group();
    group.add(ball);
    ball.position.set(side * .55, side === 1 ? .53 : .26, -side * .25);
    ball.scale.setScalar(.91);
    ball.rotation.z = -side * .23;
    scoop(ball, side === 1 ? 0xffda92 : 0x985644, side === 1 ? 0x733320 : 0xf3a648, true);
  }
}

function kulfi(group) {
  const stick = mesh(group, new THREE.CapsuleGeometry(.15, 1.17, 6, 16), 0xf4bb77);
  stick.position.y = -1.29;
  stick.scale.z = .42;
  const profile = [[0, -.94], [.64, -.94], [.73, -.91], [.76, -.83], [.53, 1.64],
    [.5, 1.77], [.41, 1.87], [.26, 1.92], [0, 1.93]];
  const mould = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 96);
  const positions = mould.attributes.position;
  function flute(a) { return 1 + .04 * Math.cos(12 * a); }
  for (let i = 0; i < positions.count; i++) {
    const factor = flute(Math.atan2(positions.getX(i), positions.getZ(i)));
    positions.setXYZ(i, positions.getX(i) * factor, positions.getY(i), positions.getZ(i) * factor);
  }
  mould.computeVertexNormals();
  mesh(group, mould, 0xe2ec91);
  scatter(group, new THREE.IcosahedronGeometry(.047, 0), 170,
    [0x76922a, 0x9c562f, 0xffecb3, 0x416a27], (piece, random) => {
      const a = random() * turn;
      const y = random() * 2.45 - .81;
      const radius = (.76 - (y + .83) * .093) * flute(a);
      piece.position.set(Math.sin(a) * radius, y, Math.cos(a) * radius);
      piece.scale.set(1, 1.8 * random() + .45, .69);
      piece.rotation.set(0, a, random() * Math.PI);
    });
}

export function makeTreat(format, logo) {
  const treat = new THREE.Group();
  if (format === 'kulfi') kulfi(treat);
  else if (format === 'cups') sundae(treat, logo);
  else cone(treat);
  return treat;
}

export function disposeTreat(treat) {
  treat.traverse((part) => {
    if (!part.isMesh) return;
    if (part.isInstancedMesh) part.dispose();
    part.geometry.dispose();
    part.material.map?.dispose();
    part.material.dispose();
  });
}
