import { useEffect, useRef, useState } from 'react';
import { MoveHorizontal, RotateCcw, RotateCw } from 'lucide-react';

const descriptions = {
  cones: 'Pink scoop with chocolate sauce, sprinkles and a cherry in a waffle cone',
  kulfi: 'Pistachio kulfi with chopped nuts on a wooden stick',
  cups: 'Chocolate and caramel scoops in an Amul cup',
};

export default function TreatViewer({ format, visible, paused, onError }) {
  const canvas = useRef(null);
  const scene = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    let active = true;
    const logo = new Image();
    logo.src = '/images/logo.png';
    Promise.all([import('./iceCreamScene'), logo.decode().then(() => logo, () => null)])
      .then(([{ createShowcase }, image]) => {
        if (!active) return;
        scene.current = createShowcase(element, image);
        setReady(true);
      })
      .catch(() => { if (active) onError(); });
    element.addEventListener('webglcontextlost', onError);
    return () => {
      active = false;
      element.removeEventListener('webglcontextlost', onError);
      scene.current?.dispose();
      scene.current = null;
    };
  }, [onError]);

  useEffect(() => {
    if (ready) scene.current.select(format);
  }, [format, ready]);

  useEffect(() => {
    if (ready) scene.current.setPlayback(visible, paused);
  }, [ready, visible, paused]);

  function rotate(direction) {
    scene.current?.rotate(direction * Math.PI / 3);
  }

  return (
    <div className="treat-viewer" onKeyDown={(event) => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        rotate(event.key === 'ArrowLeft' ? -1 : 1);
      }
    }}>
      <canvas ref={canvas} role="img" aria-label={descriptions[format]} />
      {ready ? <>
        <button type="button" aria-label="Rotate left" onClick={() => rotate(-1)}><RotateCcw size={20} /></button>
        <button type="button" aria-label="Rotate right" onClick={() => rotate(1)}><RotateCw size={20} /></button>
        <span className="treat-drag"><MoveHorizontal size={17} aria-hidden="true" /> Drag to rotate</span>
      </> : <span className="treat-loading" role="status">Loading 3D…</span>}
    </div>
  );
}
