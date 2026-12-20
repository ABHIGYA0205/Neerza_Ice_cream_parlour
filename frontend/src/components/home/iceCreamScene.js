import * as THREE from 'three';
import { disposeTreat, makeTreat } from './iceCreamModels';

export function createShowcase(canvas, logo) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!context) throw new Error('WebGL2 unavailable');
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-3, 3, 2.3, -2.3, .1, 30);
  camera.position.z = 8;

  const light = new THREE.DirectionalLight(0xfff2da, 2.35);
  light.position.set(-4, 6, 4);
  const rim = new THREE.DirectionalLight(0xffe5ee, 2.6);
  rim.position.set(2, 3, -3);
  scene.add(new THREE.HemisphereLight(0xfff9f4, 0xffc5bb, 1.85), light, rim);
  const stand = new THREE.Group();
  scene.add(stand);
  const models = new Map();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current;
  let visible = false;
  let paused = false;
  let drag;
  let target = 0;
  let frame;
  let lastTime = 0;
  let resumeAt = 0;

  function schedule() {
    if (!frame && visible && !document.hidden && current) frame = requestAnimationFrame(draw);
  }

  function draw(time) {
    frame = null;
    const seconds = Math.min((time - lastTime) / 1000, .05);
    lastTime = time;
    const play = !paused && !drag && !reduced.matches;
    if (play && time > resumeAt) target += seconds * .46;
    const angle = current.rotation.y;
    const ease = reduced.matches || drag ? 1 : 1 - Math.exp(-seconds * 14);
    current.rotation.y += (target - angle) * ease;
    renderer.render(scene, camera);
    if (play || Math.abs(current.rotation.y - target) > .001) schedule();
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    camera.right = camera.top * width / height;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    schedule();
  }

  function select(format) {
    if (!models.has(format)) models.set(format, makeTreat(format, logo));
    if (current) stand.remove(current);
    current = models.get(format);
    stand.add(current);
    stand.rotation.set(format === 'cups' ? .3 : .12, 0, format === 'cups' ? -.08 : -.22);
    target = current.rotation.y;
    resumeAt = performance.now() + 900;
    schedule();
  }

  function rotate(delta) {
    target += delta;
    resumeAt = performance.now() + 1800;
    schedule();
  }
  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    target = current.rotation.y;
    drag = { id: event.pointerId, x: event.clientX };
  }
  function move(event) {
    if (drag?.id !== event.pointerId) return;
    rotate((event.clientX - drag.x) * 2 * Math.PI / canvas.clientWidth);
    drag.x = event.clientX;
  }
  function stop(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    resumeAt = performance.now() + 1800;
    schedule();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('pointerdown', start);
  canvas.addEventListener('pointermove', move);
  canvas.addEventListener('lostpointercapture', stop);
  reduced.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);

  return {
    rotate, select,
    setPlayback(inView, pause) {
      visible = inView;
      paused = pause;
      schedule();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', start);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('lostpointercapture', stop);
      reduced.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
      models.forEach(disposeTreat);
      renderer.dispose();
    },
  };
}
